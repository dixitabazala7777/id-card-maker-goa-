import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import csvParser from 'csv-parser';
import fs from 'fs';
import { generateSlug, sanitizeUniqueId } from '../utils/slug.js';
import { GraphicService } from '../services/graphicService.js';
import { QRService } from '../services/qrService.js';
import path from 'path';
import { storageService } from '../services/storageService.js';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'frame_in_goa_super_secret_jwt_key_2026';

export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username and password required.' });
    }

    const admin = await prisma.adminUser.findUnique({
      where: { username },
    });

    if (!admin) {
      return res.status(401).json({ success: false, error: 'Invalid username or password.' });
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Invalid username or password.' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      success: true,
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        name: admin.name,
        role: admin.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Admin login error.' });
  }
};

export const getAdminStats = async (req, res) => {
  try {
    const totalFrames = await prisma.frame.count();
    
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);

    const framesToday = await prisma.frame.count({
      where: { createdAt: { gte: todayStart } },
    });

    const framesThisWeek = await prisma.frame.count({
      where: { createdAt: { gte: weekStart } },
    });

    const downloadAggregate = await prisma.frame.aggregate({
      _sum: { downloadCount: true, shareCount: true },
    });

    const totalScans = await prisma.analytics.count({
      where: { eventType: 'QR_SCAN' },
    });

    return res.json({
      success: true,
      stats: {
        totalFrames,
        framesToday,
        framesThisWeek,
        totalDownloads: downloadAggregate._sum.downloadCount || 0,
        totalShares: downloadAggregate._sum.shareCount || 0,
        totalScans,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch admin stats.' });
  }
};

export const getAdminFrames = async (req, res) => {
  try {
    const { search, template, event, status, date, page = 1, limit = 20 } = req.query;

    const where = {};

    if (search) {
      where.OR = [
        { uniqueId: { contains: search } },
        { name: { contains: search } },
        { role: { contains: search } },
        { event: { contains: search } },
        { slug: { contains: search } },
      ];
    }

    if (template && template !== 'ALL') {
      where.templateId = template;
    }

    if (event && event !== 'ALL') {
      where.event = event;
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    const totalRecords = await prisma.frame.count({ where });

    const frames = await prisma.frame.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
    });

    const publicHost = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`;

    const formattedFrames = frames.map((f) => ({
      ...f,
      publicUrl: `${publicHost}/f/${f.slug}`,
    }));

    return res.json({
      success: true,
      data: formattedFrames,
      pagination: {
        total: totalRecords,
        page: parseInt(page),
        pages: Math.ceil(totalRecords / parseInt(limit)),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch admin frames.' });
  }
};

export const updateAdminFrame = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, company, event, status, publicEnabled, templateId } = req.body;

    const frame = await prisma.frame.update({
      where: { id },
      data: {
        name,
        role,
        company,
        event,
        status,
        publicEnabled,
        templateId,
      },
    });

    // Re-generate SVG graphic with updated info
    const publicHost = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
    const genFileName = `frame-${frame.slug}.svg`;
    const genFilePath = path.join(storageService.baseDir, 'generated', genFileName);

    await GraphicService.generateLocalGraphic({
      uniqueId: frame.uniqueId,
      slug: frame.slug,
      name: frame.name,
      role: frame.role,
      company: frame.company,
      event: frame.event,
      templateId: frame.templateId,
      photoUrl: frame.originalImageUrl,
      publicUrl: publicHost,
      outputPath: genFilePath,
    });

    const generatedImageUrl = await storageService.saveFile(genFilePath, `generated/${genFileName}`, 'image/svg+xml');
    await prisma.frame.update({ where: { id }, data: { generatedImageUrl } });

    return res.json({ success: true, data: frame });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to update frame record.' });
  }
};

export const deleteAdminFrame = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.frame.delete({ where: { id } });
    return res.json({ success: true, message: 'Frame deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to delete frame.' });
  }
};

export const importCSVBatch = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'CSV file required.' });
  }

  const results = [];
  const validRecords = [];
  const duplicateRecords = [];
  const invalidRecords = [];

  const csvPath = req.file.path || path.join(storageService.baseDir, 'temp', `import-${Date.now()}.csv`);
  if (req.file.buffer) fs.writeFileSync(csvPath, req.file.buffer);

  fs.createReadStream(csvPath)
    .pipe(csvParser())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      // Clean up uploaded CSV file
      fs.unlinkSync(csvPath);

      for (const row of results) {
        const rawId = row.id || row.uniqueId || row.ID;
        if (!rawId) {
          invalidRecords.push({ row, reason: 'Missing Unique ID' });
          continue;
        }

        const sanitizedId = sanitizeUniqueId(rawId);
        const existing = await prisma.frame.findUnique({
          where: { uniqueId: sanitizedId },
        });

        if (existing) {
          duplicateRecords.push({
            uniqueId: sanitizedId,
            name: row.name || 'N/A',
            existingSlug: existing.slug,
          });
        } else {
          validRecords.push({
            uniqueId: sanitizedId,
            name: row.name || 'Goa Visitor',
            role: row.role || 'Guest',
            event: row.event || 'Goa Event',
            company: row.company || null,
          });
        }
      }

      // If dry-run check or preview parameter passed
      if (req.query.preview === 'true') {
        return res.json({
          success: true,
          preview: true,
          summary: {
            totalRows: results.length,
            validCount: validRecords.length,
            duplicateCount: duplicateRecords.length,
            invalidCount: invalidRecords.length,
          },
          validRecords,
          duplicateRecords,
          invalidRecords,
        });
      }

      // Execute Bulk Pre-allocation creation
      const createdFrames = [];
      const publicHost = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`;

      for (const rec of validRecords) {
        const slug = generateSlug('goa');
        const publicUrl = `${publicHost}/f/${slug}`;

        // QR Code file
        const qrFileName = `qr-${slug}.png`;
        const qrCodeUrl = await storageService.saveBuffer(
          await QRService.generateBuffer(publicUrl),
          `qrcodes/${qrFileName}`,
          'image/png'
        );

        // Local graphic asset
        const genFileName = `frame-${slug}.svg`;
        const genFilePath = path.join(storageService.baseDir, 'generated', genFileName);
        await GraphicService.generateLocalGraphic({
          uniqueId: rec.uniqueId,
          slug,
          name: rec.name,
          role: rec.role,
          company: rec.company,
          event: rec.event,
          templateId: 'jungle',
          publicUrl: publicHost,
          outputPath: genFilePath,
        });

        const frame = await prisma.frame.create({
          data: {
            uniqueId: rec.uniqueId,
            slug,
            name: rec.name,
            role: rec.role,
            company: rec.company,
            event: rec.event,
            templateId: 'jungle',
            generatedImageUrl: await storageService.saveFile(genFilePath, `generated/${genFileName}`, 'image/svg+xml'),
            qrCodeUrl,
            status: 'ACTIVE',
            publicEnabled: true,
          },
        });
        createdFrames.push(frame);
      }

      return res.json({
        success: true,
        summary: {
          importedCount: createdFrames.length,
          duplicateCount: duplicateRecords.length,
          invalidCount: invalidRecords.length,
        },
        createdFrames,
        duplicateRecords,
      });
    });
};

export const toggleTemplateActive = async (req, res) => {
  try {
    const { id } = req.params;
    const { active } = req.body;

    const template = await prisma.template.update({
      where: { id },
      data: { active },
    });

    return res.json({ success: true, data: template });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to update template.' });
  }
};
