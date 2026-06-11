<script setup lang="ts">
import RaceCar from './RaceCar.vue';
import type { GamePhase, TireState, FuelState, TirePosition } from '@/types/game';

interface Props {
  phase: GamePhase;
  tires: TireState[];
  fuel: FuelState;
}

defineProps<Props>();

const emit = defineEmits<{
  tireAction: [position: TirePosition];
}>();

function handleTireAction(position: TirePosition) {
  emit('tireAction', position);
}

function getTireByPosition(tires: TireState[], position: TirePosition): TireState | undefined {
  return tires.find(t => t.position === position);
}
</script>

<template>
  <div class="relative w-full h-full bg-slate-900 rounded-2xl overflow-hidden">
    <div class="absolute inset-0 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950" />
    <div class="absolute inset-0 opacity-10">
      <div
        v-for="i in 20"
        :key="i"
        class="absolute h-px bg-slate-500"
        :style="{ top: (i * 5) + '%', left: 0, right: 0 }"
      />
      <div
        v-for="i in 20"
        :key="'v' + i"
        class="absolute w-px bg-slate-500"
        :style="{ left: (i * 5) + '%', top: 0, bottom: 0 }"
      />
    </div>
    <div class="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-96 bg-gradient-to-r from-transparent via-slate-700/50 to-transparent">
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-40 border-4 border-dashed border-white/20 rounded-xl">
        <div class="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-900 px-3 text-white/40 text-xs uppercase tracking-wider">
          停车区
        </div>
      </div>
    </div>
    <div class="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-24">
      <div class="absolute inset-0 flex items-center">
        <div
          v-for="i in 30"
          :key="i"
          class="flex-1 h-1 bg-white/30 mx-2"
        />
      </div>
    </div>
    <RaceCar :phase="phase" />
    <div class="absolute top-4 left-4 flex gap-2">
      <div class="px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-full text-green-400 text-xs font-bold uppercase">
        轮胎: {{ tires.filter(t => t.status === 'done').length }}/4
      </div>
      <div class="px-3 py-1 bg-amber-500/20 border border-amber-500/50 rounded-full text-amber-400 text-xs font-bold uppercase">
        加油: {{ fuel.status === 'done' ? '完成' : fuel.status === 'active' ? '进行中' : '未开始' }}
      </div>
    </div>
    <div class="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-slate-950 to-transparent" />
  </div>
</template>
