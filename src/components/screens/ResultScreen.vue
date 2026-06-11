<script setup lang="ts">
import { computed } from 'vue';
import { Trophy, RotateCcw, Home, Star, Clock, Zap, AlertTriangle } from 'lucide-vue-next';
import GameButton from '@/components/ui/GameButton.vue';

interface Props {
  score: number;
  grade: string;
  time: number;
  penalties: number;
  bestScore: number;
  timeBonus: number;
  tireBonus: number;
  fuelBonus: number;
  penalty: number;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  restart: [];
  home: [];
}>();

const gradeColors: Record<string, string> = {
  'S': 'from-amber-400 to-amber-600 text-amber-950',
  'A': 'from-green-400 to-green-600 text-green-950',
  'B': 'from-cyan-400 to-cyan-600 text-cyan-950',
  'C': 'from-blue-400 to-blue-600 text-blue-950',
  'D': 'from-slate-400 to-slate-600 text-slate-950'
};

const gradeColor = computed(() => gradeColors[props.grade] || gradeColors['D']);

const isNewBest = computed(() => props.score >= props.bestScore && props.score > 0);
</script>

<template>
  <div class="min-h-screen w-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-8">
    <div class="absolute inset-0 overflow-hidden">
      <div class="absolute top-1/3 left-1/3 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
      <div class="absolute bottom-1/3 right-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
    </div>
    <div class="relative z-10 w-full max-w-lg">
      <div class="bg-slate-800/60 backdrop-blur-xl rounded-3xl border border-slate-700 p-8 shadow-2xl">
        <div class="text-center mb-8">
          <div class="text-sm text-slate-400 uppercase tracking-widest mb-2">维修完成</div>
          <h2 class="text-3xl font-bold text-white mb-6">最终成绩</h2>
          <div
            :class="[
              'inline-flex items-center justify-center w-28 h-28 rounded-full text-6xl font-black bg-gradient-to-br shadow-2xl',
              gradeColor
            ]"
          >
            {{ grade }}
          </div>
          <div v-if="isNewBest" class="mt-4 flex items-center justify-center gap-2 text-amber-400">
            <Trophy class="w-5 h-5" />
            <span class="font-bold text-lg">新纪录！</span>
          </div>
        </div>
        <div class="text-center mb-8">
          <div class="text-slate-400 text-sm uppercase tracking-widest mb-1">总分</div>
          <div class="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-amber-400">
            {{ score }}
          </div>
        </div>
        <div class="space-y-3 mb-8">
          <div class="flex items-center justify-between py-2 border-b border-slate-700/50">
            <div class="flex items-center gap-3 text-slate-300">
              <Clock class="w-5 h-5 text-cyan-400" />
              <span>基础时间</span>
            </div>
            <div class="font-mono text-white">
              {{ time.toFixed(2) }}s
            </div>
          </div>
          <div class="flex items-center justify-between py-2 border-b border-slate-700/50">
            <div class="flex items-center gap-3 text-slate-300">
              <AlertTriangle class="w-5 h-5 text-red-400" />
              <span>失误加时</span>
            </div>
            <div class="font-mono text-red-400">
              +{{ penalties.toFixed(2) }}s
            </div>
          </div>
          <div class="flex items-center justify-between py-2 border-b border-slate-700/50">
            <div class="flex items-center gap-3 text-slate-300">
              <Zap class="w-5 h-5 text-green-400" />
              <span>时间奖励</span>
            </div>
            <div class="font-mono text-green-400">
              +{{ timeBonus }}
            </div>
          </div>
          <div class="flex items-center justify-between py-2 border-b border-slate-700/50">
            <div class="flex items-center gap-3 text-slate-300">
              <Star class="w-5 h-5 text-amber-400" />
              <span>轮胎奖励</span>
            </div>
            <div class="font-mono text-amber-400">
              +{{ tireBonus }}
            </div>
          </div>
          <div class="flex items-center justify-between py-2">
            <div class="flex items-center gap-3 text-slate-300">
              <Zap class="w-5 h-5 text-amber-400" />
              <span>加油奖励</span>
            </div>
            <div class="font-mono text-amber-400">
              +{{ fuelBonus }}
            </div>
          </div>
        </div>
        <div class="flex gap-4">
          <GameButton variant="secondary" class="flex-1" @click="emit('home')">
            <span class="flex items-center justify-center gap-2">
              <Home class="w-5 h-5" />
              首页
            </span>
          </GameButton>
          <GameButton variant="primary" class="flex-1" @click="emit('restart')">
            <span class="flex items-center justify-center gap-2">
              <RotateCcw class="w-5 h-5" />
              再来一局
            </span>
          </GameButton>
        </div>
      </div>
      <div class="text-center mt-6 text-slate-500 text-sm">
        历史最高分: <span class="text-amber-400 font-bold">{{ bestScore }}</span>
      </div>
    </div>
  </div>
</template>
