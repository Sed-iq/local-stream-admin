import { useState } from 'react';
import { thumbUrl } from '../api.js';
import { FilmIcon, FolderIcon } from './Icons.jsx';

/** Thumbnail with placeholder on load failure (404 while not yet generated). */
export default function Thumb({ path, dir = false, className = '' }) {
  const [failedPath, setFailedPath] = useState(null);
  const failed = !path || failedPath === path;
  return (
    <div className={`thumb ${className}`}>
      {failed ? (
        <span className="thumb-ph">{dir ? <FolderIcon size={28} /> : <FilmIcon size={28} />}</span>
      ) : (
        <img src={thumbUrl(path)} alt="" loading="lazy" onError={() => setFailedPath(path)} />
      )}
    </div>
  );
}
