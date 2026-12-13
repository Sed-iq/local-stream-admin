import Thumb from './Thumb.jsx';

export default function FolderCard({ entry, onOpen }) {
  return (
    <button className="media media-folder" onClick={() => onOpen(entry.path)}>
      <div className="media-art">
        <Thumb path={entry.thumb ? entry.path : null} dir />
        <span className="badge">{entry.videoCount} videos</span>
      </div>
      <div className="media-body">
        <h3 className="media-title" title={entry.name}>{entry.name}</h3>
        <p className="media-sub">Folder</p>
      </div>
    </button>
  );
}
