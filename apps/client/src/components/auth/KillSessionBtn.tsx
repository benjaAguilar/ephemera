import { useNavigate } from 'react-router';
import type { AuthApi } from '../../api/auth.api';
import { ApiError } from '../../utils/customError';

interface KillSessionBtn {
  authApi: AuthApi;
}

export function KillSessionBtn({ authApi }: KillSessionBtn) {
  const nav = useNavigate();

  async function killSession() {
    try {
      await authApi.killSession();
      nav('/');
    } catch (err) {
      if (err instanceof ApiError) {
        alert(err.message);
        return;
      }

      alert('Internal Server Error');
    }
  }

  return <button onClick={killSession}>Kill Session</button>;
}
