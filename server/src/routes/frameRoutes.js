import express from 'express';
import {
  createFrame,
  getFrameBySlug,
  getFrameById,
  trackDownload,
  trackShare,
  getTemplates,
  getEvents,
} from '../controllers/frameController.js';
import { upload, handleUploadError } from '../middleware/upload.js';

const router = express.Router();

// Public Frame API endpoints
router.post('/frames', upload.single('photo'), handleUploadError, createFrame);
router.get('/frames/slug/:slug', getFrameBySlug);
router.get('/frames/:id', getFrameById);
router.post('/frames/:id/download', trackDownload);
router.post('/frames/:id/share', trackShare);

// Public Config endpoints
router.get('/templates', getTemplates);
router.get('/events', getEvents);

export default router;
