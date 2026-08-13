import fs from 'fs';
import path from 'path';
import { del, put } from '@vercel/blob';

const isVercel = Boolean(process.env.VERCEL);

export class StorageService {
  constructor() {
    this.baseDir = isVercel ? '/tmp/uploads' : (process.env.STORAGE_DIR || './uploads');
    this.ensureDirectories();
  }

  ensureDirectories() {
    ['', 'originals', 'generated', 'qrcodes'].forEach((dir) => {
      fs.mkdirSync(path.join(this.baseDir, dir), { recursive: true });
    });
  }

  async saveBuffer(buffer, relativePath, contentType) {
    const cleanPath = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
    if (isVercel) {
      if (!process.env.BLOB_READ_WRITE_TOKEN) {
        throw new Error('BLOB_READ_WRITE_TOKEN must be configured for Vercel uploads.');
      }
      const blob = await put(`uploads/${cleanPath}`, buffer, {
        access: 'public',
        addRandomSuffix: false,
        contentType,
      });
      return blob.url;
    }

    const outputPath = path.join(this.baseDir, cleanPath);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, buffer);
    return `/uploads/${cleanPath}`;
  }

  async saveFile(filePath, relativePath, contentType) {
    return this.saveBuffer(fs.readFileSync(filePath), relativePath, contentType);
  }

  async deleteFile(filePath) {
    if (isVercel && filePath.startsWith('http')) {
      await del(filePath);
      return true;
    }
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  }
}

export const storageService = new StorageService();
