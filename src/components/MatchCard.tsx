import { useState } from 'react';
import { Match, Pair, pairDisplay } from '../types';
import { useAuth } from '../context/AuthContext';
import { useChampionship } from '../context/ChampionshipContext';
import { registerResult, registerWalkover, correctMatch, assignTables, getCurrentRound } from '../lib/bracket';

interface Props {
  match: Match;
  pairs: Pair[];
  isThirdPlace?: boolean;
}

export function MatchCard({ match, pairs, isThirdPlace }: Props) {
  const { isEditor } = useAuth();
  const { update } = useChampionship();
  const [showScoreForm, setShowScoreForm] = useState(false);
  const [chicasA, setChicasA] = useState(0);
  const [chicasB, setChicasB] = useState(0);

  const pairA = pairs.find(p => p.id === match.pairAId);
  const pairB = pairs.find(p => p.id === match.pairBId);
  const isBye = (match.pairAId && !match.pairBId) || (!match.pairAId && match.pairBId);

  const handleScore = async (cA: number, cB: number) => {
    if (isThirdPlace) {
      await update(c => {
        const ganadorId = cA > cB ? match.pairAId! : match.pairBId!;
        return {
          ...c,
          thirdPlaceMatch: {
            ...match,
            chicasA: cA,
            chicasB: cB,
            ganadorId,
            estado: 'finalizado',
          },
        };
      });
    } else {
      await update(c => {
        let matches = registerResult(c.matches, match.id, cA, cB);
        const round = getCurrentRound(matches);
        matches = assignTables(matches, round);
        const allFinished = matches.filter(m => m.ronda > 0).every(m => m.estado === 'finalizado');
        return {
          ...c,
          matches,
          status: allFinished ? 'finalizado' : 'jugando',
        };
      });
    }
    setShowScoreForm(false);
  };

  const handleWalkover = async (ganadorId: string) => {
    if (!confirm('Marcar W.O.?')) return;
    if (isThirdPlace) {
      await update(c => ({
        ...c,
        thirdPlaceMatch: {
          ...match,
          ganadorId,
          estado: 'finalizado',
          walkover: true,
        },
      }));
    } else {
      await update(c => {
        let matches = registerWalkover(c.matches, match.id, ganadorId);
        const round = getCurrentRound(matches);
        matches = assignTables(matches, round);
        return { ...c, matches };
      });
    }
  };

  const handleCorrect = async () => {
    if (!confirm('Corregir este partido? Se limpiaran los partidos que dependen de este resultado.')) return;
    if (isThirdPlace) {
      await update(c => ({
        ...c,
        thirdPlaceMatch: c.thirdPlaceMatch
          ? { ...c.thirdPlaceMatch, ganadorId: null, chicasA: 0, chicasB: 0, estado: 'pendiente', walkover: false }
          : null,
      }));
    } else {
      await update(c => ({
        ...c,
        matches: correctMatch(c.matches, match.id),
        status: 'jugando',
      }));
    }
  };

  const handleSetPlaying = async () => {
    if (isThirdPlace) {
      await update(c => ({
        ...c,
        thirdPlaceMatch: c.thirdPlaceMatch
          ? { ...c.thirdPlaceMatch, estado: 'en_juego' }
          : null,
      }));
    } else {
      await update(c => ({
        ...c,
        matches: c.matches.map(m => m.id === match.id ? { ...m, estado: 'en_juego' } : m),
      }));
    }
  };

  if (isBye) return null;
  if (!match.pairAId || !match.pairBId) return null;

  return (
    <div className={`match-card ${match.estado}`}>
      <div className="flex-between mb-8">
        <span className="text-xs text-muted">
          {isThirdPlace ? 'Tercer Puesto' : `Mesa ${match.mesa ?? '-'}`}
        </span>
        <span className={`text-xs ${
          match.estado === 'en_juego' ? 'text-warning' :
          match.estado === 'finalizado' ? 'text-success' : 'text-muted'
        }`}>
          {match.walkover ? 'W.O.' : match.estado === 'en_juego' ? 'En juego' : match.estado === 'finalizado' ? 'Finalizado' : 'Pendiente'}
        </span>
      </div>

      <div className={`match-pair ${match.ganadorId === match.pairAId ? 'winner' : ''}`}>
        <span>{pairDisplay(pairA) || 'TBD'}</span>
        <span>{match.estado === 'finalizado' ? match.chicasA : ''}</span>
      </div>
      <div className={`match-pair ${match.ganadorId === match.pairBId ? 'winner' : ''}`}>
        <span>{pairDisplay(pairB) || 'TBD'}</span>
        <span>{match.estado === 'finalizado' ? match.chicasB : ''}</span>
      </div>

      {isEditor && match.estado !== 'finalizado' && match.pairAId && match.pairBId && (
        <div className="mt-8">
          {match.estado === 'pendiente' && (
            <button className="btn-warning btn-small w-full mb-8" onClick={handleSetPlaying}>
              Iniciar
            </button>
          )}
          {!showScoreForm ? (
            <div className="flex-row gap-8">
              <button className="btn-primary btn-small w-full" onClick={() => setShowScoreForm(true)}>
                Resultado
              </button>
              <button className="btn-secondary btn-small" onClick={() => handleWalkover(match.pairAId!)} title={`W.O. gana ${pairDisplay(pairA)}`}>
                W.O.A
              </button>
              <button className="btn-secondary btn-small" onClick={() => handleWalkover(match.pairBId!)} title={`W.O. gana ${pairDisplay(pairB)}`}>
                W.O.B
              </button>
            </div>
          ) : (
            <div>
              <div className="flex-row gap-8 mb-8">
                {[[2,0],[2,1],[1,2],[0,2]].map(([a,b]) => (
                  <button
                    key={`${a}-${b}`}
                    className={`btn-small w-full ${chicasA === a && chicasB === b ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => { setChicasA(a); setChicasB(b); }}
                  >
                    {a}-{b}
                  </button>
                ))}
              </div>
              <div className="flex-row gap-8">
                <button
                  className="btn-success btn-small w-full"
                  onClick={() => handleScore(chicasA, chicasB)}
                  disabled={chicasA === 0 && chicasB === 0}
                >
                  Confirmar
                </button>
                <button className="btn-secondary btn-small w-full" onClick={() => setShowScoreForm(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {isEditor && match.estado === 'finalizado' && (
        <div className="mt-8">
          <button className="btn-secondary btn-small w-full" onClick={handleCorrect}>
            Corregir
          </button>
        </div>
      )}
    </div>
  );
}
