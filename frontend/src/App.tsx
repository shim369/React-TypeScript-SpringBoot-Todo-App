import AppBarNav from './components/AppBarNav';
import { ToastProvider } from './components/Toast';
import MyRouter from './router/index';

export default function App() {
  return (
    <ToastProvider>
      <AppBarNav />
      <main className="wrap">
        <MyRouter />
      </main>
      <footer className="foot">React SpringBoot Todo App</footer>
    </ToastProvider>
  );
}
