
import type { Request, Response, NextFunction } from 'express';
import { getSessionAccess } from '../services/session.service.js';

export const authenticateSession = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Authentication token required',
    });
    return;
  }

  const token = authorization.slice(7);
  const access = getSessionAccess(token);

  if (!access) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired session token',
    });
    return;
  }

  res.locals.sessionAccess = access;
  next();
};

export const requireSender = (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  if (res.locals.sessionAccess.role !== 'sender') {
    res.status(403).json({
      success: false,
      message: 'Only the sender can upload files',
    });
    return;
  }

  next();
};

export const requireReceiver = (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  if (res.locals.sessionAccess.role !== 'receiver') {
    res.status(403).json({
      success: false,
      message: 'Only receivers can view or download files',
    });
    return;
  }

  next();
};
