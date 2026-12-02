import { api } from '../api';
import { useAuth } from '../auth/useAuth';
import { KillSessionBtn } from '../components/auth/KillSessionBtn';

export function Chats() {
  const { user } = useAuth();

  return (
    <>
      <i>Welcome! {user?.username}</i>
      <KillSessionBtn authApi={api.auth} />
      <h1>Your Chats</h1>
    </>
  );
}
