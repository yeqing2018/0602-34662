<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  time: number;
  penalty?: number;
  size?: 'sm' | 'md' | 'lg';
}

const props = withDefaults(defineProps<Props>(), {
  penalty: 0,
  size: 'md'
});

const formattedTime = computed(() => {
  return props.time.toFixed(2);
});

const sizeClasses = computed(() => {
  const sizes: Record<string, string> = {
    sm: 'text-xl',
    md: 'text-3xl',
    lg: 'text-5xl'
  };
  return sizes[props.size];
});
</script>

<template>
  <div class="flex items-center gap-3">
    <div class="text-slate-400 text-sm uppercase tracking-widest">时间</div>
    <div :class="['font-mono font-bold text-white', sizeClasses]">
      <span class="text-cyan-400">{{ formattedTime }}</span>
      <span class="text-slate-500 text-lg ml-1">s</span>
    </div>
    <div v-if="penalty > 0" class="text-red-400 text-sm font-bold">
      +{{ penalty.toFixed(1) }}s
    </div>
  </div>
</template>
