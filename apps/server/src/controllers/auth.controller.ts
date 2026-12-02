import {
  RegisterSchema,
  type AuthResponseType,
  type GetSessionResponseType,
  type KillSessionResponseType,
} from '@ephemera/schemas';
import type { UserService } from '../services/user.service.js';
import type { Request, Response } from '../types/express.js';
import { createJWT } from '../utils/jwtUtils.js';
import { calcExpiration, getAuthenticatedUser, validateData } from '../utils/utils.js';

export interface AuthController {
  auth(req: Request, res: Response<AuthResponseType>): Promise<void>;
  killSession(req: Request, res: Response<KillSessionResponseType>): Promise<void>;
  session(req: Request, res: Response<GetSessionResponseType>): Promise<void>;
}

export function createAuthController(userService: UserService): AuthController {
  return {
    async auth(req, res) {
      const data = validateData(RegisterSchema, req.body);

      const user = await userService.create(data.username);

      const token = createJWT(user.id, data.ttl);
      const expiresIn = await userService.updateExpiration(user.id, token);

      const expirationInMs = calcExpiration(expiresIn);

      res
        .status(200)
        .cookie('authToken', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          maxAge: expirationInMs,
        })
        .json({
          message: 'User Created and authenticated',
        });
    },

    async killSession(req, res) {
      const user = getAuthenticatedUser(req);

      const delUser = await userService.delete(user.id);

      res
        .status(200)
        .clearCookie('authToken', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'none',
        })
        .json({
          message: `User ${delUser.username} has expired`,
        });
    },

    async session(req, res) {
      const user = getAuthenticatedUser(req);

      res.status(200).json({
        message: 'retrieved session successfully',
        user: user,
      });
    },
  };
}
