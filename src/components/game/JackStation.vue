<script setup lang="ts">
import { computed } from 'vue';
import type { JackState } from '@/types/game';
import { getQualityColor, getQualityText } from '@/utils/score';

interface Props {
  jack: JackState;
  position: 'front' | 'rear';
}

const props = defineProps<Props>();

const emit = defineEmits<{
  action: [action: 'start' | 'attempt' | 'lower'];
}>();

const positionName = computed(() => props.position === 'front' ? '前千斤顶' : '后千斤顶');

const statusColor = computed(() => {
  if (props.jack.status === 'up' || props.jack.status === 'down') {
    if (props.jack.quality === 'perfect') return 'border-green-400 bg-green-500/20';
    if (props.jack.quality === 'good') return 'border-amber-400 bg-amber-500/20';
    return 'border-red-400 bg-red-500/20';
  }
  if (props.jack.status === 'lifting' || props.jack.status === 'lowering') {
    return 'border-cyan-400 bg-cyan-500/20 animate-pulse';
  }
  return 'border-slate-600 bg-slate-800/50';
});

const statusText = computed(() => {
  switch (props.jack.status) {
    case 'idle': return '待命';
    case 'lifting': return '升起中...';
    case 'up': return '已升起';
    case 'lowering': return '降下中...';
    case 'down': return '已降下';
    default: return '';
  }
});

const progressHeight = computed(() => {
  return `${props.jack.indicatorPosition}%`;
});

function handleClick() {
  if (props.jack.status === 'idle' || props.jack.status === 'down') {
    emit('action', 'start');
  } else if (props.jack.status === 'lifting' || props.jack.status === 'lowering') {
    emit('action', 'attempt');
  } else if (props.jack.status === 'up') {
    emit('action', 'lower');
  }
}
</script>

<template>
  <div
    :class="[
      'relative w-full h-36 rounded-xl border-2 transition-all duration-300 cursor-pointer overflow-hidden',
      statusColor,
      jack.status === 'idle' || jack.status === 'down' ? 'hover:scale-105 active:scale-95' : ''
    ]"
    @click="handleClick"
  >
    <div class="absolute inset-0 flex items-center justify-between px-4">
      <div class="relative w-8 h-28 bg-slate-700/50 rounded-lg overflow-hidden">
        <div
          v-if="jack.status === 'lifting' || jack.status === 'lowering'"
          class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cyan-400 to-cyan-300 transition-all"
          :style="{ height: progressHeight }"
        />
        
        <div
          v-if="jack.status === 'up'"
          class="absolute bottom-0 left-0 right-0 h-full bg-gradient-to-t from-green-400 to-green-300"
        />
        
        <div
          v-if="jack.status === 'lifting' || jack.status === 'lowering'"
          class="absolute left-0 right-0 h-1 bg-green-400"
          :style="{ bottom: jack.perfectZone.start + '%' }"
        />
        <div
          v-if="jack.status === 'lifting' || jack.status === 'lowering'"
          class="absolute left-0 right-0 h-1 bg-green-400"
          :style="{ bottom: jack.perfectZone.end + '%' }"
        />
        <div
          v-if="jack.status === 'lifting' || jack.status === 'lowering'"
          class="absolute left-0 right-0 bg-green-400/30"
          :style="{ 
            bottom: jack.perfectZone.start + '%',
            height: (jack.perfectZone.end - jack.perfectZone.start) + '%'
          }"
        />
        
        <div
          v-if="jack.status === 'lifting' || jack.status === 'lowering'"
          class="absolute left-0 right-0 h-1 bg-amber-400"
          :style="{ bottom: jack.goodZone.start + '%' }"
        />
        <div
          v-if="jack.status === 'lifting' || jack.status === 'lowering'"
          class="absolute left-0 right-0 h-1 bg-amber-400"
          :style="{ bottom: jack.goodZone.end + '%' }"
        />
        
        <div
          v-if="jack.status === 'lifting' || jack.status === 'lowering'"
          class="absolute left-0 right-0 h-1 bg-white shadow-lg shadow-cyan-400 transition-none z-10"
          :style="{ bottom: jack.indicatorPosition + '%' }"
        />
      </div>
      
      <div class="flex-1 px-4">
        <div class="text-lg font-bold text-white mb-1">{{ positionName }}</div>
        <div class="text-sm text-slate-400 mb-2">{{ statusText }}</div>
        <div :class="['text-sm font-bold', getQualityColor(jack.quality)]">
          {{ getQualityText(jack.quality) }}
        </div>
      </div>
      
      <div class="text-4xl">
        <template v-if="jack.status === 'idle' || jack.status === 'down'">🔼</template>
        <template v-else-if="jack.status === 'lifting' || jack.status === 'lowering'">⏸️</template>
        <template v-else-if="jack.status === 'up'">🔽</template>
      </div>
    </div>
    
    <div v-if="jack.status === 'idle'" class="absolute inset-0 flex items-center justify-center bg-slate-900/50">
      <div class="text-slate-300 text-sm">点击开始</div>
    </div>
    
    <div v-if="jack.status === 'up'" class="absolute inset-0 flex items-center justify-center bg-green-900/30">
      <div class="text-green-300 text-sm">点击降下</div>
    </div>
  </div>
</template>
