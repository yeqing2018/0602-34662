<script setup lang="ts">
import { useGameState } from '@/composables/useGameState';
import StartScreen from '@/components/screens/StartScreen.vue';
import GameScreen from '@/components/screens/GameScreen.vue';
import ResultScreen from '@/components/screens/ResultScreen.vue';

const game = useGameState();
</script>

<template>
  <div class="min-h-screen w-full bg-slate-900">
    <StartScreen
      v-if="game.phase.value === 'start'"
      :best-score="game.bestScore.value"
      @start="game.startGame"
    />
    <GameScreen
      v-else-if="game.phase.value === 'entering' || game.phase.value === 'racing' || game.phase.value === 'exiting'"
      :phase="game.phase.value"
      :time="game.timer.time.value"
      :penalties="game.penalties.value"
      :tires="game.tireGame.tires"
      :fuel="game.fuelGame.fuel"
      @tire-action="game.handleTireAction"
      @fuel-start="game.startFueling"
      @fuel-stop="game.stopFueling"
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
      :penalty="game.resultDetails.penalty"
      @restart="game.startGame"
      @home="game.goToStart"
    />
  </div>
</template>
