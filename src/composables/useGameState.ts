import { ref, computed, reactive } from 'vue';
import type { GamePhase, TirePosition } from '@/types/game';
import { useTimer } from './useTimer';
import { useTireGame } from './useTireGame';
import { useFuelGame } from './useFuelGame';
import { calculateScore } from '@/utils/score';
import { getBestScore, saveBestScore } from '@/utils/storage';

export function useGameState() {
  const phase = ref<GamePhase>('start');
  const penalties = ref(0);
  const bestScore = ref(getBestScore());
  const finalScore = ref(0);
  const finalGrade = ref('D');
  const resultDetails = reactive({
    timeBonus: 0,
    tireBonus: 0,
    fuelBonus: 0,
    penalty: 0
  });

  const timer = useTimer();
  const tireGame = useTireGame();
  const fuelGame = useFuelGame();

  const canStartGame = computed(() => phase.value === 'start' || phase.value === 'result');

  const allTiresDone = computed(() => tireGame.tires.every((t) => t.status === 'done'));

  const fuelDone = computed(() => fuelGame.fuel.status === 'done');

  const isGameComplete = computed(() => allTiresDone.value && fuelDone.value);

  function startGame(): void {
    resetGame();
    phase.value = 'entering';

    setTimeout(() => {
      phase.value = 'racing';
      timer.start();
    }, 1500);
  }

  function handleTireAction(position: TirePosition): void {
    if (phase.value !== 'racing') return;

    const tire = tireGame.getTireByPosition(position);
    if (!tire) return;

    if (tire.status === 'idle') {
      tireGame.startTire(position);
    } else if (tire.status === 'active') {
      const result = tireGame.attemptTire(position);
      if (result.penalty > 0) {
        penalties.value += result.penalty;
        timer.addPenalty(result.penalty);
      }
      checkGameComplete();
    }
  }

  function startFueling(): void {
    if (phase.value !== 'racing') return;
    if (fuelGame.fuel.status !== 'idle' && fuelGame.fuel.status !== 'active') return;
    fuelGame.startFueling();
  }

  function stopFueling(): void {
    if (phase.value !== 'racing') return;
    if (fuelGame.fuel.status !== 'active') return;

    const result = fuelGame.stopFueling();
    if (result.penalty > 0) {
      penalties.value += result.penalty;
      timer.addPenalty(result.penalty);
    }
    checkGameComplete();
  }

  function checkGameComplete(): void {
    if (isGameComplete.value && phase.value === 'racing') {
      endGame();
    }
  }

  function endGame(): void {
    timer.stop();
    phase.value = 'exiting';

    const result = calculateScore(
      timer.time.value - penalties.value,
      penalties.value,
      tireGame.tires,
      fuelGame.fuel
    );

    finalScore.value = result.score;
    finalGrade.value = result.grade;
    resultDetails.timeBonus = result.timeBonus;
    resultDetails.tireBonus = result.tireBonus;
    resultDetails.fuelBonus = result.fuelBonus;
    resultDetails.penalty = result.penalty;

    if (result.score > bestScore.value) {
      bestScore.value = result.score;
      saveBestScore(result.score);
    }

    setTimeout(() => {
      phase.value = 'result';
    }, 1500);
  }

  function resetGame(): void {
    timer.reset();
    tireGame.reset();
    fuelGame.reset();
    penalties.value = 0;
    finalScore.value = 0;
    finalGrade.value = 'D';
    resultDetails.timeBonus = 0;
    resultDetails.tireBonus = 0;
    resultDetails.fuelBonus = 0;
    resultDetails.penalty = 0;
  }

  function goToStart(): void {
    phase.value = 'start';
    resetGame();
  }

  return {
    phase,
    penalties,
    bestScore,
    finalScore,
    finalGrade,
    resultDetails,
    timer,
    tireGame,
    fuelGame,
    allTiresDone,
    fuelDone,
    isGameComplete,
    canStartGame,
    startGame,
    handleTireAction,
    startFueling,
    stopFueling,
    goToStart
  };
}
