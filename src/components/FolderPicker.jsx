import { useEffect, useState } from 'react';
import { listFs, putConfig, errorText } from '../api.js';
import { ChevronIcon, CloseIcon, FolderIcon, UpIcon } from './Icons.jsx';

function crumbs(path) {
  const parts = path.split('/').filter(Boolean);
  const out = [{ label: '/', path: '/' }];
  let acc = '';
  for (const p of parts) {
    acc += `/${p}`;
    out.push({ label: p, path: acc });
  }
  return out;
}

export default function FolderPicker({ initial, onClose, onSaved }) {
  const [res, setRes] = useState({ key: null, data: null, error: null });
  const [saveError, setSaveError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState(initial || undefined);
  const loading = res.key !== (target ?? '');
  const data = res.data;
  const listError = res.error;

  useEffect(() => {
    let cancelled = false;
    const key = target ?? '';
    listFs(target)
      .then((d) => !cancelled && setRes({ key, data: d, error: null }))
      .catch((e) => !cancelled && setRes((r) => ({ key, data: r.data, error: errorText(e) })));
    return () => {
      cancelled = true;
    };
  }, [target]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const choose = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      onSaved(await putConfig({ mediaRoot: data.path }));
    } catch (e) {
      setSaveError(e.code === 'bad_dir' ? `Cannot use this folder: ${e.message === 'bad_dir' ? 'it is missing or not readable.' : e.message}` : errorText(e));
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Choose library folder">
        <div className="modal-head">
          <h2>Choose library folder</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><CloseIcon size={18} /></button>
        </div>

        <div className="picker-bar">
          <button className="btn btn-icon" disabled={!data?.parent || loading} onClick={() => setTarget(data.parent)} title="Up one level" aria-label="Up one level">
            <UpIcon size={18} />
          </button>
          <nav className="crumbs" aria-label="Path">
            {data && crumbs(data.path).map((c, i, arr) => (
              <span key={c.path} className="crumb-wrap">
                {i > 0 && <ChevronIcon size={12} className="crumb-sep" />}
                <button className="crumb" disabled={i === arr.length - 1} onClick={() => setTarget(c.path)}>{c.label}</button>
              </span>
            ))}
          </nav>
        </div>

        <div className="picker-list">
          {loading && !data && <div className="empty small">Loading…</div>}
          {listError && (
            <div className="banner banner-error">
              {listError} <button className="btn btn-sm" onClick={() => setTarget(undefined)}>Go to home folder</button>
            </div>
          )}
          {data && data.dirs.length === 0 && !listError && <div className="empty small">No subfolders here.</div>}
          {data?.dirs.map((d) => (
            <button key={d.path} className="picker-row" onClick={() => setTarget(d.path)}>
              <FolderIcon size={18} />
              <span className="truncate">{d.name}</span>
              <ChevronIcon size={14} className="row-chev" />
            </button>
          ))}
        </div>

        {saveError && <div className="banner banner-error" role="alert">{saveError}</div>}

        <div className="modal-foot">
          <code className="path truncate" title={data?.path}>{data?.path ?? ''}</code>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!data || saving} onClick={choose}>
            {saving ? 'Saving…' : 'Use this folder'}
          </button>
        </div>
      </div>
    </div>
  );
}
