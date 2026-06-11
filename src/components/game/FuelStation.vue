<script setup lang="ts">
import { computed } from 'vue';
import type { FuelState } from '@/types/game';

interface Props {
  fuel: FuelState;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  start: [];
  stop: [];
}>();

const fuelPercentage = computed(() => Math.min(100, props.fuel.current));

const qualityText = computed(() => {
  if (props.fuel.quality === 'perfect') return 'PERFECT!';
  if (props.fuel.quality === 'good') return 'GOOD';
  if (props.fuel.quality === 'miss') return 'OVERFLOW!';
  return '';
});

const qualityColor = computed(() => {
  if (props.fuel.quality === 'perfect') return 'text-green-400';
  if (props.fuel.quality === 'good') return 'text-amber-400';
  if (props.fuel.quality === 'miss') return 'text-red-400';
  return '';
});

function handleMouseDown() {
  if (props.fuel.status !== 'done') {
    emit('start');
  }
}

function handleMouseUp() {
  if (props.fuel.status === 'active' && props.fuel.isFueling) {
    emit('stop');
  }
}
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <div class="text-slate-300 text-sm uppercase tracking-widest font-bold">
      加油 - 按住 空格键
    </div>
    <div class="relative w-48 h-64 bg-slate-800 rounded-xl border-4 border-slate-600 overflow-hidden shadow-2xl">
      <div
        class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-amber-600 via-amber-500 to-amber-400 transition-all duration-100"
        :style="{ height: fuelPercentage + '%' }"
      >
        <div class="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-amber-300/50 to-transparent" />
        <div
          v-if="fuel.isFueling"
          class="absolute top-0 left-0 right-0 h-2 bg-white/30 animate-pulse"
        />
      </div>
      <div class="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-green-500/30 to-transparent border-b-2 border-green-400/50" />
      <div class="absolute left-0 right-0 border-t border-dashed border-slate-500/50" style="top: 20%" />
      <div class="absolute left-0 right-0 border-t border-dashed border-slate-500/50" style="top: 40%" />
      <div class="absolute left-0 right-0 border-t border-dashed border-slate-500/50" style="top: 60%" />
      <div class="absolute left-0 right-0 border-t border-dashed border-slate-500/50" style="top: 80%" />
      <div class="absolute right-2 top-1/4 text-xs text-slate-500">75%</div>
      <div class="absolute right-2 top-1/2 text-xs text-slate-500">50%</div>
      <div class="absolute right-2 top-3/4 text-xs text-slate-500">25%</div>
      <div class="absolute -top-1 -left-1 -right-1 h-8 bg-gradient-to-b from-slate-700 to-slate-800 rounded-t-lg border-2 border-slate-600" />
      <div class="absolute top-10 left-1/2 -translate-x-1/2 text-4xl">⛽</div>
    </div>
    <div class="text-lg font-bold font-mono" :class="qualityColor">
      {{ qualityText }}
    </div>
    <div class="text-2xl font-mono font-bold text-amber-400">
      {{ Math.round(fuel.current) }}%
    </div>
    <button
      v-if="fuel.status !== 'done'"
      class="w-full py-4 bg-gradient-to-b from-amber-500 to-amber-700 text-white font-bold rounded-lg uppercase tracking-wider shadow-lg shadow-amber-500/30 hover:from-amber-400 hover:to-amber-600 active:translate-y-0.5 border-b-4 border-amber-800 transition-all select-none"
      @mousedown="handleMouseDown"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
      @touchstart.prevent="handleMouseDown"
      @touchend.prevent="handleMouseUp"
    >
      {{ fuel.status === 'idle' ? '按住加油' : fuel.status === 'active' ? '加油中...' : '完成' }}
    </button>
  </div>
</template>
