import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import Lottie from '../lottie/Lottie';
import { toast as toastAnimation } from '../lottie/animations';

type Kind = 'success' | 'error';
type ShowToast = (title: string, message: string, kind?: Kind) => void;

const ToastContext = createContext<ShowToast>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState({ id: 0, title: '', message: '', kind: 'success' as Kind });
  const [visible, setVisible] = useState(false);

  const show = useCallback<ShowToast>((title, message, kind = 'success') => {
    setToast((t) => ({ id: t.id + 1, title, message, kind }));
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!toast.id) return;
    const timer = setTimeout(() => setVisible(false), toast.kind === 'error' ? 5000 : 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div className={visible ? 'toast show' : 'toast'} role="status" aria-live="polite">
        {toast.id > 0 && (toast.kind === 'error'
          ? <span className="bad-ic" aria-hidden="true">!</span>
          : <Lottie key={toast.id} create={toastAnimation} />)}
        <div><b>{toast.title}</b><small>{toast.message}</small></div>
      </div>
    </ToastContext>
  );
}
