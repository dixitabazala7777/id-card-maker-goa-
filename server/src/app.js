import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import fs from 'fs';

import frameRoutes from './routes/frameRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

dotenv.config();

// Vercel functions can only write to /tmp. Persistent media is handled by
// Vercel Blob in StorageService; this directory is only short-lived workspace.
export const uploadBaseDir = process.env.VERCEL ? '/tmp/uploads' : (process.env.STORAGE_DIR || './uploads');
const uploadDirs = ['', 'originals', 'generated', 'qrcodes', 'temp'];
uploadDirs.forEach((dir) => fs.mkdirSync(path.join(uploadBaseDir, dir), { recursive: true }));

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' },
}));

// Useful locally. Production media uses its Vercel Blob URL directly.
app.use('/uploads', express.static(uploadBaseDir));
app.use('/api', frameRoutes);
app.use('/api', adminRoutes);
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', application: 'Frame in Goa API', time: new Date().toISOString() });
});
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    error: "The jungle got a little crowded. Let's try creating your frame again.",
  });
});

export default app;
