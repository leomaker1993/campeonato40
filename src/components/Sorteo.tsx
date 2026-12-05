import { useChampionship } from '../context/ChampionshipContext';
import { useAuth } from '../context/AuthContext';
import { generateBracket, assignTables, getFirstRound } from '../lib/bracket';

export function Sorteo() {
  const { data, update } = useChampionship();
  const { isEditor } = useAuth();

  const handleSorteo = async () => {
    if (data.pairs.length < 2) {
      alert('Se necesitan al menos 2 parejas');
      return;
    }
    if (!confirm(`Realizar sorteo con ${data.pairs.length} parejas?`)) return;

    await update(c => {
      let matches = generateBracket(c.pairs);
      const firstRound = getFirstRound(matches);
      matches = assignTables(matches, firstRound);
      return {
        ...c,
        status: 'jugando',
        matches,
        thirdPlaceMatch: null,
      };
    });
  };

  const handleReset = async () => {
    if (!confirm('Reiniciar el sorteo? Se perderan todos los resultados.')) return;
    if (!confirm('Esta seguro? Esta accion no se puede deshacer.')) return;

    await update(c => ({
      ...c,
      status: 'inscripcion',
      matches: [],
      thirdPlaceMatch: null,
    }));
  };

  if (!isEditor) return null;

  return (
    <div className="container">
      <h2 className="mb-16">Sorteo</h2>

      {data.status === 'inscripcion' && (
        <div className="card">
          <p className="text-sm mb-16">
            {data.pairs.length} parejas inscritas.
            {data.pairs.length < 2
              ? ' Necesitas al menos 2 para sortear.'
              : ' Listo para sortear.'}
          </p>
          <button
            className="btn-primary w-full"
            onClick={handleSorteo}
            disabled={data.pairs.length < 2}
          >
            Realizar Sorteo
          </button>
        </div>
      )}

      {data.status !== 'inscripcion' && (
        <div className="card">
          <p className="text-sm text-muted mb-16">
            Sorteo realizado. {data.matches.length} partidos generados.
          </p>
          <button className="btn-danger w-full" onClick={handleReset}>
            Reiniciar Sorteo
          </button>
        </div>
      )}
    </div>
  );
}
