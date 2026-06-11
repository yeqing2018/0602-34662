<script setup lang="ts">
import { Trophy, Play, Info, Keyboard } from 'lucide-vue-next';
import GameButton from '@/components/ui/GameButton.vue';

interface Props {
  bestScore: number;
}

defineProps<Props>();

const emit = defineEmits<{
  start: [];
}>();
</script>

<template>
  <div class="min-h-screen w-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-8">
    <div class="absolute inset-0 overflow-hidden">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-3xl" />
      <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
    </div>
    <div class="relative z-10 flex flex-col items-center gap-8">
      <div class="text-center">
        <div class="text-6xl mb-4">🏎️</div>
        <h1 class="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-400 to-red-400 uppercase tracking-wider mb-2">
          极速维修站
        </h1>
        <p class="text-slate-400 text-lg">Pit Stop Challenge</p>
      </div>
      <div v-if="bestScore > 0" class="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-amber-500/20 to-amber-600/20 rounded-xl border border-amber-500/30">
        <Trophy class="w-6 h-6 text-amber-400" />
        <div>
          <div class="text-amber-400/70 text-xs uppercase tracking-wider">最高分</div>
          <div class="text-amber-400 font-bold text-2xl">{{ bestScore }}</div>
        </div>
      </div>
      <GameButton size="lg" @click="emit('start')">
        <span class="flex items-center gap-2">
          <Play class="w-6 h-6" />
          开始游戏
        </span>
      </GameButton>
      <div class="mt-4 max-w-md w-full">
        <div class="flex items-center gap-2 mb-4 text-slate-300">
          <Info class="w-5 h-5" />
          <span class="font-bold uppercase tracking-wider">操作说明</span>
        </div>
        <div class="bg-slate-800/50 backdrop-blur rounded-xl p-5 border border-slate-700">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center font-mono font-bold text-cyan-400">Q</div>
              <div class="text-sm text-slate-300">前左轮胎</div>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center font-mono font-bold text-cyan-400">E</div>
              <div class="text-sm text-slate-300">前右轮胎</div>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center font-mono font-bold text-cyan-400">A</div>
              <div class="text-sm text-slate-300">后左轮胎</div>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center font-mono font-bold text-cyan-400">D</div>
              <div class="text-sm text-slate-300">后右轮胎</div>
            </div>
          </div>
          <div class="mt-4 pt-4 border-t border-slate-700 flex items-center gap-3">
            <div class="px-3 h-10 bg-amber-600/30 rounded-lg flex items-center justify-center font-bold text-amber-400 text-sm">
              <Keyboard class="w-4 h-4 mr-2" />
              空格
            </div>
            <div class="text-sm text-slate-300">按住加油，松开停止</div>
          </div>
        </div>
      </div>
      <div class="text-center text-slate-500 text-sm max-w-md">
        <p>在绿色完美区域点击更换轮胎，控制加油量接近满格。</p>
        <p class="mt-1">时间越短、操作越精准，得分越高！</p>
      </div>
    </div>
  </div>
</template>
