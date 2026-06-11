export type GamePhase = 'start' | 'entering' | 'racing' | 'exiting' | 'result';

export type TirePosition = 'front-left' | 'front-right' | 'rear-left' | 'rear-right';

export type TireStatus = 'idle' | 'active' | 'done';

export type Quality = 'perfect' | 'good' | 'miss' | null;

export type FuelStatus = 'idle' | 'active' | 'done';

export interface TireState {
  id: number;
  position: TirePosition;
  status: TireStatus;
  quality: Quality;
  indicatorPosition: number;
  perfectZone: { start: number; end: number };
  goodZone: { start: number; end: number };
  attempts: number;
}

export interface FuelState {
  current: number;
  target: number;
  isFueling: boolean;
  status: FuelStatus;
  quality: Quality;
  overflow: number;
}

export interface GameState {
  phase: GamePhase;
  totalTime: number;
  penalties: number;
  tires: TireState[];
  fuel: FuelState;
  score: number;
  bestScore: number;
  grade: string;
}

export interface ScoreResult {
  score: number;
  grade: string;
  timeBonus: number;
  tireBonus: number;
  fuelBonus: number;
  penalty: number;
}
