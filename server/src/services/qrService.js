import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';

export class QRService {
  /**
   * Generate QR code Data URL for given target URL
   */
  static async generateDataURL(targetUrl, options = {}) {
    const opts = {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 2,
      color: {
        dark: '#063B2A',  // Deep forest green
        light: '#FFFFFF', // Clean white background for maximum scan reliability
      },
      width: options.width || 300,
      ...options,
    };

    return await QRCode.toDataURL(targetUrl, opts);
  }

  /**
   * Save QR code PNG image to disk and return filename
   */
  static async generateFile(targetUrl, outputPath) {
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const opts = {
      errorCorrectionLevel: 'H',
      type: 'png',
      margin: 2,
      color: {
        dark: '#063B2A',
        light: '#FFFFFF',
      },
      width: 400,
    };

    await QRCode.toFile(outputPath, targetUrl, opts);
    return outputPath;
  }

  static async generateBuffer(targetUrl) {
    return QRCode.toBuffer(targetUrl, {
      errorCorrectionLevel: 'H',
      type: 'png',
      margin: 2,
      color: { dark: '#063B2A', light: '#FFFFFF' },
      width: 400,
    });
  }

  /**
   * Generate SVG string for vector export
   */
  static async generateSVG(targetUrl) {
    return await QRCode.toString(targetUrl, {
      type: 'svg',
      color: {
        dark: '#063B2A',
        light: '#FFFFFF',
      },
      margin: 2,
    });
  }
}
