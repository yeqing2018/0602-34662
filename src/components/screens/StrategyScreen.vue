<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft, Droplets, Wind, Calendar, Info, Sparkles, Clock, Target } from 'lucide-vue-next';
import GameButton from '@/components/ui/GameButton.vue';
import type { PitStrategy, TireCompound, CarType, WeatherCondition } from '@/types/game';
import { getTireCompoundName, getTireCompoundColor } from '@/config/carConfigs';
import { CAR_CONFIGS } from '@/config/carConfigs';

interface Props {
  strategy: PitStrategy;
  carType: CarType;
  strategyScore: number;
  estimatedPitTime: number;
  recommendedCompound: TireCompound;
  availableCompounds: TireCompound[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  confirm: [];
  back: [];
  updateStrategy: [strategy: Partial<PitStrategy>];
}>();

const carConfig = computed(() => CAR_CONFIGS[props.carType]);

const tireCompounds = computed(() => [
  { id: 'hard' as TireCompound, name: '硬胎', color: 'bg-gray-400', desc: '耐用但速度慢' },
  { id: 'medium' as TireCompound, name: '中性胎', color: 'bg-yellow-400', desc: '平衡选择' },
  { id: 'soft' as TireCompound, name: '软胎', color: 'bg-red-400', desc: '速度快但不耐用' },
  { id: 'intermediate' as TireCompound, name: '半雨胎', color: 'bg-green-400', desc: '小雨适用' },
  { id: 'wet' as TireCompound, name: '全雨胎', color: 'bg-blue-400', desc: '大雨适用' }
]);

const weatherOptions = [
  { id: 'dry' as WeatherCondition, name: '晴朗', icon: '☀️' },
  { id: 'light-rain' as WeatherCondition, name: '小雨', icon: '🌦️' },
  { id: 'heavy-rain' as WeatherCondition, name: '大雨', icon: '🌧️' },
  { id: 'drying' as WeatherCondition, name: '逐渐变干', icon: '⛅' }
];

const reasonOptions = [
  { id: 'tire-wear' as const, name: '轮胎磨损', icon: '🔄' },
  { id: 'damage' as const, name: '车辆损坏', icon: '💥' },
  { id: 'weather' as const, name: '天气变化', icon: '🌤️' },
  { id: 'safety-car' as const, name: '安全车', icon: '🚓' },
  { id: 'strategy' as const, name: '战术调整', icon: '📋' }
];

function selectCompound(compound: TireCompound) {
  if (props.availableCompounds.includes(compound)) {
    emit('updateStrategy', { selectedCompound: compound });
  }
}

function updateFuel(fuel: number) {
  emit('updateStrategy', { targetFuel: fuel });
}

function updateFrontWing(value: number) {
  emit('updateStrategy', { frontWingAdjustment: value });
}

function updateRearWing(value: number) {
  emit('updateStrategy', { rearWingAdjustment: value });
}

function updateReason(reason: PitStrategy['reason']) {
  emit('updateStrategy', { reason });
}

const strategyGrade = computed(() => {
  if (props.strategyScore >= 130) return { grade: 'S', color: 'text-amber-400', bg: 'bg-amber-500/20' };
  if (props.strategyScore >= 110) return { grade: 'A', color: 'text-green-400', bg: 'bg-green-500/20' };
  if (props.strategyScore >= 90) return { grade: 'B', color: 'text-cyan-400', bg: 'bg-cyan-500/20' };
  return { grade: 'C', color: 'text-slate-400', bg: 'bg-slate-500/20' };
});
</script>

<template>
  <div class="min-h-screen w-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-8">
    <div class="absolute inset-0 overflow-hidden">
      <div class="absolute top-1/4 right-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
      <div class="absolute bottom-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
    </div>
    
    <div class="relative z-10 w-full max-w-6xl flex flex-col items-center gap-6">
      <button
        @click="emit('back')"
        class="self-start flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft class="w-5 h-5" />
        <span>返回</span>
      </button>
      
      <div class="text-center">
        <h1 class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-cyan-400 to-green-400 uppercase tracking-wider mb-2">
          维修站策略
        </h1>
        <p class="text-slate-400">为这次进站制定最佳策略</p>
      </div>
      
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
            <div class="flex items-center gap-2 mb-4">
              <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                <Target class="w-5 h-5 text-white" />
              </div>
              <h2 class="text-xl font-bold text-white">轮胎选择</h2>
            </div>
            
            <div class="grid grid-cols-5 gap-3">
              <div
                v-for="compound in tireCompounds"
                :key="compound.id"
                :class="[
                  'relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200',
                  strategy.selectedCompound === compound.id
                    ? 'border-amber-400 bg-amber-500/10 scale-105'
                    : 'border-slate-600 bg-slate-700/30 hover:border-slate-500',
                  !availableCompounds.includes(compound.id) && 'opacity-40 cursor-not-allowed'
                ]"
                @click="selectCompound(compound.id)"
              >
                <div :class="['w-10 h-10 rounded-full mx-auto mb-2', compound.color]" />
                <div class="text-center">
                  <div class="text-sm font-bold text-white">{{ compound.name }}</div>
                  <div class="text-xs text-slate-400">{{ compound.desc }}</div>
                </div>
                <div
                  v-if="compound.id === recommendedCompound"
                  class="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-xs"
                >
                  <Sparkles class="w-4 h-4 text-white" />
                </div>
              </div>
            </div>
          </div>
          
          <div class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
            <div class="flex items-center gap-2 mb-4">
              <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                <Droplets class="w-5 h-5 text-white" />
              </div>
              <h2 class="text-xl font-bold text-white">加油量</h2>
            </div>
            
            <div class="flex items-center gap-4">
              <div class="flex-1">
                <input
                  type="range"
                  :value="strategy.targetFuel"
                  @input="updateFuel(Number(($event.target as HTMLInputElement).value))"
                  min="0"
                  max="100"
                  class="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                />
                <div class="flex justify-between text-xs text-slate-400 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
              <div class="text-3xl font-mono font-bold text-cyan-400">
                {{ strategy.targetFuel }}%
              </div>
            </div>
          </div>
          
          <div v-if="carConfig.hasFrontWing || carConfig.hasRearWing" class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
            <div class="flex items-center gap-2 mb-4">
              <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center">
                <Wind class="w-5 h-5 text-white" />
              </div>
              <h2 class="text-xl font-bold text-white">空气动力学调整</h2>
            </div>
            
            <div class="grid grid-cols-2 gap-6">
              <div v-if="carConfig.hasFrontWing">
                <label class="text-sm text-slate-400 mb-2 block">前翼角度</label>
                <div class="flex items-center gap-3">
                  <input
                    type="range"
                    :value="strategy.frontWingAdjustment"
                    @input="updateFrontWing(Number(($event.target as HTMLInputElement).value))"
                    min="-10"
                    max="10"
                    class="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <span class="text-lg font-mono font-bold text-purple-400 w-12 text-right">
                    {{ strategy.frontWingAdjustment > 0 ? '+' : '' }}{{ strategy.frontWingAdjustment }}
                  </span>
                </div>
              </div>
              
              <div v-if="carConfig.hasRearWing">
                <label class="text-sm text-slate-400 mb-2 block">后翼角度</label>
                <div class="flex items-center gap-3">
                  <input
                    type="range"
                    :value="strategy.rearWingAdjustment"
                    @input="updateRearWing(Number(($event.target as HTMLInputElement).value))"
                    min="-10"
                    max="10"
                    class="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <span class="text-lg font-mono font-bold text-pink-400 w-12 text-right">
                    {{ strategy.rearWingAdjustment > 0 ? '+' : '' }}{{ strategy.rearWingAdjustment }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
            <div class="flex items-center gap-2 mb-4">
              <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-red-400 to-orange-500 flex items-center justify-center">
                <Calendar class="w-5 h-5 text-white" />
              </div>
              <h2 class="text-xl font-bold text-white">进站原因</h2>
            </div>
            
            <div class="grid grid-cols-5 gap-3">
              <div
                v-for="reason in reasonOptions"
                :key="reason.id"
                :class="[
                  'p-3 rounded-xl border-2 cursor-pointer transition-all text-center',
                  strategy.reason === reason.id
                    ? 'border-red-400 bg-red-500/10'
                    : 'border-slate-600 bg-slate-700/30 hover:border-slate-500'
                ]"
                @click="updateReason(reason.id)"
              >
                <div class="text-2xl mb-1">{{ reason.icon }}</div>
                <div class="text-xs text-slate-300">{{ reason.name }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="space-y-6">
          <div :class="['rounded-2xl p-6 border-2', strategyGrade.bg, 'border-slate-700']">
            <h3 class="text-sm text-slate-400 uppercase tracking-wider mb-2">策略评分</h3>
            <div class="flex items-end gap-4">
              <div :class="['text-6xl font-black', strategyGrade.color]">
                {{ strategyGrade.grade }}
              </div>
              <div class="pb-2">
                <div class="text-2xl font-bold text-white">{{ strategyScore }}</div>
                <div class="text-xs text-slate-400">策略分数</div>
              </div>
            </div>
          </div>
          
          <div class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
            <div class="flex items-center gap-2 mb-4">
              <Clock class="w-5 h-5 text-amber-400" />
              <h3 class="text-sm font-bold text-white uppercase tracking-wider">预估进站时间</h3>
            </div>
            <div class="text-4xl font-mono font-bold text-amber-400">
              {{ estimatedPitTime.toFixed(1) }}s
            </div>
          </div>
          
          <div class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
            <div class="flex items-center gap-2 mb-4">
              <Info class="w-5 h-5 text-cyan-400" />
              <h3 class="text-sm font-bold text-white uppercase tracking-wider">策略摘要</h3>
            </div>
            <div class="space-y-3 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-400">轮胎:</span>
                <span :class="getTireCompoundColor(strategy.selectedCompound)">
                  {{ getTireCompoundName(strategy.selectedCompound) }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-400">加油:</span>
                <span class="text-cyan-400">{{ strategy.targetFuel }}%</span>
              </div>
              <div v-if="carConfig.hasFrontWing" class="flex justify-between">
                <span class="text-slate-400">前翼:</span>
                <span class="text-purple-400">
                  {{ strategy.frontWingAdjustment > 0 ? '+' : '' }}{{ strategy.frontWingAdjustment }}°
                </span>
              </div>
              <div v-if="carConfig.hasRearWing" class="flex justify-between">
                <span class="text-slate-400">后翼:</span>
                <span class="text-pink-400">
                  {{ strategy.rearWingAdjustment > 0 ? '+' : '' }}{{ strategy.rearWingAdjustment }}°
                </span>
              </div>
            </div>
          </div>
          
          <GameButton size="lg" variant="primary" class="w-full" @click="emit('confirm')">
            确认策略，开始比赛
          </GameButton>
        </div>
      </div>
    </div>
  </div>
</template>
