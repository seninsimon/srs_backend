import { Request, Response } from 'express';
import { User } from '../models/User';
import { AppError } from '../middleware/errorHandler';

export const getUsers = async (req: Request, res: Response) => {
  const users = await User.find().select('-password');
  res.json(users);
};

export const createUser = async (req: Request, res: Response) => {
  const { username, email, password, role } = req.body;

  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    throw new AppError(
      'User with this email or username already exists',
      400
    );
  }

  const user = await User.create({
    username,
    email,
    password,
    role: role || 'host',
  });

  const { password: _, ...userResponse } = user.toObject();

  res.status(201).json(userResponse);
};

export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;

  // Prevent password updates through this endpoint
  const { password, ...updates } = req.body;

  const user = await User.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).select('-password');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json(user);
};

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;

  const user = await User.findByIdAndDelete(id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.status(204).send();
};