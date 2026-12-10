import { Router } from 'express';
import upload from '../middleware/upload.middleware.js';
import { uploadFileHandler } from '../controllers/file.controller.js';

const router = Router();

router.post('/upload', upload.single('file'), uploadFileHandler);

export default router;
