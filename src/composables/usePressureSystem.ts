import { ref, reactive, computed } from 'vue';
import type { PressureSystem, WeatherCondition, TrackCondition, CarType } from '@/types/game';

export function usePressureSystem() {
  const pressure = reactive<PressureSystem>({
    level: 0,
    racePosition: 1,
    totalCars: 20,
    lapsRemaining: 10,
    totalLaps: 50,
    weatherCondition: 'dry',
    trackCondition: 'green',
    timePressure: 0,
    opponentGap: 2.5,
    difficultyMultiplier: 1.0
  });

  const pressureLevel = computed(() => {
    let level = 0;

    if (pressure.racePosition <= 3) {
      level += 25;
    } else if (pressure.racePosition <= 10) {
      level += 15;
    }

    const lapProgress = 1 - (pressure.lapsRemaining / pressure.totalLaps);
    level += lapProgress * 30;

    if (pressure.opponentGap < 1.0) {
      level += 20;
    } else if (pressure.opponentGap < 2.0) {
      level += 10;
    }

    if (pressure.weatherCondition === 'heavy-rain') {
      level += 25;
    } else if (pressure.weatherCondition === 'light-rain') {
      level += 15;
    } else if (pressure.weatherCondition === 'drying') {
      level += 10;
    }

    if (pressure.trackCondition === 'safety-car') {
      level += 15;
    } else if (pressure.trackCondition === 'yellow') {
      level += 10;
    } else if (pressure.trackCondition === 'red-flag') {
      level += 5;
    }

    level += pressure.timePressure * 10;

    level *= pressure.difficultyMultiplier;

    return Math.min(100, Math.max(0, level));
  });

  const pressureDescription = computed(() => {
    const level = pressureLevel.value;
    if (level >= 80) return { text: '极限压力', color: 'text-red-500', bgColor: 'bg-red-500' };
    if (level >= 60) return { text: '高压', color: 'text-orange-500', bgColor: 'bg-orange-500' };
    if (level >= 40) return { text: '中等压力', color: 'text-yellow-500', bgColor: 'bg-yellow-500' };
    if (level >= 20) return { text: '低压', color: 'text-green-500', bgColor: 'bg-green-500' };
    return { text: '放松', color: 'text-cyan-500', bgColor: 'bg-cyan-500' };
  });

  const speedMultiplier = computed(() => {
    return 1 + (pressureLevel.value / 100) * 0.5;
  });

  const indicatorSpeedMultiplier = computed(() => {
    return 1 + (pressureLevel.value / 100) * 0.8;
  });

  const perfectZoneWidth = computed(() => {
    const baseWidth = 10;
    const reduction = (pressureLevel.value / 100) * 0.4;
    return Math.max(5, baseWidth * (1 - reduction));
  });

  function updateRacePosition(position: number): void {
    pressure.racePosition = Math.max(1, Math.min(pressure.totalCars, position));
  }

  function updateLapsRemaining(laps: number): void {
    pressure.lapsRemaining = Math.max(0, Math.min(pressure.totalLaps, laps));
  }

  function updateWeather(condition: WeatherCondition): void {
    pressure.weatherCondition = condition;
  }

  function updateTrackCondition(condition: TrackCondition): void {
    pressure.trackCondition = condition;
  }

  function updateOpponentGap(gap: number): void {
    pressure.opponentGap = Math.max(0, gap);
  }

  function updateTimePressure(timePressure: number): void {
    pressure.timePressure = Math.max(0, Math.min(10, timePressure));
  }

  function setDifficulty(carType: CarType): void {
    const multipliers: Record<CarType, number> = {
      f1: 1.5,
      endurance: 1.0,
      nascar: 0.8
    };
    pressure.difficultyMultiplier = multipliers[carType] || 1.0;
  }

  function setCriticalMoment(isCritical: boolean): void {
    if (isCritical) {
      pressure.timePressure = 8;
    } else {
      pressure.timePressure = 0;
    }
  }

  function reset(): void {
    pressure.level = 0;
    pressure.racePosition = 1;
    pressure.lapsRemaining = 10;
    pressure.weatherCondition = 'dry';
    pressure.trackCondition = 'green';
    pressure.timePressure = 0;
    pressure.opponentGap = 2.5;
  }

  return {
    pressure,
    pressureLevel,
    pressureDescription,
    speedMultiplier,
    indicatorSpeedMultiplier,
    perfectZoneWidth,
    updateRacePosition,
    updateLapsRemaining,
    updateWeather,
    updateTrackCondition,
    updateOpponentGap,
    updateTimePressure,
    setDifficulty,
    setCriticalMoment,
    reset
  };
}
