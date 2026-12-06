import { useChampionship } from '../context/ChampionshipContext';
import { getRoundName, getFirstRound } from '../lib/bracket';
import { pairDisplay, Pair, Match } from '../types';

function MatchBox({ match, pairs }: { match: Match; pairs: Pair[] }) {
  const pairA = pairs.find(p => p.id === match.pairAId);
  const pairB = pairs.find(p => p.id === match.pairBId);
  const isFirstRoundBye = match.ganadorId && match.estado === 'finalizado' && (!match.pairAId || !match.pairBId);

  return (
    <div className="bracket-match">
      <div className={`bracket-match-pair ${
        match.ganadorId === match.pairAId && match.ganadorId ? 'winner' : ''
      }`}>
        <span>{pairA ? pairDisplay(pairA) : (match.pairAId ? '?' : '—')}</span>
        <span>{match.estado === 'finalizado' && !isFirstRoundBye ? (match.walkover ? 'W.O.' : match.chicasA) : ''}</span>
      </div>
      <div className={`bracket-match-pair ${
        match.ganadorId === match.pairBId && match.ganadorId ? 'winner' : ''
      }`}>
        <span>{pairB ? pairDisplay(pairB) : (match.pairBId ? '?' : '—')}</span>
        <span>{match.estado === 'finalizado' && !isFirstRoundBye ? (match.walkover ? 'W.O.' : match.chicasB) : ''}</span>
      </div>
    </div>
  );
}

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

  const firstRound = getFirstRound(data.matches);
  const firstRoundMatches = data.matches.filter(m => m.ronda === firstRound);
  const byeCount = firstRoundMatches.filter(m => !m.pairAId || !m.pairBId).length;
  const realFirstRoundMatches = firstRoundMatches
    .filter(m => m.pairAId && m.pairBId)
    .sort((a, b) => a.posicion - b.posicion);
  const hasByes = byeCount > 0;

  const rounds = [...new Set(data.matches.map(m => m.ronda))].sort((a, b) => b - a);
  const displayRounds = hasByes ? rounds.filter(r => r !== firstRound) : rounds;

  return (
    <div className="bracket-container">
      {hasByes && realFirstRoundMatches.length > 0 && (
        <div className="clasificatoria-section">
          <div className="bracket-round-title">Clasificatoria</div>
          <div className="clasificatoria-matches">
            {realFirstRoundMatches.map(match => (
              <MatchBox key={match.id} match={match} pairs={data.pairs} />
            ))}
          </div>
        </div>
      )}

      <div className="bracket">
        {displayRounds.map(round => {
          const roundMatches = data.matches
            .filter(m => m.ronda === round)
            .sort((a, b) => a.posicion - b.posicion);

          return (
            <div key={round} className="bracket-round">
              <div className="bracket-round-title">{getRoundName(round)}</div>
              {roundMatches.map(match => (
                <MatchBox key={match.id} match={match} pairs={data.pairs} />
              ))}
            </div>
          );
        })}
      </div>

      {data.thirdPlaceMatch && (
        <div className="mt-16">
          <div className="bracket-round">
            <div className="bracket-round-title">Tercer Puesto</div>
            <MatchBox match={data.thirdPlaceMatch} pairs={data.pairs} />
          </div>
        </div>
      )}
    </div>
  );
}
