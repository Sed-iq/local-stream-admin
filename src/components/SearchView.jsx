import { useEffect, useState } from 'react';
import { search, errorText } from '../api.js';
import MediaCard from './MediaCard.jsx';
import { SearchIcon } from './Icons.jsx';

export default function SearchView({ clients, onPlay }) {
  const [text, setText] = useState('');
  const [res, setRes] = useState({ q: '', items: [], loading: false, error: null });
  const q = text.trim();

  useEffect(() => {
    if (!q) return undefined;
    let cancelled = false;
    const t = setTimeout(() => {
      setRes((r) => ({ ...r, loading: true }));
      search(q)
        .then((d) => !cancelled && setRes({ q, items: d.results ?? [], loading: false, error: null }))
        .catch((e) => !cancelled && setRes({ q, items: [], loading: false, error: errorText(e) }));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q]);

  const showing = q && res.q === q;

  return (
    <div>
      <label className="search">
        <SearchIcon size={18} />
        <input
          className="search-input"
          type="search"
          placeholder="Search movies by title or folder…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
        {res.loading && q && <span className="spinner" aria-label="Searching" />}
      </label>

      {!q && <div className="empty small">Type to search the whole library.</div>}
      {q && !showing && !res.error && <div className="empty small">Searching…</div>}
      {showing && res.error && <div className="banner banner-error">{res.error}</div>}
      {showing && !res.error && res.items.length === 0 && <div className="empty small">No videos match “{q}”.</div>}
      {showing && res.items.length > 0 && (
        <div className="media-grid">
          {res.items.map((it) => <MediaCard key={it.path} item={it} clients={clients} onPlay={onPlay} />)}
        </div>
      )}
    </div>
  );
}
