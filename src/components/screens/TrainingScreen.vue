<script setup lang="ts">
import { ref, computed } from 'vue';
import { ArrowLeft, Target, Trophy, TrendingUp, Zap, Play, RotateCcw } from 'lucide-vue-next';
import GameButton from '@/components/ui/GameButton.vue';
import type { TrainingFocus, PitCrewRole, TrainingResult } from '@/types/game';
import { getRoleName } from '@/config/carConfigs';
import { formatTime } from '@/utils/score';

interface Props {
  currentLevel: number;
  totalXP: number;
  levelProgress: number;
  xpForNextLevel: number;
  isTraining: boolean;
  currentSessionAttempts: number;
  currentSessionPerfect: number;
  currentSessionAccuracy: number;
  currentSessionAverageTime: number;
  trainingResults: TrainingResult[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  back: [];
  startTraining: [focus: TrainingFocus];
  finishTraining: [];
  resetProgress: [];
}>();

const selectedFocus = ref<TrainingFocus>('all');

const allRoles: PitCrewRole[] = [
  'front-jack',
  'rear-jack',
  'wheel-gun-fl',
  'wheel-gun-fr',
  'wheel-gun-rl',
  'wheel-gun-rr',
  'tire-carrier-fl',
  'tire-carrier-fr',
  'tire-carrier-rl',
  'tire-carrier-rr',
  'fueler',
  'front-wing',
  'rear-wing',
  'team-manager'
];

const trainingOptions = computed(() => {
  const options: { id: TrainingFocus; name: string; icon: string; desc: string }[] = [
    { id: 'all', name: '综合训练', icon: '🎯', desc: '完整维修流程训练' }
  ];
  
  allRoles.forEach(role => {
    options.push({
      id: role,
      name: getRoleName(role),
      icon: getRoleIcon(role),
      desc: `专项训练${getRoleName(role)}岗位`
    });
  });
  
  return options;
});

function getRoleIcon(role: PitCrewRole): string {
  const icons: Record<PitCrewRole, string> = {
    'front-jack': '🔼',
    'rear-jack': '🔽',
    'wheel-gun-fl': '🔧',
    'wheel-gun-fr': '🔧',
    'wheel-gun-rl': '🔧',
    'wheel-gun-rr': '🔧',
    'tire-carrier-fl': '⚙️',
    'tire-carrier-fr': '⚙️',
    'tire-carrier-rl': '⚙️',
    'tire-carrier-rr': '⚙️',
    'fueler': '⛽',
    'front-wing': '🪁',
    'rear-wing': '🪁',
    'team-manager': '🎯'
  };
  return icons[role] || '👤';
}

const recentResults = computed(() => {
  return [...props.trainingResults].reverse().slice(0, 5);
});
</script>

<template>
  <div class="min-h-screen w-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-8">
    <div class="absolute inset-0 overflow-hidden">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
      <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
    </div>
    
    <div class="relative z-10 w-full max-w-5xl flex flex-col items-center gap-6">
      <button
        @click="emit('back')"
        class="self-start flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft class="w-5 h-5" />
        <span>返回</span>
      </button>
      
      <div class="text-center">
        <h1 class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-emerald-400 to-green-400 uppercase tracking-wider mb-2">
          训练模式
        </h1>
        <p class="text-slate-400">提升你的维修站技能，成为顶级技师</p>
      </div>
      
      <div class="w-full bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-4">
            <div class="relative">
              <div class="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-3xl">
                <Trophy class="w-8 h-8 text-white" />
              </div>
              <div class="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm">
                {{ currentLevel }}
              </div>
            </div>
            <div>
              <h3 class="text-xl font-bold text-white">技师等级</h3>
              <p class="text-slate-400">总经验: {{ totalXP }} XP</p>
            </div>
          </div>
          
          <div class="flex-1 max-w-md mx-8">
            <div class="flex justify-between text-sm mb-2">
              <span class="text-slate-400">升级进度</span>
              <span class="text-green-400">{{ xpForNextLevel }} XP 到下一级</span>
            </div>
            <div class="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500"
                :style="{ width: levelProgress + '%' }"
              />
            </div>
          </div>
          
          <button
            @click="emit('resetProgress')"
            class="px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors text-sm"
          >
            <RotateCcw class="w-4 h-4 inline mr-1" />
            重置进度
          </button>
        </div>
      </div>
      
      <div v-if="isTraining" class="w-full bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-green-500/30">
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center animate-pulse">
              <Zap class="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 class="text-xl font-bold text-white">训练进行中</h3>
              <p class="text-slate-400">专注: {{ selectedFocus === 'all' ? '综合训练' : getRoleName(selectedFocus as PitCrewRole) }}</p>
            </div>
          </div>
          
          <GameButton size="md" variant="secondary" @click="emit('finishTraining')">
            结束训练
          </GameButton>
        </div>
        
        <div class="grid grid-cols-4 gap-4">
          <div class="bg-slate-700/30 rounded-xl p-4 text-center">
            <div class="text-3xl font-bold text-white">{{ currentSessionAttempts }}</div>
            <div class="text-sm text-slate-400">总尝试</div>
          </div>
          <div class="bg-slate-700/30 rounded-xl p-4 text-center">
            <div class="text-3xl font-bold text-green-400">{{ currentSessionPerfect }}</div>
            <div class="text-sm text-slate-400">完美操作</div>
          </div>
          <div class="bg-slate-700/30 rounded-xl p-4 text-center">
            <div class="text-3xl font-bold text-cyan-400">{{ currentSessionAccuracy.toFixed(1) }}%</div>
            <div class="text-sm text-slate-400">准确率</div>
          </div>
          <div class="bg-slate-700/30 rounded-xl p-4 text-center">
            <div class="text-3xl font-bold text-amber-400">{{ formatTime(currentSessionAverageTime) }}</div>
            <div class="text-sm text-slate-400">平均时间</div>
          </div>
        </div>
      </div>
      
      <div v-else class="w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2">
          <div class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
            <h3 class="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Target class="w-5 h-5 text-green-400" />
              选择训练内容
            </h3>
            
            <div class="grid grid-cols-3 md:grid-cols-5 gap-3">
              <div
                v-for="option in trainingOptions"
                :key="option.id"
                :class="[
                  'relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 text-center',
                  selectedFocus === option.id
                    ? 'border-green-400 bg-green-500/10 scale-105'
                    : 'border-slate-600 bg-slate-700/30 hover:border-slate-500'
                ]"
                @click="selectedFocus = option.id"
              >
                <div class="text-3xl mb-2">{{ option.icon }}</div>
                <div class="text-sm font-medium text-white mb-1">{{ option.name }}</div>
                <div class="text-xs text-slate-400">{{ option.desc }}</div>
              </div>
            </div>
            
            <div class="mt-6 flex justify-center">
              <GameButton size="lg" variant="primary" @click="emit('startTraining', selectedFocus)">
                <span class="flex items-center gap-2">
                  <Play class="w-5 h-5" />
                  开始训练
                </span>
              </GameButton>
            </div>
          </div>
        </div>
        
        <div class="space-y-6">
          <div class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
            <h3 class="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp class="w-5 h-5 text-cyan-400" />
              最近训练
            </h3>
            
            <div v-if="recentResults.length === 0" class="text-center py-8 text-slate-500">
              还没有训练记录
            </div>
            
            <div v-else class="space-y-3">
              <div
                v-for="(result, index) in recentResults"
                :key="index"
                class="p-3 bg-slate-700/30 rounded-lg"
              >
                <div class="flex items-center justify-between mb-1">
                  <span class="text-white font-medium">
                    {{ result.role === 'team-manager' ? '综合训练' : getRoleName(result.role) }}
                  </span>
                  <span class="text-amber-400 font-bold">{{ result.score }}</span>
                </div>
                <div class="flex justify-between text-xs text-slate-400">
                  <span>准确率: {{ result.accuracy.toFixed(1) }}%</span>
                  <span>完美: {{ result.perfectCount }}</span>
                  <span>等级 {{ result.level }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-2xl p-6 border border-green-500/30">
            <h3 class="text-lg font-bold text-white mb-3">训练提示</h3>
            <ul class="text-sm text-slate-400 space-y-2">
              <li class="flex items-start gap-2">
                <span class="text-green-400">•</span>
                专注于一个岗位可以更快提升技能
              </li>
              <li class="flex items-start gap-2">
                <span class="text-green-400">•</span>
                完美操作可以获得双倍经验
              </li>
              <li class="flex items-start gap-2">
                <span class="text-green-400">•</span>
                等级提升后完美区域会变小，难度增加
              </li>
              <li class="flex items-start gap-2">
                <span class="text-green-400">•</span>
                综合训练可以提升整体团队协作能力
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
