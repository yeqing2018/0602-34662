import { ref, reactive, computed, onUnmounted } from 'vue';
import type { PitStep, PitStepStatus, PitCrewRole, Quality, StepActionResult, CarType } from '@/types/game';
import { createPitWorkflow, getStepName, getStepsByRole } from '@/config/carConfigs';

export function usePitWorkflow() {
  const steps = reactive<PitStep[]>([]);
  const currentStepId = ref<string | null>(null);
  const isAnimating = ref(false);
  const activeStepIds = ref<string[]>([]);
  
  let animationFrameId: number | null = null;
  let startTime: number = 0;
  const stepStartTimes = new Map<string, number>();

  const allStepsCompleted = computed(() => {
    return steps.every(step => step.status === 'completed');
  });

  const completedSteps = computed(() => {
    return steps.filter(step => step.status === 'completed');
  });

  const activeSteps = computed(() => {
    return steps.filter(step => step.status === 'active');
  });

  const pendingSteps = computed(() => {
    return steps.filter(step => step.status === 'pending');
  });

  const failedSteps = computed(() => {
    return steps.filter(step => step.status === 'failed');
  });

  const totalPitTime = computed(() => {
    return completedSteps.value.reduce((total, step) => total + step.time, 0);
  });

  const perfectCount = computed(() => {
    return steps.filter(step => step.quality === 'perfect').length;
  });

  const goodCount = computed(() => {
    return steps.filter(step => step.quality === 'good').length;
  });

  const missCount = computed(() => {
    return steps.filter(step => step.quality === 'miss').length;
  });

  function initializeWorkflow(carType: CarType): void {
    const workflow = createPitWorkflow(carType);
    steps.splice(0, steps.length, ...workflow.steps);
    currentStepId.value = null;
    activeStepIds.value = [];
    isAnimating.value = false;
    stepStartTimes.clear();
  }

  function areDependenciesMet(step: PitStep): boolean {
    return step.dependsOn.every(depId => {
      const depStep = steps.find(s => s.id === depId);
      return depStep && depStep.status === 'completed';
    });
  }

  function startStep(stepId: string): boolean {
    const step = steps.find(s => s.id === stepId);
    if (!step || step.status !== 'pending') return false;
    if (!areDependenciesMet(step)) return false;

    step.status = 'active';
    step.quality = null;
    step.indicatorPosition = 0;
    step.attempts = 0;
    currentStepId.value = stepId;
    
    if (!activeStepIds.value.includes(stepId)) {
      activeStepIds.value.push(stepId);
    }
    
    stepStartTimes.set(stepId, performance.now());
    animateStep(step);
    
    return true;
  }

  function startAvailableSteps(role?: PitCrewRole): PitStep[] {
    const availableSteps = pendingSteps.value.filter(step => {
      if (!areDependenciesMet(step)) return false;
      if (role && step.role !== role) return false;
      return true;
    });

    const startedSteps: PitStep[] = [];
    availableSteps.forEach(step => {
      if (startStep(step.id)) {
        startedSteps.push(step);
      }
    });

    return startedSteps;
  }

  function animateStep(step: PitStep): void {
    if (step.status !== 'active') return;

    const elapsed = performance.now() - (stepStartTimes.get(step.id) || 0);
    const progress = Math.min(100, (elapsed / (step.maxTime * 1000)) * 100);
    
    step.indicatorPosition = progress;

    if (progress >= 100) {
      failStep(step.id);
      return;
    }

    animationFrameId = requestAnimationFrame(() => animateStep(step));
  }

  function attemptStep(stepId: string): StepActionResult {
    const step = steps.find(s => s.id === stepId);
    if (!step || step.status !== 'active') {
      return { quality: null, penalty: 0, timeBonus: 0 };
    }

    const pos = step.indicatorPosition;
    let quality: Quality = 'miss';
    let penalty = 0.5;
    let timeBonus = 0;

    if (pos >= step.perfectZone.start && pos <= step.perfectZone.end) {
      quality = 'perfect';
      penalty = 0;
      timeBonus = 0.1;
    } else if (pos >= step.goodZone.start && pos <= step.goodZone.end) {
      quality = 'good';
      penalty = 0;
      timeBonus = 0.05;
    } else {
      quality = 'miss';
      penalty = 0.5;
    }

    step.quality = quality;
    step.attempts++;

    const startTime = stepStartTimes.get(step.id) || 0;
    step.time = (performance.now() - startTime) / 1000 + penalty;

    if (quality !== 'miss') {
      step.status = 'completed';
      const idx = activeStepIds.value.indexOf(stepId);
      if (idx > -1) {
        activeStepIds.value.splice(idx, 1);
      }
    } else {
      step.indicatorPosition = 0;
      stepStartTimes.set(stepId, performance.now());
      animateStep(step);
    }

    return { quality, penalty, timeBonus };
  }

  function failStep(stepId: string): void {
    const step = steps.find(s => s.id === stepId);
    if (!step || step.status !== 'active') return;

    step.status = 'failed';
    step.quality = 'miss';
    
    const startTime = stepStartTimes.get(step.id) || 0;
    step.time = (performance.now() - startTime) / 1000 + 1.0;

    const idx = activeStepIds.value.indexOf(stepId);
    if (idx > -1) {
      activeStepIds.value.splice(idx, 1);
    }
  }

  function resetStep(stepId: string): void {
    const step = steps.find(s => s.id === stepId);
    if (!step) return;

    step.status = 'pending';
    step.quality = null;
    step.time = 0;
    step.indicatorPosition = 0;
    step.attempts = 0;
    stepStartTimes.delete(stepId);
  }

  function getStepsForRole(role: PitCrewRole): PitStep[] {
    return getStepsByRole(steps, role);
  }

  function getStepById(stepId: string): PitStep | undefined {
    return steps.find(s => s.id === stepId);
  }

  function getNextStepForRole(role: PitCrewRole): PitStep | undefined {
    return pendingSteps.value.find(step => 
      step.role === role && areDependenciesMet(step)
    );
  }

  function start(): void {
    startTime = performance.now();
    startAvailableSteps();
  }

  function reset(): void {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    
    steps.forEach(step => {
      step.status = 'pending';
      step.quality = null;
      step.time = 0;
      step.indicatorPosition = 0;
      step.attempts = 0;
    });
    
    currentStepId.value = null;
    activeStepIds.value = [];
    isAnimating.value = false;
    stepStartTimes.clear();
  }

  onUnmounted(() => {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }
  });

  return {
    steps,
    currentStepId,
    activeStepIds,
    isAnimating,
    allStepsCompleted,
    completedSteps,
    activeSteps,
    pendingSteps,
    failedSteps,
    totalPitTime,
    perfectCount,
    goodCount,
    missCount,
    initializeWorkflow,
    startStep,
    startAvailableSteps,
    attemptStep,
    failStep,
    resetStep,
    getStepsForRole,
    getStepById,
    getNextStepForRole,
    start,
    reset,
    getStepName
  };
}
