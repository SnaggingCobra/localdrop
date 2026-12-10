import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import { saveFile } from '../services/file.service.js';

export const uploadFileHandler = (req: Request, res: Response) => {
    if (!req.file) {
        res.status(400).json({
            success: false,
            message: 'No file uploaded',
        });

        return;
    }
    const file = {
    id: crypto.randomUUID(),
    originalName: req.file.originalname,
    fileName: req.file.filename,
    filePath: req.file.path,
    size: req.file.size,
    uploadedAt: new Date(),
  };

  saveFile(file);


  res.status(201).json({
    success: true,
    message: 'File uploaded successfully',
    file: {
      id: file.id,
      originalName: file.originalName,
      size: file.size,
      uploadedAt: file.uploadedAt,
    },
  });
};