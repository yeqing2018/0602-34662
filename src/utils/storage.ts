const BEST_SCORE_KEY = 'pit_stop_best_score';

export function getBestScore(): number {
  if (typeof window === 'undefined') return 0;
  const stored = localStorage.getItem(BEST_SCORE_KEY);
  return stored ? parseInt(stored, 10) : 0;
}

export function saveBestScore(score: number): void {
  if (typeof window === 'undefined') return;
  const current = getBestScore();
  if (score > current) {
    localStorage.setItem(BEST_SCORE_KEY, score.toString());
  }
}
