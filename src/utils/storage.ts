import type { LeaderboardEntry, TrainingResult } from '@/types/game';

const BEST_SCORE_KEY = 'pit_stop_best_score';
const LEADERBOARD_KEY = 'pit_stop_leaderboard';
const TRAINING_RESULTS_KEY = 'pit_stop_training_results';
const TEAM_NAME_KEY = 'pit_stop_team_name';
const SETTINGS_KEY = 'pit_stop_settings';

export function getBestScore(): number {
  try {
    const stored = localStorage.getItem(BEST_SCORE_KEY);
    return stored ? parseInt(stored, 10) : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number): void {
  try {
    localStorage.setItem(BEST_SCORE_KEY, score.toString());
  } catch {
    console.error('Failed to save best score');
  }
}

export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const stored = localStorage.getItem(LEADERBOARD_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveLeaderboard(leaderboard: LeaderboardEntry[]): void {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(leaderboard));
  } catch {
    console.error('Failed to save leaderboard');
  }
}

export function getTrainingResults(): TrainingResult[] {
  try {
    const stored = localStorage.getItem(TRAINING_RESULTS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveTrainingResults(results: TrainingResult[]): void {
  try {
    localStorage.setItem(TRAINING_RESULTS_KEY, JSON.stringify(results));
  } catch {
    console.error('Failed to save training results');
  }
}

export function addTrainingResult(result: TrainingResult): void {
  try {
    const results = getTrainingResults();
    results.push(result);
    saveTrainingResults(results);
  } catch {
    console.error('Failed to add training result');
  }
}

export function getTeamName(): string {
  try {
    const stored = localStorage.getItem(TEAM_NAME_KEY);
    return stored || '我的车队';
  } catch {
    return '我的车队';
  }
}

export function saveTeamName(name: string): void {
  try {
    localStorage.setItem(TEAM_NAME_KEY, name);
  } catch {
    console.error('Failed to save team name');
  }
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  showTutorial: boolean;
}

const defaultSettings: GameSettings = {
  soundEnabled: true,
  musicEnabled: true,
  vibrationEnabled: true,
  difficulty: 'medium',
  showTutorial: true
};

export function getSettings(): GameSettings {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: Partial<GameSettings>): void {
  try {
    const current = getSettings();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...current, ...settings }));
  } catch {
    console.error('Failed to save settings');
  }
}

export function clearAllData(): void {
  try {
    localStorage.removeItem(BEST_SCORE_KEY);
    localStorage.removeItem(LEADERBOARD_KEY);
    localStorage.removeItem(TRAINING_RESULTS_KEY);
    localStorage.removeItem(TEAM_NAME_KEY);
    localStorage.removeItem(SETTINGS_KEY);
  } catch {
    console.error('Failed to clear data');
  }
}
