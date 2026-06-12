<script setup lang="ts">
import { computed } from 'vue';
import { Trophy, RotateCcw, Home, Star, Clock, Zap, AlertTriangle, Target, Users, Brain, Gauge, Award } from 'lucide-vue-next';
import GameButton from '@/components/ui/GameButton.vue';
import { formatTimeWithMs } from '@/utils/score';

interface Props {
  score: number;
  grade: string;
  time: number;
  penalties: number;
  bestScore: number;
  timeBonus: number;
  tireBonus: number;
  fuelBonus: number;
  jackBonus: number;
  penalty: number;
  pressureBonus: number;
  strategyBonus: number;
  teamworkBonus: number;
  totalPitTime: number;
  perfectCount?: number;
  goodCount?: number;
  missCount?: number;
  gameMode?: string;
  carType?: string;
}

const props = withDefaults(defineProps<Props>(), {
  perfectCount: 0,
  goodCount: 0,
  missCount: 0,
  gameMode: 'single',
  carType: 'f1'
});

const emit = defineEmits<{
  restart: [];
  home: [];
  leaderboard: [];
}>();

const gradeColors: Record<string, string> = {
  'S+': 'from-rose-500 via-pink-500 to-amber-500 text-white',
  'S': 'from-amber-400 to-amber-600 text-amber-950',
  'A': 'from-green-400 to-green-600 text-green-950',
  'B': 'from-cyan-400 to-cyan-600 text-cyan-950',
  'C': 'from-blue-400 to-blue-600 text-blue-950',
  'D': 'from-slate-400 to-slate-600 text-slate-950'
};

const gradeColor = computed(() => gradeColors[props.grade] || gradeColors['D']);

const isNewBest = computed(() => props.score >= props.bestScore && props.score > 0);

const totalPositiveBonus = computed(() => {
  return props.timeBonus + props.tireBonus + props.fuelBonus + props.jackBonus + 
         props.pressureBonus + props.strategyBonus + props.teamworkBonus;
});

const accuracy = computed(() => {
  const total = props.perfectCount + props.goodCount + props.missCount;
  if (total === 0) return 100;
  return Math.round(((props.perfectCount + props.goodCount) / total) * 100);
});

const gameModeName = computed(() => {
  const names: Record<string, string> = {
    single: '单人模式',
    multiplayer: '多人协作',
    training: '训练模式',
    tournament: '锦标赛'
  };
  return names[props.gameMode] || props.gameMode;
});

const carTypeName = computed(() => {
  const names: Record<string, string> = {
    f1: 'F1 方程式',
    endurance: '耐力赛',
    nascar: '纳斯卡'
  };
  return names[props.carType] || props.carType;
});
</script>

<template>
  <div class="min-h-screen w-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4 overflow-y-auto">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/3 left-1/3 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
      <div class="absolute bottom-1/3 right-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
    </div>
    <div class="relative z-10 w-full max-w-2xl my-8">
      <div class="bg-slate-800/60 backdrop-blur-xl rounded-3xl border border-slate-700 p-8 shadow-2xl">
        <div class="text-center mb-8">
          <div class="flex items-center justify-center gap-2 mb-2">
            <span class="px-3 py-1 bg-slate-700/50 rounded-full text-xs text-slate-400">
              {{ carTypeName }}
            </span>
            <span class="px-3 py-1 bg-slate-700/50 rounded-full text-xs text-slate-400">
              {{ gameModeName }}
            </span>
          </div>
          <div class="text-sm text-slate-400 uppercase tracking-widest mb-2">维修完成</div>
          <h2 class="text-3xl font-bold text-white mb-6">最终成绩</h2>
          
          <div class="relative inline-block">
            <div
              :class="[
                'inline-flex items-center justify-center w-32 h-32 rounded-full text-6xl font-black bg-gradient-to-br shadow-2xl',
                gradeColor
              ]"
            >
              {{ grade }}
            </div>
            <div 
              v-if="grade === 'S+'"
              class="absolute -top-2 -right-2 text-4xl animate-bounce"
            >
              ✨
            </div>
          </div>
          
          <div v-if="isNewBest" class="mt-4 flex items-center justify-center gap-2 text-amber-400">
            <Trophy class="w-5 h-5" />
            <span class="font-bold text-lg">新纪录！</span>
          </div>
        </div>

        <div class="text-center mb-8">
          <div class="text-slate-400 text-sm uppercase tracking-widest mb-1">总分</div>
          <div class="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-400">
            {{ score.toLocaleString() }}
          </div>
        </div>

        <div class="grid grid-cols-3 gap-4 mb-8">
          <div class="bg-slate-700/30 rounded-xl p-4 text-center">
            <div class="text-slate-400 text-xs uppercase tracking-wider mb-1">总维修时间</div>
            <div class="text-xl font-mono font-bold text-cyan-400">
              {{ formatTimeWithMs(totalPitTime) }}
            </div>
          </div>
          <div class="bg-slate-700/30 rounded-xl p-4 text-center">
            <div class="text-slate-400 text-xs uppercase tracking-wider mb-1">操作准确率</div>
            <div class="text-xl font-bold text-green-400">
              {{ accuracy }}%
            </div>
          </div>
          <div class="bg-slate-700/30 rounded-xl p-4 text-center">
            <div class="text-slate-400 text-xs uppercase tracking-wider mb-1">完美操作</div>
            <div class="text-xl font-bold text-amber-400">
              {{ perfectCount }}
            </div>
          </div>
        </div>

        <div class="flex items-center justify-center gap-8 mb-8">
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-green-400"></div>
            <span class="text-slate-400 text-sm">完美 {{ perfectCount }}</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-amber-400"></div>
            <span class="text-slate-400 text-sm">良好 {{ goodCount }}</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-red-400"></div>
            <span class="text-slate-400 text-sm">失误 {{ missCount }}</span>
          </div>
        </div>

        <div class="space-y-3 mb-8">
          <div class="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">
            评分明细
          </div>
          
          <div class="flex items-center justify-between py-3 px-4 bg-slate-700/30 rounded-xl">
            <div class="flex items-center gap-3 text-slate-300">
              <Clock class="w-5 h-5 text-cyan-400" />
              <span>基础时间</span>
            </div>
            <div class="font-mono text-white">
              {{ time.toFixed(2) }}s
            </div>
          </div>
          
          <div class="flex items-center justify-between py-3 px-4 bg-slate-700/30 rounded-xl">
            <div class="flex items-center gap-3 text-slate-300">
              <AlertTriangle class="w-5 h-5 text-red-400" />
              <span>失误加时</span>
            </div>
            <div class="font-mono text-red-400">
              +{{ penalties.toFixed(2) }}s
            </div>
          </div>

          <div class="border-t border-slate-700 my-4"></div>

          <div class="flex items-center justify-between py-2">
            <div class="flex items-center gap-3 text-slate-300">
              <Zap class="w-5 h-5 text-green-400" />
              <span>时间奖励</span>
            </div>
            <div class="font-mono text-green-400">
              +{{ timeBonus.toLocaleString() }}
            </div>
          </div>
          
          <div class="flex items-center justify-between py-2">
            <div class="flex items-center gap-3 text-slate-300">
              <Star class="w-5 h-5 text-amber-400" />
              <span>轮胎奖励</span>
            </div>
            <div class="font-mono text-amber-400">
              +{{ tireBonus.toLocaleString() }}
            </div>
          </div>
          
          <div class="flex items-center justify-between py-2">
            <div class="flex items-center gap-3 text-slate-300">
              <Zap class="w-5 h-5 text-amber-400" />
              <span>加油奖励</span>
            </div>
            <div class="font-mono text-amber-400">
              +{{ fuelBonus.toLocaleString() }}
            </div>
          </div>

          <div class="flex items-center justify-between py-2">
            <div class="flex items-center gap-3 text-slate-300">
              <Target class="w-5 h-5 text-blue-400" />
              <span>千斤顶奖励</span>
            </div>
            <div class="font-mono text-blue-400">
              +{{ jackBonus.toLocaleString() }}
            </div>
          </div>

          <div class="flex items-center justify-between py-2">
            <div class="flex items-center gap-3 text-slate-300">
              <Gauge class="w-5 h-5 text-orange-400" />
              <span>高压加成</span>
            </div>
            <div class="font-mono text-orange-400">
              +{{ pressureBonus.toLocaleString() }}
            </div>
          </div>

          <div class="flex items-center justify-between py-2">
            <div class="flex items-center gap-3 text-slate-300">
              <Brain class="w-5 h-5 text-purple-400" />
              <span>策略奖励</span>
            </div>
            <div class="font-mono text-purple-400">
              {{ strategyBonus >= 0 ? '+' : '' }}{{ strategyBonus.toLocaleString() }}
            </div>
          </div>

          <div class="flex items-center justify-between py-2">
            <div class="flex items-center gap-3 text-slate-300">
              <Users class="w-5 h-5 text-pink-400" />
              <span>团队协作奖励</span>
            </div>
            <div class="font-mono text-pink-400">
              {{ teamworkBonus >= 0 ? '+' : '' }}{{ teamworkBonus.toLocaleString() }}
            </div>
          </div>

          <div class="border-t border-slate-700 my-4"></div>

          <div class="flex items-center justify-between py-2">
            <div class="flex items-center gap-3 text-slate-300">
              <AlertTriangle class="w-5 h-5 text-red-400" />
              <span>失误扣分</span>
            </div>
            <div class="font-mono text-red-400">
              -{{ penalty.toLocaleString() }}
            </div>
          </div>

          <div class="flex items-center justify-between py-3 px-4 bg-gradient-to-r from-cyan-500/20 to-amber-500/20 rounded-xl border border-cyan-500/30">
            <div class="flex items-center gap-3 text-white font-bold">
              <Award class="w-5 h-5 text-amber-400" />
              <span>奖励合计</span>
            </div>
            <div class="font-mono text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-amber-400">
              +{{ totalPositiveBonus.toLocaleString() }}
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-3">
          <div class="flex gap-3">
            <GameButton variant="secondary" class="flex-1" @click="emit('leaderboard')">
              <span class="flex items-center justify-center gap-2">
                <Trophy class="w-5 h-5" />
                排行榜
              </span>
            </GameButton>
            <GameButton variant="secondary" class="flex-1" @click="emit('home')">
              <span class="flex items-center justify-center gap-2">
                <Home class="w-5 h-5" />
                首页
              </span>
            </GameButton>
          </div>
          <GameButton variant="primary" class="w-full" @click="emit('restart')">
            <span class="flex items-center justify-center gap-2">
              <RotateCcw class="w-5 h-5" />
              再来一局
            </span>
          </GameButton>
        </div>
      </div>
      <div class="text-center mt-6 text-slate-500 text-sm">
        历史最高分: <span class="text-amber-400 font-bold">{{ bestScore.toLocaleString() }}</span>
      </div>
    </div>
  </div>
</template>
