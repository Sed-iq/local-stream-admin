import { useCallback, useRef, useState } from 'react';
import { ToastContext } from '../toast.js';
import { CheckIcon, CloseIcon } from './Icons.jsx';

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const id = useRef(0);

  const dismiss = useCallback((tid) => setToasts((t) => t.filter((x) => x.id !== tid)), []);
  const push = useCallback(
    (text, kind = 'ok') => {
      const tid = ++id.current;
      setToasts((t) => [...t.slice(-3), { id: tid, text, kind }]);
      setTimeout(() => dismiss(tid), kind === 'error' ? 6000 : 3500);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`}>
            {t.kind === 'error' ? <CloseIcon size={16} /> : <CheckIcon size={16} />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
