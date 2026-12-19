import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { hasStatus } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import Field from '../components/Field';
import { LockIcon, UserIcon } from '../components/Icons';
import Lottie from '../lottie/Lottie';
import { hero } from '../lottie/animations';

interface Errors {
  username?: string;
  password?: string;
  form?: string;
}

// Same rules as AuthController.java
function validateNew(username: string, password: string): Errors {
  const errors: Errors = {};
  if (!/^[A-Za-z0-9_-]{3,30}$/.test(username)) errors.username = 'Use 3 to 30 letters, numbers, "-" or "_".';
  if (password.length < 10 || password.length > 64) errors.password = 'Use 10 to 64 characters.';
  else if (!/^[ -~]+$/.test(password)) errors.password = 'Use only half-width letters, numbers and symbols.';
  return errors;
}

function validateLogin(username: string, password: string): Errors {
  const errors: Errors = {};
  if (!username) errors.username = 'Username is required!';
  if (!password) errors.password = 'Password is required!';
  return errors;
}

function failure(error: unknown): Errors {
  if (hasStatus(error, 401)) return { form: 'Wrong username or password.' };
  if (hasStatus(error, 409)) return { username: 'This username is already taken.' };
  if (hasStatus(error, 429)) return { form: 'Too many failed attempts. Please try again in 15 minutes.' };
  return { form: 'Something went wrong. Please try again.' };
}

export default function Auth({ mode }: { mode: 'login' | 'register' }) {
  const auth = useAuth();
  const { state } = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const isNew = mode === 'register';

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const name = username.trim();
    const found = isNew ? validateNew(name, password) : validateLogin(name, password);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await auth[mode]({ username: name, password }); // GuestOnly then leaves this page
    } catch (error) {
      setErrors(failure(error));
      setBusy(false);
    }
  };

  return (
    <section className="view">
      <div className="edit-grid">
        <div className="card" style={{ padding: 34 }}>
          <h2><span className="ic"><UserIcon blue /></span>{isNew ? 'Create account' : 'Log in'}</h2>
          <div className="sub">{isNew ? 'Your tasks are only visible to you.' : 'Welcome back. Your tasks are waiting.'}</div>
          <form noValidate onSubmit={handleSubmit}>
            <Field label="Username" icon={<UserIcon />} name="username" autoComplete="username" autoCapitalize="none"
              spellCheck={false} maxLength={30} value={username} error={errors.username}
              onChange={(v) => { setUsername(v); setErrors({}); }} />
            <Field label="Password" icon={<LockIcon />} name="password" type="password" maxLength={64}
              autoComplete={isNew ? 'new-password' : 'current-password'} value={password} error={errors.password}
              onChange={(v) => { setPassword(v); setErrors({}); }} />
            {errors.form && <div className="err form-err" role="alert">{errors.form}</div>}
            <button className="btn" type="submit" disabled={busy}>{isNew ? 'Create account' : 'Log in'}</button>
          </form>
          <p className="switch">
            {isNew ? 'Already have an account? ' : 'New here? '}
            <Link to={isNew ? '/login' : '/register'} state={state}>{isNew ? 'Log in' : 'Create an account'}</Link>
          </p>
        </div>
        <div className="card edit-side">
          <Lottie create={hero} loop />
          <b>Keep every task in one place</b>
          <small>Save a title and a link, find it when you need it</small>
        </div>
      </div>
    </section>
  );
}
