<script setup lang="ts">
import { computed } from 'vue';
import { CheckCircle, Circle, Clock, XCircle } from 'lucide-vue-next';
import type { PitStep } from '@/types/game';
import { getStepName, getRoleName } from '@/config/carConfigs';

interface Props {
  steps: PitStep[];
  activeStepIds: string[];
  highlightRole?: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  stepClick: [stepId: string];
}>();

const groupedSteps = computed(() => {
  const groups: { title: string; steps: PitStep[] }[] = [];
  
  groups.push({
    title: '准备阶段',
    steps: props.steps.filter(s => s.type === 'car-stopped')
  });
  
  groups.push({
    title: '千斤顶操作',
    steps: props.steps.filter(s => s.type.includes('jack'))
  });
  
  groups.push({
    title: '松螺母',
    steps: props.steps.filter(s => s.type.includes('wheel-loosen'))
  });
  
  groups.push({
    title: '拆卸旧胎',
    steps: props.steps.filter(s => s.type.includes('old-tire-off'))
  });
  
  groups.push({
    title: '安装新胎',
    steps: props.steps.filter(s => s.type.includes('new-tire-on'))
  });
  
  groups.push({
    title: '紧螺母',
    steps: props.steps.filter(s => s.type.includes('wheel-tighten'))
  });
  
  groups.push({
    title: '其他操作',
    steps: props.steps.filter(s => 
      s.type === 'fueling' || s.type.includes('wing') || s.type === 'car-ready'
    )
  });
  
  return groups.filter(g => g.steps.length > 0);
});

function getStepIcon(step: PitStep) {
  switch (step.status) {
    case 'completed': return CheckCircle;
    case 'active': return Clock;
    case 'failed': return XCircle;
    default: return Circle;
  }
}

function getStepColor(step: PitStep) {
  if (step.status === 'completed') {
    if (step.quality === 'perfect') return 'text-green-400';
    if (step.quality === 'good') return 'text-amber-400';
    return 'text-red-400';
  }
  if (step.status === 'active') return 'text-cyan-400 animate-pulse';
  if (step.status === 'failed') return 'text-red-400';
  return 'text-slate-500';
}

function getStepBg(step: PitStep) {
  if (props.activeStepIds.includes(step.id)) {
    return 'bg-cyan-500/10 border-cyan-400/50';
  }
  if (step.status === 'completed') {
    if (step.quality === 'perfect') return 'bg-green-500/10 border-green-400/30';
    if (step.quality === 'good') return 'bg-amber-500/10 border-amber-400/30';
    return 'bg-red-500/10 border-red-400/30';
  }
  if (step.status === 'failed') return 'bg-red-500/10 border-red-400/30';
  return 'bg-slate-800/30 border-slate-700/50';
}

function isStepHighlighted(step: PitStep) {
  if (!props.highlightRole) return false;
  return step.role === props.highlightRole;
}

const progressPercentage = computed(() => {
  if (props.steps.length === 0) return 0;
  const completed = props.steps.filter(s => s.status === 'completed').length;
  return Math.round((completed / props.steps.length) * 100);
});
</script>

<template>
  <div class="bg-slate-800/50 backdrop-blur rounded-xl p-4 border border-slate-700">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-sm font-bold text-slate-300 uppercase tracking-wider">维修进度</h3>
      <div class="text-lg font-bold text-cyan-400">{{ progressPercentage }}%</div>
    </div>
    
    <div class="w-full h-2 bg-slate-700 rounded-full mb-4 overflow-hidden">
      <div 
        class="h-full bg-gradient-to-r from-cyan-500 to-green-500 transition-all duration-300"
        :style="{ width: progressPercentage + '%' }"
      />
    </div>
    
    <div class="space-y-4 max-h-96 overflow-y-auto pr-2">
      <div v-for="group in groupedSteps" :key="group.title" class="space-y-2">
        <div class="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {{ group.title }}
        </div>
        
        <div class="grid grid-cols-2 gap-2">
          <div
            v-for="step in group.steps"
            :key="step.id"
            :class="[
              'relative p-2 rounded-lg border transition-all duration-200 cursor-pointer',
              'hover:scale-102',
              getStepBg(step),
              isStepHighlighted(step) && 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-900'
            ]"
            @click="emit('stepClick', step.id)"
          >
            <div class="flex items-start gap-2">
              <component 
                :is="getStepIcon(step)" 
                :class="['w-4 h-4 flex-shrink-0 mt-0.5', getStepColor(step)]"
              />
              <div class="flex-1 min-w-0">
                <div class="text-xs font-medium text-white truncate">
                  {{ getStepName(step.type) }}
                </div>
                <div class="text-[10px] text-slate-500">
                  {{ getRoleName(step.role) }}
                </div>
              </div>
            </div>
            
            <div
              v-if="step.status === 'active'"
              class="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400"
              :style="{ width: step.indicatorPosition + '%' }"
            />
            
            <div
              v-if="step.time > 0"
              class="absolute top-1 right-1 text-[10px] font-mono text-slate-400"
            >
              {{ step.time.toFixed(2) }}s
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
