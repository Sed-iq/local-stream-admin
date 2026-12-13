import { useState } from 'react';
import { reindex, errorText } from '../api.js';
import { useToast } from '../toast.js';
import FolderPicker from './FolderPicker.jsx';
import { FolderIcon, RefreshIcon } from './Icons.jsx';

export default function LibraryPanel({ state, onState }) {
  const toast = useToast();
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const indexing = state?.library?.indexing;
  const root = state?.config?.mediaRoot;

  const rescan = async () => {
    setBusy(true);
    try {
      await reindex();
      toast('Rescan started');
    } catch (e) {
      toast(errorText(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Library folder</h2>
      </div>
      <div className="card library-card">
        <span className="device-icon"><FolderIcon size={22} /></span>
        <div className="library-path">
          {root ? <code className="path truncate" title={root}>{root}</code> : <span className="muted">No folder selected. Choose where your movies live.</span>}
          <p className="small muted">
            {state ? `${state.library.videoCount} videos${indexing ? ' · indexing…' : ''}` : ''}
          </p>
        </div>
        <div className="library-actions">
          <button className="btn btn-primary" disabled={!state} onClick={() => setPicking(true)}>{root ? 'Change folder' : 'Choose folder'}</button>
          <button className="btn" disabled={!root || busy || indexing} onClick={rescan}>
            {indexing ? <span className="spinner" /> : <RefreshIcon size={16} />} Rescan
          </button>
        </div>
      </div>
      {picking && (
        <FolderPicker
          initial={root}
          onClose={() => setPicking(false)}
          onSaved={(s) => {
            onState(s);
            setPicking(false);
            toast('Library folder updated');
          }}
        />
      )}
    </section>
  );
}
