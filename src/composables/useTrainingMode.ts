import { ref, reactive, computed } from 'vue';
import type { TrainingFocus, PitCrewRole, TrainingResult } from '@/types/game';
import { getRoleName } from '@/config/carConfigs';

export function useTrainingMode() {
  const trainingFocus = ref<TrainingFocus>('all');
  const isTraining = ref(false);
  const currentLevel = ref(1);
  const totalXP = ref(0);
  const trainingResults = reactive<TrainingResult[]>([]);
  const currentSessionAttempts = ref(0);
  const currentSessionPerfect = ref(0);
  const currentSessionTotalTime = ref(0);

  const levelProgress = computed(() => {
    const xpForCurrentLevel = (currentLevel.value - 1) * 1000;
    const xpForNextLevel = currentLevel.value * 1000;
    const progressInLevel = totalXP.value - xpForCurrentLevel;
    const neededForNext = xpForNextLevel - xpForCurrentLevel;
    return Math.min(100, (progressInLevel / neededForNext) * 100);
  });

  const xpForNextLevel = computed(() => {
    return currentLevel.value * 1000 - totalXP.value;
  });

  const trainingRoles = computed((): PitCrewRole[] => {
    if (trainingFocus.value === 'all') {
      return [
        'front-jack',
        'rear-jack',
        'wheel-gun-fl',
        'wheel-gun-fr',
        'wheel-gun-rl',
        'wheel-gun-rr',
        'tire-carrier-fl',
        'tire-carrier-fr',
        'tire-carrier-rl',
        'tire-carrier-rr',
        'fueler',
        'front-wing',
        'rear-wing',
        'team-manager'
      ];
    }
    return [trainingFocus.value];
  });

  const currentSessionAccuracy = computed(() => {
    if (currentSessionAttempts.value === 0) return 0;
    return (currentSessionPerfect.value / currentSessionAttempts.value) * 100;
  });

  const currentSessionAverageTime = computed(() => {
    if (currentSessionAttempts.value === 0) return 0;
    return currentSessionTotalTime.value / currentSessionAttempts.value;
  });

  function setTrainingFocus(focus: TrainingFocus): void {
    trainingFocus.value = focus;
  }

  function startTraining(): void {
    isTraining.value = true;
    currentSessionAttempts.value = 0;
    currentSessionPerfect.value = 0;
    currentSessionTotalTime.value = 0;
  }

  function recordAttempt(
    role: PitCrewRole,
    quality: 'perfect' | 'good' | 'miss',
    time: number
  ): number {
    currentSessionAttempts.value++;
    currentSessionTotalTime.value += time;
    
    let xpGained = 0;
    
    if (quality === 'perfect') {
      xpGained = 100;
      currentSessionPerfect.value++;
    } else if (quality === 'good') {
      xpGained = 50;
    } else {
      xpGained = 10;
    }
    
    xpGained = Math.floor(xpGained * (1 + (currentLevel.value - 1) * 0.1));
    
    totalXP.value += xpGained;
    checkLevelUp();
    
    return xpGained;
  }

  function checkLevelUp(): void {
    const newLevel = Math.floor(totalXP.value / 1000) + 1;
    if (newLevel > currentLevel.value) {
      currentLevel.value = newLevel;
    }
  }

  function finishTraining(): TrainingResult {
    isTraining.value = false;
    
    const role = trainingFocus.value === 'all' ? 'team-manager' : trainingFocus.value;
    
    const result: TrainingResult = {
      role,
      score: currentSessionPerfect.value * 100 + (currentSessionAttempts.value - currentSessionPerfect.value) * 25,
      accuracy: currentSessionAccuracy.value,
      averageTime: currentSessionAverageTime.value,
      perfectCount: currentSessionPerfect.value,
      level: currentLevel.value,
      xp: totalXP.value
    };
    
    trainingResults.push(result);
    
    return result;
  }

  function getRoleLevel(role: PitCrewRole): number {
    const roleResults = trainingResults.filter(r => r.role === role);
    if (roleResults.length === 0) return 1;
    const totalXP = roleResults.reduce((sum, r) => sum + r.xp, 0);
    return Math.floor(totalXP / 500) + 1;
  }

  function getRoleStats(role: PitCrewRole): { accuracy: number; averageTime: number; perfectCount: number } {
    const roleResults = trainingResults.filter(r => r.role === role);
    if (roleResults.length === 0) {
      return { accuracy: 0, averageTime: 0, perfectCount: 0 };
    }
    
    const totalAttempts = roleResults.reduce((sum, r) => sum + (r.perfectCount / Math.max(1, r.accuracy / 100)), 0);
    const totalAccuracy = roleResults.reduce((sum, r) => sum + r.accuracy, 0);
    const totalTime = roleResults.reduce((sum, r) => sum + r.averageTime, 0);
    const totalPerfect = roleResults.reduce((sum, r) => sum + r.perfectCount, 0);
    
    return {
      accuracy: totalAccuracy / roleResults.length,
      averageTime: totalTime / roleResults.length,
      perfectCount: totalPerfect
    };
  }

  function reset(): void {
    isTraining.value = false;
    currentSessionAttempts.value = 0;
    currentSessionPerfect.value = 0;
    currentSessionTotalTime.value = 0;
  }

  function resetAllProgress(): void {
    totalXP.value = 0;
    currentLevel.value = 1;
    trainingResults.splice(0, trainingResults.length);
    reset();
  }

  return {
    trainingFocus,
    isTraining,
    currentLevel,
    totalXP,
    trainingResults,
    levelProgress,
    xpForNextLevel,
    trainingRoles,
    currentSessionAttempts,
    currentSessionPerfect,
    currentSessionAccuracy,
    currentSessionAverageTime,
    setTrainingFocus,
    startTraining,
    recordAttempt,
    finishTraining,
    getRoleLevel,
    getRoleStats,
    reset,
    resetAllProgress,
    getRoleName
  };
}
