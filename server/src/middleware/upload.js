import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDir = process.env.VERCEL ? '/tmp/uploads/originals' : (process.env.STORAGE_DIR || './uploads') + '/originals';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    cb(null, `photo-${uniqueSuffix}${ext}`);
  },
});

// File filter for JPG, JPEG, PNG, HEIC
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.heic', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/heic', 'image/webp'];

  if (allowedExtensions.includes(ext) || allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Please upload a JPG, PNG, or HEIC photo.'), false);
  }
};

// Limit to 10MB
export const upload = multer({
  storage: process.env.VERCEL ? multer.memoryStorage() : diskStorage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});

// Wrapper middleware to handle Multer errors with human-friendly messages
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'That image is too large. Please choose an image under 10MB.',
      });
    }
    return res.status(400).json({
      success: false,
      error: `Upload error: ${err.message}`,
    });
  } else if (err) {
    return res.status(400).json({
      success: false,
      error: err.message || 'That photo couldn\'t be uploaded. Please try another image.',
    });
  }
  next();
};
