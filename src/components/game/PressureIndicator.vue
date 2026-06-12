<script setup lang="ts">
import { computed } from 'vue';
import { AlertTriangle, Zap, CloudRain, Flag, Timer, Users } from 'lucide-vue-next';
import type { PressureSystem } from '@/types/game';

interface Props {
  pressure: PressureSystem;
  pressureLevel: number;
  pressureDescription: { text: string; color: string; bgColor: string };
}

const props = defineProps<Props>();

const pressureSegments = computed(() => {
  return [
    { threshold: 20, label: '放松', color: 'bg-cyan-500' },
    { threshold: 40, label: '低压', color: 'bg-green-500' },
    { threshold: 60, label: '中等', color: 'bg-yellow-500' },
    { threshold: 80, label: '高压', color: 'bg-orange-500' },
    { threshold: 100, label: '极限', color: 'bg-red-500' }
  ];
});

const activeSegment = computed(() => {
  for (let i = props.pressureSegments.length - 1; i >= 0; i--) {
    if (props.pressureLevel >= props.pressureSegments[i].threshold) {
      return i;
    }
  }
  return -1;
});

const pressureFactors = computed(() => {
  const factors = [];
  
  if (props.pressure.racePosition <= 3) {
    factors.push({ 
      icon: Flag, 
      text: `排名第${props.pressure.racePosition}`, 
      impact: 25,
      color: 'text-amber-400'
    });
  }
  
  const lapProgress = 1 - (props.pressure.lapsRemaining / props.pressure.totalLaps);
  if (lapProgress > 0.7) {
    factors.push({ 
      icon: Timer, 
      text: `比赛末期`, 
      impact: 30,
      color: 'text-red-400'
    });
  }
  
  if (props.pressure.opponentGap < 2.0) {
    factors.push({ 
      icon: Users, 
      text: `对手差距${props.pressure.opponentGap.toFixed(1)}s`, 
      impact: 20,
      color: 'text-orange-400'
    });
  }
  
  if (props.pressure.weatherCondition !== 'dry') {
    factors.push({ 
      icon: CloudRain, 
      text: `天气变化`, 
      impact: 25,
      color: 'text-blue-400'
    });
  }
  
  if (props.pressure.trackCondition !== 'green') {
    factors.push({ 
      icon: AlertTriangle, 
      text: `赛道状况`, 
      impact: 15,
      color: 'text-yellow-400'
    });
  }
  
  return factors;
});
</script>

<template>
  <div class="bg-slate-800/50 backdrop-blur rounded-xl p-4 border border-slate-700">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
        <Zap class="w-4 h-4 text-amber-400" />
        压力系统
      </h3>
      <div :class="['px-3 py-1 rounded-full text-xs font-bold uppercase', pressureDescription.bgColor, 'text-white']">
        {{ pressureDescription.text }}
      </div>
    </div>
    
    <div class="flex items-end gap-1 mb-4 h-12">
      <div
        v-for="(segment, index) in pressureSegments"
        :key="segment.threshold"
        :class="[
          'flex-1 rounded-t transition-all duration-300',
          index <= activeSegment ? segment.color : 'bg-slate-700',
          index <= activeSegment ? 'opacity-100' : 'opacity-30'
        ]"
        :style="{ height: `${(index + 1) * 20}%` }"
      />
    </div>
    
    <div class="flex justify-between text-[10px] text-slate-500 mb-4">
      <span>0%</span>
      <span>20%</span>
      <span>40%</span>
      <span>60%</span>
      <span>80%</span>
      <span>100%</span>
    </div>
    
    <div class="mb-3">
      <div class="flex justify-between text-sm mb-1">
        <span class="text-slate-400">当前压力值</span>
        <span :class="['font-bold font-mono', pressureDescription.color]">
          {{ Math.round(pressureLevel) }}%
        </span>
      </div>
      <div class="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          :class="['h-full transition-all duration-500', pressureDescription.bgColor]"
          :style="{ width: pressureLevel + '%' }"
        />
      </div>
    </div>
    
    <div v-if="pressureFactors.length > 0" class="space-y-2">
      <div class="text-xs text-slate-500 uppercase tracking-wider">影响因素</div>
      <div class="flex flex-wrap gap-2">
        <div
          v-for="(factor, index) in pressureFactors"
          :key="index"
          :class="[
            'flex items-center gap-1 px-2 py-1 rounded-lg text-xs',
            'bg-slate-700/50',
            factor.color
          ]"
        >
          <component :is="factor.icon" class="w-3 h-3" />
          <span>{{ factor.text }}</span>
          <span class="text-slate-400">+{{ factor.impact }}</span>
        </div>
      </div>
    </div>
    
    <div class="mt-4 pt-4 border-t border-slate-700">
      <div class="grid grid-cols-2 gap-3 text-xs">
        <div>
          <div class="text-slate-500">当前圈数</div>
          <div class="text-white font-bold">
            {{ pressure.totalLaps - pressure.lapsRemaining }}/{{ pressure.totalLaps }}
          </div>
        </div>
        <div>
          <div class="text-slate-500">比赛排名</div>
          <div class="text-white font-bold">P{{ pressure.racePosition }}</div>
        </div>
        <div>
          <div class="text-slate-500">天气</div>
          <div class="text-white font-bold capitalize">{{ pressure.weatherCondition }}</div>
        </div>
        <div>
          <div class="text-slate-500">赛道</div>
          <div class="text-white font-bold capitalize">{{ pressure.trackCondition }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
