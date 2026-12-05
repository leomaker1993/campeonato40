import { useAuth } from '../context/AuthContext';
import { useChampionship } from '../context/ChampionshipContext';

function QuitoFlag() {
  return (
    <svg className="header-flag" viewBox="0 0 28 20" xmlns="http://www.w3.org/2000/svg">
      <rect width="28" height="10" fill="#c41e3a" />
      <rect y="10" width="28" height="10" fill="#003da5" />
    </svg>
  );
}

export function Header() {
  const { isEditor, isAdmin, logout } = useAuth();
  const { data, saveStatus } = useChampionship();

  return (
    <div className="header">
      <div className="header-banner">
        Fiestas de Quito 2026
      </div>
      <hr className="fiesta-divider" />
      <div className="header-logo-section">
        <img
          src={import.meta.env.BASE_URL + 'logo-vieja-guardia.jpg'}
          alt="Amigos de la Vieja Guardia - Comité del Pueblo"
          className="header-logo"
        />
        <div className="header-logo-text">Amigos de la Vieja Guardia</div>
        <div className="header-logo-subtext">Comité del Pueblo</div>
      </div>
      <div className="header-main">
        <div className="header-brand">
          <QuitoFlag />
          <div>
            <h1>{data.config.nombre}</h1>
            <div className="header-org">Organizado por Amigos de la Vieja Guardia - Comité del Pueblo</div>
          </div>
        </div>
        <div className="flex-row gap-8">
          {saveStatus !== 'idle' && (
            <span className={`save-indicator ${saveStatus}`}>
              {saveStatus === 'saving' && 'Guardando...'}
              {saveStatus === 'saved' && 'Guardado'}
              {saveStatus === 'error' && 'Error'}
            </span>
          )}
          {isEditor && (
            <>
              <span className="text-xs text-muted">{isAdmin ? 'Admin' : 'Juez'}</span>
              <button className="btn-secondary btn-small" onClick={logout}>
                Salir
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
