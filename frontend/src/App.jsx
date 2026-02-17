import React, { useState } from 'react';
import './App.css';
import IncidentList from './components/IncidentList';
import IncidentDetail from './components/IncidentDetail';
import CreateIncident from './components/CreateIncident';

function App() {
  const [view, setView] = useState('list');
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const handleSelectIncident = (id) => {
    setSelectedIncidentId(id);
    setView('detail');
  };

  const handleCreateClick = () => {
    setView('create');
  };

  const handleBack = () => {
    setView('list');
    setSelectedIncidentId(null);
    setRefresh(prev => prev + 1);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Incident Tracker</h1>
        <p className="subtitle">Production Incident Management</p>
      </header>

      <main className="app-main">
        {view === 'list' && (
          <IncidentList 
            onSelectIncident={handleSelectIncident}
            onCreateClick={handleCreateClick}
            refreshKey={refresh}
          />
        )}
        {view === 'detail' && (
          <IncidentDetail 
            incidentId={selectedIncidentId}
            onBack={handleBack}
          />
        )}
        {view === 'create' && (
          <CreateIncident onBack={handleBack} />
        )}
      </main>
    </div>
  );
}

export default App;
