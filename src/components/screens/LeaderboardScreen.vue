<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { Trophy, Clock, Star, Award, TrendingUp, RefreshCw, ArrowLeft, Users } from 'lucide-vue-next';
import GameButton from '@/components/ui/GameButton.vue';
import type { LeaderboardEntry, CarType, GameMode } from '@/types/game';
import { formatTimeWithMs, getDifficultyColor, getDifficultyText } from '@/utils/score';

interface Props {
  leaderboard: LeaderboardEntry[];
  myTeamRanking: number;
  myTeamName: string;
  bestPitTimeEver: number | null;
  isLoading: boolean;
  currentCarType: CarType;
  currentGameMode: GameMode;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  back: [];
  refresh: [];
  filterCarType: [type: CarType];
  filterGameMode: [mode: GameMode];
}>();

const topThree = computed(() => props.leaderboard.slice(0, 3));
const restOfList = computed(() => props.leaderboard.slice(3, 20));

const carTypeOptions: { value: CarType; label: string; icon: string }[] = [
  { value: 'f1', label: 'F1', icon: '🏎️' },
  { value: 'endurance', label: '耐力赛', icon: '🚗' },
  { value: 'nascar', label: '纳斯卡', icon: '🏁' }
];

const gameModeOptions: { value: GameMode; label: string; icon: string }[] = [
  { value: 'single', label: '单人', icon: '👤' },
  { value: 'multiplayer', label: '多人', icon: '👥' },
  { value: 'tournament', label: '锦标赛', icon: '🏆' }
];

function getRankColor(rank: number): string {
  if (rank === 1) return 'from-amber-400 to-amber-600';
  if (rank === 2) return 'from-slate-300 to-slate-500';
  if (rank === 3) return 'from-amber-700 to-amber-900';
  return 'from-slate-600 to-slate-800';
}

function getRankBadge(rank: number): string {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return rank.toString();
}

function isMyTeam(teamName: string): boolean {
  return teamName === props.myTeamName;
}

onMounted(() => {
  emit('refresh');
});
</script>

<template>
  <div class="min-h-screen w-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
      <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
    </div>

    <div class="relative z-10 flex-1 flex flex-col p-6 max-w-6xl mx-auto w-full">
      <div class="flex items-center justify-between mb-6">
        <button
          @click="emit('back')"
          class="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft class="w-5 h-5" />
          <span>返回</span>
        </button>
        <button
          @click="emit('refresh')"
          class="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          :disabled="isLoading"
        >
          <RefreshCw class="w-5 h-5" :class="{ 'animate-spin': isLoading }" />
          <span>刷新</span>
        </button>
      </div>

      <div class="text-center mb-8">
        <h1 class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 uppercase tracking-wider mb-2">
          🏆 全球排行榜
        </h1>
        <p class="text-slate-400">与全球车队一较高下</p>
      </div>

      <div class="flex flex-wrap gap-4 justify-center mb-8">
        <div class="flex gap-2">
          <button
            v-for="opt in carTypeOptions"
            :key="opt.value"
            @click="emit('filterCarType', opt.value)"
            :class="[
              'px-4 py-2 rounded-lg font-bold transition-all duration-200',
              currentCarType === opt.value
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/30'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            ]"
          >
            <span class="mr-1">{{ opt.icon }}</span>
            {{ opt.label }}
          </button>
        </div>
        <div class="flex gap-2">
          <button
            v-for="opt in gameModeOptions"
            :key="opt.value"
            @click="emit('filterGameMode', opt.value)"
            :class="[
              'px-4 py-2 rounded-lg font-bold transition-all duration-200',
              currentGameMode === opt.value
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            ]"
          >
            <span class="mr-1">{{ opt.icon }}</span>
            {{ opt.label }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div class="bg-slate-800/60 backdrop-blur rounded-2xl border border-slate-700 p-6 text-center">
          <div class="flex items-center justify-center gap-2 text-amber-400 mb-2">
            <Clock class="w-5 h-5" />
            <span class="text-sm uppercase tracking-widest">最快维修时间</span>
          </div>
          <div class="text-3xl font-black text-white font-mono">
            {{ bestPitTimeEver ? formatTimeWithMs(bestPitTimeEver) : '--' }}
          </div>
        </div>
        <div class="bg-slate-800/60 backdrop-blur rounded-2xl border border-slate-700 p-6 text-center">
          <div class="flex items-center justify-center gap-2 text-cyan-400 mb-2">
            <Users class="w-5 h-5" />
            <span class="text-sm uppercase tracking-widest">我的车队排名</span>
          </div>
          <div class="text-3xl font-black text-white">
            #{{ myTeamRanking || '--' }}
          </div>
        </div>
        <div class="bg-slate-800/60 backdrop-blur rounded-2xl border border-slate-700 p-6 text-center">
          <div class="flex items-center justify-center gap-2 text-purple-400 mb-2">
            <TrendingUp class="w-5 h-5" />
            <span class="text-sm uppercase tracking-widest">当前难度</span>
          </div>
          <div :class="['text-2xl font-bold', getDifficultyColor(currentCarType === 'f1' ? 'hard' : currentCarType === 'nascar' ? 'medium' : 'easy')]">
            {{ getDifficultyText(currentCarType === 'f1' ? 'hard' : currentCarType === 'nascar' ? 'medium' : 'easy') }}
          </div>
        </div>
      </div>

      <div class="flex justify-center items-end gap-4 mb-8">
        <div
          v-if="topThree[1]"
          class="flex flex-col items-center transform hover:scale-105 transition-transform"
        >
          <div class="text-5xl mb-2">🥈</div>
          <div :class="[
            'w-24 h-24 rounded-full flex items-center justify-center text-2xl font-black text-white bg-gradient-to-br mb-2',
            getRankColor(2)
          ]">
            {{ topThree[1].teamName.charAt(0) }}
          </div>
          <div class="text-white font-bold text-center">{{ topThree[1].teamName }}</div>
          <div class="text-amber-400 font-mono font-bold">{{ topThree[1].totalScore.toLocaleString() }}</div>
          <div class="text-slate-400 text-sm">{{ formatTimeWithMs(topThree[1].bestPitTime) }}</div>
          <div class="h-24 w-24 bg-gradient-to-t from-slate-600 to-slate-500 rounded-t-lg mt-4 flex items-center justify-center text-3xl font-black text-white">
            2
          </div>
        </div>

        <div
          v-if="topThree[0]"
          class="flex flex-col items-center transform hover:scale-105 transition-transform -mt-8"
        >
          <div class="text-6xl mb-2 animate-bounce">🥇</div>
          <div :class="[
            'w-32 h-32 rounded-full flex items-center justify-center text-3xl font-black text-white bg-gradient-to-br mb-2 ring-4 ring-amber-400/50',
            getRankColor(1)
          ]">
            {{ topThree[0].teamName.charAt(0) }}
          </div>
          <div class="text-white font-bold text-lg text-center">{{ topThree[0].teamName }}</div>
          <div class="text-amber-400 font-mono font-bold text-xl">{{ topThree[0].totalScore.toLocaleString() }}</div>
          <div class="text-slate-400 text-sm">{{ formatTimeWithMs(topThree[0].bestPitTime) }}</div>
          <div class="h-32 w-32 bg-gradient-to-t from-amber-600 to-amber-500 rounded-t-lg mt-4 flex items-center justify-center text-4xl font-black text-white shadow-lg shadow-amber-500/30">
            1
          </div>
        </div>

        <div
          v-if="topThree[2]"
          class="flex flex-col items-center transform hover:scale-105 transition-transform"
        >
          <div class="text-5xl mb-2">🥉</div>
          <div :class="[
            'w-24 h-24 rounded-full flex items-center justify-center text-2xl font-black text-white bg-gradient-to-br mb-2',
            getRankColor(3)
          ]">
            {{ topThree[2].teamName.charAt(0) }}
          </div>
          <div class="text-white font-bold text-center">{{ topThree[2].teamName }}</div>
          <div class="text-amber-400 font-mono font-bold">{{ topThree[2].totalScore.toLocaleString() }}</div>
          <div class="text-slate-400 text-sm">{{ formatTimeWithMs(topThree[2].bestPitTime) }}</div>
          <div class="h-20 w-24 bg-gradient-to-t from-amber-900 to-amber-800 rounded-t-lg mt-4 flex items-center justify-center text-3xl font-black text-white">
            3
          </div>
        </div>
      </div>

      <div class="bg-slate-800/60 backdrop-blur rounded-2xl border border-slate-700 overflow-hidden">
        <div class="grid grid-cols-12 gap-4 px-6 py-4 bg-slate-800/80 border-b border-slate-700 text-slate-400 text-sm font-bold uppercase tracking-widest">
          <div class="col-span-1">排名</div>
          <div class="col-span-4">车队</div>
          <div class="col-span-2 text-center">总分</div>
          <div class="col-span-2 text-center">最快时间</div>
          <div class="col-span-2 text-center">完美次数</div>
          <div class="col-span-1 text-center">胜场</div>
        </div>

        <div class="divide-y divide-slate-700/50">
          <div
            v-for="entry in restOfList"
            :key="entry.rank"
            :class="[
              'grid grid-cols-12 gap-4 px-6 py-4 items-center transition-colors',
              isMyTeam(entry.teamName) ? 'bg-cyan-500/10 border-l-4 border-cyan-400' : 'hover:bg-slate-700/30'
            ]"
          >
            <div class="col-span-1">
              <span class="text-2xl">{{ getRankBadge(entry.rank) }}</span>
            </div>
            <div class="col-span-4 flex items-center gap-3">
              <div :class="[
                'w-10 h-10 rounded-full flex items-center justify-center font-bold text-white bg-gradient-to-br',
                getRankColor(entry.rank)
              ]">
                {{ entry.teamName.charAt(0) }}
              </div>
              <div>
                <div class="text-white font-bold flex items-center gap-2">
                  {{ entry.teamName }}
                  <span v-if="isMyTeam(entry.teamName)" class="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded">
                    我的车队
                  </span>
                </div>
              </div>
            </div>
            <div class="col-span-2 text-center">
              <span class="text-amber-400 font-mono font-bold">{{ entry.totalScore.toLocaleString() }}</span>
            </div>
            <div class="col-span-2 text-center">
              <span class="text-cyan-400 font-mono">{{ formatTimeWithMs(entry.bestPitTime) }}</span>
            </div>
            <div class="col-span-2 text-center">
              <span class="text-green-400 font-bold flex items-center justify-center gap-1">
                <Star class="w-4 h-4" />
                {{ entry.perfectPitCount }}
              </span>
            </div>
            <div class="col-span-1 text-center">
              <span class="text-purple-400 font-bold flex items-center justify-center gap-1">
                <Award class="w-4 h-4" />
                {{ entry.wins }}
              </span>
            </div>
          </div>
        </div>

        <div v-if="leaderboard.length === 0 && !isLoading" class="p-12 text-center">
          <Trophy class="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <div class="text-slate-400 text-lg">暂无排名数据</div>
          <div class="text-slate-500 text-sm mt-2">完成比赛后将自动记录成绩</div>
        </div>

        <div v-if="isLoading" class="p-12 text-center">
          <RefreshCw class="w-12 h-12 text-cyan-400 mx-auto mb-4 animate-spin" />
          <div class="text-slate-400">加载排行榜数据中...</div>
        </div>
      </div>

      <div class="mt-8 flex justify-center">
        <GameButton variant="secondary" @click="emit('back')">
          <span class="flex items-center gap-2">
            <ArrowLeft class="w-5 h-5" />
            返回游戏
          </span>
        </GameButton>
      </div>
    </div>
  </div>
</template>
