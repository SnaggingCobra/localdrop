
import type { Request, Response } from 'express';
import { deleteFilesBySessionId } from '../services/file.service.js';

import {
  createSession,
  joinSessionByCode,
  getSessionAccess,
  endSession,
} from '../services/session.service.js';

const getToken = (req: Request): string | null => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    return null;
  }

  return authorization.slice(7);
};

export const createSessionHandler = (_req: Request, res: Response) => {
  const { session, token } = createSession();

  res.status(201).json({
    success: true,
    message: 'Sharing session created successfully',
    session,
    token,
    role: 'sender',
  });
};

export const joinSessionHandler = (req: Request, res: Response) => {
  const { code } = req.body;

  if (!code || typeof code !== 'string') {
    res.status(400).json({
      success: false,
      message: 'A valid sharing code is required',
    });
    return;
  }

  const result = joinSessionByCode(code);

  if (!result) {
    res.status(404).json({
      success: false,
      message: 'Invalid or expired sharing code',
    });
    return;
  }

  res.status(200).json({
    success: true,
    message: 'Joined sharing session successfully',
    session: result.session,
    token: result.token,
    role: 'receiver',
  });
};

export const getSessionHandler = (req: Request, res: Response) => {
  const token = getToken(req);

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Authentication token required',
    });
    return;
  }

  const access = getSessionAccess(token);

  if (!access) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired session token',
    });
    return;
  }

  res.status(200).json({
    success: true,
    session: access.session,
    role: access.role,
  });
};

export const endSessionHandler = (req: Request, res: Response) => {
  const token = getToken(req);

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Authentication token required',
    });
    return;
  }

  const session = endSession(token);

  if (!session) {
    res.status(403).json({
      success: false,
      message: 'Only the sender can end this session',
    });
    return;
  }

  deleteFilesBySessionId(session.id);

  res.status(200).json({
    success: true,
    message: 'Sharing session ended and its files deleted successfully',
  });
};
