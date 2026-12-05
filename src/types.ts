export interface Pair {
  id: string;
  nombre: string;
  jugador1: string;
  jugador2: string;
}

export type MatchStatus = 'pendiente' | 'en_juego' | 'finalizado';

export interface Match {
  id: string;
  ronda: number;
  posicion: number;
  mesa: number | null;
  pairAId: string | null;
  pairBId: string | null;
  chicasA: number;
  chicasB: number;
  ganadorId: string | null;
  estado: MatchStatus;
  walkover: boolean;
  nextMatchId: string | null;
  nextSlot: 'A' | 'B' | null;
}

export type ChampionshipStatus = 'inscripcion' | 'jugando' | 'finalizado';

export interface ChampionshipConfig {
  nombre: string;
  tercerPuesto: boolean;
}

export interface Championship {
  config: ChampionshipConfig;
  status: ChampionshipStatus;
  pairs: Pair[];
  matches: Match[];
  thirdPlaceMatch: Match | null;
  updatedAt: number;
}

export const EMPTY_CHAMPIONSHIP: Championship = {
  config: { nombre: 'Campeonato de 40', tercerPuesto: true },
  status: 'inscripcion',
  pairs: [],
  matches: [],
  thirdPlaceMatch: null,
  updatedAt: Date.now(),
};

export function pairDisplay(pair: Pair | undefined | null): string {
  if (!pair) return '';
  return `${pair.jugador1} - ${pair.jugador2}`;
}

export const ROUND_NAMES: Record<number, string> = {
  32: 'Dieciseisavos',
  16: 'Octavos',
  8: 'Cuartos',
  4: 'Semifinal',
  2: 'Final',
};
