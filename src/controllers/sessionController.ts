import { Request, Response } from 'express';
import { Session } from '../models/Session';
import { Client } from '../models/Client';
import { User } from '../models/User';
import { generateJoinToken } from '../utils/jwt';
import { AppError } from '../middleware/errorHandler';

export const getSessions = async (req: any, res: Response) => {
  let query = {};
  
  // Hosts can only see sessions assigned to them
  if (req.user.role === 'host') {
    query = { assignedHost: req.user.id };
  }
  
  const sessions = await Session.find(query)
    .populate('createdBy', 'username email')
    .populate('assignedHost', 'username email')
    .sort({ createdAt: -1 });
  
  res.json(sessions);
};

export const createSession = async (req: any, res: Response) => {
  const { title, description, assignedHost } = req.body;
  
  const session = await Session.create({
    title,
    description,
    createdBy: req.user.id,
    assignedHost: assignedHost || null,
  });
  
  const populatedSession = await Session.findById(session.id)
    .populate('createdBy', 'username email')
    .populate('assignedHost', 'username email');
  
  res.status(201).json(populatedSession);
};

export const getSession = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  const session = await Session.findById(id)
    .populate('createdBy', 'username email')
    .populate('assignedHost', 'username email');
  
  if (!session) {
    throw new AppError('Session not found', 404);
  }
  
  res.json(session);
};

export const updateSession = async (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  
  const session = await Session.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  })
    .populate('createdBy', 'username email')
    .populate('assignedHost', 'username email');
  
  if (!session) {
    throw new AppError('Session not found', 404);
  }
  
  res.json(session);
};

export const deleteSession = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  const session = await Session.findByIdAndDelete(id);
  if (!session) {
    throw new AppError('Session not found', 404);
  }
  
  // Also delete associated clients
  await Client.deleteMany({ sessionId: id });
  
  res.status(204).send();
};

export const assignHost = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { hostId } = req.body;
  
  const host = await User.findById(hostId);
  if (!host || host.role !== 'host') {
    throw new AppError('Invalid host user', 400);
  }
  
  const session = await Session.findByIdAndUpdate(
    id,
    { assignedHost: hostId },
    { new: true }
  )
    .populate('createdBy', 'username email')
    .populate('assignedHost', 'username email');
  
  if (!session) {
    throw new AppError('Session not found', 404);
  }
  
  res.json(session);
};

export const generateJoinLink = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  const session = await Session.findById(id);
  if (!session) {
    throw new AppError('Session not found', 404);
  }
  
  const token = generateJoinToken(id as string);
  const joinUrl = `${process.env.CORS_ORIGIN || 'http://localhost:5173'}/join/${id}?token=${token}`;
  
  res.json({ joinUrl, token });
};

export const verifyJoin = async (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const { token } = req.query;
  
  // Token validation is handled by the route middleware
  const session = await Session.findById(sessionId);
  if (!session || session.status !== 'active') {
    throw new AppError('Session not found or inactive', 404);
  }
  
  res.json({
    sessionId: session.id,
    title: session.title,
    description: session.description,
  });
};