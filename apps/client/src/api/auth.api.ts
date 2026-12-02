import type {
  AuthResponseType,
  GetSessionResponseType,
  KillSessionResponseType,
  RegisterType,
} from '@ephemera/schemas';
import type { ApiClient } from './client';
import { ApiError } from '../utils/customError';

export interface AuthApi {
  getCurrentUser(): Promise<GetSessionResponseType['user'] | null>;
  createUser(username: string, ttl: RegisterType['ttl']): Promise<AuthResponseType>;
  killSession(): Promise<KillSessionResponseType>;
}

export function createAuthApi(api: ApiClient): AuthApi {
  return {
    async getCurrentUser() {
      try {
        const res = await api.get<GetSessionResponseType>('/api/auth/session');
        return res.user;
      } catch (error) {
        if (error instanceof ApiError && error.statusCode === 401) {
          return null;
        }

        throw error;
      }
    },

    async createUser(username, ttl) {
      return await api.post<AuthResponseType>('/api/auth', { username, ttl });
    },

    async killSession() {
      return await api.post<KillSessionResponseType>('/api/auth/kill');
    },
  };
}
