import { useEffect, useState } from 'react';
import { browse, errorText } from '../api.js';
import FolderCard from './FolderCard.jsx';
import MediaCard from './MediaCard.jsx';
import { ChevronIcon, HomeIcon } from './Icons.jsx';

// Remounted (via key) by the parent when the library folder changes.
export default function BrowseView({ clients, onPlay, libraryKey }) {
  const [path, setPath] = useState('');
  const [res, setRes] = useState({ key: null, data: null, error: null });
  const key = `${libraryKey}|${path}`;
  const loading = res.key !== key;
  const data = res.data;
  const error = res.error;

  useEffect(() => {
    let cancelled = false;
    browse(path)
      .then((d) => !cancelled && setRes({ key, data: d, error: null }))
      .catch((e) => !cancelled && setRes({ key, data: null, error: e.code === 'no_library' ? 'Choose a library folder first.' : errorText(e) }));
    return () => {
      cancelled = true;
    };
  }, [path, key]);

  const parts = path ? path.split('/') : [];
  const entries = data?.entries ?? [];

  return (
    <div>
      <nav className="crumbs crumbs-flat" aria-label="Folder">
        <button className="crumb" disabled={!path} onClick={() => setPath('')}><HomeIcon size={14} /> Library</button>
        {parts.map((p, i) => (
          <span key={parts.slice(0, i + 1).join('/')} className="crumb-wrap">
            <ChevronIcon size={12} className="crumb-sep" />
            <button className="crumb" disabled={i === parts.length - 1} onClick={() => setPath(parts.slice(0, i + 1).join('/'))}>{p}</button>
          </span>
        ))}
        {loading && <span className="spinner" aria-label="Loading" />}
      </nav>

      {error && <div className="banner banner-error">{error}</div>}
      {!error && data && entries.length === 0 && <div className="empty small">This folder has no videos.</div>}
      {entries.length > 0 && (
        <div className="media-grid">
          {entries.map((e) =>
            e.type === 'dir' ? (
              <FolderCard key={e.path} entry={e} onOpen={setPath} />
            ) : (
              <MediaCard key={e.path} item={e} clients={clients} onPlay={onPlay} />
            ),
          )}
        </div>
      )}
    </div>
  );
}
