import { ref, computed, onUnmounted } from 'vue';

export function useTimer() {
  const time = ref(0);
  const isRunning = ref(false);
  let intervalId: number | null = null;

  const formattedTime = computed(() => {
    return time.value.toFixed(2) + 's';
  });

  function start() {
    if (isRunning.value) return;
    isRunning.value = true;
    const startTime = performance.now() - time.value * 1000;
    intervalId = window.setInterval(() => {
      time.value = (performance.now() - startTime) / 1000;
    }, 10);
  }

  function stop() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    isRunning.value = false;
  }

  function reset() {
    stop();
    time.value = 0;
  }

  function addPenalty(seconds: number) {
    time.value += seconds;
  }

  onUnmounted(() => {
    if (intervalId) {
      clearInterval(intervalId);
    }
  });

  return {
    time,
    isRunning,
    formattedTime,
    start,
    stop,
    reset,
    addPenalty
  };
}
