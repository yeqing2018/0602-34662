<script setup lang="ts">
import { ref, computed } from 'vue';
import { ArrowLeft, Users, Copy, Check, Crown, Zap, Play, UserPlus, X } from 'lucide-vue-next';
import GameButton from '@/components/ui/GameButton.vue';
import type { Player, PitCrewRole } from '@/types/game';
import { getRoleName } from '@/config/carConfigs';

interface Props {
  players: Player[];
  localPlayerId: string;
  lobbyCode: string;
  isHost: boolean;
  allPlayersReady: boolean;
  availableRoles: PitCrewRole[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  back: [];
  createLobby: [playerName: string];
  joinLobby: [code: string, playerName: string];
  selectRole: [role: PitCrewRole];
  setReady: [ready: boolean];
  startGame: [];
  leaveLobby: [];
  kickPlayer: [playerId: string];
}>();

const playerName = ref('');
const joinCode = ref('');
const lobbyMode = ref<'create' | 'join' | 'lobby'>('create');
const copied = ref(false);

const localPlayer = computed(() => {
  return props.players.find(p => p.id === props.localPlayerId);
});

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

function handleCreateLobby() {
  if (playerName.value.trim()) {
    emit('createLobby', playerName.value.trim());
    lobbyMode.value = 'lobby';
  }
}

function handleJoinLobby() {
  if (playerName.value.trim() && joinCode.value.trim()) {
    emit('joinLobby', joinCode.value.trim(), playerName.value.trim());
    lobbyMode.value = 'lobby';
  }
}

function copyLobbyCode() {
  navigator.clipboard.writeText(props.lobbyCode);
  copied.value = true;
  setTimeout(() => copied.value = false, 2000);
}

function getPlayerStatusColor(player: Player) {
  if (player.isReady) return 'border-green-400 bg-green-500/10';
  return 'border-slate-600 bg-slate-700/30';
}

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
</script>

<template>
  <div class="min-h-screen w-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-8">
    <div class="absolute inset-0 overflow-hidden">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl" />
    </div>
    
    <div class="relative z-10 w-full max-w-3xl flex flex-col items-center gap-8">
      <button
        @click="emit('back')"
        class="self-start flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft class="w-5 h-5" />
        <span>返回</span>
      </button>
      
      <div class="text-center">
        <h1 class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 uppercase tracking-wider mb-2">
          多人协作模式
        </h1>
        <p class="text-slate-400">与好友组队，协同完成维修站操作</p>
      </div>
      
      <div v-if="lobbyMode !== 'lobby'" class="w-full max-w-md">
        <div class="flex gap-4 mb-6">
          <button
            :class="[
              'flex-1 py-3 rounded-xl font-bold transition-all',
              lobbyMode === 'create'
                ? 'bg-purple-500 text-white'
                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
            ]"
            @click="lobbyMode = 'create'"
          >
            创建房间
          </button>
          <button
            :class="[
              'flex-1 py-3 rounded-xl font-bold transition-all',
              lobbyMode === 'join'
                ? 'bg-purple-500 text-white'
                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
            ]"
            @click="lobbyMode = 'join'"
          >
            加入房间
          </button>
        </div>
        
        <div class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
          <div class="mb-4">
            <label class="block text-sm text-slate-400 mb-2">你的名字</label>
            <input
              v-model="playerName"
              type="text"
              placeholder="输入你的名字"
              class="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
              maxlength="12"
            />
          </div>
          
          <div v-if="lobbyMode === 'join'" class="mb-4">
            <label class="block text-sm text-slate-400 mb-2">房间代码</label>
            <input
              v-model="joinCode"
              type="text"
              placeholder="输入6位房间代码"
              class="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors font-mono text-center text-xl tracking-widest"
              maxlength="6"
              @input="joinCode = joinCode.toUpperCase()"
            />
          </div>
          
          <GameButton
            size="lg"
            variant="primary"
            class="w-full"
            :disabled="!playerName.trim() || (lobbyMode === 'join' && !joinCode.trim())"
            @click="lobbyMode === 'create' ? handleCreateLobby() : handleJoinLobby()"
          >
            <span class="flex items-center justify-center gap-2">
              <UserPlus class="w-5 h-5" />
              {{ lobbyMode === 'create' ? '创建房间' : '加入房间' }}
            </span>
          </GameButton>
        </div>
      </div>
      
      <div v-else class="w-full space-y-6">
        <div class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Users class="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 class="text-xl font-bold text-white">维修站大厅</h2>
                <div class="text-sm text-slate-400">{{ players.length }}/8 名玩家</div>
              </div>
            </div>
            
            <div class="flex items-center gap-3">
              <div class="px-4 py-2 bg-slate-700/50 rounded-xl">
                <span class="text-slate-400 text-sm mr-2">房间代码:</span>
                <span class="font-mono font-bold text-purple-400 text-lg tracking-wider">{{ lobbyCode }}</span>
              </div>
              <button
                @click="copyLobbyCode"
                class="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
              >
                <Check v-if="copied" class="w-5 h-5 text-green-400" />
                <Copy v-else class="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <div class="space-y-3 mb-6">
            <div
              v-for="player in players"
              :key="player.id"
              :class="[
                'flex items-center justify-between p-4 rounded-xl border-2 transition-all',
                getPlayerStatusColor(player),
                player.id === localPlayerId && 'ring-2 ring-purple-500 ring-offset-2 ring-offset-slate-900'
              ]"
            >
              <div class="flex items-center gap-4">
                <div class="relative">
                  <div class="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-2xl">
                    {{ getRoleIcon(player.role) }}
                  </div>
                  <div
                    v-if="player.isReady"
                    class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center"
                  >
                    <Check class="w-3 h-3 text-white" />
                  </div>
                  <Crown
                    v-if="isHost && player.id === localPlayerId"
                    class="absolute -top-2 -left-1 w-5 h-5 text-amber-400"
                  />
                </div>
                
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-white">{{ player.name }}</span>
                    <span v-if="player.id === localPlayerId" class="text-xs text-purple-400">(你)</span>
                  </div>
                  <div class="text-sm text-slate-400">{{ getRoleName(player.role) }}</div>
                </div>
              </div>
              
              <div class="flex items-center gap-3">
                <div v-if="player.id === localPlayerId" class="text-right">
                  <div class="text-xs text-slate-500 mb-1">选择岗位</div>
                  <select
                    :value="player.role"
                    @change="emit('selectRole', ($event.target as HTMLSelectElement).value as PitCrewRole)"
                    class="px-3 py-1 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:border-purple-500"
                  >
                    <option v-for="role in allRoles" :key="role" :value="role">
                      {{ getRoleName(role) }}
                    </option>
                  </select>
                </div>
                
                <div v-else class="text-right">
                  <div class="text-sm text-slate-400">
                    准确率: <span class="text-white font-bold">{{ player.accuracy.toFixed(0) }}%</span>
                  </div>
                  <div class="text-sm text-slate-400">
                    反应: <span class="text-white font-bold">{{ player.reactionTime.toFixed(2) }}s</span>
                  </div>
                </div>
                
                <button
                  v-if="isHost && player.id !== localPlayerId"
                  @click="emit('kickPlayer', player.id)"
                  class="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/30 transition-colors"
                >
                  <X class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          
          <div class="flex items-center justify-between">
            <GameButton
              v-if="localPlayer"
              size="md"
              :variant="localPlayer.isReady ? 'secondary' : 'primary'"
              @click="emit('setReady', !localPlayer.isReady)"
            >
              {{ localPlayer.isReady ? '取消准备' : '准备就绪' }}
            </GameButton>
            
            <GameButton
              v-if="isHost"
              size="lg"
              variant="primary"
              :disabled="!allPlayersReady"
              @click="emit('startGame')"
            >
              <span class="flex items-center gap-2">
                <Play class="w-5 h-5" />
                开始游戏
              </span>
            </GameButton>
            
            <div v-else class="text-right">
              <div class="text-sm text-slate-400">
                等待房主开始...
              </div>
              <div class="flex items-center gap-1 mt-1">
                <div
                  v-for="i in 3"
                  :key="i"
                  class="w-2 h-2 rounded-full bg-purple-500 animate-pulse"
                  :style="{ animationDelay: `${i * 0.2}s` }"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div class="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
          <h3 class="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Zap class="w-5 h-5 text-amber-400" />
            岗位说明
          </h3>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div class="p-3 bg-slate-700/30 rounded-lg">
              <div class="text-lg mb-1">🔼</div>
              <div class="text-white font-medium">前/后千斤顶</div>
              <div class="text-slate-400 text-xs">在正确时机升起和降下赛车</div>
            </div>
            <div class="p-3 bg-slate-700/30 rounded-lg">
              <div class="text-lg mb-1">🔧</div>
              <div class="text-white font-medium">气动扳手</div>
              <div class="text-slate-400 text-xs">快速松开和拧紧轮胎螺母</div>
            </div>
            <div class="p-3 bg-slate-700/30 rounded-lg">
              <div class="text-lg mb-1">⚙️</div>
              <div class="text-white font-medium">轮胎搬运</div>
              <div class="text-slate-400 text-xs">拆卸旧胎，安装新胎</div>
            </div>
            <div class="p-3 bg-slate-700/30 rounded-lg">
              <div class="text-lg mb-1">⛽</div>
              <div class="text-white font-medium">加油员</div>
              <div class="text-slate-400 text-xs">控制加油量，避免溢油</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
