import { Request, Response } from 'express';
import { Flag } from '../models/Flag';
import { Session } from '../models/Session';
import { AppError } from '../middleware/errorHandler';

export const createFlag = async (req: any, res: Response) => {
  const { sessionId, clientId, description, timestamp } = req.body;
  
  const session = await Session.findById(sessionId);
  if (!session) {
    throw new AppError('Session not found', 404);
  }
  
  const flag = await Flag.create({
    sessionId,
    clientId,
    createdBy: req.user.id,
    type: 'manual',
    description,
    timestamp: new Date(timestamp),
  });
  
  const populatedFlag = await flag.populate('createdBy', 'username');
  
  res.status(201).json(populatedFlag);
};

export const getSessionFlags = async (req: Request, res: Response) => {
  const { sessionId } = req.params;
  
  const flags = await Flag.find({ sessionId })
    .populate('clientId', 'displayName')
    .populate('createdBy', 'username')
    .sort({ timestamp: -1 });
  
  res.json(flags);
};