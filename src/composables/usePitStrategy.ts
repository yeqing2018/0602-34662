import { ref, reactive, computed } from 'vue';
import type { PitStrategy, TireCompound, CarType, WeatherCondition } from '@/types/game';
import { CAR_CONFIGS } from '@/config/carConfigs';

export function usePitStrategy() {
  const strategy = reactive<PitStrategy>({
    selectedCompound: 'medium',
    targetFuel: 100,
    frontWingAdjustment: 0,
    rearWingAdjustment: 0,
    plannedLap: 20,
    reason: 'tire-wear'
  });

  const currentWeather = ref<WeatherCondition>('dry');

  const availableCompounds = computed(() => {
    const compounds: TireCompound[] = ['hard', 'medium', 'soft'];
    if (currentWeather.value !== 'dry') {
      compounds.push('intermediate', 'wet');
    }
    return compounds;
  });

  const recommendedCompound = computed((): TireCompound => {
    if (currentWeather.value === 'heavy-rain') return 'wet';
    if (currentWeather.value === 'light-rain' || currentWeather.value === 'drying') return 'intermediate';
    return 'medium';
  });

  const estimatedPitTime = computed(() => {
    let baseTime = 2.5;
    
    if (strategy.selectedCompound === 'soft') baseTime -= 0.2;
    if (strategy.selectedCompound === 'hard') baseTime += 0.2;
    
    if (strategy.frontWingAdjustment !== 0) baseTime += 0.5;
    if (strategy.rearWingAdjustment !== 0) baseTime += 0.5;
    
    const fuelTime = (strategy.targetFuel / 100) * 2;
    baseTime += fuelTime;
    
    return baseTime;
  });

  const strategyScore = computed(() => {
    let score = 100;
    
    if (strategy.selectedCompound === recommendedCompound.value) {
      score += 20;
    } else {
      score -= 15;
    }
    
    if (strategy.targetFuel >= 80 && strategy.targetFuel <= 100) {
      score += 10;
    } else if (strategy.targetFuel < 50) {
      score -= 20;
    }
    
    if (Math.abs(strategy.frontWingAdjustment) <= 5) {
      score += 5;
    }
    
    return Math.max(0, Math.min(150, score));
  });

  function selectCompound(compound: TireCompound): void {
    strategy.selectedCompound = compound;
  }

  function setTargetFuel(fuel: number): void {
    strategy.targetFuel = Math.max(0, Math.min(100, fuel));
  }

  function setFrontWingAdjustment(adjustment: number): void {
    strategy.frontWingAdjustment = Math.max(-10, Math.min(10, adjustment));
  }

  function setRearWingAdjustment(adjustment: number): void {
    strategy.rearWingAdjustment = Math.max(-10, Math.min(10, adjustment));
  }

  function setPlannedLap(lap: number): void {
    strategy.plannedLap = Math.max(1, lap);
  }

  function setReason(reason: PitStrategy['reason']): void {
    strategy.reason = reason;
  }

  function setWeather(weather: WeatherCondition): void {
    currentWeather.value = weather;
  }

  function autoSelectStrategy(
    carType: CarType,
    weather: WeatherCondition,
    currentLap: number,
    totalLaps: number,
    racePosition: number
  ): PitStrategy {
    const config = CAR_CONFIGS[carType];
    const lapsRemaining = totalLaps - currentLap;
    
    currentWeather.value = weather;
    
    let compound: TireCompound = 'medium';
    if (weather === 'heavy-rain') compound = 'wet';
    else if (weather === 'light-rain' || weather === 'drying') compound = 'intermediate';
    else if (lapsRemaining < 10) compound = 'soft';
    else if (lapsRemaining > 30) compound = 'hard';
    
    const targetFuel = Math.min(100, Math.ceil((lapsRemaining / totalLaps) * 100) + 10);
    
    let reason: PitStrategy['reason'] = 'tire-wear';
    if (weather !== 'dry') reason = 'weather';
    if (lapsRemaining < 5) reason = 'strategy';
    
    strategy.selectedCompound = compound;
    strategy.targetFuel = targetFuel;
    strategy.plannedLap = currentLap;
    strategy.reason = reason;
    strategy.frontWingAdjustment = racePosition <= 3 ? 2 : 0;
    strategy.rearWingAdjustment = 0;
    
    return { ...strategy };
  }

  function reset(): void {
    strategy.selectedCompound = 'medium';
    strategy.targetFuel = 100;
    strategy.frontWingAdjustment = 0;
    strategy.rearWingAdjustment = 0;
    strategy.plannedLap = 20;
    strategy.reason = 'tire-wear';
    currentWeather.value = 'dry';
  }

  return {
    strategy,
    currentWeather,
    availableCompounds,
    recommendedCompound,
    estimatedPitTime,
    strategyScore,
    selectCompound,
    setTargetFuel,
    setFrontWingAdjustment,
    setRearWingAdjustment,
    setPlannedLap,
    setReason,
    setWeather,
    autoSelectStrategy,
    reset
  };
}
