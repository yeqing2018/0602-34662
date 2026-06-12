import { ref, computed, reactive } from 'vue';
import type { GamePhase, TirePosition, CarType, PitCrewRole, Quality, TrainingFocus } from '@/types/game';
import { useTimer } from './useTimer';
import { useTireGame } from './useTireGame';
import { useFuelGame } from './useFuelGame';
import { usePitWorkflow } from './usePitWorkflow';
import { useJackGame } from './useJackGame';
import { usePressureSystem } from './usePressureSystem';
import { usePitStrategy } from './usePitStrategy';
import { useMultiplayer } from './useMultiplayer';
import { useTrainingMode } from './useTrainingMode';
import { useLeaderboard } from './useLeaderboard';
import { calculateScore } from '@/utils/score';
import { getBestScore, saveBestScore } from '@/utils/storage';
import { CAR_CONFIGS } from '@/config/carConfigs';

export function useGameState() {
  const phase = ref<GamePhase>('start');
  const gameMode = ref<'single' | 'multiplayer' | 'training' | 'tournament'>('single');
  const carType = ref<CarType>('f1');
  const carConfig = computed(() => CAR_CONFIGS[carType.value]);
  const penalties = ref(0);
  const bestScore = ref(getBestScore());
  const finalScore = ref(0);
  const finalGrade = ref('D');
  const lap = ref(1);
  const racePosition = ref(1);
  
  const resultDetails = reactive({
    timeBonus: 0,
    tireBonus: 0,
    fuelBonus: 0,
    jackBonus: 0,
    penalty: 0,
    pressureBonus: 0,
    strategyBonus: 0,
    teamworkBonus: 0,
    totalPitTime: 0
  });

  const timer = useTimer();
  const tireGame = useTireGame();
  const fuelGame = useFuelGame();
  const pitWorkflow = usePitWorkflow();
  const frontJack = useJackGame('front');
  const rearJack = useJackGame('rear');
  const pressureSystem = usePressureSystem();
  const pitStrategy = usePitStrategy();
  const multiplayer = useMultiplayer();
  const trainingMode = useTrainingMode();
  const leaderboard = useLeaderboard();

  const canStartGame = computed(() => phase.value === 'start' || phase.value === 'result' || phase.value === 'mode-select');

  const allTiresDone = computed(() => tireGame.tires.every((t) => t.status === 'done'));

  const fuelDone = computed(() => fuelGame.fuel.status === 'done');

  const workflowComplete = computed(() => pitWorkflow.allStepsCompleted.value);

  const isGameComplete = computed(() => workflowComplete.value && fuelDone.value);

  function goToModeSelect(): void {
    phase.value = 'mode-select';
  }

  function selectGameMode(mode: 'single' | 'multiplayer' | 'training' | 'tournament'): void {
    gameMode.value = mode;
    multiplayer.gameMode.value = mode;
    
    if (mode === 'multiplayer') {
      phase.value = 'multiplayer-lobby';
    } else if (mode === 'training') {
      phase.value = 'training';
    } else {
      phase.value = 'car-select';
    }
  }

  function selectCarType(type: CarType): void {
    carType.value = type;
    pressureSystem.setDifficulty(type);
    pitWorkflow.initializeWorkflow(type);
    phase.value = 'strategy';
  }

  function confirmStrategy(): void {
    pitStrategy.autoSelectStrategy(
      carType.value,
      pressureSystem.pressure.weatherCondition,
      lap.value,
      pressureSystem.pressure.totalLaps,
      racePosition.value
    );
    startGame();
  }

  function startGame(): void {
    resetGame();
    phase.value = 'entering';

    setTimeout(() => {
      phase.value = 'racing';
      timer.start();
      pitWorkflow.start();
      pitStrategy.strategy.plannedLap = lap.value;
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
      
      if (gameMode.value === 'training' && trainingMode.isTraining.value) {
        const role = getRoleForTirePosition(position);
        if (role && result.quality) {
          trainingMode.recordAttempt(role, result.quality, result.penalty);
        }
      }
      
      checkGameComplete();
    }
  }

  function getRoleForTirePosition(position: TirePosition): PitCrewRole | null {
    const roleMap: Record<TirePosition, PitCrewRole> = {
      'front-left': 'wheel-gun-fl',
      'front-right': 'wheel-gun-fr',
      'rear-left': 'wheel-gun-rl',
      'rear-right': 'wheel-gun-rr'
    };
    return roleMap[position] || null;
  }

  function handleStepAction(stepId: string): void {
    if (phase.value !== 'racing') return;
    
    const result = pitWorkflow.attemptStep(stepId);
    if (result.penalty > 0) {
      penalties.value += result.penalty;
      timer.addPenalty(result.penalty);
    }
    
    if (gameMode.value === 'training' && trainingMode.isTraining.value) {
      const step = pitWorkflow.getStepById(stepId);
      if (step && result.quality) {
        trainingMode.recordAttempt(step.role, result.quality, result.penalty);
      }
    }
    
    checkGameComplete();
  }

  function handleJackAction(position: 'front' | 'rear', action: 'start' | 'attempt' | 'lower'): void {
    if (phase.value !== 'racing') return;
    
    const jack = position === 'front' ? frontJack : rearJack;
    
    if (action === 'start') {
      jack.startJack();
    } else if (action === 'attempt') {
      const result = jack.attemptJack();
      if (result.penalty > 0) {
        penalties.value += result.penalty;
        timer.addPenalty(result.penalty);
      }
      
      if (gameMode.value === 'training' && trainingMode.isTraining.value && result.quality) {
        const role: PitCrewRole = position === 'front' ? 'front-jack' : 'rear-jack';
        trainingMode.recordAttempt(role, result.quality, result.penalty);
      }
    } else if (action === 'lower') {
      jack.lowerJack();
    }
    
    checkGameComplete();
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
    
    if (gameMode.value === 'training' && trainingMode.isTraining.value && result.quality) {
      trainingMode.recordAttempt('fueler', result.quality, result.penalty);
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
      fuelGame.fuel,
      frontJack.jack,
      rearJack.jack,
      pressureSystem.pressureLevel.value,
      pitStrategy.strategyScore.value,
      gameMode.value === 'multiplayer' ? multiplayer.teamAccuracy.value : 100,
      pitWorkflow.perfectCount.value,
      pitWorkflow.goodCount.value,
      pitWorkflow.missCount.value
    );

    finalScore.value = result.score;
    finalGrade.value = result.grade;
    resultDetails.timeBonus = result.timeBonus;
    resultDetails.tireBonus = result.tireBonus;
    resultDetails.fuelBonus = result.fuelBonus;
    resultDetails.jackBonus = result.jackBonus;
    resultDetails.penalty = result.penalty;
    resultDetails.pressureBonus = result.pressureBonus;
    resultDetails.strategyBonus = result.strategyBonus;
    resultDetails.teamworkBonus = result.teamworkBonus;
    resultDetails.totalPitTime = result.totalPitTime;

    if (result.score > bestScore.value) {
      bestScore.value = result.score;
      saveBestScore(result.score);
    }
    
    if (gameMode.value !== 'training') {
      leaderboard.submitScore(
        leaderboard.userTeamName.value,
        result.score,
        result.totalPitTime,
        pitWorkflow.perfectCount.value,
        carType.value
      );
    }

    setTimeout(() => {
      phase.value = 'result';
    }, 1500);
  }

  function resetGame(): void {
    timer.reset();
    tireGame.reset();
    fuelGame.reset();
    pitWorkflow.reset();
    frontJack.reset();
    rearJack.reset();
    pressureSystem.reset();
    pitStrategy.reset();
    penalties.value = 0;
    finalScore.value = 0;
    finalGrade.value = 'D';
    resultDetails.timeBonus = 0;
    resultDetails.tireBonus = 0;
    resultDetails.fuelBonus = 0;
    resultDetails.jackBonus = 0;
    resultDetails.penalty = 0;
    resultDetails.pressureBonus = 0;
    resultDetails.strategyBonus = 0;
    resultDetails.teamworkBonus = 0;
    resultDetails.totalPitTime = 0;
  }

  function goToStart(): void {
    phase.value = 'start';
    resetGame();
    trainingMode.reset();
  }

  function goToLeaderboard(): void {
    phase.value = 'leaderboard';
    leaderboard.loadLeaderboard();
  }

  function startTraining(focus: TrainingFocus): void {
    trainingMode.setTrainingFocus(focus);
    trainingMode.startTraining();
    pitWorkflow.initializeWorkflow(carType.value);
    phase.value = 'entering';
    
    setTimeout(() => {
      phase.value = 'racing';
      timer.start();
      pitWorkflow.start();
    }, 1500);
  }

  function finishTraining(): void {
    const result = trainingMode.finishTraining();
    finalScore.value = result.score;
    finalGrade.value = getGradeFromScore(result.score);
    phase.value = 'result';
  }

  function getGradeFromScore(score: number): string {
    if (score >= 2000) return 'S';
    if (score >= 1500) return 'A';
    if (score >= 1000) return 'B';
    if (score >= 500) return 'C';
    return 'D';
  }

  return {
    phase,
    gameMode,
    carType,
    carConfig,
    penalties,
    bestScore,
    finalScore,
    finalGrade,
    resultDetails,
    lap,
    racePosition,
    timer,
    tireGame,
    fuelGame,
    pitWorkflow,
    frontJack,
    rearJack,
    pressureSystem,
    pitStrategy,
    multiplayer,
    trainingMode,
    leaderboard,
    allTiresDone,
    fuelDone,
    workflowComplete,
    isGameComplete,
    canStartGame,
    goToModeSelect,
    selectGameMode,
    selectCarType,
    confirmStrategy,
    startGame,
    handleTireAction,
    handleStepAction,
    handleJackAction,
    startFueling,
    stopFueling,
    goToStart,
    startTraining,
    finishTraining,
    resetGame
  };
}
