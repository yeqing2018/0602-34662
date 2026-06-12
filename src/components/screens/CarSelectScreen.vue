<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft, Clock, Gauge, Zap, AlertCircle } from 'lucide-vue-next';
import GameButton from '@/components/ui/GameButton.vue';
import type { CarType, CarConfig } from '@/types/game';
import { CAR_CONFIGS } from '@/config/carConfigs';
import { getDifficultyColor, getDifficultyText } from '@/utils/score';

const emit = defineEmits<{
  select: [type: CarType];
  back: [];
}>();

const cars = computed(() => Object.values(CAR_CONFIGS));

function getCarIcon(config: CarConfig): string {
  return config.icon;
}

function handleSelect(type: CarType) {
  emit('select', type);
}
</script>

<template>
  <div class="min-h-screen w-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-8">
    <div class="absolute inset-0 overflow-hidden">
      <div class="absolute top-1/3 left-1/3 w-96 h-96 bg-red-500/10 rounded-full blur-3xl" />
      <div class="absolute bottom-1/3 right-1/3 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
    </div>
    
    <div class="relative z-10 w-full max-w-5xl flex flex-col items-center gap-8">
      <button
        @click="emit('back')"
        class="self-start flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft class="w-5 h-5" />
        <span>返回</span>
      </button>
      
      <div class="text-center">
        <h1 class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-400 to-red-400 uppercase tracking-wider mb-2">
          选择赛车类型
        </h1>
        <p class="text-slate-400">不同的赛车有不同的维修流程和难度</p>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
        <div
          v-for="car in cars"
          :key="car.type"
          :class="[
            'relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300',
            'hover:scale-105 hover:shadow-2xl',
            'bg-slate-800/50 border-slate-700 hover:border-amber-500/50'
          ]"
          @click="handleSelect(car.type)"
        >
          <div class="absolute top-3 right-3">
            <span :class="[
              'px-3 py-1 rounded-full text-xs font-bold uppercase',
              getDifficultyColor(car.difficulty),
              'bg-slate-700/50'
            ]">
              {{ getDifficultyText(car.difficulty) }}
            </span>
          </div>
          
          <div class="text-6xl mb-4">{{ getCarIcon(car) }}</div>
          
          <h3 class="text-xl font-bold text-white mb-2">{{ car.name }}</h3>
          <p class="text-slate-400 text-sm mb-4 h-16">{{ car.description }}</p>
          
          <div class="space-y-2 mb-4">
            <div class="flex items-center gap-2 text-sm">
              <Clock class="w-4 h-4 text-cyan-400" />
              <span class="text-slate-400">标准进站:</span>
              <span class="text-white font-mono">{{ car.basePitTime }}s</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <Gauge class="w-4 h-4 text-amber-400" />
              <span class="text-slate-400">轮胎数量:</span>
              <span class="text-white font-mono">{{ car.tireCount }}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <Zap class="w-4 h-4 text-green-400" />
              <span class="text-slate-400">油箱容量:</span>
              <span class="text-white font-mono">{{ car.fuelCapacity }}L</span>
            </div>
          </div>
          
          <div class="flex items-start gap-2 p-3 bg-slate-700/30 rounded-lg">
            <AlertCircle class="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div class="text-xs text-slate-400">
              <span class="text-slate-300">维修步骤: </span>
              {{ car.requiredSteps.length }} 步
              <template v-if="car.hasFrontWing">，含前翼调整</template>
              <template v-if="car.hasRearWing">，含后翼调整</template>
            </div>
          </div>
          
          <div class="mt-4">
            <GameButton size="md" variant="primary" class="w-full">
              选择此车
            </GameButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
