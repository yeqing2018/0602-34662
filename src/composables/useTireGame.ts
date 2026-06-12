import { ref, reactive, computed, onUnmounted } from 'vue';
import type { TireState, TirePosition, Quality, CarType, TireCompound } from '@/types/game';

type TirePhase = 'loosen' | 'remove' | 'install' | 'tighten';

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
    attempts: 0,
    compound: 'medium' as TireCompound,
    wear: 0
  }));
}

export function useTireGame() {
  const tires = reactive<TireState[]>(createInitialTires());
  const currentTireIndex = ref(-1);
  const isAnimating = ref(false);
  const pressureMultiplier = ref(1.0);
  const carType = ref<CarType>('f1');
  const consecutivePerfect = ref(0);
  const tirePhase = ref<TirePhase>('loosen');
  const totalPerfect = ref(0);

  let animationId: number | null = null;
  let direction = 1;
  const baseSpeed = ref(2.0);

  const allDone = computed(() => tires.every((t) => t.status === 'done'));

  const doneCount = computed(() => tires.filter(t => t.status === 'done').length);

  const averageQuality = computed(() => {
    const doneTires = tires.filter(t => t.status === 'done' && t.quality);
    if (doneTires.length === 0) return null;
    const perfectCount = doneTires.filter(t => t.quality === 'perfect').length;
    const goodCount = doneTires.filter(t => t.quality === 'good').length;
    if (perfectCount === doneTires.length) return 'perfect';
    if (perfectCount + goodCount === doneTires.length) return 'good';
    return 'mixed';
  });

  function getTireByPosition(position: TirePosition): TireState | undefined {
    return tires.find((t) => t.position === position);
  }

  function setCarType(type: CarType): void {
    carType.value = type;
    const speedMap: Record<CarType, number> = {
      f1: 2.8,
      endurance: 1.8,
      nascar: 2.2
    };
    baseSpeed.value = speedMap[type] || 2.0;

    const zoneMap: Record<CarType, { perfect: number; good: number }> = {
      f1: { perfect: 10, good: 22 },
      endurance: { perfect: 14, good: 30 },
      nascar: { perfect: 12, good: 26 }
    };
    const zones = zoneMap[type] || { perfect: 10, good: 20 };

    tires.forEach(tire => {
      const perfectCenter = 50;
      const goodCenter = 50;
      tire.perfectZone = {
        start: perfectCenter - zones.perfect / 2,
        end: perfectCenter + zones.perfect / 2
      };
      tire.goodZone = {
        start: goodCenter - zones.good / 2,
        end: goodCenter + zones.good / 2
      };
    });
  }

  function setPressureMultiplier(multiplier: number): void {
    pressureMultiplier.value = Math.max(0.5, Math.min(2.5, multiplier));
  }

  function applyPressureToZones(pressureLevel: number): void {
    const basePerfect = carType.value === 'f1' ? 10 : carType.value === 'nascar' ? 12 : 14;
    const baseGood = carType.value === 'f1' ? 22 : carType.value === 'nascar' ? 26 : 30;

    const shrinkFactor = 1 - (pressureLevel / 100) * 0.45;
    const perfectWidth = Math.max(5, basePerfect * shrinkFactor);
    const goodWidth = Math.max(14, baseGood * shrinkFactor);

    tires.forEach(tire => {
      const perfectCenter = 50 + (Math.random() - 0.5) * (pressureLevel / 100) * 12;
      const goodCenter = 50;

      tire.perfectZone = {
        start: perfectCenter - perfectWidth / 2,
        end: perfectCenter + perfectWidth / 2
      };
      tire.goodZone = {
        start: goodCenter - goodWidth / 2,
        end: goodCenter + goodWidth / 2
      };
    });
  }

  function setTireCompound(compound: TireCompound): void {
    tires.forEach(tire => {
      tire.compound = compound;
    });
  }

  function startTire(position: TirePosition): boolean {
    const tire = getTireByPosition(position);
    if (!tire || tire.status === 'done') return false;

    if (currentTireIndex.value >= 0 && currentTireIndex.value !== tire.id) {
      stopAnimation();
    }

    tire.status = 'active';
    tire.quality = null;
    currentTireIndex.value = tire.id;
    isAnimating.value = true;

    direction = 1;
    tire.indicatorPosition = 0;

    animate(tire);
    return true;
  }

  function getCurrentSpeed(): number {
    const base = baseSpeed.value * pressureMultiplier.value;
    const phaseMultiplier = tirePhase.value === 'loosen' || tirePhase.value === 'tighten' ? 1.2 : 0.9;
    return base * phaseMultiplier;
  }

  function animate(tire: TireState): void {
    if (!isAnimating.value || tire.status !== 'active') return;

    const speed = getCurrentSpeed();
    const wobble = Math.sin(performance.now() / 80) * (pressureMultiplier.value - 1) * 0.6;
    tire.indicatorPosition += direction * (speed + wobble);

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
    isAnimating.value = false;
  }

  function attemptTire(position: TirePosition): { quality: Quality; penalty: number; timeBonus: number } {
    const tire = getTireByPosition(position);
    if (!tire || tire.status !== 'active') {
      return { quality: null, penalty: 0, timeBonus: 0 };
    }

    stopAnimation();
    isAnimating.value = false;
    tire.attempts++;

    const pos = tire.indicatorPosition;
    let quality: Quality = 'miss';
    let penalty = 2;
    let timeBonus = 0;

    if (pos >= tire.perfectZone.start && pos <= tire.perfectZone.end) {
      quality = 'perfect';
      penalty = 0;
      timeBonus = 0.2;
      totalPerfect.value++;
      consecutivePerfect.value++;
      if (consecutivePerfect.value >= 4) {
        timeBonus += 0.15;
      }
    } else if (pos >= tire.goodZone.start && pos <= tire.goodZone.end) {
      quality = 'good';
      penalty = 0.5;
      timeBonus = 0.08;
      consecutivePerfect.value = 0;
    } else {
      quality = 'miss';
      consecutivePerfect.value = 0;
    }

    tire.quality = quality;

    if (quality !== 'miss') {
      tire.status = 'done';
      currentTireIndex.value = -1;
    } else {
      isAnimating.value = true;
      animate(tire);
    }

    return { quality, penalty, timeBonus };
  }

  function nextPhase(): void {
    const phases: TirePhase[] = ['loosen', 'remove', 'install', 'tighten'];
    const currentIndex = phases.indexOf(tirePhase.value);
    if (currentIndex < phases.length - 1) {
      tirePhase.value = phases[currentIndex + 1];
    }
  }

  function reset(): void {
    stopAnimation();
    currentTireIndex.value = -1;
    isAnimating.value = false;
    consecutivePerfect.value = 0;
    totalPerfect.value = 0;
    tirePhase.value = 'loosen';

    tires.forEach((tire) => {
      tire.status = 'idle';
      tire.quality = null;
      tire.indicatorPosition = 0;
      tire.attempts = 0;
      tire.wear = 0;
    });
  }

  function resetForNewPhase(): void {
    stopAnimation();
    currentTireIndex.value = -1;
    isAnimating.value = false;

    tires.forEach((tire) => {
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
    doneCount,
    averageQuality,
    consecutivePerfect,
    totalPerfect,
    tirePhase,
    startTire,
    attemptTire,
    setCarType,
    setPressureMultiplier,
    applyPressureToZones,
    setTireCompound,
    nextPhase,
    reset,
    resetForNewPhase,
    getTireByPosition
  };
}
