import { describe, it, expect } from 'vitest';
import {
  nextPowerOf2,
  generateBracket,
  registerResult,
  registerWalkover,
  correctMatch,
  countByesInBracket,
  countRealMatchesInRound,
  getFirstRound,
  isValidScore,
  createThirdPlaceMatch,
  distributeByes,
} from './bracket';
import { Pair } from '../types';

function makePairs(n: number): Pair[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `p${i + 1}`,
    nombre: `Pareja ${i + 1}`,
    jugador1: `Jugador ${i * 2 + 1}`,
    jugador2: `Jugador ${i * 2 + 2}`,
  }));
}

describe('nextPowerOf2', () => {
  it('returns correct values', () => {
    expect(nextPowerOf2(2)).toBe(2);
    expect(nextPowerOf2(3)).toBe(4);
    expect(nextPowerOf2(4)).toBe(4);
    expect(nextPowerOf2(5)).toBe(8);
    expect(nextPowerOf2(8)).toBe(8);
    expect(nextPowerOf2(9)).toBe(16);
    expect(nextPowerOf2(16)).toBe(16);
    expect(nextPowerOf2(17)).toBe(32);
    expect(nextPowerOf2(32)).toBe(32);
  });
});

describe('distributeByes', () => {
  it('no byes for power of 2', () => {
    expect(distributeByes(0, 4).size).toBe(0);
  });

  it('never puts two byes adjacent', () => {
    const byes = distributeByes(11, 16);
    const arr = [...byes].sort((a, b) => a - b);
    for (let i = 1; i < arr.length; i++) {
      expect(arr[i] - arr[i - 1]).toBeGreaterThan(0);
    }
  });
});

describe('isValidScore', () => {
  it('accepts valid scores', () => {
    expect(isValidScore(2, 0)).toBe(true);
    expect(isValidScore(2, 1)).toBe(true);
    expect(isValidScore(0, 2)).toBe(true);
    expect(isValidScore(1, 2)).toBe(true);
  });

  it('rejects invalid scores', () => {
    expect(isValidScore(1, 1)).toBe(false);
    expect(isValidScore(0, 0)).toBe(false);
    expect(isValidScore(3, 0)).toBe(false);
    expect(isValidScore(2, 2)).toBe(false);
  });
});

describe('generateBracket', () => {
  const testCases = [
    { pairs: 2, bracketSize: 2, byes: 0, firstRoundReal: 1 },
    { pairs: 3, bracketSize: 4, byes: 1, firstRoundReal: 1 },
    { pairs: 4, bracketSize: 4, byes: 0, firstRoundReal: 2 },
    { pairs: 5, bracketSize: 8, byes: 3, firstRoundReal: 1 },
    { pairs: 8, bracketSize: 8, byes: 0, firstRoundReal: 4 },
    { pairs: 13, bracketSize: 16, byes: 3, firstRoundReal: 5 },
    { pairs: 16, bracketSize: 16, byes: 0, firstRoundReal: 8 },
    { pairs: 21, bracketSize: 32, byes: 11, firstRoundReal: 5 },
    { pairs: 32, bracketSize: 32, byes: 0, firstRoundReal: 16 },
  ];

  for (const tc of testCases) {
    describe(`${tc.pairs} parejas`, () => {
      const pairs = makePairs(tc.pairs);
      const matches = generateBracket(pairs);
      const firstRound = getFirstRound(matches);

      it(`llave de ${tc.bracketSize}`, () => {
        expect(firstRound).toBe(tc.bracketSize);
      });

      it(`${tc.byes} byes`, () => {
        expect(countByesInBracket(matches)).toBe(tc.byes);
      });

      it(`${tc.firstRoundReal} partidos reales en primera ronda`, () => {
        expect(countRealMatchesInRound(matches, firstRound)).toBe(tc.firstRoundReal);
      });

      it('total de matches correcto', () => {
        expect(matches.length).toBe(tc.bracketSize - 1);
      });

      it('no hay dos byes enfrentados', () => {
        const firstRoundMatches = matches.filter(m => m.ronda === firstRound);
        for (const m of firstRoundMatches) {
          const bothNull = m.pairAId === null && m.pairBId === null;
          expect(bothNull).toBe(false);
        }
      });

      it('los bye winners avanzan a la siguiente ronda', () => {
        const byeMatches = matches.filter(
          m => m.ronda === firstRound && m.ganadorId && (!m.pairAId || !m.pairBId)
        );
        for (const bye of byeMatches) {
          if (bye.nextMatchId) {
            const next = matches.find(m => m.id === bye.nextMatchId);
            expect(next).toBeDefined();
            if (bye.nextSlot === 'A') {
              expect(next!.pairAId).toBe(bye.ganadorId);
            } else {
              expect(next!.pairBId).toBe(bye.ganadorId);
            }
          }
        }
      });
    });
  }
});

describe('registerResult', () => {
  it('registra resultado y avanza ganador', () => {
    const pairs = makePairs(4);
    const matches = generateBracket(pairs);
    const firstRound = getFirstRound(matches);
    const m1 = matches.find(m => m.ronda === firstRound && m.pairAId && m.pairBId)!;

    const updated = registerResult(matches, m1.id, 2, 1);
    const u1 = updated.find(m => m.id === m1.id)!;

    expect(u1.estado).toBe('finalizado');
    expect(u1.chicasA).toBe(2);
    expect(u1.chicasB).toBe(1);
    expect(u1.ganadorId).toBe(m1.pairAId);

    if (u1.nextMatchId) {
      const next = updated.find(m => m.id === u1.nextMatchId)!;
      if (u1.nextSlot === 'A') {
        expect(next.pairAId).toBe(u1.ganadorId);
      } else {
        expect(next.pairBId).toBe(u1.ganadorId);
      }
    }
  });

  it('rechaza resultados invalidos', () => {
    const pairs = makePairs(4);
    const matches = generateBracket(pairs);
    const m1 = matches.find(m => m.pairAId && m.pairBId)!;
    const updated = registerResult(matches, m1.id, 1, 1);
    expect(updated).toBe(matches);
  });
});

describe('registerWalkover', () => {
  it('marca W.O. y avanza ganador', () => {
    const pairs = makePairs(4);
    const matches = generateBracket(pairs);
    const m1 = matches.find(m => m.pairAId && m.pairBId)!;

    const updated = registerWalkover(matches, m1.id, m1.pairAId!);
    const u1 = updated.find(m => m.id === m1.id)!;

    expect(u1.walkover).toBe(true);
    expect(u1.estado).toBe('finalizado');
    expect(u1.ganadorId).toBe(m1.pairAId);
  });
});

describe('correctMatch', () => {
  it('limpia partidos dependientes al corregir', () => {
    const pairs = makePairs(4);
    let matches = generateBracket(pairs);
    const firstRound = getFirstRound(matches);
    const semis = matches.filter(m => m.ronda === firstRound && m.pairAId && m.pairBId);

    matches = registerResult(matches, semis[0].id, 2, 0);
    matches = registerResult(matches, semis[1].id, 2, 0);

    const final = matches.find(m => m.ronda === 2)!;
    expect(final.pairAId).not.toBeNull();
    expect(final.pairBId).not.toBeNull();

    matches = registerResult(matches, final.id, 2, 1);
    expect(matches.find(m => m.id === final.id)!.ganadorId).not.toBeNull();

    matches = correctMatch(matches, semis[0].id);
    const correctedFinal = matches.find(m => m.id === final.id)!;
    expect(correctedFinal.pairAId).toBeNull();
    expect(correctedFinal.ganadorId).toBeNull();
    expect(correctedFinal.estado).toBe('pendiente');
  });
});

describe('createThirdPlaceMatch', () => {
  it('crea partido de tercer puesto con 4 parejas', () => {
    const pairs = makePairs(4);
    let matches = generateBracket(pairs);
    const firstRound = getFirstRound(matches);
    const semis = matches.filter(m => m.ronda === firstRound);

    for (const s of semis) {
      if (s.pairAId && s.pairBId) {
        matches = registerResult(matches, s.id, 2, 0);
      }
    }

    const thirdPlace = createThirdPlaceMatch(matches);
    expect(thirdPlace).not.toBeNull();
    expect(thirdPlace!.pairAId).not.toBeNull();
    expect(thirdPlace!.pairBId).not.toBeNull();
  });

  it('no crea tercer puesto si no hay 2 perdedores', () => {
    const pairs = makePairs(4);
    const matches = generateBracket(pairs);
    const thirdPlace = createThirdPlaceMatch(matches);
    expect(thirdPlace).toBeNull();
  });
});
