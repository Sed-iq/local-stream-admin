import { useEffect, useRef, useState } from 'react';
import { formatTime } from '../format.js';

const KEY_STEP_MS = 10_000;
const PAGE_STEP_MS = 60_000;
const KEY_COMMIT_MS = 500;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Draggable seek bar. Shows `positionMs` until the user drags (or uses the
 * arrow keys); the chosen position is sent once, through `onSeek`, when the
 * pointer is released (keys: shortly after the last press). `onScrub` gets the
 * position being dragged to, or null when the drag ends.
 */
export default function SeekBar({ positionMs, durationMs, disabled, onSeek, onScrub }) {
  const trackRef = useRef(null);
  const keyTimer = useRef(null);
  const [drag, setDragState] = useState(null); // ms while scrubbing, else null
  const [hover, setHover] = useState(null); // ms under the cursor, else null
  const dragging = useRef(false);

  useEffect(() => () => clearTimeout(keyTimer.current), []);

  const setDrag = (ms) => {
    setDragState(ms);
    onScrub?.(ms);
  };

  const canSeek = !disabled && durationMs > 0;
  const shown = drag ?? positionMs;
  const pct = durationMs > 0 ? clamp((shown / durationMs) * 100, 0, 100) : 0;

  const msAt = (clientX) => {
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.round(clamp((clientX - rect.left) / rect.width, 0, 1) * durationMs);
  };

  const onPointerDown = (e) => {
    if (!canSeek || e.button !== 0) return;
    e.preventDefault();
    clearTimeout(keyTimer.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ focusVisible: false, preventScroll: true });
    dragging.current = true;
    setDrag(msAt(e.clientX));
  };

  const onPointerMove = (e) => {
    if (!canSeek) return;
    const ms = msAt(e.clientX);
    if (dragging.current) setDrag(ms);
    else if (e.pointerType === 'mouse') setHover(ms);
  };

  const finish = (e, commit) => {
    if (!dragging.current) return;
    dragging.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    const target = commit ? msAt(e.clientX) : null;
    setDrag(null);
    if (target != null) onSeek(target);
  };

  const onKeyDown = (e) => {
    if (!canSeek) return;
    const base = drag ?? positionMs;
    let next;
    switch (e.key) {
      case 'ArrowLeft': case 'ArrowDown': next = base - KEY_STEP_MS; break;
      case 'ArrowRight': case 'ArrowUp': next = base + KEY_STEP_MS; break;
      case 'PageDown': next = base - PAGE_STEP_MS; break;
      case 'PageUp': next = base + PAGE_STEP_MS; break;
      case 'Home': next = 0; break;
      case 'End': next = durationMs; break;
      default: return;
    }
    e.preventDefault();
    next = Math.round(clamp(next, 0, durationMs));
    setDrag(next);
    clearTimeout(keyTimer.current);
    keyTimer.current = setTimeout(() => {
      setDrag(null);
      onSeek(next);
    }, KEY_COMMIT_MS);
  };

  const tip = drag ?? hover;
  const tipPct = durationMs > 0 && tip != null ? clamp((tip / durationMs) * 100, 0, 100) : 0;

  return (
    <div
      ref={trackRef}
      className={`seek${canSeek ? '' : ' seek-disabled'}${drag != null ? ' seek-dragging' : ''}`}
      role="slider"
      tabIndex={canSeek ? 0 : -1}
      aria-label="Playback position"
      aria-valuemin={0}
      aria-valuemax={Math.round((durationMs || 0) / 1000)}
      aria-valuenow={Math.round((shown || 0) / 1000)}
      aria-valuetext={`${formatTime(shown)} of ${formatTime(durationMs)}`}
      aria-disabled={!canSeek}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => finish(e, true)}
      onPointerCancel={(e) => finish(e, false)}
      onPointerLeave={() => setHover(null)}
      onKeyDown={onKeyDown}
    >
      <div className="seek-track">
        {hover != null && drag == null && <div className="seek-hover" style={{ width: `${tipPct}%` }} />}
        <div className="seek-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="seek-thumb" style={{ left: `${pct}%` }} />
      {tip != null && (
        <div className="seek-tip num" style={{ left: `${tipPct}%` }}>{formatTime(tip)}</div>
      )}
    </div>
  );
}
