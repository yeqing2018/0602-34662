<script setup lang="ts">
import { User, Users, Target, Trophy, ArrowLeft } from 'lucide-vue-next';
import GameButton from '@/components/ui/GameButton.vue';
import type { GameMode } from '@/types/game';

const emit = defineEmits<{
  select: [mode: GameMode];
  back: [];
}>();

const modes = [
  {
    id: 'single' as GameMode,
    name: '单人模式',
    description: '独自挑战维修站操作，刷新个人最佳记录',
    icon: User,
    color: 'from-cyan-500 to-blue-500',
    bgColor: 'bg-cyan-500/10 border-cyan-500/30'
  },
  {
    id: 'multiplayer' as GameMode,
    name: '多人协作',
    description: '与好友组队，每人负责不同岗位，协同完成维修',
    icon: Users,
    color: 'from-purple-500 to-pink-500',
    bgColor: 'bg-purple-500/10 border-purple-500/30'
  },
  {
    id: 'training' as GameMode,
    name: '训练模式',
    description: '针对单个岗位进行专项练习，提升技能水平',
    icon: Target,
    color: 'from-green-500 to-emerald-500',
    bgColor: 'bg-green-500/10 border-green-500/30'
  },
  {
    id: 'tournament' as GameMode,
    name: '在线锦标赛',
    description: '参与全球在线比赛，与其他团队一较高下',
    icon: Trophy,
    color: 'from-amber-500 to-orange-500',
    bgColor: 'bg-amber-500/10 border-amber-500/30'
  }
];

function handleSelect(mode: GameMode) {
  emit('select', mode);
}
</script>

<template>
  <div class="min-h-screen w-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-8">
    <div class="absolute inset-0 overflow-hidden">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
    </div>
    
    <div class="relative z-10 w-full max-w-4xl flex flex-col items-center gap-8">
      <button
        @click="emit('back')"
        class="self-start flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft class="w-5 h-5" />
        <span>返回</span>
      </button>
      
      <div class="text-center">
        <h1 class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 uppercase tracking-wider mb-2">
          选择游戏模式
        </h1>
        <p class="text-slate-400">选择你想要的游玩方式</p>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
        <div
          v-for="mode in modes"
          :key="mode.id"
          :class="[
            'relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300',
            'hover:scale-105 hover:shadow-2xl',
            mode.bgColor
          ]"
          @click="handleSelect(mode.id)"
        >
          <div class="absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity duration-300">
            <div :class="['absolute inset-0 rounded-2xl bg-gradient-to-br opacity-20', mode.color]" />
          </div>
          
          <div class="relative z-10 flex items-start gap-4">
            <div :class="[
              'w-14 h-14 rounded-xl flex items-center justify-center',
              'bg-gradient-to-br',
              mode.color
            ]">
              <component :is="mode.icon" class="w-7 h-7 text-white" />
            </div>
            
            <div class="flex-1">
              <h3 class="text-xl font-bold text-white mb-1">{{ mode.name }}</h3>
              <p class="text-slate-400 text-sm">{{ mode.description }}</p>
            </div>
          </div>
          
          <div class="relative z-10 mt-4 flex justify-end">
            <GameButton size="sm" variant="primary">
              开始
            </GameButton>
          </div>
        </div>
      </div>
      
      <div class="text-center text-slate-500 text-sm max-w-md">
        <p>每个模式都有独特的游戏体验，多人模式支持最多8名玩家同时协作。</p>
      </div>
    </div>
  </div>
</template>
