import type { Request, Response } from "express";
import { deleteFilesBySessionId } from "../services/file.service.js";

import {
    createSession,
    getSession,
    getSessionByCode,
    endSession,
} from '../services/session.service.js';

export const createSessionHandler = (_req: Request, res: Response) => {
    const session = createSession();

    res.status(201).json({
        success: true,
        message: 'Sharing session created Successfully',
        session,
    });
};

export const getSessionHandler = (_req: Request, res: Response ) => {
    const session = getSession();

    if (!session) {
        res.status(401).json({
            success: false,
            message: 'No active sharing session',

        });
        return;

    }


    res.status(200).json({
        success: true,
        session,

    });

};



export const endSessionHandler = (_req: Request, res: Response) => {
  const session = getSession();

  if (!session) {
    res.status(404).json({
      success: false,
      message: 'No active sharing session to end',
    });
    return;
  }

  deleteFilesBySessionId(session.id);
  endSession();

  res.status(200).json({
    success: true,
    message: 'Sharing session ended and its files deleted successfully',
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

    const session = getSessionByCode(code);
    if (!session) {
        res.status(404).json({
            success: false,
            message: 'Invalid or Expired sharing Code',

        });
        return;
    }

    res.status(200).json({
        success: true,
        message: 'Joined Sharing session ',
        session,
    });
};
