import QRCode from 'qrcode';

/**
 * Draws an image on canvas using object-fit: cover logic + pan/zoom offsets
 */
export function drawImageCover(ctx, img, x, y, width, height, zoom = 1, offsetX = 0, offsetY = 0) {
  const imgWidth = img.width || img.naturalWidth;
  const imgHeight = img.height || img.naturalHeight;

  if (!imgWidth || !imgHeight) return;

  const imgRatio = imgWidth / imgHeight;
  const targetRatio = width / height;

  let drawWidth = width;
  let drawHeight = height;

  if (imgRatio > targetRatio) {
    drawHeight = height;
    drawWidth = height * imgRatio;
  } else {
    drawWidth = width;
    drawHeight = width / imgRatio;
  }

  // Apply zoom factor
  drawWidth *= zoom;
  drawHeight *= zoom;

  // Center position + offsets
  const drawX = x + (width - drawWidth) / 2 + offsetX;
  const drawY = y + (height - drawHeight) / 2 + offsetY;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
  ctx.restore();
}

/**
 * Renders Format A: PFP Frame / Overlay at 2x High-Res (2400 x 2400 px)
 */
export async function renderFormatAPFP(canvas, {
  photoImg,
  zoom = 1,
  offsetX = 0,
  offsetY = 0,
  name = '',
  builderTitle = 'HH Goa 2026 Builder',
}) {
  const size = 2400; // 2x resolution
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Clear background (Ocean Night Indigo)
  ctx.fillStyle = '#0B132B';
  ctx.fillRect(0, 0, size, size);

  // Draw user photo under layer
  if (photoImg) {
    // Scale offset to 2x canvas size
    drawImageCover(ctx, photoImg, 0, 0, size, size, zoom, offsetX * 2, offsetY * 2);
  } else {
    // Placeholder background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, size, size);
    bgGrad.addColorStop(0, '#0B132B');
    bgGrad.addColorStop(0.5, '#0F172A');
    bgGrad.addColorStop(1, '#030712');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 96px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UPLOAD YOUR PHOTO', size / 2, size / 2);
  }

  // Overlay Darkening Gradient around borders for text readability
  const outerGlow = ctx.createRadialGradient(size / 2, size / 2, 700, size / 2, size / 2, 1200);
  outerGlow.addColorStop(0, 'rgba(0, 0, 0, 0)');
  outerGlow.addColorStop(0.65, 'rgba(11, 19, 43, 0.5)');
  outerGlow.addColorStop(1, 'rgba(11, 19, 43, 0.96)');
  ctx.fillStyle = outerGlow;
  ctx.fillRect(0, 0, size, size);

  // Outer Decorative Frame Ring with Multi-Color Sunset Coastal Gradient
  const borderWidth = 64;
  const borderGrad = ctx.createLinearGradient(0, 0, size, size);
  borderGrad.addColorStop(0, '#FF007F');
  borderGrad.addColorStop(0.35, '#FF5E7E');
  borderGrad.addColorStop(0.7, '#00F5D4');
  borderGrad.addColorStop(1, '#F4D03F');
  
  ctx.lineWidth = borderWidth;
  ctx.strokeStyle = borderGrad;
  ctx.strokeRect(borderWidth / 2, borderWidth / 2, size - borderWidth, size - borderWidth);

  // Inner dashed accent line
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.4)';
  ctx.setLineDash([32, 24]);
  ctx.strokeRect(borderWidth + 24, borderWidth + 24, size - (borderWidth + 24) * 2, size - (borderWidth + 24) * 2);
  ctx.setLineDash([]); // Reset line dash

  // Top Header Banner Wrapped Along Edge
  ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
  ctx.fillRect(size / 2 - 640, borderWidth + 28, 1280, 136);
  ctx.strokeStyle = '#F4D03F';
  ctx.lineWidth = 4;
  ctx.strokeRect(size / 2 - 640, borderWidth + 28, 1280, 136);

  ctx.fillStyle = '#F4D03F';
  ctx.font = '900 64px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌴 HH GOA 2026 🌴', size / 2, borderWidth + 116);

  // Bottom Name & Title Overlay Box
  const bottomBoxY = size - borderWidth - 300;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.beginPath();
  ctx.roundRect(200, bottomBoxY, size - 400, 240, [40]);
  ctx.fill();
  ctx.strokeStyle = '#00F5D4';
  ctx.lineWidth = 6;
  ctx.stroke();

  // User Name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 84px Fraunces, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((name || 'GOA BUILDER').toUpperCase(), size / 2, bottomBoxY + 104);

  // Title / Hashtag
  ctx.fillStyle = '#FF5E7E';
  ctx.font = '700 52px Manrope, sans-serif';
  ctx.fillText(`${builderTitle} • #FrameInGoa`, size / 2, bottomBoxY + 190);

  return canvas.toDataURL('image/png');
}

/**
 * Renders Format B: Builder ID Pass Badge at 2x High-Res (2400 x 3000 px)
 */
export async function renderFormatBBadge(canvas, {
  photoImg,
  zoom = 1,
  offsetX = 0,
  offsetY = 0,
  uniqueId = 'HHGOA-2026-88',
  name = 'ANONYMOUS BUILDER',
  role = 'Fullstack Engineer',
  company = 'Goa Hackathon',
  builderTitle = 'Web3 Nomad & Code Surfer',
  event = 'HH Goa 2026',
}) {
  const width = 2400;  // 2x resolution
  const height = 3000;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Background Gradient (Deep Ocean Night Indigo)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#0B132B');
  bgGrad.addColorStop(0.5, '#0F172A');
  bgGrad.addColorStop(1, '#030712');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Multi-Color Ambient Glow Orbs
  const radGrad1 = ctx.createRadialGradient(400, 400, 0, 400, 400, 900);
  radGrad1.addColorStop(0, 'rgba(0, 245, 212, 0.35)');
  radGrad1.addColorStop(1, 'transparent');
  ctx.fillStyle = radGrad1;
  ctx.fillRect(0, 0, width, height);

  const radGrad2 = ctx.createRadialGradient(2000, 2600, 0, 2000, 2600, 1000);
  radGrad2.addColorStop(0, 'rgba(255, 94, 126, 0.3)');
  radGrad2.addColorStop(1, 'transparent');
  ctx.fillStyle = radGrad2;
  ctx.fillRect(0, 0, width, height);

  // Outer Border Box with Multi-Color Sunset Gradient
  const margin = 80;
  const borderGrad = ctx.createLinearGradient(0, 0, width, height);
  borderGrad.addColorStop(0, '#00F5D4');
  borderGrad.addColorStop(0.5, '#FF5E7E');
  borderGrad.addColorStop(1, '#F4D03F');

  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.roundRect(margin, margin, width - margin * 2, height - margin * 2, [72]);
  ctx.stroke();

  // Inner dashed line
  ctx.strokeStyle = 'rgba(0, 245, 212, 0.45)';
  ctx.lineWidth = 4;
  ctx.setLineDash([24, 20]);
  ctx.beginPath();
  ctx.roundRect(margin + 32, margin + 32, width - (margin + 32) * 2, height - (margin + 32) * 2, [52]);
  ctx.stroke();
  ctx.setLineDash([]);

  // TOP HEADER
  ctx.fillStyle = '#F4D03F';
  ctx.font = '900 72px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌴 HH GOA 2026 🌴', width / 2, 230);

  ctx.fillStyle = '#00F5D4';
  ctx.font = '800 44px Manrope, sans-serif';
  ctx.fillText('OFFICIAL BUILDER PASS', width / 2, 300);

  // PHOTO CONTAINER
  const photoSize = 920;
  const photoX = (width - photoSize) / 2;
  const photoY = 380;

  // Photo Glow Backing
  ctx.fillStyle = '#00F5D4';
  ctx.beginPath();
  ctx.roundRect(photoX - 12, photoY - 12, photoSize + 24, photoSize + 24, [72]);
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoSize, photoSize, [60]);
  ctx.fill();

  if (photoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoSize, photoSize, [60]);
    ctx.clip();
    drawImageCover(ctx, photoImg, photoX, photoY, photoSize, photoSize, zoom, offsetX * 2, offsetY * 2);
    ctx.restore();
  } else {
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 72px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('📷 PHOTO', width / 2, photoY + photoSize / 2);
  }

  // Unique ID Pill Tag
  const tagWidth = 720;
  const tagHeight = 92;
  const tagX = (width - tagWidth) / 2;
  const tagY = photoY + photoSize - 46;

  ctx.fillStyle = '#0B132B';
  ctx.beginPath();
  ctx.roundRect(tagX, tagY, tagWidth, tagHeight, [46]);
  ctx.fill();
  ctx.strokeStyle = '#FF5E7E';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#F4D03F';
  ctx.font = '900 40px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`BADGE ID: ${uniqueId}`, width / 2, tagY + 60);

  // USER DETAILS
  let detailY = photoY + photoSize + 120;

  // Name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 108px Fraunces, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((name || 'GOA BUILDER').toUpperCase(), width / 2, detailY);

  // Stack / Role & Company
  detailY += 90;
  ctx.fillStyle = '#00F5D4';
  ctx.font = '700 56px Manrope, sans-serif';
  const roleText = company ? `${role} • ${company}` : role;
  ctx.fillText(roleText || 'Builder & Developer', width / 2, detailY);

  // Generated Builder Title Pill
  detailY += 80;
  const titlePillWidth = 1120;
  const titlePillHeight = 112;
  const titlePillX = (width - titlePillWidth) / 2;

  ctx.fillStyle = 'rgba(255, 94, 126, 0.18)';
  ctx.beginPath();
  ctx.roundRect(titlePillX, detailY, titlePillWidth, titlePillHeight, [56]);
  ctx.fill();
  ctx.strokeStyle = '#FF5E7E';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#FF5E7E';
  ctx.font = '800 48px Manrope, sans-serif';
  ctx.fillText(`⚡ ${builderTitle || 'Code Surfer'}`, width / 2, detailY + 72);

  // FOOTER & QR CODE
  const footerY = height - 440;

  // Divider Line
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.2)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(200, footerY);
  ctx.lineTo(width - 200, footerY);
  ctx.stroke();

  // Left Footer Info
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 48px Manrope, sans-serif';
  ctx.fillText('Verified Event Pass', 200, footerY + 100);

  ctx.fillStyle = 'rgba(248, 250, 252, 0.75)';
  ctx.font = '500 36px Manrope, sans-serif';
  ctx.fillText('Scan QR to verify authentic builder credentials', 200, footerY + 160);

  ctx.fillStyle = '#F4D03F';
  ctx.font = 'bold 44px Manrope, sans-serif';
  ctx.fillText('#FrameInGoa • HH Goa 2026', 200, footerY + 230);

  // Right Side Dynamic QR Code Generation
  const qrSize = 260;
  const qrX = width - 200 - qrSize;
  const qrY = footerY + 30;

  // Draw QR white background box
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40, [32]);
  ctx.fill();

  try {
    const qrUrl = `https://frameingoa.com/f/${uniqueId}`;
    const qrDataUrl = await QRCode.toDataURL(qrUrl, {
      margin: 1,
      width: qrSize,
      color: {
        dark: '#0B132B',
        light: '#FFFFFF',
      },
    });

    const qrImg = new Image();
    await new Promise((resolve) => {
      qrImg.onload = resolve;
      qrImg.src = qrDataUrl;
    });

    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
  } catch (err) {
    console.error('QR Code render error:', err);
  }

  return canvas.toDataURL('image/png');
}

