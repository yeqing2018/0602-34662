import { ref, reactive, computed, onUnmounted } from 'vue';
import type { TireState, TirePosition, Quality } from '@/types/game';

const TIRE_POSITIONS: TirePosition[] = [
  'front-left',
  'front-right',
  'rear-left',
  'rear-right'
];

function createInitialTires(): TireState[] {
  return TIRE_POSITIONS.map((position, index) => ({
    id: index,
    position,
    status: 'idle' as const,
    quality: null,
    indicatorPosition: 0,
    perfectZone: { start: 42, end: 58 },
    goodZone: { start: 30, end: 70 },
    attempts: 0
  }));
}

export function useTireGame() {
  const tires = reactive<TireState[]>(createInitialTires());
  const currentTireIndex = ref(-1);
  const isAnimating = ref(false);
  let animationId: number | null = null;
  let direction = 1;
  let speed = 1.5;

  const allDone = tires.every((t) => t.status === 'done');

  function getTireByPosition(position: TirePosition): TireState | undefined {
    return tires.find((t) => t.position === position);
  }

  function startTire(position: TirePosition): void {
    const tire = getTireByPosition(position);
    if (!tire || tire.status === 'done') return;

    if (currentTireIndex.value >= 0 && currentTireIndex.value !== tire.id) {
      stopAnimation();
    }

    tire.status = 'active';
    tire.quality = null;
    currentTireIndex.value = tire.id;
    isAnimating.value = true;

    speed = 1.2 + Math.random() * 0.8;
    direction = Math.random() > 0.5 ? 1 : -1;
    if (tire.indicatorPosition === 0) {
      tire.indicatorPosition = direction > 0 ? 0 : 100;
    }

    animate(tire);
  }

  function animate(tire: TireState): void {
    if (!isAnimating.value || tire.status !== 'active') return;

    tire.indicatorPosition += direction * speed;

    if (tire.indicatorPosition >= 100) {
      tire.indicatorPosition = 100;
      direction = -1;
    } else if (tire.indicatorPosition <= 0) {
      tire.indicatorPosition = 0;
      direction = 1;
    }

    animationId = requestAnimationFrame(() => animate(tire));
  }

  function stopAnimation(): void {
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
    isAnimating.value;
  }

  function attemptTire(position: TirePosition): { quality: Quality; penalty: number } {
    const tire = getTireByPosition(position);
    if (!tire || tire.status !== 'active') {
      return { quality: null, penalty: 0 };
    }

    stopAnimation();
    isAnimating.value = false;
    tire.attempts++;

    const pos = tire.indicatorPosition;
    let quality: Quality = 'miss';
    let penalty = 2;

    if (pos >= tire.perfectZone.start && pos <= tire.perfectZone.end) {
      quality = 'perfect';
      penalty = 0;
    } else if (pos >= tire.goodZone.start && pos <= tire.goodZone.end) {
      quality = 'good';
      penalty = 0.5;
    }

    tire.quality = quality;

    if (quality !== 'miss') {
      tire.status = 'done';
      currentTireIndex.value = -1;
    } else {
      isAnimating.value = true;
      animate(tire);
    }

    return { quality, penalty };
  }

  function reset(): void {
    stopAnimation();
    currentTireIndex.value = -1;
    isAnimating.value = false;

    tires.forEach((tire, index) => {
      tire.status = 'idle';
      tire.quality = null;
      tire.indicatorPosition = 0;
      tire.attempts = 0;
    });
  }

  onUnmounted(() => {
    stopAnimation();
  });

  return {
    tires,
    currentTireIndex,
    isAnimating,
    allDone,
    startTire,
    attemptTire,
    reset,
    getTireByPosition
  };
}
