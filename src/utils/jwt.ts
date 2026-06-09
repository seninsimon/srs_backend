import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export const generateAccessToken = (userId: string): string => {
  return jwt.sign({ userId }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.ACCESS_TOKEN_EXPIRY,
  });
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRY,
  });
};

export const generateJoinToken = (sessionId: string): string => {
  return jwt.sign({ sessionId, role: 'client' }, env.JWT_JOIN_SECRET, {
    expiresIn: env.JOIN_TOKEN_EXPIRY,
  });
};

export const verifyJoinToken = (token: string): any => {
  try {
    return jwt.verify(token, env.JWT_JOIN_SECRET);
  } catch (error) {
    return null;
  }
};

export const verifyRefreshToken = (token: string): any => {
  try {
    return jwt.verify(token, env.JWT_REFRESH_SECRET);
  } catch (error) {
    return null;
  }
};