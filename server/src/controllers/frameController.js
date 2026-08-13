import { PrismaClient } from '@prisma/client';
import path from 'path';
import fs from 'fs';
import { generateSlug, sanitizeUniqueId } from '../utils/slug.js';
import { canvaService } from '../services/canvaService.js';
import { GraphicService } from '../services/graphicService.js';
import { QRService } from '../services/qrService.js';
import { storageService } from '../services/storageService.js';

const prisma = new PrismaClient();

export const createFrame = async (req, res) => {
  try {
    const { uniqueId, name, role, company, event, templateId = 'jungle' } = req.body;

    if (!uniqueId || !uniqueId.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid Unique ID (e.g. GOA2026-00125).',
      });
    }

    const sanitizedId = sanitizeUniqueId(uniqueId);

    // Check for duplicate ID
    const existing = await prisma.frame.findUnique({
      where: { uniqueId: sanitizedId },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        duplicate: true,
        error: 'This ID already has a frame. Would you like to view it?',
        slug: existing.slug,
      });
    }

    // Process photo upload
    let originalImageUrl = null;
    let photoDataUrl = null;
    if (req.file) {
      const imageBuffer = req.file.buffer || fs.readFileSync(req.file.path);
      const filename = req.file.filename || `photo-${Date.now()}${path.extname(req.file.originalname) || '.png'}`;
      originalImageUrl = await storageService.saveBuffer(imageBuffer, `originals/${filename}`, req.file.mimetype);
      photoDataUrl = `data:${req.file.mimetype};base64,${imageBuffer.toString('base64')}`;
    }

    // Generate unique slug
    const slug = generateSlug('goa');

    const publicHost = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
    const publicUrl = `${publicHost}/f/${slug}`;

    // Generate QR Code File
    const qrFileName = `qr-${slug}.png`;
    const qrCodeUrl = await storageService.saveBuffer(
      await QRService.generateBuffer(publicUrl),
      `qrcodes/${qrFileName}`,
      'image/png'
    );

    // Graphic Generation via Canva Service Abstraction with fallback local engine
    const genFileName = `frame-${slug}.svg`;
    const genFilePath = path.join(storageService.baseDir, 'generated', genFileName);

    const canvaResult = await canvaService.generateGraphic({
      uniqueId: sanitizedId,
      slug,
      name,
      role,
      company,
      event,
      templateId,
      qrCodeUrl: publicUrl,
    });

    let generatedImageUrl = null;

    if (canvaResult.success && canvaResult.assetUrl) {
      generatedImageUrl = canvaResult.assetUrl;
    } else {
      // Execute local high-res renderer
      await GraphicService.generateLocalGraphic({
        uniqueId: sanitizedId,
        slug,
        name,
        role,
        company,
        event,
        templateId,
        photoUrl: photoDataUrl || originalImageUrl,
        publicUrl: publicHost,
        outputPath: genFilePath,
      });
      generatedImageUrl = await storageService.saveFile(genFilePath, `generated/${genFileName}`, 'image/svg+xml');
    }

    // Save record to Prisma database
    const frame = await prisma.frame.create({
      data: {
        uniqueId: sanitizedId,
        slug,
        name: name || 'Goa Explorer',
        role: role || null,
        company: company || null,
        event: event || 'Goa 2026 Experience',
        templateId,
        originalImageUrl,
        generatedImageUrl,
        qrCodeUrl,
        status: 'ACTIVE',
        publicEnabled: true,
      },
    });

    // Record initial Analytics Event
    await prisma.analytics.create({
      data: {
        frameId: frame.id,
        eventType: 'CREATE',
        userAgent: req.headers['user-agent'] || null,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Your Goa frame is ready. 🌴',
      data: {
        ...frame,
        publicUrl,
      },
    });
  } catch (error) {
    console.error('Frame creation error:', error);
    return res.status(500).json({
      success: false,
      error: "The jungle got a little crowded. Let's try creating your frame again.",
    });
  }
};

export const getFrameBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const frame = await prisma.frame.findUnique({
      where: { slug },
    });

    if (!frame) {
      return res.status(404).json({
        success: false,
        error: "We couldn't find that Goa ID.",
      });
    }

    if (!frame.publicEnabled || frame.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        error: 'This Goa frame is no longer publicly available.',
      });
    }

    // Track analytics view count
    await prisma.analytics.create({
      data: {
        frameId: frame.id,
        eventType: 'VIEW',
        userAgent: req.headers['user-agent'] || null,
      },
    });

    const publicHost = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
    const publicUrl = `${publicHost}/f/${frame.slug}`;

    return res.json({
      success: true,
      data: {
        ...frame,
        publicUrl,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Error retrieving Goa frame.',
    });
  }
};

export const getFrameById = async (req, res) => {
  try {
    const { id } = req.params;
    const frame = await prisma.frame.findFirst({
      where: {
        OR: [{ id }, { uniqueId: id.toUpperCase() }],
      },
    });

    if (!frame) {
      return res.status(404).json({
        success: false,
        error: "We couldn't find that Goa ID.",
      });
    }

    const publicHost = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
    const publicUrl = `${publicHost}/f/${frame.slug}`;

    return res.json({
      success: true,
      data: {
        ...frame,
        publicUrl,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Error retrieving frame details.',
    });
  }
};

export const trackDownload = async (req, res) => {
  try {
    const { id } = req.params;
    const frame = await prisma.frame.update({
      where: { id },
      data: { downloadCount: { increment: 1 } },
    });

    await prisma.analytics.create({
      data: {
        frameId: id,
        eventType: 'DOWNLOAD',
        userAgent: req.headers['user-agent'] || null,
      },
    });

    return res.json({ success: true, downloads: frame.downloadCount });
  } catch (e) {
    return res.status(500).json({ success: false });
  }
};

export const trackShare = async (req, res) => {
  try {
    const { id } = req.params;
    const { platform = 'X' } = req.body;
    const frame = await prisma.frame.update({
      where: { id },
      data: { shareCount: { increment: 1 } },
    });

    await prisma.analytics.create({
      data: {
        frameId: id,
        eventType: `SHARE_${platform.toUpperCase()}`,
        userAgent: req.headers['user-agent'] || null,
      },
    });

    return res.json({ success: true, shares: frame.shareCount });
  } catch (e) {
    return res.status(500).json({ success: false });
  }
};

export const getTemplates = async (req, res) => {
  try {
    const templates = await prisma.template.findMany({
      where: { active: true },
      orderBy: { createdAt: 'asc' },
    });
    return res.json({ success: true, data: templates });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch templates' });
  }
};

export const getEvents = async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      where: { active: true },
      orderBy: { date: 'asc' },
    });
    return res.json({ success: true, data: events });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch events' });
  }
};
