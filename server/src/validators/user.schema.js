import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  }).strict(),
});

export const listUsersSchema = z.object({
  query: z.object({}).strict(),
});