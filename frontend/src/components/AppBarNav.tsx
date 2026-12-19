import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import Lottie from '../lottie/Lottie';
import { logo } from '../lottie/animations';
import { useToast } from './Toast';

export default function AppBarNav() {
  const { username, logout } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    setBusy(true);
    try {
      await logout();
    } catch {
      toast('Still logged in', 'Logging out failed. Please try again.', 'error');
    }
    setBusy(false);
  };

  return (
    <header className="bar">
      <Lottie className="logo" create={logo} />
      <h1>React SpringBoot Todo App</h1>
      <div className="sp" />
      {username ? (
        <>
          <span className="chip user" title={username}>{username}</span>
          <button className="logout" type="button" onClick={handleLogout} disabled={busy}>Log out</button>
        </>
      ) : (
        <>
          <span className="chip">React</span>
          <span className="chip">TypeScript</span>
          <span className="chip">Spring Boot</span>
        </>
      )}
    </header>
  );
}
