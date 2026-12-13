import CastPanel from './components/CastPanel.jsx';
import DevicesPanel from './components/DevicesPanel.jsx';
import LibraryPanel from './components/LibraryPanel.jsx';
import StatusHeader from './components/StatusHeader.jsx';
import ToastProvider from './components/ToastProvider.jsx';
import { useAdminState } from './useAdminState.js';

export default function App() {
  const { state, error, wsConnected, setState } = useAdminState();
  return (
    <ToastProvider>
      <div className="shell">
        <StatusHeader state={state} error={error} wsConnected={wsConnected} onState={setState} />
        <main className="layout">
          <div className="col">
            <DevicesPanel state={state} error={error} />
            <LibraryPanel state={state} onState={setState} />
          </div>
          <CastPanel state={state} />
        </main>
      </div>
    </ToastProvider>
  );
}
