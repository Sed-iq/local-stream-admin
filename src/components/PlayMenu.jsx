import { useEffect, useRef, useState } from 'react';
import { ChevronIcon, PlayIcon, PhoneIcon, TvIcon } from './Icons.jsx';

/** "Play on…" action. One device: one-click. Several: popover list. None: disabled. */
export default function PlayMenu({ clients, onPlay }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (clients.length === 0) {
    return (
      <button className="btn btn-sm" disabled title="No devices connected">
        <PlayIcon size={14} /> Play on…
      </button>
    );
  }
  if (clients.length === 1) {
    const c = clients[0];
    return (
      <button className="btn btn-sm btn-primary play-one" onClick={() => onPlay(c)} title={`Play on ${c.name}`}>
        <PlayIcon size={14} /> <span className="truncate">Play on {c.name}</span>
      </button>
    );
  }
  return (
    <div className="menu-wrap" ref={ref}>
      <button className="btn btn-sm btn-primary" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <PlayIcon size={14} /> Play on… <ChevronIcon size={14} />
      </button>
      {open && (
        <div className="menu" role="menu">
          {clients.map((c) => (
            <button
              key={c.id}
              role="menuitem"
              className="menu-item"
              onClick={() => {
                setOpen(false);
                onPlay(c);
              }}
            >
              {c.platform === 'tv' ? <TvIcon size={16} /> : <PhoneIcon size={16} />}
              <span className="truncate">{c.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
