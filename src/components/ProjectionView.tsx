import { useChampionship } from '../context/ChampionshipContext';
import { getCurrentRound, getRoundName } from '../lib/bracket';

export function ProjectionView({ onClose }: { onClose: () => void }) {
  const { data } = useChampionship();

  const currentRound = getCurrentRound(data.matches);
  const roundMatches = data.matches
    .filter(m => m.ronda === currentRound && m.pairAId && m.pairBId)
    .sort((a, b) => (a.mesa ?? 99) - (b.mesa ?? 99));

  const finalMatch = data.matches.find(m => m.ronda === 2);
  const isFinished = finalMatch?.ganadorId;

  return (
    <div className="projection" onClick={onClose}>
      <h1>{data.config.nombre}</h1>

      {isFinished ? (
        <div className="text-center">
          <div style={{ fontSize: '72px', marginBottom: '16px' }}>🏆</div>
          <div style={{ fontSize: '36px', fontWeight: 700 }}>
            {data.pairs.find(p => p.id === finalMatch!.ganadorId)?.nombre}
          </div>
          <div style={{ fontSize: '18px', color: '#94a3b8', marginTop: '8px' }}>Campeon</div>
        </div>
      ) : (
        <>
          <h2 style={{ textAlign: 'center', marginBottom: '24px', color: '#94a3b8' }}>
            {getRoundName(currentRound)}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px', maxWidth: '1200px', margin: '0 auto' }}>
            {roundMatches.map(match => {
              const pairA = data.pairs.find(p => p.id === match.pairAId);
              const pairB = data.pairs.find(p => p.id === match.pairBId);
              return (
                <div key={match.id} style={{
                  background: '#1e293b',
                  borderRadius: '12px',
                  padding: '16px',
                  borderLeft: `4px solid ${
                    match.estado === 'en_juego' ? '#f59e0b' :
                    match.estado === 'finalizado' ? '#22c55e' : '#334155'
                  }`,
                }}>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
                    Mesa {match.mesa ?? '-'}
                  </div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: match.ganadorId === match.pairAId ? 700 : 400,
                    color: match.ganadorId === match.pairAId ? '#22c55e' : 'white',
                    marginBottom: '4px',
                  }}>
                    {pairA?.nombre} {match.estado === 'finalizado' ? (match.walkover ? 'W.O.' : match.chicasA) : ''}
                  </div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: match.ganadorId === match.pairBId ? 700 : 400,
                    color: match.ganadorId === match.pairBId ? '#22c55e' : 'white',
                  }}>
                    {pairB?.nombre} {match.estado === 'finalizado' ? (match.walkover ? 'W.O.' : match.chicasB) : ''}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      <p style={{ textAlign: 'center', color: '#475569', marginTop: '32px', fontSize: '14px' }}>
        Toca para cerrar
      </p>
    </div>
  );
}
