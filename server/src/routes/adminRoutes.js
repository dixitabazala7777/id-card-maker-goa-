import express from 'express';
import multer from 'multer';
import {
  adminLogin,
  getAdminStats,
  getAdminFrames,
  updateAdminFrame,
  deleteAdminFrame,
  importCSVBatch,
  toggleTemplateActive,
} from '../controllers/adminController.js';
import { requireAdminAuth } from '../middleware/auth.js';

const uploadCSV = multer(process.env.VERCEL ? { storage: multer.memoryStorage() } : { dest: './uploads/temp' });
const router = express.Router();

// Auth
router.post('/admin/login', adminLogin);

// Protected Admin Endpoints
router.get('/admin/stats', requireAdminAuth, getAdminStats);
router.get('/admin/frames', requireAdminAuth, getAdminFrames);
router.put('/admin/frames/:id', requireAdminAuth, updateAdminFrame);
router.delete('/admin/frames/:id', requireAdminAuth, deleteAdminFrame);
router.post('/admin/import', requireAdminAuth, uploadCSV.single('file'), importCSVBatch);
router.put('/admin/templates/:id/toggle', requireAdminAuth, toggleTemplateActive);

export default router;
