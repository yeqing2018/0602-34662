<script setup lang="ts">
import { useGameState } from '@/composables/useGameState';
import StartScreen from '@/components/screens/StartScreen.vue';
import ModeSelectScreen from '@/components/screens/ModeSelectScreen.vue';
import CarSelectScreen from '@/components/screens/CarSelectScreen.vue';
import StrategyScreen from '@/components/screens/StrategyScreen.vue';
import GameScreen from '@/components/screens/GameScreen.vue';
import ResultScreen from '@/components/screens/ResultScreen.vue';
import TrainingScreen from '@/components/screens/TrainingScreen.vue';
import MultiplayerLobby from '@/components/screens/MultiplayerLobby.vue';
import LeaderboardScreen from '@/components/screens/LeaderboardScreen.vue';

const game = useGameState();

function handleStartGame() {
  game.goToModeSelect();
}

function handleUpdateStrategy(update: Partial<{
  selectedCompound?: any;
  targetFuel?: number;
  frontWingAdjustment?: number;
  rearWingAdjustment?: number;
  reason?: any;
}>) {
  if (update.selectedCompound !== undefined) {
    game.pitStrategy.selectCompound(update.selectedCompound);
  }
  if (update.targetFuel !== undefined) {
    game.pitStrategy.setTargetFuel(update.targetFuel);
  }
  if (update.frontWingAdjustment !== undefined) {
    game.pitStrategy.setFrontWingAdjustment(update.frontWingAdjustment);
  }
  if (update.rearWingAdjustment !== undefined) {
    game.pitStrategy.setRearWingAdjustment(update.rearWingAdjustment);
  }
  if (update.reason !== undefined) {
    game.pitStrategy.setReason(update.reason);
  }
}

function handleGoToLeaderboard() {
  game.goToLeaderboard();
}
</script>

<template>
  <div class="min-h-screen w-full bg-slate-900">
    <StartScreen
      v-if="game.phase.value === 'start'"
      :best-score="game.bestScore.value"
      @start="handleStartGame"
    />

    <ModeSelectScreen
      v-else-if="game.phase.value === 'mode-select'"
      @select="game.selectGameMode"
      @back="game.goToStart"
    />

    <CarSelectScreen
      v-else-if="game.phase.value === 'car-select'"
      @select="game.selectCarType"
      @back="game.goToModeSelect"
    />

    <StrategyScreen
      v-else-if="game.phase.value === 'strategy'"
      :strategy="game.pitStrategy.strategy"
      :car-type="game.carType.value"
      :strategy-score="game.pitStrategy.strategyScore.value"
      :estimated-pit-time="game.pitStrategy.estimatedPitTime.value"
      :recommended-compound="game.pitStrategy.recommendedCompound.value"
      :available-compounds="game.pitStrategy.availableCompounds.value"
      @confirm="game.confirmStrategy"
      @back="game.selectCarType(game.carType.value)"
      @update-strategy="handleUpdateStrategy"
    />

    <GameScreen
      v-else-if="game.phase.value === 'entering' || game.phase.value === 'racing' || game.phase.value === 'exiting'"
      :phase="game.phase.value"
      :time="game.timer.time.value"
      :penalties="game.penalties.value"
      :tires="game.tireGame.tires"
      :fuel="game.fuelGame.fuel"
      :front-jack="game.frontJack.jack"
      :rear-jack="game.rearJack.jack"
      :pit-steps="game.pitWorkflow.steps"
      :active-step-ids="game.pitWorkflow.activeStepIds.value"
      :pressure="game.pressureSystem.pressure"
      :pressure-level="game.pressureSystem.pressureLevel.value"
      :pressure-description="game.pressureSystem.pressureDescription.value"
      :car-type-name="game.carConfig.value?.name || ''"
      :game-mode="game.gameMode.value"
      :highlight-role="game.gameMode.value === 'training' ? (game.trainingMode.trainingFocus.value === 'all' ? undefined : game.trainingMode.trainingFocus.value) : (game.multiplayer.localPlayerRole.value || undefined)"
      :perfect-count="game.pitWorkflow.perfectCount.value"
      :good-count="game.pitWorkflow.goodCount.value"
      :miss-count="game.pitWorkflow.missCount.value"
      @tire-action="game.handleTireAction"
      @fuel-start="game.startFueling"
      @fuel-stop="game.stopFueling"
      @jack-action="game.handleJackAction"
      @step-action="game.handleStepAction"
    />

    <TrainingScreen
      v-else-if="game.phase.value === 'training' && !game.trainingMode.isTraining.value"
      :current-level="game.trainingMode.currentLevel.value"
      :total-x-p="game.trainingMode.totalXP.value"
      :level-progress="game.trainingMode.levelProgress.value"
      :xp-for-next-level="game.trainingMode.xpForNextLevel.value"
      :is-training="game.trainingMode.isTraining.value"
      :current-session-attempts="game.trainingMode.currentSessionAttempts.value"
      :current-session-perfect="game.trainingMode.currentSessionPerfect.value"
      :current-session-accuracy="game.trainingMode.currentSessionAccuracy.value"
      :current-session-average-time="game.trainingMode.currentSessionAverageTime.value"
      :training-results="game.trainingMode.trainingResults"
      @back="game.goToModeSelect"
      @start-training="game.startTraining"
      @finish-training="game.finishTraining"
      @reset-progress="game.trainingMode.resetAllProgress"
    />

    <MultiplayerLobby
      v-else-if="game.phase.value === 'multiplayer-lobby'"
      :players="game.multiplayer.players"
      :local-player-id="game.multiplayer.localPlayerId.value"
      :lobby-code="game.multiplayer.lobbyCode.value"
      :is-host="game.multiplayer.isHost.value"
      :all-players-ready="game.multiplayer.allPlayersReady.value"
      :available-roles="game.multiplayer.availableRoles.value"
      @back="game.goToModeSelect"
      @create-lobby="game.multiplayer.createLobby"
      @join-lobby="(code, name) => { game.multiplayer.joinLobby(code, name); }"
      @select-role="game.multiplayer.selectRole"
      @set-ready="game.multiplayer.setPlayerReady"
      @start-game="() => { if (game.multiplayer.startGame()) { game.selectCarType('f1'); } }"
      @leave-lobby="game.multiplayer.leaveLobby"
      @kick-player="game.multiplayer.kickPlayer"
    />

    <LeaderboardScreen
      v-else-if="game.phase.value === 'leaderboard'"
      :leaderboard="game.leaderboard.filteredLeaderboard.value"
      :my-team-ranking="game.leaderboard.myTeamRanking.value"
      :my-team-name="game.leaderboard.userTeamName.value"
      :best-pit-time-ever="game.leaderboard.bestPitTimeEver.value"
      :is-loading="game.leaderboard.isLoading.value"
      :current-car-type="game.leaderboard.currentCarType.value"
      :current-game-mode="game.leaderboard.currentGameMode.value"
      @back="game.goToStart"
      @refresh="game.leaderboard.loadLeaderboard"
      @filter-car-type="game.leaderboard.filterByCarType"
      @filter-game-mode="game.leaderboard.filterByGameMode"
    />

    <ResultScreen
      v-else-if="game.phase.value === 'result'"
      :score="game.finalScore.value"
      :grade="game.finalGrade.value"
      :time="game.timer.time.value - game.penalties.value"
      :penalties="game.penalties.value"
      :best-score="game.bestScore.value"
      :time-bonus="game.resultDetails.timeBonus"
      :tire-bonus="game.resultDetails.tireBonus"
      :fuel-bonus="game.resultDetails.fuelBonus"
      :jack-bonus="game.resultDetails.jackBonus"
      :penalty="game.resultDetails.penalty"
      :pressure-bonus="game.resultDetails.pressureBonus"
      :strategy-bonus="game.resultDetails.strategyBonus"
      :teamwork-bonus="game.resultDetails.teamworkBonus"
      :total-pit-time="game.resultDetails.totalPitTime"
      :perfect-count="game.pitWorkflow.perfectCount.value"
      :good-count="game.pitWorkflow.goodCount.value"
      :miss-count="game.pitWorkflow.missCount.value"
      :game-mode="game.gameMode.value"
      :car-type="game.carType.value"
      @restart="game.startGame"
      @home="game.goToStart"
      @leaderboard="handleGoToLeaderboard"
    />
  </div>
</template>
