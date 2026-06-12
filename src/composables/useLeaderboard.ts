import { ref, reactive, computed } from 'vue';
import type { LeaderboardEntry, Team, CarType, GameMode } from '@/types/game';
import { saveLeaderboard, getLeaderboard } from '@/utils/storage';

export function useLeaderboard() {
  const leaderboard = reactive<LeaderboardEntry[]>([]);
  const currentCarType = ref<CarType>('f1');
  const currentGameMode = ref<GameMode>('single');
  const isLoading = ref(false);
  const userTeamName = ref('我的车队');

  const filteredLeaderboard = computed(() => {
    return leaderboard
      .filter(entry => entry)
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 100);
  });

  const topTen = computed(() => {
    return filteredLeaderboard.value.slice(0, 10);
  });

  const myTeamRanking = computed(() => {
    return filteredLeaderboard.value.findIndex(
      entry => entry.teamName === userTeamName.value
    ) + 1;
  });

  const bestPitTimeEver = computed(() => {
    if (leaderboard.length === 0) return null;
    return Math.min(...leaderboard.map(e => e.bestPitTime).filter(t => t > 0));
  });

  async function loadLeaderboard(): Promise<void> {
    isLoading.value = true;
    try {
      const saved = getLeaderboard();
      if (saved && saved.length > 0) {
        leaderboard.splice(0, leaderboard.length, ...saved);
      } else {
        generateSampleData();
      }
    } catch (error) {
      generateSampleData();
    } finally {
      isLoading.value = false;
    }
  }

  function generateSampleData(): void {
    const sampleTeams = [
      { name: '红牛车队', score: 9850, pitTime: 2.1, perfect: 45, wins: 12 },
      { name: '法拉利车队', score: 9720, pitTime: 2.3, perfect: 42, wins: 8 },
      { name: '梅赛德斯车队', score: 9680, pitTime: 2.2, perfect: 40, wins: 10 },
      { name: '迈凯伦车队', score: 9550, pitTime: 2.4, perfect: 38, wins: 5 },
      { name: '阿斯顿马丁', score: 9420, pitTime: 2.5, perfect: 35, wins: 3 },
      { name: '阿尔派车队', score: 9280, pitTime: 2.6, perfect: 32, wins: 2 },
      { name: '威廉姆斯车队', score: 9150, pitTime: 2.7, perfect: 30, wins: 1 },
      { name: '阿尔法罗密欧', score: 9020, pitTime: 2.8, perfect: 28, wins: 0 },
      { name: '哈斯车队', score: 8890, pitTime: 2.9, perfect: 25, wins: 0 },
      { name: '小红牛车队', score: 8760, pitTime: 3.0, perfect: 22, wins: 0 }
    ];

    const entries: LeaderboardEntry[] = sampleTeams.map((team, index) => ({
      rank: index + 1,
      teamName: team.name,
      totalScore: team.score,
      bestPitTime: team.pitTime,
      perfectPitCount: team.perfect,
      wins: team.wins
    }));

    leaderboard.splice(0, leaderboard.length, ...entries);
    saveLeaderboard(leaderboard);
  }

  function submitScore(
    teamName: string,
    totalScore: number,
    bestPitTime: number,
    perfectPitCount: number,
    carType: CarType
  ): LeaderboardEntry {
    const existingIndex = leaderboard.findIndex(e => e.teamName === teamName);
    let entry: LeaderboardEntry;

    if (existingIndex > -1) {
      const existing = leaderboard[existingIndex];
      entry = {
        ...existing,
        totalScore: Math.max(existing.totalScore, totalScore),
        bestPitTime: Math.min(existing.bestPitTime, bestPitTime),
        perfectPitCount: existing.perfectPitCount + perfectPitCount
      };
      leaderboard[existingIndex] = entry;
    } else {
      entry = {
        rank: leaderboard.length + 1,
        teamName,
        totalScore,
        bestPitTime,
        perfectPitCount,
        wins: 0
      };
      leaderboard.push(entry);
    }

    leaderboard.sort((a, b) => b.totalScore - a.totalScore);
    leaderboard.forEach((e, i) => e.rank = i + 1);
    
    saveLeaderboard(leaderboard);
    
    return entry;
  }

  function recordWin(teamName: string): void {
    const entry = leaderboard.find(e => e.teamName === teamName);
    if (entry) {
      entry.wins++;
      saveLeaderboard(leaderboard);
    }
  }

  function getTeamStats(teamName: string): LeaderboardEntry | undefined {
    return leaderboard.find(e => e.teamName === teamName);
  }

  function filterByCarType(carType: CarType): LeaderboardEntry[] {
    currentCarType.value = carType;
    return filteredLeaderboard.value;
  }

  function filterByGameMode(mode: GameMode): LeaderboardEntry[] {
    currentGameMode.value = mode;
    return filteredLeaderboard.value;
  }

  function setTeamName(name: string): void {
    userTeamName.value = name;
  }

  function reset(): void {
    leaderboard.splice(0, leaderboard.length);
    generateSampleData();
  }

  return {
    leaderboard,
    filteredLeaderboard,
    topTen,
    myTeamRanking,
    bestPitTimeEver,
    isLoading,
    currentCarType,
    currentGameMode,
    userTeamName,
    loadLeaderboard,
    submitScore,
    recordWin,
    getTeamStats,
    filterByCarType,
    filterByGameMode,
    setTeamName,
    reset
  };
}
