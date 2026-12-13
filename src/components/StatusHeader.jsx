import { useEffect, useRef, useState } from 'react';
import { putConfig, errorText } from '../api.js';
import { useToast } from '../toast.js';
import { EditIcon, WifiIcon } from './Icons.jsx';

function ServerName({ name, onSaved }) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);

  useEffect(() => {
    if (editing) input.current?.select();
  }, [editing]);

  const save = async () => {
    const v = value.trim();
    if (!v || v === name) {
      setEditing(false);
      return;
    }
    setBusy(true);
    try {
      onSaved(await putConfig({ serverName: v }));
      toast('Server name updated');
      setEditing(false);
    } catch (e) {
      toast(errorText(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (!editing) {
    return (
      <h1 className="server-name">
        <span className="truncate">{name}</span>
        <button
          className="icon-btn"
          title="Rename server"
          aria-label="Rename server"
          onClick={() => {
            setValue(name);
            setEditing(true);
          }}
        >
          <EditIcon size={16} />
        </button>
      </h1>
    );
  }
  return (
    <form
      className="name-edit"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <input
        ref={input}
        className="input"
        value={value}
        maxLength={60}
        disabled={busy}
        aria-label="Server name"
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
      />
      <button className="btn btn-primary" disabled={busy || !value.trim()}>Save</button>
      <button type="button" className="btn" onClick={() => setEditing(false)}>Cancel</button>
    </form>
  );
}

export default function StatusHeader({ state, error, wsConnected, onState }) {
  const lib = state?.library;
  const port = location.port || '8787';
  const addrs = state?.addresses ?? [];
  const offline = !state && error;

  return (
    <header className="header">
      <div className="header-main">
        <div className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
        </div>
        <div className="header-title">
          <div className="eyebrow">LocalStream admin</div>
          {state ? <ServerName name={state.config.serverName} onSaved={onState} /> : <h1 className="server-name muted">Connecting…</h1>}
        </div>
        <div className={`live ${wsConnected ? 'live-on' : state ? 'live-poll' : 'live-off'}`} title={wsConnected ? 'Live connection' : 'Live connection lost, polling every 2 s'}>
          <span className="dot" />
          {wsConnected ? 'Live' : state ? 'Polling' : offline ? 'Offline' : 'Connecting'}
        </div>
      </div>

      {offline && (
        <div className="banner banner-error">Cannot reach the LocalStream server. Retrying every 2 seconds…</div>
      )}

      {state && (
        <dl className="facts">
          <div className="fact fact-wide">
            <dt><WifiIcon size={14} /> Connect to</dt>
            <dd>
              {addrs.length === 0 ? (
                <span className="muted">No LAN address found</span>
              ) : (
                addrs.map((a) => (
                  <code key={a} className="chip chip-accent">{a}:{port}</code>
                ))
              )}
            </dd>
          </div>
          <div className="fact fact-wide">
            <dt>Media root</dt>
            <dd>{state.config.mediaRoot ? <code className="path truncate" title={state.config.mediaRoot}>{state.config.mediaRoot}</code> : <span className="muted">Not set</span>}</dd>
          </div>
          <div className="fact">
            <dt>Videos</dt>
            <dd className="num">
              {lib?.videoCount ?? 0}
              {lib?.indexing && <span className="spinner" title="Indexing…" aria-label="Indexing" />}
            </dd>
          </div>
          <div className="fact">
            <dt>Thumbnails pending</dt>
            <dd className="num">{lib?.thumbsPending ?? 0}</dd>
          </div>
        </dl>
      )}
    </header>
  );
}
