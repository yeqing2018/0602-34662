import type { ScoreResult, TireState, FuelState, JackState } from '@/types/game';

export function calculateScore(
  totalTime: number,
  penalties: number,
  tires: TireState[],
  fuel: FuelState,
  frontJack?: JackState,
  rearJack?: JackState,
  pressureLevel: number = 0,
  strategyScore: number = 100,
  teamworkAccuracy: number = 100,
  perfectCount: number = 0,
  goodCount: number = 0,
  missCount: number = 0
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

  let jackBonus = 0;
  if (frontJack?.quality === 'perfect') jackBonus += 100;
  else if (frontJack?.quality === 'good') jackBonus += 50;
  if (rearJack?.quality === 'perfect') jackBonus += 100;
  else if (rearJack?.quality === 'good') jackBonus += 50;

  const penalty = penalties * 50;

  const pressureBonus = Math.floor(pressureLevel * 2);

  const strategyBonus = Math.floor((strategyScore - 100) * 5);

  const teamworkBonus = Math.floor((teamworkAccuracy - 100) * 10);

  const workflowBonus = perfectCount * 150 + goodCount * 75 - missCount * 50;

  const score = Math.max(
    0,
    Math.round(
      baseScore + timeBonus + tireBonus + fuelBonus + jackBonus + 
      pressureBonus + strategyBonus + teamworkBonus + workflowBonus - penalty
    )
  );

  let grade = 'D';
  if (score >= 2500) grade = 'S+';
  else if (score >= 2000) grade = 'S';
  else if (score >= 1500) grade = 'A';
  else if (score >= 1000) grade = 'B';
  else if (score >= 500) grade = 'C';

  return {
    score,
    grade,
    timeBonus: Math.round(timeBonus),
    tireBonus,
    fuelBonus,
    jackBonus,
    penalty: Math.round(penalty),
    pressureBonus,
    strategyBonus,
    teamworkBonus,
    totalPitTime: totalTime + penalties
  };
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(2);
  return mins > 0 ? `${mins}:${secs.padStart(5, '0')}` : `${secs}s`;
}

export function formatTimeWithMs(seconds: number): string {
  const ms = Math.floor((seconds % 1) * 1000);
  const secs = Math.floor(seconds);
  return `${secs}.${ms.toString().padStart(3, '0')}s`;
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

export function getQualityColor(quality: string | null): string {
  const colors: Record<string, string> = {
    'perfect': 'text-green-400',
    'good': 'text-amber-400',
    'miss': 'text-red-400'
  };
  return colors[quality || ''] || 'text-slate-400';
}

export function getQualityBgColor(quality: string | null): string {
  const colors: Record<string, string> = {
    'perfect': 'bg-green-500/20 border-green-400',
    'good': 'bg-amber-500/20 border-amber-400',
    'miss': 'bg-red-500/20 border-red-400'
  };
  return colors[quality || ''] || 'bg-slate-800/50 border-slate-600';
}

export function getQualityText(quality: string | null): string {
  const texts: Record<string, string> = {
    'perfect': 'PERFECT!',
    'good': 'GOOD',
    'miss': 'MISS'
  };
  return texts[quality || ''] || '';
}

export function getDifficultyColor(difficulty: string): string {
  const colors: Record<string, string> = {
    'easy': 'text-green-400',
    'medium': 'text-amber-400',
    'hard': 'text-red-400'
  };
  return colors[difficulty] || 'text-slate-400';
}

export function getDifficultyText(difficulty: string): string {
  const texts: Record<string, string> = {
    'easy': '简单',
    'medium': '中等',
    'hard': '困难'
  };
  return texts[difficulty] || difficulty;
}
