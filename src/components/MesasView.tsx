import { useChampionship } from '../context/ChampionshipContext';
import { useAuth } from '../context/AuthContext';
import { getCurrentRound, getRoundName, createThirdPlaceMatch } from '../lib/bracket';
import { MatchCard } from './MatchCard';

export function MesasView() {
  const { data, update } = useChampionship();
  const { isEditor } = useAuth();

  if (data.matches.length === 0) {
    return (
      <div className="empty-state">
        <p>No hay partidos</p>
      </div>
    );
  }

  const currentRound = getCurrentRound(data.matches);
  const roundMatches = data.matches
    .filter(m => m.ronda === currentRound && m.pairAId && m.pairBId)
    .sort((a, b) => (a.mesa ?? 99) - (b.mesa ?? 99));

  const allSemisFinished = data.matches
    .filter(m => m.ronda === 4)
    .every(m => m.estado === 'finalizado');

  const showThirdPlace = data.config.tercerPuesto && allSemisFinished && data.pairs.length >= 4;

  const handleCreateThirdPlace = async () => {
    const thirdPlace = createThirdPlaceMatch(data.matches);
    if (thirdPlace) {
      await update(c => ({ ...c, thirdPlaceMatch: thirdPlace }));
    }
  };

  return (
    <div className="container">
      <div className="flex-between mb-16">
        <h2>{getRoundName(currentRound)}</h2>
        <span className="text-sm text-muted">
          {roundMatches.filter(m => m.estado === 'finalizado').length}/{roundMatches.length} finalizados
        </span>
      </div>

      {roundMatches.map(match => (
        <MatchCard key={match.id} match={match} pairs={data.pairs} />
      ))}

      {roundMatches.length === 0 && (
        <div className="empty-state">
          <p>Todos los partidos de esta ronda estan finalizados</p>
        </div>
      )}

      {showThirdPlace && (
        <div className="mt-16">
          <h2 className="mb-16">Tercer Puesto</h2>
          {data.thirdPlaceMatch ? (
            <MatchCard match={data.thirdPlaceMatch} pairs={data.pairs} isThirdPlace />
          ) : (
            isEditor && (
              <button className="btn-primary w-full" onClick={handleCreateThirdPlace}>
                Crear partido de tercer puesto
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
