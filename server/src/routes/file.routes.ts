import { Router } from 'express';

import upload from '../middleware/upload.middleware.js';

import {
  uploadFileHandler,
  downloadFileHandler,
  getFileHandler,
} from '../controllers/file.controller.js';

const router = Router();

router.post('/upload', upload.single('file'), uploadFileHandler);
router.get('/files', getFileHandler);

router.get('/:id/download', downloadFileHandler);

export default router;