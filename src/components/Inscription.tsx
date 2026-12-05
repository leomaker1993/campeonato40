import { useState } from 'react';
import { useChampionship } from '../context/ChampionshipContext';
import { Pair } from '../types';

export function Inscription() {
  const { data, update } = useChampionship();
  const [nombre, setNombre] = useState('');
  const [jugador1, setJugador1] = useState('');
  const [jugador2, setJugador2] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const isLocked = data.status !== 'inscripcion';

  const resetForm = () => {
    setNombre('');
    setJugador1('');
    setJugador2('');
    setEditingId(null);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !jugador1.trim() || !jugador2.trim()) {
      setError('Todos los campos son requeridos');
      return;
    }

    const isDuplicate = data.pairs.some(
      p => p.nombre.toLowerCase() === nombre.trim().toLowerCase() && p.id !== editingId
    );
    if (isDuplicate) {
      setError('Ya existe una pareja con ese nombre');
      return;
    }

    if (!editingId && data.pairs.length >= 32) {
      setError('Maximo 32 parejas');
      return;
    }

    await update(c => {
      if (editingId) {
        return {
          ...c,
          pairs: c.pairs.map(p =>
            p.id === editingId
              ? { ...p, nombre: nombre.trim(), jugador1: jugador1.trim(), jugador2: jugador2.trim() }
              : p
          ),
        };
      } else {
        const newPair: Pair = {
          id: `pair_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          nombre: nombre.trim(),
          jugador1: jugador1.trim(),
          jugador2: jugador2.trim(),
        };
        return { ...c, pairs: [...c.pairs, newPair] };
      }
    });
    resetForm();
  };

  const handleEdit = (pair: Pair) => {
    setNombre(pair.nombre);
    setJugador1(pair.jugador1);
    setJugador2(pair.jugador2);
    setEditingId(pair.id);
    setError('');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Eliminar esta pareja?')) return;
    await update(c => ({
      ...c,
      pairs: c.pairs.filter(p => p.id !== id),
    }));
    if (editingId === id) resetForm();
  };

  return (
    <div className="container">
      <div className="flex-between mb-16">
        <h2>Inscripcion</h2>
        <span className="text-sm text-muted">{data.pairs.length}/32 parejas</span>
      </div>

      {!isLocked && (
        <form onSubmit={handleSubmit} className="card">
          <div className="form-group">
            <label>Nombre de la pareja</label>
            <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Ej: Los Ases" />
          </div>
          <div className="form-group">
            <label>Jugador 1</label>
            <input value={jugador1} onChange={e => setJugador1(e.target.value)} placeholder="Nombre" />
          </div>
          <div className="form-group">
            <label>Jugador 2</label>
            <input value={jugador2} onChange={e => setJugador2(e.target.value)} placeholder="Nombre" />
          </div>
          {error && <p className="text-danger text-sm mb-8">{error}</p>}
          <div className="flex-row gap-8">
            <button type="submit" className="btn-primary w-full">
              {editingId ? 'Actualizar' : 'Agregar'}
            </button>
            {editingId && (
              <button type="button" className="btn-secondary w-full" onClick={resetForm}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}

      {isLocked && (
        <div className="card text-center text-muted text-sm">
          Inscripcion cerrada — el sorteo ya se realizo
        </div>
      )}

      {data.pairs.length === 0 ? (
        <div className="empty-state">
          <p className="text-sm">No hay parejas inscritas</p>
        </div>
      ) : (
        data.pairs.map((pair, idx) => (
          <div key={pair.id} className="card flex-between">
            <div>
              <span className="text-muted text-sm">{idx + 1}.</span>{' '}
              <span className="font-bold">{pair.nombre}</span>
              <p className="text-sm text-muted">{pair.jugador1} & {pair.jugador2}</p>
            </div>
            {!isLocked && (
              <div className="flex-row gap-8">
                <button className="btn-secondary btn-small" onClick={() => handleEdit(pair)}>Editar</button>
                <button className="btn-danger btn-small" onClick={() => handleDelete(pair.id)}>X</button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
