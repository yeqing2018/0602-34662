<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  phase: 'start' | 'entering' | 'racing' | 'exiting' | 'result';
}

const props = defineProps<Props>();

const carPosition = computed(() => {
  switch (props.phase) {
    case 'start':
      return 'translate-x-[-150%]';
    case 'entering':
      return 'translate-x-0';
    case 'racing':
      return 'translate-x-0';
    case 'exiting':
      return 'translate-x-[150%]';
    case 'result':
      return 'translate-x-[150%]';
    default:
      return 'translate-x-[-150%]';
  }
});
</script>

<template>
  <div
    class="absolute top-1/2 left-1/2 -translate-y-1/2 transition-all duration-1000 ease-out"
    :class="carPosition"
  >
    <div class="relative w-80 h-32">
      <div class="absolute inset-0 bg-gradient-to-b from-red-500 via-red-600 to-red-700 rounded-lg shadow-2xl shadow-red-500/30">
        <div class="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-16 bg-gradient-to-b from-slate-800 to-slate-900 rounded-t-lg border-2 border-slate-600">
          <div class="absolute inset-1 bg-gradient-to-b from-cyan-400/30 to-transparent rounded-t" />
        </div>
        <div class="absolute top-0 left-0 w-16 h-full bg-gradient-to-r from-red-700 to-transparent rounded-l-lg" />
        <div class="absolute top-0 right-0 w-16 h-full bg-gradient-to-l from-red-700 to-transparent rounded-r-lg" />
        <div class="absolute bottom-1 left-1/2 -translate-x-1/2 text-white/30 text-xs font-bold tracking-widest">
          F1 RACING
        </div>
        <div class="absolute top-4 left-4 w-8 h-8 bg-amber-400 rounded-full shadow-lg shadow-amber-400/50" />
        <div class="absolute top-4 right-4 w-8 h-8 bg-amber-400 rounded-full shadow-lg shadow-amber-400/50" />
      </div>
      <div class="absolute -top-2 left-8 w-10 h-4 bg-slate-600 rounded-full" />
      <div class="absolute -top-2 right-8 w-10 h-4 bg-slate-600 rounded-full" />
      <div class="absolute -bottom-2 left-8 w-10 h-4 bg-slate-600 rounded-full" />
      <div class="absolute -bottom-2 right-8 w-10 h-4 bg-slate-600 rounded-full" />
      <div
        v-if="phase === 'racing'"
        class="absolute inset-0 bg-white/5 animate-pulse rounded-lg"
      />
    </div>
  </div>
</template>
