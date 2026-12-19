import { AuthProvider } from './auth/AuthContext';
import AppBarNav from './components/AppBarNav';
import { ToastProvider } from './components/Toast';
import MyRouter from './router/index';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppBarNav />
        <main className="wrap">
          <MyRouter />
        </main>
      </AuthProvider>
      <footer className="foot">React SpringBoot Todo App</footer>
    </ToastProvider>
  );
}
