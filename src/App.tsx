import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ChampionshipProvider, useChampionship } from './context/ChampionshipContext';
import { Header } from './components/Header';
import { LoginModal } from './components/LoginModal';
import { ConfigPanel } from './components/ConfigPanel';
import { Inscription } from './components/Inscription';
import { Sorteo } from './components/Sorteo';
import { BracketView } from './components/BracketView';
import { MesasView } from './components/MesasView';
import { Podium } from './components/Podium';
import { ShareView } from './components/ShareView';
import { BackupView } from './components/BackupView';
import { ProjectionView } from './components/ProjectionView';
import { initializeChampionship } from './lib/firebase';

type Tab = 'llave' | 'mesas' | 'inscripcion' | 'config' | 'sorteo' | 'podio' | 'compartir' | 'respaldo';

function AppContent() {
  const { isEditor, isAdmin } = useAuth();
  const { data, error } = useChampionship();
  const [activeTab, setActiveTab] = useState<Tab>('llave');
  const [showLogin, setShowLogin] = useState(false);
  const [showProjection, setShowProjection] = useState(false);

  useEffect(() => {
    initializeChampionship().catch(console.error);
  }, []);

  const publicTabs: { id: Tab; label: string }[] = [
    { id: 'llave', label: 'Llave' },
    { id: 'mesas', label: 'Mesas' },
    { id: 'podio', label: 'Podio' },
    { id: 'compartir', label: 'Compartir' },
  ];

  const adminTabs: { id: Tab; label: string }[] = [
    { id: 'inscripcion', label: 'Inscripcion' },
    { id: 'sorteo', label: 'Sorteo' },
    { id: 'config', label: 'Config' },
    { id: 'respaldo', label: 'Respaldo' },
  ];

  const tabs = isAdmin ? [...publicTabs, ...adminTabs] : publicTabs;

  if (showProjection) {
    return <ProjectionView onClose={() => setShowProjection(false)} />;
  }

  return (
    <div>
      <Header />

      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
        {data.status !== 'inscripcion' && (
          <button className="tab" onClick={() => setShowProjection(true)}>
            Proyeccion
          </button>
        )}
        {!isEditor && (
          <button className="tab" onClick={() => setShowLogin(true)}>
            Editor
          </button>
        )}
      </div>

      {error && (
        <div className="container">
          <div className="card" style={{ borderLeft: '3px solid var(--danger)' }}>
            <p className="text-danger text-sm">{error}</p>
          </div>
        </div>
      )}

      {activeTab === 'llave' && <BracketView />}
      {activeTab === 'mesas' && <MesasView />}
      {activeTab === 'podio' && <Podium />}
      {activeTab === 'compartir' && <ShareView />}
      {activeTab === 'inscripcion' && isAdmin && <Inscription />}
      {activeTab === 'sorteo' && isAdmin && <Sorteo />}
      {activeTab === 'config' && isAdmin && <ConfigPanel />}
      {activeTab === 'respaldo' && isAdmin && <BackupView />}

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <ChampionshipProvider>
        <AppContent />
      </ChampionshipProvider>
    </AuthProvider>
  );
}
