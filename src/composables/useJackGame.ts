import { reactive, ref, computed, onUnmounted } from 'vue';
import type { JackState, Quality, CarType } from '@/types/game';

export function useJackGame(position: 'front' | 'rear') {
  const jack = reactive<JackState>({
    position,
    status: 'idle',
    quality: null,
    indicatorPosition: 0,
    perfectZone: { start: 45, end: 55 },
    goodZone: { start: 35, end: 65 }
  });

  const pressureMultiplier = ref(1.0);
  const carType = ref<CarType>('f1');
  const liftCount = ref(0);
  const consecutivePerfect = ref(0);

  let animationId: number | null = null;
  let direction = 1;
  const baseSpeed = ref(2.0);
  const stepStartTime = ref(0);

  const currentSpeed = computed(() => {
    return baseSpeed.value * pressureMultiplier.value;
  });

  const isJackedUp = computed(() => jack.status === 'up');
  const isJacking = computed(() => jack.status === 'lifting' || jack.status === 'lowering');

  function setPressureMultiplier(multiplier: number): void {
    pressureMultiplier.value = Math.max(0.5, Math.min(2.5, multiplier));
  }

  function setCarType(type: CarType): void {
    carType.value = type;
    const speedMap: Record<CarType, number> = {
      f1: 2.5,
      endurance: 1.8,
      nascar: 2.0
    };
    baseSpeed.value = speedMap[type] || 2.0;

    const zoneMap: Record<CarType, { perfect: number; good: number }> = {
      f1: { perfect: 8, good: 20 },
      endurance: { perfect: 12, good: 28 },
      nascar: { perfect: 10, good: 24 }
    };
    const zones = zoneMap[type] || { perfect: 10, good: 20 };
    const perfectCenter = 50;
    const goodCenter = 50;
    jack.perfectZone = {
      start: perfectCenter - zones.perfect / 2,
      end: perfectCenter + zones.perfect / 2
    };
    jack.goodZone = {
      start: goodCenter - zones.good / 2,
      end: goodCenter + zones.good / 2
    };
  }

  function applyPressureToZones(pressureLevel: number): void {
    const basePerfect = carType.value === 'f1' ? 8 : carType.value === 'nascar' ? 10 : 12;
    const baseGood = carType.value === 'f1' ? 20 : carType.value === 'nascar' ? 24 : 28;

    const shrinkFactor = 1 - (pressureLevel / 100) * 0.4;
    const perfectWidth = Math.max(4, basePerfect * shrinkFactor);
    const goodWidth = Math.max(12, baseGood * shrinkFactor);

    const perfectCenter = 50 + (Math.random() - 0.5) * (pressureLevel / 100) * 10;
    const goodCenter = 50;

    jack.perfectZone = {
      start: perfectCenter - perfectWidth / 2,
      end: perfectCenter + perfectWidth / 2
    };
    jack.goodZone = {
      start: goodCenter - goodWidth / 2,
      end: goodCenter + goodWidth / 2
    };
  }

  function startJack(): boolean {
    if (jack.status !== 'idle' && jack.status !== 'down') return false;

    jack.status = 'lifting';
    jack.quality = null;
    jack.indicatorPosition = 0;
    direction = 1;
    stepStartTime.value = performance.now();
    animate();
    return true;
  }

  function animate(): void {
    if (jack.status !== 'lifting' && jack.status !== 'lowering') return;

    const speed = currentSpeed.value;
    const wobble = Math.sin(performance.now() / 100) * (pressureMultiplier.value - 1) * 0.5;
    jack.indicatorPosition += direction * (speed + wobble);

    if (jack.indicatorPosition >= 100) {
      jack.indicatorPosition = 100;
      if (jack.status === 'lifting') {
        jack.status = 'up';
      } else {
        jack.status = 'down';
      }
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
      return;
    } else if (jack.indicatorPosition <= 0) {
      jack.indicatorPosition = 0;
      direction = 1;
    }

    animationId = requestAnimationFrame(animate);
  }

  function attemptJack(): { quality: Quality; penalty: number; timeBonus: number } {
    if (jack.status !== 'lifting' && jack.status !== 'lowering') {
      return { quality: null, penalty: 0, timeBonus: 0 };
    }

    stopAnimation();

    const pos = jack.indicatorPosition;
    let quality: Quality = 'miss';
    let penalty = 0.3;
    let timeBonus = 0;

    if (pos >= jack.perfectZone.start && pos <= jack.perfectZone.end) {
      quality = 'perfect';
      penalty = 0;
      timeBonus = 0.15;
      consecutivePerfect.value++;
      if (consecutivePerfect.value >= 3) {
        timeBonus += 0.1;
      }
    } else if (pos >= jack.goodZone.start && pos <= jack.goodZone.end) {
      quality = 'good';
      penalty = 0.1;
      timeBonus = 0.05;
      consecutivePerfect.value = 0;
    } else {
      quality = 'miss';
      consecutivePerfect.value = 0;
    }

    jack.quality = quality;

    if (jack.status === 'lifting') {
      jack.status = 'up';
      liftCount.value++;
    } else if (jack.status === 'lowering') {
      jack.status = 'down';
    }

    return { quality, penalty, timeBonus };
  }

  function lowerJack(): boolean {
    if (jack.status !== 'up') return false;

    jack.status = 'lowering';
    jack.quality = null;
    jack.indicatorPosition = 100;
    direction = -1;
    stepStartTime.value = performance.now();
    animate();
    return true;
  }

  function stopAnimation(): void {
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  function quickJack(): { quality: Quality; penalty: number } {
    if (jack.status === 'idle' || jack.status === 'down') {
      startJack();
      return { quality: null, penalty: 0 };
    }
    if (jack.status === 'lifting' || jack.status === 'lowering') {
      return attemptJack();
    }
    if (jack.status === 'up') {
      lowerJack();
      return { quality: null, penalty: 0 };
    }
    return { quality: null, penalty: 0 };
  }

  function reset(): void {
    stopAnimation();
    jack.status = 'idle';
    jack.quality = null;
    jack.indicatorPosition = 0;
    liftCount.value = 0;
    consecutivePerfect.value = 0;
  }

  onUnmounted(() => {
    stopAnimation();
  });

  return {
    jack,
    isJackedUp,
    isJacking,
    liftCount,
    consecutivePerfect,
    startJack,
    attemptJack,
    lowerJack,
    quickJack,
    setPressureMultiplier,
    setCarType,
    applyPressureToZones,
    reset
  };
}
