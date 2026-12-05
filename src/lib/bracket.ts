import { Match, Pair } from '../types';

export function nextPowerOf2(n: number): number {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

export function getRoundName(bracketSize: number): string {
  const names: Record<number, string> = {
    32: 'Dieciseisavos',
    16: 'Octavos',
    8: 'Cuartos',
    4: 'Semifinal',
    2: 'Final',
  };
  return names[bracketSize] ?? `Ronda de ${bracketSize}`;
}

export function generateMatchId(ronda: number, posicion: number): string {
  return `r${ronda}-p${posicion}`;
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateBracket(pairs: Pair[]): Match[] {
  const n = pairs.length;
  if (n < 2) return [];

  const bracketSize = nextPowerOf2(n);
  const totalByes = bracketSize - n;
  const firstRoundMatches = bracketSize / 2;

  const shuffled = shuffleArray(pairs);

  const slots: (string | null)[] = new Array(bracketSize).fill(null);
  const byePositions = distributeByes(totalByes, firstRoundMatches);

  let pairIdx = 0;
  for (let i = 0; i < firstRoundMatches; i++) {
    const slotA = i * 2;
    const slotB = i * 2 + 1;

    if (byePositions.has(i)) {
      slots[slotA] = shuffled[pairIdx++].id;
      slots[slotB] = null; // bye
    } else {
      slots[slotA] = shuffled[pairIdx++].id;
      slots[slotB] = shuffled[pairIdx++].id;
    }
  }

  const matches: Match[] = [];
  let currentRoundSize = bracketSize;
  let roundNum = bracketSize;

  while (roundNum >= 2) {
    const matchesInRound = currentRoundSize / 2;
    const nextRound = roundNum / 2;

    for (let pos = 0; pos < matchesInRound; pos++) {
      const matchId = generateMatchId(roundNum, pos);
      const nextMatchId = roundNum > 2 ? generateMatchId(nextRound, Math.floor(pos / 2)) : null;
      const nextSlot: 'A' | 'B' | null = roundNum > 2 ? (pos % 2 === 0 ? 'A' : 'B') : null;

      let pairAId: string | null = null;
      let pairBId: string | null = null;

      if (roundNum === bracketSize) {
        pairAId = slots[pos * 2];
        pairBId = slots[pos * 2 + 1];
      }

      const isBye = roundNum === bracketSize && (pairAId === null || pairBId === null);
      const byeWinner = isBye ? (pairAId ?? pairBId) : null;

      const match: Match = {
        id: matchId,
        ronda: roundNum,
        posicion: pos,
        mesa: null,
        pairAId,
        pairBId,
        chicasA: 0,
        chicasB: 0,
        ganadorId: byeWinner,
        estado: isBye ? 'finalizado' : 'pendiente',
        walkover: false,
        nextMatchId,
        nextSlot,
      };

      matches.push(match);
    }

    currentRoundSize = currentRoundSize / 2;
    roundNum = roundNum / 2;
  }

  return advanceByeWinners(matches);
}

function advanceByeWinners(matches: Match[]): Match[] {
  const updated = [...matches];
  const byeMatches = updated.filter(m => m.ganadorId && m.estado === 'finalizado' && !m.pairBId);

  for (const bye of byeMatches) {
    if (bye.nextMatchId && bye.nextSlot && bye.ganadorId) {
      const nextMatch = updated.find(m => m.id === bye.nextMatchId);
      if (nextMatch) {
        if (bye.nextSlot === 'A') {
          nextMatch.pairAId = bye.ganadorId;
        } else {
          nextMatch.pairBId = bye.ganadorId;
        }
      }
    }
  }

  return updated;
}

export function distributeByes(totalByes: number, totalMatches: number): Set<number> {
  if (totalByes === 0) return new Set();
  if (totalByes >= totalMatches) {
    return new Set(Array.from({ length: totalMatches }, (_, i) => i));
  }

  const positions: number[] = [];
  const step = totalMatches / totalByes;
  for (let i = 0; i < totalByes; i++) {
    positions.push(Math.round(i * step));
  }
  return new Set(positions);
}

export function assignTables(matches: Match[], ronda: number): Match[] {
  let mesa = 1;
  return matches.map(m => {
    if (m.ronda === ronda && m.estado !== 'finalizado' && m.pairAId && m.pairBId) {
      return { ...m, mesa: mesa++ };
    }
    return m;
  });
}

export function isValidScore(chicasA: number, chicasB: number): boolean {
  return (chicasA === 2 && (chicasB === 0 || chicasB === 1)) ||
         (chicasB === 2 && (chicasA === 0 || chicasA === 1));
}

export function registerResult(
  matches: Match[],
  matchId: string,
  chicasA: number,
  chicasB: number,
): Match[] {
  if (!isValidScore(chicasA, chicasB)) return matches;

  const updated = matches.map(m => ({ ...m }));
  const match = updated.find(m => m.id === matchId);
  if (!match || !match.pairAId || !match.pairBId) return matches;

  const ganadorId = chicasA > chicasB ? match.pairAId : match.pairBId;

  match.chicasA = chicasA;
  match.chicasB = chicasB;
  match.ganadorId = ganadorId;
  match.estado = 'finalizado';
  match.walkover = false;

  if (match.nextMatchId && match.nextSlot) {
    const next = updated.find(m => m.id === match.nextMatchId);
    if (next) {
      if (match.nextSlot === 'A') {
        next.pairAId = ganadorId;
      } else {
        next.pairBId = ganadorId;
      }
    }
  }

  return updated;
}

export function registerWalkover(
  matches: Match[],
  matchId: string,
  ganadorId: string,
): Match[] {
  const updated = matches.map(m => ({ ...m }));
  const match = updated.find(m => m.id === matchId);
  if (!match) return matches;

  match.ganadorId = ganadorId;
  match.estado = 'finalizado';
  match.walkover = true;
  match.chicasA = 0;
  match.chicasB = 0;

  if (match.nextMatchId && match.nextSlot) {
    const next = updated.find(m => m.id === match.nextMatchId);
    if (next) {
      if (match.nextSlot === 'A') {
        next.pairAId = ganadorId;
      } else {
        next.pairBId = ganadorId;
      }
    }
  }

  return updated;
}

export function correctMatch(
  matches: Match[],
  matchId: string,
): Match[] {
  const updated = matches.map(m => ({ ...m }));
  const match = updated.find(m => m.id === matchId);
  if (!match) return matches;

  const oldWinner = match.ganadorId;
  match.chicasA = 0;
  match.chicasB = 0;
  match.ganadorId = null;
  match.estado = 'pendiente';
  match.walkover = false;

  if (oldWinner && match.nextMatchId) {
    clearDependentMatches(updated, match.nextMatchId, oldWinner);
  }

  return updated;
}

function clearDependentMatches(matches: Match[], matchId: string, fromPairId: string): void {
  const match = matches.find(m => m.id === matchId);
  if (!match) return;

  const hasPair = match.pairAId === fromPairId || match.pairBId === fromPairId;
  if (!hasPair) return;

  const wasWinner = match.ganadorId;

  if (match.pairAId === fromPairId) match.pairAId = null;
  if (match.pairBId === fromPairId) match.pairBId = null;

  if (match.ganadorId === fromPairId) {
    match.ganadorId = null;
    match.chicasA = 0;
    match.chicasB = 0;
    match.estado = 'pendiente';
    match.walkover = false;
  }

  if (wasWinner && match.nextMatchId) {
    clearDependentMatches(matches, match.nextMatchId, wasWinner);
  }
}

export function getSemifinalists(matches: Match[]): { losers: string[] } {
  const semis = matches.filter(m => m.ronda === 4);
  const losers: string[] = [];
  for (const semi of semis) {
    if (semi.ganadorId && semi.pairAId && semi.pairBId) {
      const loser = semi.ganadorId === semi.pairAId ? semi.pairBId : semi.pairAId;
      losers.push(loser);
    }
  }
  return { losers };
}

export function createThirdPlaceMatch(matches: Match[]): Match | null {
  const { losers } = getSemifinalists(matches);
  if (losers.length !== 2) return null;

  return {
    id: 'third-place',
    ronda: 0,
    posicion: 0,
    mesa: null,
    pairAId: losers[0],
    pairBId: losers[1],
    chicasA: 0,
    chicasB: 0,
    ganadorId: null,
    estado: 'pendiente',
    walkover: false,
    nextMatchId: null,
    nextSlot: null,
  };
}

export function getFirstRound(matches: Match[]): number {
  if (matches.length === 0) return 0;
  return Math.max(...matches.map(m => m.ronda));
}

export function getCurrentRound(matches: Match[]): number {
  const rounds = [...new Set(matches.filter(m => m.ronda > 0).map(m => m.ronda))].sort((a, b) => b - a);
  for (const round of rounds) {
    const roundMatches = matches.filter(m => m.ronda === round);
    const hasUnfinished = roundMatches.some(m => m.estado !== 'finalizado');
    if (hasUnfinished) return round;
  }
  return rounds[rounds.length - 1] ?? 0;
}

export function countRealMatchesInRound(matches: Match[], ronda: number): number {
  return matches.filter(m =>
    m.ronda === ronda && m.pairAId !== null && m.pairBId !== null
  ).length;
}

export function countByesInBracket(matches: Match[]): number {
  const firstRound = getFirstRound(matches);
  return matches.filter(m =>
    m.ronda === firstRound &&
    m.ganadorId !== null &&
    (m.pairAId === null || m.pairBId === null)
  ).length;
}
