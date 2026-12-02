import { ApiError } from '../utils/customError';

export interface ApiClient {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
}

export function createApiClient(fetchFn: typeof fetch): ApiClient {
  return {
    async get(path) {
      const res = await fetchFn(path, {
        method: 'GET',
        credentials: 'include',
      });

      if (!res.ok) {
        const errRes = await res.json();
        throw new ApiError(
          res.status,
          errRes.message ? errRes.message : 'Error at ApiClient GET',
          errRes.details,
        );
      }

      return res.json();
    },

    async post(path, body) {
      const res = await fetchFn(path, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : null,
      });

      if (!res.ok) {
        const errRes = await res.json();
        throw new ApiError(
          res.status,
          errRes.message ? errRes.message : 'Error at ApiClient POST',
          errRes.details,
        );
      }

      return res.json();
    },
  };
}
