import { z } from 'zod';

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

export const createUserSchema = z.object({
  body: z.object({
    username: z.string().min(3).max(50),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['super_admin', 'host']).optional(),
  }),
});

export const updateUserSchema = z.object({
  params: z.object({
    id: z.string(),
  }),
  body: z.object({
    username: z.string().min(3).max(50).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    role: z.enum(['super_admin', 'host']).optional(),
  }),
});

export const createSessionSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200),
    description: z.string().optional(),
    assignedHost: z.string().optional(),
  }),
});

export const assignHostSchema = z.object({
  params: z.object({
    id: z.string(),
  }),
  body: z.object({
    hostId: z.string(),
  }),
});

export const createFlagSchema = z.object({
  body: z.object({
    sessionId: z.string(),
    clientId: z.string().optional(),
    description: z.string().min(1),
    timestamp: z.string().datetime(),
  }),
});