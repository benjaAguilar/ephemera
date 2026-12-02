import z from 'zod';
import { CurrentUserSchema } from './currentUser.schema';

export const AuthResponseSchema = z.object({
  message: z.string(),
});

export const KillSessionResponseSchema = z.object({
  message: z.string(),
});

export const GetSessionResponseSchema = z.object({
  message: z.string(),
  user: CurrentUserSchema,
});

export type AuthResponseType = z.infer<typeof AuthResponseSchema>;
export type KillSessionResponseType = z.infer<typeof KillSessionResponseSchema>;
export type GetSessionResponseType = z.infer<typeof GetSessionResponseSchema>;
