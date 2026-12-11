
import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { getSession } from '../services/session.service.js';

import {
  saveFile,
  getFileById,
  getFilesBySessionId,
} from '../services/file.service.js';


export const getFileHandler = (req: Request, res:Response ) => {
const  session = getSession();
  if (!session) {
    res.status(403).json({
      success: false,
      message: 'No active sharing session',

    });
    return;
  }

  const files = getFilesBySessionId(session.id);

  res.status(200).json({
    success: true,
    files: files.map((file) => ({
      id: file.id,
      originalName: file.originalName,
      size: file.size,
      uploadedAt: file.uploadedAt,
    })),
  });

};
export const uploadFileHandler = (req: Request, res: Response) => {
  const session = getSession();
  if (!session) {
    res.status(403).json({
      success: false,
      message: 'No active sharing session',
    });
    return;
  }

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
    sessionId: session.id,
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


export const downloadFileHandler = (req: Request, res: Response) => {
  const session = getSession();

  if (!session) {
    res.status(403).json({
      success: false,
      message: 'No active sharing session',
    });
    return;
  }

  const id = req.params.id;

  if (typeof id !== 'string') {
    res.status(400).json({
      success: false,
      message: 'Invalid file ID',
    });
    return;   
  }

  const file = getFileById(id);

  if (!file || file.sessionId !== session.id) {
    res.status(404).json({
      success: false,
      message: 'File not found in the active session',
    });
    return;
  }

  res.download(
    file.filePath,
    path.basename(file.originalName)
  );
};
