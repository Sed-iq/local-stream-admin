import { formatTime } from '../format.js';
import PlayMenu from './PlayMenu.jsx';
import Thumb from './Thumb.jsx';

function folderOf(path) {
  const i = path.lastIndexOf('/');
  return i < 0 ? 'Library root' : path.slice(0, i);
}

export default function MediaCard({ item, clients, onPlay }) {
  const dur = item.durationMs ? formatTime(item.durationMs) : null;
  return (
    <article className="media">
      <div className="media-art">
        <Thumb path={item.path} />
        {dur && <span className="badge">{dur}</span>}
      </div>
      <div className="media-body">
        <h3 className="media-title" title={item.title}>{item.title}</h3>
        <p className="media-sub truncate" title={folderOf(item.path)}>{folderOf(item.path)}</p>
        <PlayMenu clients={clients} onPlay={(c) => onPlay(c, item)} />
      </div>
    </article>
  );
}
