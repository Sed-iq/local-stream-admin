import { useCallback, useEffect, useRef, useState } from 'react';
import { getState } from './api.js';

const POLL_MS = 2000;
const RECONNECT_MS = [1000, 2000, 4000, 5000];

/**
 * Live admin state: WebSocket /ws/admin, with 2 s polling while the socket is down.
 * Returns { state, error, wsConnected, setState } (setState lets callers apply a
 * fresh state from e.g. PUT /api/admin/config immediately).
 */
export function useAdminState() {
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const wsUp = useRef(false);

  const apply = useCallback((s) => {
    const { type: _type, ...rest } = s;
    setState(rest);
    setError(null);
  }, []);

  useEffect(() => {
    let closed = false;
    let ws = null;
    let retry = 0;
    let retryTimer = null;

    const connect = () => {
      if (closed) return;
      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      try {
        ws = new WebSocket(`${proto}://${location.host}/ws/admin`);
      } catch {
        schedule();
        return;
      }
      ws.onopen = () => {
        retry = 0;
        wsUp.current = true;
        setWsConnected(true);
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'state') apply(msg);
        } catch {
          /* ignore malformed frame */
        }
      };
      ws.onclose = () => {
        wsUp.current = false;
        setWsConnected(false);
        schedule();
      };
      ws.onerror = () => ws.close();
    };
    const schedule = () => {
      if (closed) return;
      const delay = RECONNECT_MS[Math.min(retry++, RECONNECT_MS.length - 1)];
      retryTimer = setTimeout(connect, delay);
    };

    const poll = async () => {
      if (wsUp.current) return;
      try {
        apply(await getState());
      } catch (e) {
        setError(e);
      }
    };

    connect();
    poll();
    const pollTimer = setInterval(poll, POLL_MS);
    return () => {
      closed = true;
      clearTimeout(retryTimer);
      clearInterval(pollTimer);
      if (ws) {
        ws.onclose = null;
        ws.close();
      }
    };
  }, [apply]);

  return { state, error, wsConnected, setState: apply };
}
