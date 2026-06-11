<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  active?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false,
  active: false
});

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

const buttonClasses = computed(() => {
  const base = 'font-bold rounded-lg transition-all duration-150 select-none uppercase tracking-wider';
  const variants: Record<string, string> = {
    primary: 'bg-gradient-to-b from-red-500 to-red-700 text-white shadow-lg shadow-red-500/30 hover:from-red-400 hover:to-red-600 active:translate-y-0.5 border-b-4 border-red-800',
    secondary: 'bg-gradient-to-b from-slate-600 to-slate-800 text-white shadow-lg hover:from-slate-500 hover:to-slate-700 active:translate-y-0.5 border-b-4 border-slate-900',
    success: 'bg-gradient-to-b from-green-400 to-green-600 text-white shadow-lg shadow-green-500/30 hover:from-green-300 hover:to-green-500 active:translate-y-0.5 border-b-4 border-green-700',
    danger: 'bg-gradient-to-b from-red-600 to-red-800 text-white shadow-lg hover:from-red-500 hover:to-red-700 active:translate-y-0.5 border-b-4 border-red-900',
    warning: 'bg-gradient-to-b from-amber-400 to-amber-600 text-slate-900 shadow-lg shadow-amber-500/30 hover:from-amber-300 hover:to-amber-500 active:translate-y-0.5 border-b-4 border-amber-700'
  };
  const sizes: Record<string, string> = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'
  };
  const disabledClass = props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';
  const activeClass = props.active ? 'ring-4 ring-white/50 scale-105' : '';

  return `${base} ${variants[props.variant]} ${sizes[props.size]} ${disabledClass} ${activeClass}`;
});

function handleClick(event: MouseEvent) {
  if (!props.disabled) {
    emit('click', event);
  }
}
</script>

<template>
  <button :class="buttonClasses" @click="handleClick" :disabled="disabled">
    <slot />
  </button>
</template>
