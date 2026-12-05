import { useChampionship } from '../context/ChampionshipContext';

export function Podium() {
  const { data } = useChampionship();

  const finalMatch = data.matches.find(m => m.ronda === 2);
  if (!finalMatch || !finalMatch.ganadorId) {
    return (
      <div className="empty-state">
        <p>El campeonato aun no ha terminado</p>
      </div>
    );
  }

  const champion = data.pairs.find(p => p.id === finalMatch.ganadorId);
  const runnerUpId = finalMatch.ganadorId === finalMatch.pairAId ? finalMatch.pairBId : finalMatch.pairAId;
  const runnerUp = data.pairs.find(p => p.id === runnerUpId);

  const thirdPlace = data.thirdPlaceMatch?.ganadorId
    ? data.pairs.find(p => p.id === data.thirdPlaceMatch!.ganadorId)
    : null;

  return (
    <div className="podium">
      <div className="podium-place">
        <div className="trophy">🏆</div>
        <div className="label">Campeon</div>
        <div className="name">{champion?.nombre}</div>
        <div className="players">{champion?.jugador1} & {champion?.jugador2}</div>
      </div>

      <div className="podium-place">
        <div className="trophy">🥈</div>
        <div className="label">Subcampeon</div>
        <div className="name">{runnerUp?.nombre}</div>
        <div className="players">{runnerUp?.jugador1} & {runnerUp?.jugador2}</div>
      </div>

      {thirdPlace && (
        <div className="podium-place">
          <div className="trophy">🥉</div>
          <div className="label">Tercer Puesto</div>
          <div className="name">{thirdPlace.nombre}</div>
          <div className="players">{thirdPlace.jugador1} & {thirdPlace.jugador2}</div>
        </div>
      )}
    </div>
  );
}
