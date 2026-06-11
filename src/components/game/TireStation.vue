<script setup lang="ts">
import { computed } from 'vue';
import type { TireState, TirePosition } from '@/types/game';
import { getTireKey } from '@/utils/score';

interface Props {
  tire: TireState;
  position: TirePosition;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  action: [position: TirePosition];
}>();

const key = computed(() => getTireKey(props.position));

const statusColor = computed(() => {
  if (props.tire.status === 'done') {
    if (props.tire.quality === 'perfect') return 'border-green-400 bg-green-500/20';
    if (props.tire.quality === 'good') return 'border-amber-400 bg-amber-500/20';
    return 'border-red-400 bg-red-500/20';
  }
  if (props.tire.status === 'active') return 'border-cyan-400 bg-cyan-500/20 animate-pulse';
  return 'border-slate-600 bg-slate-800/50';
});

const qualityText = computed(() => {
  if (props.tire.quality === 'perfect') return 'PERFECT!';
  if (props.tire.quality === 'good') return 'GOOD';
  if (props.tire.quality === 'miss') return 'MISS';
  return '';
});

const qualityColor = computed(() => {
  if (props.tire.quality === 'perfect') return 'text-green-400';
  if (props.tire.quality === 'good') return 'text-amber-400';
  if (props.tire.quality === 'miss') return 'text-red-400';
  return '';
});

function handleClick() {
  emit('action', props.position);
}
</script>

<template>
  <div
    :class="[
      'relative w-28 h-36 rounded-xl border-2 transition-all duration-300 cursor-pointer',
      statusColor,
      tire.status === 'done' ? 'cursor-default' : 'hover:scale-105 active:scale-95'
    ]"
    @click="handleClick"
  >
    <div class="absolute top-2 left-1/2 -translate-x-1/2 text-xs text-slate-400 uppercase tracking-wider">
      {{ key }}
    </div>
    <div class="absolute top-8 left-1/2 -translate-x-1/2 w-16 h-16">
      <div class="w-full h-full rounded-full bg-gradient-to-br from-slate-600 to-slate-800 border-4 border-slate-500 shadow-inner">
        <div class="absolute inset-3 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 border-2 border-slate-300">
          <div class="absolute inset-2 rounded-full bg-slate-700" />
        </div>
      </div>
      <div
        v-if="tire.status === 'active'"
        class="absolute -inset-1 rounded-full border-2 border-cyan-400 animate-ping opacity-50"
      />
    </div>
    <div class="absolute bottom-2 left-1/2 -translate-x-1/2 text-sm font-bold" :class="qualityColor">
      {{ qualityText }}
    </div>
    <div v-if="tire.status === 'active'" class="absolute bottom-8 left-2 right-2 h-2 bg-slate-700 rounded-full overflow-hidden">
      <div class="absolute h-full w-1/5 bg-green-500/50" :style="{ left: tire.perfectZone.start + '%' }" />
      <div class="absolute h-full bg-green-400" :style="{ left: tire.perfectZone.start + '%', width: (tire.perfectZone.end - tire.perfectZone.start) + '%' }" />
      <div class="absolute h-full w-0.5 bg-cyan-300 shadow-lg shadow-cyan-400 transition-none" :style="{ left: tire.indicatorPosition + '%' }" />
    </div>
    <div v-if="tire.status === 'idle'" class="absolute inset-0 flex items-center justify-center">
      <div class="text-slate-500 text-xs">点击开始</div>
    </div>
  </div>
</template>
