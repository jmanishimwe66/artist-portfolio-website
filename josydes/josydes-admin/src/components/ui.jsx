import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

/* ---------- Icons ---------- */
const ICONS = {
  home: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1v-9z',
  users: 'M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 20v-1.5a4 4 0 0 0-3-3.9M15.5 4.2a3.5 3.5 0 0 1 0 6.6',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5a1 1 0 1 0 0-.01',
  cart: 'M3 4h2l2.4 10.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6M10 20a1 1 0 1 0 0-.01M18 20a1 1 0 1 0 0-.01',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15h6',
  chat: 'M4 5h16v11H9l-5 4z',
  tag: 'M4 12l8-8h7v7l-8 8zM15.5 8.5a1 1 0 1 0 0-.01',
  coin: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v10M14.8 9.6c0-1-1.2-1.7-2.8-1.7s-2.8.7-2.8 1.7 1.2 1.5 2.8 1.9 2.8.9 2.8 2-1.2 1.7-2.8 1.7-2.8-.7-2.8-1.7',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  eye: 'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  reply: 'M10 8V5l-7 6 7 6v-3h3a6 6 0 0 1 6 6v1a8 8 0 0 0-8-8z',
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4',
  trash: 'M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  upload: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  logout: 'M9 4H5v16h4M15 8l4 4-4 4M19 12H9',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  swap: 'M7 7h11l-3-3M17 17H6l3 3',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0',
  whatsapp: 'M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3zm-2.4 4.6c.2 0 .4 0 .6.4l.7 1.6c.1.2 0 .4-.1.5l-.5.6c-.1.2-.2.3 0 .6a6 6 0 0 0 2.7 2.3c.3.1.4 0 .6-.1l.6-.7c.2-.2.3-.2.5-.1l1.5.7c.2.1.4.2.4.5 0 .9-.7 1.8-1.6 1.9-2.4.2-5.3-1.9-6.1-4.9-.2-.8 0-1.6.4-2.2.2-.3.4-.4.6-.4z',
  pause: 'M9 5v14M15 5v14',
  play: 'M8 5l11 7-11 7z',
};

export function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name] || ICONS.file} />
    </svg>
  );
}

/* ---------- Toasts ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, kind = 'ok') => {
    const id = Math.random();
    setItems((p) => [...p, { id, message, kind }]);
    setTimeout(() => setItems((p) => p.filter((t) => t.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={'toast ' + t.kind}><Icon name={t.kind === 'ok' ? 'check' : 'close'} size={16} />{t.message}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Modal ---------- */
export function Modal({ title, onClose, children, footer, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    const first = ref.current && ref.current.querySelector('input, select, textarea, button.btn');
    first && first.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.classList.remove('no-scroll'); };
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Confirm({ title, message, confirmLabel = 'Delete', busy, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirmLabel}</button>
      </>}>
      <p className="mb-0">{message}</p>
    </Modal>
  );
}

/* ---------- Small bits ---------- */
export function Field({ id, label, error, hint, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <div className="hint">{hint}</div>}
      {error && <div className="error" role="alert">{error}</div>}
    </div>
  );
}

export function Avatar({ user, size = 40 }) {
  const initials = String(user.name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  return user.avatar
    ? <img className="avatar" src={user.avatar} alt="" style={{ width: size, height: size }} />
    : <span className="avatar initials" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">{initials}</span>;
}

export const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const priceRwf = (price) => (price && typeof price === 'object' ? Number(price.rwf || 0) : Number(price || 0));
export const fmtMoney = (n, symbol = 'FRw') => {
  const val = priceRwf(n);
  if (symbol === 'FRw' || symbol === 'RWF') {
    return 'FRw ' + Math.round(val).toLocaleString('en-US');
  }
  return symbol + val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const PILLS = {
  pending: 'warn', new: 'warn', unpaid: 'warn', low: 'warn',
  paid: 'ok', confirmed: 'ok', completed: 'ok', active: 'ok', delivered: 'ok', replied: 'ok', yes: 'ok',
  shipped: 'info', read: 'info', in_transit: 'info',
  sent: 'ok', ready: 'ok', failed: 'bad',
  cancelled: 'bad', suspended: 'bad', refunded: 'bad', archived: 'muted', no: 'muted', draft: 'muted',
  skipped: 'muted', not_requested: 'muted', pending_send: 'warn',
};
export function Status({ value }) {
  const key = String(value || '').toLowerCase();
  return <span className={'pill ' + (PILLS[key] || 'muted')}>{key.replace(/_/g, ' ')}</span>;
}

/* Placeholder used when a product or picture has no image yet */
export function Pic({ src, alt, name }) {
  if (src) return <img src={src} alt={alt || ''} loading="lazy" />;
  return <div className="no-pic" aria-hidden="true"><span>{(name || 'J').slice(0, 1).toUpperCase()}</span><small>No picture</small></div>;
}

export function PageHead({ title, sub, children }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      <div className="page-actions">{children}</div>
    </div>
  );
}

/* Shown when the backend has not sent any records yet */
export function Empty({ icon = 'file', title, children, action }) {
  return (
    <div className="card empty">
      <span className="empty-icon"><Icon name={icon} size={24} /></span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function LoadError({ message }) {
  return (
    <div className="alert" role="alert">
      {message || 'Something went wrong.'} Check the backend connection and reload the page.
    </div>
  );
}
