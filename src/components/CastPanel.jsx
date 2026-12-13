import { useState } from 'react';
import { play, errorText } from '../api.js';
import { useToast } from '../toast.js';
import BrowseView from './BrowseView.jsx';
import SearchView from './SearchView.jsx';

export default function CastPanel({ state }) {
  const toast = useToast();
  const [tab, setTab] = useState('search');
  const [fromStart, setFromStart] = useState(false);
  const clients = state?.clients ?? [];
  const root = state?.config?.mediaRoot;

  const onPlay = async (client, item) => {
    try {
      await play(client.id, item.path, fromStart ? 0 : undefined);
      toast(`Sent “${item.title}” to ${client.name}`);
    } catch (e) {
      toast(errorText(e), 'error');
    }
  };

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Play a movie</h2>
        <div className="tabs" role="tablist">
          {[['search', 'Search'], ['browse', 'Browse']].map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={`tab ${tab === id ? 'tab-on' : ''}`} onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>
        <label className="switch">
          <input type="checkbox" checked={fromStart} onChange={(e) => setFromStart(e.target.checked)} />
          <span className="switch-track" />
          Start from beginning
        </label>
      </div>

      {state && !root ? (
        <div className="empty">Set a library folder above to search and play movies.</div>
      ) : tab === 'search' ? (
        <SearchView clients={clients} onPlay={onPlay} />
      ) : (
        <BrowseView key={root} clients={clients} onPlay={onPlay} libraryKey={root} />
      )}
      {state && clients.length === 0 && root && (
        <p className="small muted hint">No device connected yet, so playback is disabled.</p>
      )}
    </section>
  );
}
