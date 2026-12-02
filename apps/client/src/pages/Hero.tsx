import { api } from '../api';
import { LoginForm } from '../components/auth/LoginForm';

export function Hero() {
  return (
    <section>
      <h1>Ephemera</h1>
      <p>
        Unlike traditional messaging platforms, Ephemera does not require personal information to
        create an account. Users and conversations are designed to exist only for a limited amount
        of time defined by the creator. Once that lifetime expires, all related data is permanently
        deleted.
      </p>
      <q>Nothing in Ephemera is meant to outlive its purpose...</q>
      <LoginForm authApi={api.auth} />
    </section>
  );
}
