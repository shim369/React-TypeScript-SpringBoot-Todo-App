import { Navigate, Outlet, useLocation } from 'react-router';
import { ErrorState, LoadingState } from '../components/ListStates';
import { useAuth } from './AuthContext';

function Pending() {
  const { status, reload } = useAuth();
  return <div className="card">{status === 'error' ? <ErrorState onRetry={reload} /> : <LoadingState />}</div>;
}

/** Pages for logged-in users. Others go to the login page and come back afterwards. */
export function RequireAuth() {
  const { status, username } = useAuth();
  const { pathname } = useLocation();
  if (status !== 'ready') return <Pending />;
  return username ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname }} />;
}

/** Login and register pages */
export function GuestOnly() {
  const { status, username } = useAuth();
  const { state } = useLocation();
  if (status !== 'ready') return <Pending />;
  return username ? <Navigate to={state?.from ?? '/'} replace /> : <Outlet />;
}
