
import { Router } from 'express';
import upload from '../middleware/upload.middleware.js';

import {
  authenticateSession,
  requireSender,
  requireReceiver,
} from '../middleware/session-auth.middleware.js';

import {
  uploadFileHandler,
  downloadFileHandler,
  getFileHandler,
} from '../controllers/file.controller.js';

const router = Router();

// Only authenticated senders can upload
router.post(
  '/upload',
  authenticateSession,
  requireSender,
  upload.single('file'),
  uploadFileHandler
);

// Only authenticated receivers can view files
router.get(
  '/',
  authenticateSession,
  requireReceiver,
  getFileHandler
);

// Only authenticated receivers can download files
router.get(
  '/:id/download',
  authenticateSession,
  requireReceiver,
  downloadFileHandler
);

export default router;
