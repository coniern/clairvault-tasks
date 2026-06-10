<template>
  <section class="progress-ring">
    <div class="progress-ring__dial" :style="ringStyle">
      <div class="progress-ring__inner">
        <span class="progress-ring__value">{{ animatedProgress }}%</span>
        <span class="progress-ring__caption">{{ total ? 'live completion' : 'ready to start' }}</span>
      </div>
    </div>

    <div class="progress-ring__legend">
      <div class="progress-ring__legend-item">
        <span class="progress-ring__legend-label">Completed</span>
        <strong>{{ completed }}</strong>
      </div>

      <div class="progress-ring__legend-item">
        <span class="progress-ring__legend-label">Visible</span>
        <strong>{{ total }}</strong>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  progress: {
    type: Number,
    default: 0,
  },
  completed: {
    type: Number,
    default: 0,
  },
  total: {
    type: Number,
    default: 0,
  },
})

const animatedProgress = ref(Math.round(props.progress))
let frameId = 0

function easeOutQuint(value) {
  return 1 - Math.pow(1 - value, 5)
}

function animateProgress(nextValue) {
  cancelAnimationFrame(frameId)

  const startValue = animatedProgress.value
  const delta = nextValue - startValue
  const duration = 520
  const startTime = performance.now()

  const step = (timestamp) => {
    const elapsed = timestamp - startTime
    const progress = Math.min(elapsed / duration, 1)
    animatedProgress.value = Math.round(
      startValue + delta * easeOutQuint(progress),
    )

    if (progress < 1) {
      frameId = requestAnimationFrame(step)
    }
  }

  frameId = requestAnimationFrame(step)
}

watch(
  () => props.progress,
  (nextValue) => {
    animateProgress(Math.max(0, Math.min(100, Math.round(nextValue))))
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
})

const ringStyle = computed(() => ({
  '--progress': animatedProgress.value,
}))
</script>
