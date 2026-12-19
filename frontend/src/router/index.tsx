import { Route, Routes } from 'react-router';
import { GuestOnly, RequireAuth } from '../auth/guards';
import Auth from '../pages/Auth';
import NotFound from '../pages/NotFound';
import TaskList from '../pages/Task';
import TaskEdit from '../pages/TaskEdit';

export default function MyRouter() {
  return (
    <Routes>
      <Route element={<RequireAuth />}>
        <Route path="/" element={<TaskList />} />
        <Route path="/tasks/:id/edit" element={<TaskEdit />} />
      </Route>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<Auth key="login" mode="login" />} />
        <Route path="/register" element={<Auth key="register" mode="register" />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
