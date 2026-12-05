import { useAuth } from '../context/AuthContext';
import { useChampionship } from '../context/ChampionshipContext';

export function Header() {
  const { isEditor, logout } = useAuth();
  const { data, saveStatus } = useChampionship();

  return (
    <div className="header">
      <h1>{data.config.nombre}</h1>
      <div className="flex-row gap-8">
        {saveStatus !== 'idle' && (
          <span className={`save-indicator ${saveStatus}`}>
            {saveStatus === 'saving' && 'Guardando...'}
            {saveStatus === 'saved' && 'Guardado'}
            {saveStatus === 'error' && 'Error'}
          </span>
        )}
        {isEditor && (
          <button className="btn-secondary btn-small" onClick={logout}>
            Salir
          </button>
        )}
      </div>
    </div>
  );
}
