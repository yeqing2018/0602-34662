import type { ScoreResult, TireState, FuelState } from '@/types/game';

export function calculateScore(
  totalTime: number,
  penalties: number,
  tires: TireState[],
  fuel: FuelState
): ScoreResult {
  const baseScore = 1000;

  const standardTime = 10;
  const timeDiff = standardTime - (totalTime + penalties);
  const timeBonus = Math.max(0, timeDiff * 100);

  let tireBonus = 0;
  tires.forEach((tire) => {
    if (tire.quality === 'perfect') tireBonus += 100;
    else if (tire.quality === 'good') tireBonus += 50;
  });

  let fuelBonus = 0;
  if (fuel.quality === 'perfect') fuelBonus = 100;
  else if (fuel.quality === 'good') fuelBonus = 50;

  const penalty = penalties * 50;

  const score = Math.max(0, Math.round(baseScore + timeBonus + tireBonus + fuelBonus - penalty));

  let grade = 'D';
  if (score >= 2000) grade = 'S';
  else if (score >= 1500) grade = 'A';
  else if (score >= 1000) grade = 'B';
  else if (score >= 500) grade = 'C';

  return {
    score,
    grade,
    timeBonus: Math.round(timeBonus),
    tireBonus,
    fuelBonus,
    penalty: Math.round(penalty)
  };
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(2);
  return mins > 0 ? `${mins}:${secs.padStart(5, '0')}` : `${secs}s`;
}

export function getTirePositionName(position: string): string {
  const names: Record<string, string> = {
    'front-left': '前左',
    'front-right': '前右',
    'rear-left': '后左',
    'rear-right': '后右'
  };
  return names[position] || position;
}

export function getTireKey(position: string): string {
  const keys: Record<string, string> = {
    'front-left': 'Q',
    'front-right': 'E',
    'rear-left': 'A',
    'rear-right': 'D'
  };
  return keys[position] || '';
}
