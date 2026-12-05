import { useState } from 'react';
import { useChampionship } from '../context/ChampionshipContext';

export function ConfigPanel() {
  const { data, update } = useChampionship();
  const [nombre, setNombre] = useState(data.config.nombre);

  const handleSave = async () => {
    await update(c => ({
      ...c,
      config: { ...c.config, nombre },
    }));
  };

  const toggleTercerPuesto = async () => {
    await update(c => ({
      ...c,
      config: { ...c.config, tercerPuesto: !c.config.tercerPuesto },
    }));
  };

  return (
    <div className="container">
      <h2 className="mb-16">Configuracion</h2>
      <div className="card">
        <div className="form-group">
          <label>Nombre del campeonato</label>
          <div className="flex-row gap-8">
            <input
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              placeholder="Nombre del campeonato"
            />
            <button className="btn-primary" onClick={handleSave}>Guardar</button>
          </div>
        </div>
        <div className="toggle-row">
          <span>Jugar tercer puesto</span>
          <div
            className={`toggle ${data.config.tercerPuesto ? 'active' : ''}`}
            onClick={toggleTercerPuesto}
          />
        </div>
      </div>
      <div className="card">
        <p className="text-sm text-muted">
          Estado: <span className="font-bold">{data.status}</span>
        </p>
        <p className="text-sm text-muted mt-8">
          Parejas inscritas: <span className="font-bold">{data.pairs.length}</span>
        </p>
      </div>
    </div>
  );
}
