<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  value: number;
  max?: number;
  color?: 'green' | 'red' | 'blue' | 'amber' | 'cyan';
  showLabel?: boolean;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const props = withDefaults(defineProps<Props>(), {
  max: 100,
  color: 'green',
  showLabel: false,
  label: '',
  size: 'md'
});

const percentage = computed(() => Math.min(100, Math.max(0, (props.value / props.max) * 100)));

const barColors: Record<string, string> = {
  green: 'bg-gradient-to-r from-green-400 to-green-600',
  red: 'bg-gradient-to-r from-red-400 to-red-600',
  blue: 'bg-gradient-to-r from-blue-400 to-blue-600',
  amber: 'bg-gradient-to-r from-amber-400 to-amber-600',
  cyan: 'bg-gradient-to-r from-cyan-400 to-cyan-600'
};

const sizeClasses = computed(() => {
  const sizes: Record<string, string> = {
    sm: 'h-2',
    md: 'h-4',
    lg: 'h-6'
  };
  return sizes[props.size];
});
</script>

<template>
  <div class="w-full">
    <div v-if="showLabel" class="flex justify-between mb-1 text-sm text-white/80">
      <span>{{ label }}</span>
      <span>{{ Math.round(value) }}%</span>
    </div>
    <div :class="['w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700', sizeClasses]">
      <div
        :class="['h-full transition-all duration-100 rounded-full', barColors[color]]"
        :style="{ width: percentage + '%' }"
      />
    </div>
  </div>
</template>
