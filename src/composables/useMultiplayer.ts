import { ref, reactive, computed } from 'vue';
import type { Player, Team, PitCrewRole, GameMode } from '@/types/game';
import { getRoleName } from '@/config/carConfigs';

export function useMultiplayer() {
  const gameMode = ref<GameMode>('single');
  const players = reactive<Player[]>([]);
  const teams = reactive<Team[]>([]);
  const localPlayerId = ref<string>('');
  const isHost = ref(false);
  const isConnected = ref(false);
  const lobbyCode = ref('');
  const gameStarted = ref(false);

  const availableRoles = computed((): PitCrewRole[] => {
    const takenRoles = players.map(p => p.role);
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
    return allRoles.filter(role => !takenRoles.includes(role));
  });

  const localPlayer = computed(() => {
    return players.find(p => p.id === localPlayerId.value);
  });

  const localPlayerRole = computed(() => {
    return localPlayer.value?.role || null;
  });

  const readyPlayers = computed(() => {
    return players.filter(p => p.isReady);
  });

  const allPlayersReady = computed(() => {
    return players.length > 0 && players.every(p => p.isReady);
  });

  const teamScore = computed(() => {
    return players.reduce((total, p) => total + p.score, 0);
  });

  const teamAccuracy = computed(() => {
    if (players.length === 0) return 0;
    const totalAccuracy = players.reduce((total, p) => total + p.accuracy, 0);
    return totalAccuracy / players.length;
  });

  function generateLobbyCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  function createLobby(playerName: string): string {
    lobbyCode.value = generateLobbyCode();
    isHost.value = true;
    isConnected.value = true;
    gameMode.value = 'multiplayer';
    
    localPlayerId.value = `player-${Date.now()}`;
    const newPlayer: Player = {
      id: localPlayerId.value,
      name: playerName,
      role: 'team-manager',
      isReady: false,
      score: 0,
      reactionTime: 0,
      accuracy: 100
    };
    
    players.push(newPlayer);
    
    return lobbyCode.value;
  }

  function joinLobby(code: string, playerName: string): boolean {
    lobbyCode.value = code.toUpperCase();
    isHost.value = false;
    isConnected.value = true;
    gameMode.value = 'multiplayer';
    
    localPlayerId.value = `player-${Date.now()}`;
    const newPlayer: Player = {
      id: localPlayerId.value,
      name: playerName,
      role: availableRoles.value[0] || 'team-manager',
      isReady: false,
      score: 0,
      reactionTime: 0,
      accuracy: 100
    };
    
    players.push(newPlayer);
    
    simulateOtherPlayers();
    
    return true;
  }

  function simulateOtherPlayers(): void {
    const botNames = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Quinn'];
    const rolesToFill = availableRoles.value.slice(0, 4);
    
    rolesToFill.forEach((role, index) => {
      if (index < botNames.length && players.length < 8) {
        players.push({
          id: `bot-${index}`,
          name: botNames[index],
          role,
          isReady: true,
          score: 0,
          reactionTime: 0.3 + Math.random() * 0.4,
          accuracy: 75 + Math.random() * 20
        });
      }
    });
  }

  function selectRole(role: PitCrewRole): boolean {
    const player = localPlayer.value;
    if (!player) return false;
    if (!availableRoles.value.includes(role)) return false;
    
    player.role = role;
    return true;
  }

  function setPlayerReady(isReady: boolean): void {
    const player = localPlayer.value;
    if (player) {
      player.isReady = isReady;
    }
  }

  function updatePlayerScore(playerId: string, score: number): void {
    const player = players.find(p => p.id === playerId);
    if (player) {
      player.score += score;
    }
  }

  function updatePlayerStats(playerId: string, reactionTime: number, accuracy: number): void {
    const player = players.find(p => p.id === playerId);
    if (player) {
      player.reactionTime = reactionTime;
      player.accuracy = accuracy;
    }
  }

  function kickPlayer(playerId: string): boolean {
    if (!isHost.value) return false;
    const index = players.findIndex(p => p.id === playerId);
    if (index > -1 && playerId !== localPlayerId.value) {
      players.splice(index, 1);
      return true;
    }
    return false;
  }

  function startGame(): boolean {
    if (!isHost.value || !allPlayersReady.value) return false;
    gameStarted.value = true;
    return true;
  }

  function leaveLobby(): void {
    players.splice(0, players.length);
    teams.splice(0, teams.length);
    isConnected.value = false;
    isHost.value = false;
    lobbyCode.value = '';
    gameStarted.value = false;
    localPlayerId.value = '';
    gameMode.value = 'single';
  }

  function reset(): void {
    gameStarted.value = false;
    players.forEach(p => {
      p.score = 0;
      p.isReady = false;
    });
  }

  return {
    gameMode,
    players,
    teams,
    localPlayerId,
    localPlayer,
    localPlayerRole,
    isHost,
    isConnected,
    lobbyCode,
    gameStarted,
    availableRoles,
    readyPlayers,
    allPlayersReady,
    teamScore,
    teamAccuracy,
    createLobby,
    joinLobby,
    selectRole,
    setPlayerReady,
    updatePlayerScore,
    updatePlayerStats,
    kickPlayer,
    startGame,
    leaveLobby,
    reset,
    getRoleName
  };
}
