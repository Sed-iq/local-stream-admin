import { useEffect, useState } from 'react';
import { control, errorText } from '../api.js';
import { formatClock, formatSince, formatTime } from '../format.js';
import { useToast } from '../toast.js';
import SeekBar from './SeekBar.jsx';
import Thumb from './Thumb.jsx';
import { Back30Icon, Fwd30Icon, PauseIcon, PhoneIcon, PlayIcon, StopIcon, TvIcon } from './Icons.jsx';

const STATE_LABEL = { playing: 'Playing', paused: 'Paused', buffering: 'Buffering' };
// After a seek, keep showing the target until the device reports a position
// near it (it reports every few seconds), so the bar doesn't jump back.
const SEEK_MATCH_MS = 10_000;
const SEEK_HOLD_MS = 8000;

function DeviceCard({ client, now }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [pendingSeek, setPendingSeek] = useState(null); // { path, target, at }
  const [scrubMs, setScrubMs] = useState(null);
  const np = client.nowPlaying;
  const Icon = client.platform === 'tv' ? TvIcon : PhoneIcon;

  useEffect(() => {
    if (!pendingSeek) return;
    const t = setTimeout(() => setPendingSeek(null), SEEK_HOLD_MS);
    return () => clearTimeout(t);
  }, [pendingSeek]);

  const seekHeld = !!(np && pendingSeek && pendingSeek.path === np.path
    && !(np.updatedAt > pendingSeek.at && Math.abs(np.positionMs - pendingSeek.target) < SEEK_MATCH_MS));
  const positionMs = seekHeld ? pendingSeek.target : np?.positionMs ?? 0;

  const send = async (action, positionMs) => {
    setBusy(true);
    try {
      await control(client.id, action, positionMs);
      return true;
    } catch (e) {
      toast(errorText(e), 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const seek = async (target) => {
    if (!np) return;
    const ms = Math.max(0, np.durationMs > 0 ? Math.min(np.durationMs, target) : target);
    const path = np.path;
    setPendingSeek({ path, target: ms, at: Date.now() });
    if (!(await send('seek', ms))) setPendingSeek(null);
  };

  const isPlaying = np?.state === 'playing';

  return (
    <article className="card device">
      <header className="device-head">
        <span className="device-icon"><Icon size={22} /></span>
        <div className="device-id">
          <h3 className="truncate" title={client.name}>{client.name}</h3>
          <p className="muted small">
            {client.platform === 'tv' ? 'TV' : 'Phone'} · {client.address} · since {formatClock(client.connectedAt)} ({formatSince(client.connectedAt, now)})
          </p>
        </div>
      </header>

      {np ? (
        <div className="np">
          <Thumb path={np.path} className="np-thumb" />
          <div className="np-body">
            <div className={`state-pill state-${np.state}`}>{STATE_LABEL[np.state] ?? np.state}</div>
            <p className="np-title" title={np.title}>{np.title}</p>
            <SeekBar positionMs={positionMs} durationMs={np.durationMs} onSeek={seek} onScrub={setScrubMs} />
            <p className="small num muted">{formatTime(scrubMs ?? positionMs)} / {formatTime(np.durationMs)}</p>
          </div>
        </div>
      ) : (
        <p className="idle muted">Idle · nothing playing</p>
      )}

      <div className="controls">
        <button className="btn btn-icon" disabled={busy || !np} onClick={() => seek(positionMs - 30000)} title="Back 30 seconds" aria-label="Back 30 seconds">
          <Back30Icon />
        </button>
        <button
          className="btn btn-icon btn-primary"
          disabled={busy || !np}
          onClick={() => send(isPlaying ? 'pause' : 'resume')}
          title={isPlaying ? 'Pause' : 'Resume'}
          aria-label={isPlaying ? 'Pause' : 'Resume'}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button
          className="btn btn-icon"
          disabled={busy || !np}
          onClick={() => seek(positionMs + 30000)}
          title="Forward 30 seconds"
          aria-label="Forward 30 seconds"
        >
          <Fwd30Icon />
        </button>
        <button className="btn btn-icon btn-danger" disabled={busy || !np} onClick={() => send('stop')} title="Stop" aria-label="Stop">
          <StopIcon />
        </button>
      </div>
    </article>
  );
}

export default function DevicesPanel({ state, error }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  const clients = state?.clients ?? [];
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Connected devices</h2>
        {state && <span className="count">{clients.length}</span>}
      </div>
      {!state ? (
        error ? <div className="empty">Waiting for the server…</div> : <div className="skeleton-row"><div className="skeleton" /><div className="skeleton" /></div>
      ) : clients.length === 0 ? (
        <div className="empty">
          <TvIcon size={32} />
          <p>No devices connected</p>
          <p className="muted small">Open the LocalStream app on a phone or TV on this Wi&#8209;Fi.</p>
        </div>
      ) : (
        <div className="device-grid">
          {clients.map((c) => <DeviceCard key={c.id} client={c} now={now} />)}
        </div>
      )}
    </section>
  );
}
