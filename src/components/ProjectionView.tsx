import { useChampionship } from '../context/ChampionshipContext';
import { getCurrentRound, getRoundName } from '../lib/bracket';
import { pairDisplay } from '../types';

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
      <img
        src={import.meta.env.BASE_URL + 'logo-vieja-guardia.jpg'}
        alt="Amigos de la Vieja Guardia - Comité del Pueblo"
        className="projection-logo"
      />
      <h1>{data.config.nombre}</h1>
      <div className="projection-subtitle">Fiestas de Quito 2026 &bull; Amigos de la Vieja Guardia - Comité del Pueblo</div>
      <hr className="fiesta-divider" style={{ marginBottom: '24px' }} />

      {isFinished ? (
        <div className="text-center">
          <div style={{ fontSize: '80px', marginBottom: '16px' }}>🏆</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '42px', fontWeight: 900, color: '#f5d060', textShadow: '0 2px 12px rgba(212,168,36,0.4)' }}>
            {pairDisplay(data.pairs.find(p => p.id === finalMatch!.ganadorId))}
          </div>
          <div style={{ fontSize: '18px', color: '#c4a882', marginTop: '8px', textTransform: 'uppercase', letterSpacing: '3px' }}>Campeon</div>
        </div>
      ) : (
        <>
          <h2 style={{ textAlign: 'center', marginBottom: '24px', color: '#c4a882', fontFamily: "'Playfair Display', serif" }}>
            {getRoundName(currentRound)}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px', maxWidth: '1200px', margin: '0 auto' }}>
            {roundMatches.map(match => {
              const pairA = data.pairs.find(p => p.id === match.pairAId);
              const pairB = data.pairs.find(p => p.id === match.pairBId);
              return (
                <div key={match.id} style={{
                  background: '#2a1215',
                  borderRadius: '12px',
                  padding: '16px',
                  border: '1px solid #4a2228',
                  borderLeft: `4px solid ${
                    match.estado === 'en_juego' ? '#d4a824' :
                    match.estado === 'finalizado' ? '#22c55e' : '#4a2228'
                  }`,
                }}>
                  <div style={{ fontSize: '12px', color: '#c4a882', marginBottom: '8px' }}>
                    Mesa {match.mesa ?? '-'}
                  </div>
                  <div style={{
                    fontSize: '20px',
                    fontWeight: match.ganadorId === match.pairAId ? 700 : 400,
                    color: match.ganadorId === match.pairAId ? '#f5d060' : '#fef3e2',
                    marginBottom: '4px',
                  }}>
                    {pairDisplay(pairA)} {match.estado === 'finalizado' ? (match.walkover ? 'W.O.' : match.chicasA) : ''}
                  </div>
                  <div style={{
                    fontSize: '20px',
                    fontWeight: match.ganadorId === match.pairBId ? 700 : 400,
                    color: match.ganadorId === match.pairBId ? '#f5d060' : '#fef3e2',
                  }}>
                    {pairDisplay(pairB)} {match.estado === 'finalizado' ? (match.walkover ? 'W.O.' : match.chicasB) : ''}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      <p style={{ textAlign: 'center', color: '#4a2228', marginTop: '32px', fontSize: '14px' }}>
        Toca para cerrar
      </p>
    </div>
  );
}
