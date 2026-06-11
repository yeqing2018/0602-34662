<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import PitScene from '@/components/game/PitScene.vue';
import TireStation from '@/components/game/TireStation.vue';
import FuelStation from '@/components/game/FuelStation.vue';
import Timer from '@/components/game/Timer.vue';
import type { GamePhase, TireState, FuelState, TirePosition } from '@/types/game';
import { getTireKey } from '@/utils/score';

interface Props {
  phase: GamePhase;
  time: number;
  penalties: number;
  tires: TireState[];
  fuel: FuelState;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  tireAction: [position: TirePosition];
  fuelStart: [];
  fuelStop: [];
}>();

const isSpacePressed = ref(false);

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
</script>

<template>
  <div class="min-h-screen w-full bg-slate-900 flex flex-col">
    <div class="px-6 py-4 bg-slate-800/80 backdrop-blur border-b border-slate-700 flex items-center justify-between">
      <div class="text-xl font-bold text-white uppercase tracking-wider">
        🏎️ 极速维修站
      </div>
      <Timer :time="time" :penalty="penalties" size="md" />
      <div class="w-32" />
    </div>
    <div class="flex-1 flex">
      <div class="flex-1 p-6">
        <div class="h-full min-h-96">
          <PitScene :phase="phase" :tires="tires" :fuel="fuel" />
        </div>
      </div>
      <div class="w-80 p-6 bg-slate-800/50 border-l border-slate-700 flex flex-col gap-6">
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
        <div class="text-center text-slate-500 text-xs">
          <p>键盘: Q/E/A/D 换胎，空格加油</p>
          <p class="mt-1">或点击按钮操作</p>
        </div>
      </div>
    </div>
  </div>
</template>
