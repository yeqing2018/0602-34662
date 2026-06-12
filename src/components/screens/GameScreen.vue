<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from 'vue';
import PitScene from '@/components/game/PitScene.vue';
import TireStation from '@/components/game/TireStation.vue';
import FuelStation from '@/components/game/FuelStation.vue';
import Timer from '@/components/game/Timer.vue';
import JackStation from '@/components/game/JackStation.vue';
import PitStepsProgress from '@/components/game/PitStepsProgress.vue';
import PressureIndicator from '@/components/game/PressureIndicator.vue';
import type { GamePhase, TireState, FuelState, TirePosition, JackState, PitStep, PressureSystem } from '@/types/game';
import { getTireKey } from '@/utils/score';

interface Props {
  phase: GamePhase;
  time: number;
  penalties: number;
  tires: TireState[];
  fuel: FuelState;
  frontJack: JackState;
  rearJack: JackState;
  pitSteps: PitStep[];
  activeStepIds: string[];
  pressure: PressureSystem;
  pressureLevel: number;
  pressureDescription: { text: string; color: string; bgColor: string };
  carTypeName: string;
  gameMode: string;
  highlightRole?: string;
  perfectCount?: number;
  goodCount?: number;
  missCount?: number;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  tireAction: [position: TirePosition];
  fuelStart: [];
  fuelStop: [];
  jackAction: [position: 'front' | 'rear', action: 'start' | 'attempt' | 'lower'];
  stepAction: [stepId: string];
}>();

const isSpacePressed = ref(false);

const showDetailedView = computed(() => {
  return props.gameMode !== 'training' || !props.highlightRole;
});

function handleKeyDown(event: KeyboardEvent) {
  if (props.phase !== 'racing') return;

  const keyMap: Record<string, TirePosition> = {
    'q': 'front-left',
    'Q': 'front-left',
    'e': 'front-right',
    'E': 'front-right',
    'a': 'rear-left',
    'A': 'rear-left',
    'd': 'rear-right',
    'D': 'rear-right'
  };

  if (keyMap[event.key]) {
    event.preventDefault();
    emit('tireAction', keyMap[event.key]);
  }

  if (event.key === ' ' && !isSpacePressed.value) {
    event.preventDefault();
    isSpacePressed.value = true;
    emit('fuelStart');
  }

  const jackKeyMap: Record<string, { position: 'front' | 'rear'; action: 'start' | 'attempt' | 'lower' }> = {
    '1': { position: 'front', action: 'start' },
    '2': { position: 'rear', action: 'start' }
  };

  if (jackKeyMap[event.key]) {
    event.preventDefault();
    const { position, action } = jackKeyMap[event.key];
    const jack = position === 'front' ? props.frontJack : props.rearJack;
    if (jack.status === 'idle' || jack.status === 'down') {
      emit('jackAction', position, 'start');
    } else if (jack.status === 'lifting' || jack.status === 'lowering') {
      emit('jackAction', position, 'attempt');
    } else if (jack.status === 'up') {
      emit('jackAction', position, 'lower');
    }
  }
}

function handleKeyUp(event: KeyboardEvent) {
  if (event.key === ' ') {
    event.preventDefault();
    if (isSpacePressed.value) {
      isSpacePressed.value = false;
      emit('fuelStop');
    }
  }
}

function handleTireAction(position: TirePosition) {
  emit('tireAction', position);
}

function handleJackAction(position: 'front' | 'rear', action: 'start' | 'attempt' | 'lower') {
  emit('jackAction', position, action);
}

function handleStepAction(stepId: string) {
  emit('stepAction', stepId);
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('keyup', handleKeyUp);
});

function getTire(tires: TireState[], position: TirePosition): TireState | undefined {
  return tires.find(t => t.position === position);
}

const phaseText = computed(() => {
  switch (props.phase) {
    case 'entering': return '赛车正在进站...';
    case 'exiting': return '维修完成，赛车出发！';
    default: return '';
  }
});
</script>

<template>
  <div class="min-h-screen w-full bg-slate-900 flex flex-col">
    <div class="px-6 py-4 bg-slate-800/80 backdrop-blur border-b border-slate-700 flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div class="text-xl font-bold text-white uppercase tracking-wider">
          🏎️ 极速维修站
        </div>
        <div class="text-sm text-slate-400">
          {{ carTypeName }}
        </div>
        <div 
          v-if="gameMode === 'multiplayer'"
          class="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-bold"
        >
          多人协作模式
        </div>
        <div 
          v-else-if="gameMode === 'training'"
          class="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-bold"
        >
          训练模式
        </div>
        <div 
          v-else-if="gameMode === 'tournament'"
          class="px-3 py-1 bg-amber-500/20 text-amber-400 rounded-full text-xs font-bold"
        >
          锦标赛模式
        </div>
      </div>
      <Timer :time="time" :penalty="penalties" size="md" />
      <div class="w-32" />
    </div>

    <div 
      v-if="phase === 'entering' || phase === 'exiting'"
      class="absolute inset-0 bg-slate-900/90 flex items-center justify-center z-50"
    >
      <div class="text-center">
        <div class="text-6xl mb-4 animate-bounce">
          {{ phase === 'entering' ? '🚗💨' : '🏁' }}
        </div>
        <div class="text-3xl font-bold text-white mb-2">{{ phaseText }}</div>
        <div class="text-slate-400">
          {{ phase === 'entering' ? '准备进行维修操作' : '出色的维修工作！' }}
        </div>
      </div>
    </div>

    <div class="flex-1 flex">
      <div class="flex-1 p-6 flex flex-col gap-4">
        <div class="h-full min-h-96 flex-1">
          <PitScene :phase="phase" :tires="tires" :fuel="fuel" />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <JackStation
            :jack="frontJack"
            position="front"
            @action="(a) => handleJackAction('front', a)"
          />
          <JackStation
            :jack="rearJack"
            position="rear"
            @action="(a) => handleJackAction('rear', a)"
          />
        </div>
      </div>

      <div class="w-96 p-6 bg-slate-800/50 border-l border-slate-700 flex flex-col gap-4 overflow-y-auto">
        <PressureIndicator
          :pressure="pressure"
          :pressure-level="pressureLevel"
          :pressure-description="pressureDescription"
        />

        <div>
          <h3 class="text-slate-300 text-sm uppercase tracking-widest font-bold mb-4">
            轮胎更换
          </h3>
          <div class="grid grid-cols-2 gap-3">
            <TireStation
              v-if="getTire(tires, 'front-left')"
              :tire="getTire(tires, 'front-left')!"
              position="front-left"
              @action="handleTireAction"
            />
            <TireStation
              v-if="getTire(tires, 'front-right')"
              :tire="getTire(tires, 'front-right')!"
              position="front-right"
              @action="handleTireAction"
            />
            <TireStation
              v-if="getTire(tires, 'rear-left')"
              :tire="getTire(tires, 'rear-left')!"
              position="rear-left"
              @action="handleTireAction"
            />
            <TireStation
              v-if="getTire(tires, 'rear-right')"
              :tire="getTire(tires, 'rear-right')!"
              position="rear-right"
              @action="handleTireAction"
            />
          </div>
        </div>

        <div class="flex-1 flex flex-col items-center">
          <FuelStation
            :fuel="fuel"
            @start="emit('fuelStart')"
            @stop="emit('fuelStop')"
          />
        </div>

        <PitStepsProgress
          :steps="pitSteps"
          :active-step-ids="activeStepIds"
          :highlight-role="highlightRole"
          @step-click="handleStepAction"
        />

        <div class="text-center text-slate-500 text-xs">
          <p>键盘: Q/E/A/D 换胎，空格加油，1/2 千斤顶</p>
          <p class="mt-1">或点击按钮操作</p>
        </div>
      </div>
    </div>
  </div>
</template>
