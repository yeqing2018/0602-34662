import { reactive, ref, onUnmounted } from 'vue';
import type { FuelState, Quality } from '@/types/game';

export function useFuelGame() {
  const fuel = reactive<FuelState>({
    current: 0,
    target: 100,
    isFueling: false,
    status: 'idle',
    quality: null,
    overflow: 0
  });

  let animationId: number | null = null;
  const fuelSpeed = ref(0.8);
  let speedVariation = 0;

  function startFueling(): void {
    if (fuel.status === 'done') return;

    fuel.status = 'active';
    fuel.isFueling = true;
    speedVariation = 0;
    animate();
  }

  function animate(): void {
    if (!fuel.isFueling) return;

    speedVariation += 0.02;
    const currentSpeed = fuelSpeed.value + Math.sin(speedVariation) * 0.3;
    fuel.current += currentSpeed;

    if (fuel.current >= 100) {
      fuel.overflow = fuel.current - 100;
      fuel.current = 100;
    }

    animationId = requestAnimationFrame(animate);
  }

  function stopFueling(): { quality: Quality; penalty: number } {
    if (fuel.status !== 'active' || !fuel.isFueling) {
      return { quality: null, penalty: 0 };
    }

    fuel.isFueling = false;
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }

    const finalLevel = fuel.current;
    let quality: Quality = 'miss';
    let penalty = 0;

    if (finalLevel >= 95 && finalLevel <= 100) {
      quality = 'perfect';
      penalty = 0;
    } else if (finalLevel >= 80 && finalLevel < 95) {
      quality = 'good';
      penalty = 0.5;
    } else if (finalLevel > 100) {
      quality = 'miss';
      penalty = (finalLevel - 100) * 0.2;
    } else {
      quality = 'miss';
      penalty = 1;
    }

    fuel.quality = quality;
    fuel.status = 'done';

    return { quality, penalty };
  }

  function reset(): void {
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }

    fuel.current = 0;
    fuel.isFueling = false;
    fuel.status = 'idle';
    fuel.quality = null;
    fuel.overflow = 0;
    speedVariation = 0;
  }

  onUnmounted(() => {
    if (animationId) {
      cancelAnimationFrame(animationId);
    }
  });

  return {
    fuel,
    startFueling,
    stopFueling,
    reset
  };
}
