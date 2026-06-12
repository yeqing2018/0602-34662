export type GamePhase = 'start' | 'mode-select' | 'car-select' | 'strategy' | 'entering' | 'racing' | 'exiting' | 'result' | 'training' | 'multiplayer-lobby' | 'leaderboard';

export type GameMode = 'single' | 'multiplayer' | 'training' | 'tournament';

export type CarType = 'f1' | 'endurance' | 'nascar';

export type TirePosition = 'front-left' | 'front-right' | 'rear-left' | 'rear-right';

export type TireStatus = 'idle' | 'active' | 'done';

export type TireCompound = 'hard' | 'medium' | 'soft' | 'intermediate' | 'wet';

export type Quality = 'perfect' | 'good' | 'miss' | null;

export type FuelStatus = 'idle' | 'active' | 'done';

export type PitCrewRole = 
  | 'front-jack' 
  | 'rear-jack' 
  | 'wheel-gun-fl' 
  | 'wheel-gun-fr' 
  | 'wheel-gun-rl' 
  | 'wheel-gun-rr'
  | 'tire-carrier-fl'
  | 'tire-carrier-fr'
  | 'tire-carrier-rl'
  | 'tire-carrier-rr'
  | 'fueler'
  | 'front-wing'
  | 'rear-wing'
  | 'team-manager';

export type PitStepStatus = 'pending' | 'active' | 'completed' | 'failed';

export type PitStepType = 
  | 'car-stopped'
  | 'front-jack-up'
  | 'rear-jack-up'
  | 'wheel-loosen-fl'
  | 'wheel-loosen-fr'
  | 'wheel-loosen-rl'
  | 'wheel-loosen-rr'
  | 'old-tire-off-fl'
  | 'old-tire-off-fr'
  | 'old-tire-off-rl'
  | 'old-tire-off-rr'
  | 'new-tire-on-fl'
  | 'new-tire-on-fr'
  | 'new-tire-on-rl'
  | 'new-tire-on-rr'
  | 'wheel-tighten-fl'
  | 'wheel-tighten-fr'
  | 'wheel-tighten-rl'
  | 'wheel-tighten-rr'
  | 'front-jack-down'
  | 'rear-jack-down'
  | 'fueling'
  | 'front-wing-adjust'
  | 'rear-wing-adjust'
  | 'car-ready';

export type TrainingFocus = PitCrewRole | 'all';

export type WeatherCondition = 'dry' | 'light-rain' | 'heavy-rain' | 'drying';

export type TrackCondition = 'green' | 'yellow' | 'safety-car' | 'red-flag';

export interface PitStep {
  id: string;
  type: PitStepType;
  role: PitCrewRole;
  status: PitStepStatus;
  order: number;
  dependsOn: string[];
  quality: Quality;
  time: number;
  maxTime: number;
  perfectZone: { start: number; end: number };
  goodZone: { start: number; end: number };
  indicatorPosition: number;
  attempts: number;
}

export interface TireState {
  id: number;
  position: TirePosition;
  status: TireStatus;
  quality: Quality;
  indicatorPosition: number;
  perfectZone: { start: number; end: number };
  goodZone: { start: number; end: number };
  attempts: number;
  compound: TireCompound;
  wear: number;
}

export interface FuelState {
  current: number;
  target: number;
  isFueling: boolean;
  status: FuelStatus;
  quality: Quality;
  overflow: number;
  flowRate: number;
}

export interface JackState {
  position: 'front' | 'rear';
  status: 'idle' | 'lifting' | 'up' | 'lowering' | 'down';
  quality: Quality;
  indicatorPosition: number;
  perfectZone: { start: number; end: number };
  goodZone: { start: number; end: number };
}

export interface PressureSystem {
  level: number;
  racePosition: number;
  totalCars: number;
  lapsRemaining: number;
  totalLaps: number;
  weatherCondition: WeatherCondition;
  trackCondition: TrackCondition;
  timePressure: number;
  opponentGap: number;
  difficultyMultiplier: number;
}

export interface PitStrategy {
  selectedCompound: TireCompound;
  targetFuel: number;
  frontWingAdjustment: number;
  rearWingAdjustment: number;
  plannedLap: number;
  reason: 'tire-wear' | 'damage' | 'weather' | 'safety-car' | 'strategy';
}

export interface CarConfig {
  type: CarType;
  name: string;
  description: string;
  tireCount: number;
  hasFrontWing: boolean;
  hasRearWing: boolean;
  fuelCapacity: number;
  basePitTime: number;
  requiredSteps: PitStepType[];
  difficulty: 'easy' | 'medium' | 'hard';
  icon: string;
}

export interface Player {
  id: string;
  name: string;
  role: PitCrewRole;
  isReady: boolean;
  score: number;
  reactionTime: number;
  accuracy: number;
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
  totalScore: number;
  bestPitTime: number;
  rank: number;
  wins: number;
}

export interface Tournament {
  id: string;
  name: string;
  teams: Team[];
  currentRound: number;
  totalRounds: number;
  status: 'upcoming' | 'active' | 'completed';
}

export interface LeaderboardEntry {
  rank: number;
  teamName: string;
  totalScore: number;
  bestPitTime: number;
  perfectPitCount: number;
  wins: number;
}

export interface GameState {
  phase: GamePhase;
  mode: GameMode;
  carType: CarType;
  carConfig: CarConfig | null;
  totalTime: number;
  penalties: number;
  tires: TireState[];
  fuel: FuelState;
  frontJack: JackState;
  rearJack: JackState;
  pitSteps: PitStep[];
  currentStepIndex: number;
  pressure: PressureSystem;
  strategy: PitStrategy | null;
  score: number;
  bestScore: number;
  grade: string;
  players: Player[];
  localPlayerRole: PitCrewRole | null;
  trainingFocus: TrainingFocus;
  lap: number;
  racePosition: number;
}

export interface ScoreResult {
  score: number;
  grade: string;
  timeBonus: number;
  tireBonus: number;
  fuelBonus: number;
  jackBonus: number;
  penalty: number;
  pressureBonus: number;
  strategyBonus: number;
  teamworkBonus: number;
  totalPitTime: number;
}

export interface StepActionResult {
  quality: Quality;
  penalty: number;
  timeBonus: number;
}

export interface PitWorkflowConfig {
  carType: CarType;
  steps: PitStep[];
  parallelGroups: string[][];
}

export interface TrainingResult {
  role: PitCrewRole;
  score: number;
  accuracy: number;
  averageTime: number;
  perfectCount: number;
  level: number;
  xp: number;
}
