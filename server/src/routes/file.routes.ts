import { Router } from 'express';
import { getSession } from '../services/session.service.js';

import upload from '../middleware/upload.middleware.js';

import {
  uploadFileHandler,
  downloadFileHandler,
  getFileHandler,
} from '../controllers/file.controller.js';

const router = Router();

router.post(
  '/upload',
  (_req, res, next) => {
    if (!getSession()) {
      res.status(403).json({
        success: false,
        message: 'No active sharing session',
      });
      return;
    }

    next();
  },
  upload.single('file'),
  uploadFileHandler
);
router.get('/', getFileHandler);

router.get('/:id/download', downloadFileHandler);

export default router;