import { useChampionship } from '../context/ChampionshipContext';
import { getRoundName } from '../lib/bracket';
import { pairDisplay } from '../types';

export function BracketView() {
  const { data } = useChampionship();

  if (data.matches.length === 0) {
    return (
      <div className="empty-state">
        <p>No hay llave generada</p>
        <p className="text-sm">Realiza el sorteo para ver la llave</p>
      </div>
    );
  }

  const rounds = [...new Set(data.matches.map(m => m.ronda))].sort((a, b) => b - a);

  return (
    <div className="bracket-container">
      <div className="bracket">
        {rounds.map(round => {
          const roundMatches = data.matches
            .filter(m => m.ronda === round)
            .sort((a, b) => a.posicion - b.posicion);

          return (
            <div key={round} className="bracket-round">
              <div className="bracket-round-title">{getRoundName(round)}</div>
              {roundMatches.map(match => {
                const pairA = data.pairs.find(p => p.id === match.pairAId);
                const pairB = data.pairs.find(p => p.id === match.pairBId);
                const isBye = (match.pairAId && !match.pairBId) || (!match.pairAId && match.pairBId);

                return (
                  <div key={match.id} className="bracket-match">
                    <div className={`bracket-match-pair ${
                      match.ganadorId === match.pairAId && match.ganadorId ? 'winner' :
                      !match.pairAId && isBye ? 'bye' : ''
                    }`}>
                      <span>{pairA ? pairDisplay(pairA) : (match.pairAId ? '?' : isBye ? 'BYE' : '—')}</span>
                      <span>{match.estado === 'finalizado' && !isBye ? (match.walkover ? 'W.O.' : match.chicasA) : ''}</span>
                    </div>
                    <div className={`bracket-match-pair ${
                      match.ganadorId === match.pairBId && match.ganadorId ? 'winner' :
                      !match.pairBId && isBye ? 'bye' : ''
                    }`}>
                      <span>{pairB ? pairDisplay(pairB) : (match.pairBId ? '?' : isBye ? 'BYE' : '—')}</span>
                      <span>{match.estado === 'finalizado' && !isBye ? (match.walkover ? 'W.O.' : match.chicasB) : ''}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {data.thirdPlaceMatch && (
        <div className="mt-16">
          <div className="bracket-round">
            <div className="bracket-round-title">Tercer Puesto</div>
            <div className="bracket-match">
              <div className={`bracket-match-pair ${data.thirdPlaceMatch.ganadorId === data.thirdPlaceMatch.pairAId ? 'winner' : ''}`}>
                <span>{pairDisplay(data.pairs.find(p => p.id === data.thirdPlaceMatch!.pairAId)) || '—'}</span>
                <span>{data.thirdPlaceMatch.estado === 'finalizado' ? (data.thirdPlaceMatch.walkover ? 'W.O.' : data.thirdPlaceMatch.chicasA) : ''}</span>
              </div>
              <div className={`bracket-match-pair ${data.thirdPlaceMatch.ganadorId === data.thirdPlaceMatch.pairBId ? 'winner' : ''}`}>
                <span>{pairDisplay(data.pairs.find(p => p.id === data.thirdPlaceMatch!.pairBId)) || '—'}</span>
                <span>{data.thirdPlaceMatch.estado === 'finalizado' ? (data.thirdPlaceMatch.walkover ? 'W.O.' : data.thirdPlaceMatch.chicasB) : ''}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
