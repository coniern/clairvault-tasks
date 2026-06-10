<template>
  <div
    ref="cardRef"
    class="task-card-shell"
    :class="{
      'task-card-shell--done': task.completed,
      'task-card-shell--dragging': isDragging,
    }"
  >
    <div class="task-card-actions" aria-hidden="true">
      <div class="task-card-action task-card-action--delete">
        <AppIcon name="trash" :size="16" />
        <span>Delete</span>
      </div>
      <div class="task-card-action task-card-action--complete">
        <AppIcon name="check" :size="16" />
        <span>{{ task.completed ? 'Restore' : 'Complete' }}</span>
      </div>
    </div>

    <article
      class="task-card"
      :style="cardStyle"
      @pointerdown="handleSurfacePointerDown"
      @pointermove="handleSurfacePointerMove"
      @pointerup="handleSurfacePointerUp"
      @pointercancel="resetSwipe"
    >
      <div class="task-card__particles" aria-hidden="true">
        <span
          v-for="particle in particles"
          :key="particle.id"
          class="task-card__particle"
          :style="particle.style"
        ></span>
      </div>

      <button
        class="task-card__check"
        type="button"
        :aria-label="task.completed ? '标记为未完成' : '标记为已完成'"
        @click.stop="$emit('toggle', task.id)"
      >
        <span class="task-card__check-ring">
          <AppIcon v-if="task.completed" name="check" :size="14" />
        </span>
      </button>

      <div class="task-card__body">
        <div class="task-card__topline">
          <div
            class="task-card__category"
            :style="{ '--category-color': categoryColor }"
          >
            <AppIcon :name="categoryIcon" :size="13" />
            <span>{{ categoryName }}</span>
          </div>

          <span class="task-card__timestamp">{{ timestampLabel }}</span>
        </div>

        <h3>{{ task.title }}</h3>
        <p>{{ task.notes || fallbackCopy }}</p>
      </div>

      <div class="task-card__controls">
        <button
          v-if="dragEnabled"
          class="task-card__icon-button"
          type="button"
          aria-label="拖拽排序"
          @pointerdown.stop.prevent="emitDragHandle"
        >
          <AppIcon name="drag" :size="17" />
        </button>

        <button
          class="task-card__icon-button"
          type="button"
          aria-label="删除任务"
          @click.stop="$emit('delete', task.id)"
        >
          <AppIcon name="trash" :size="16" />
        </button>
      </div>
    </article>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import AppIcon from '@/components/AppIcon.vue'

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
  category: {
    type: Object,
    default: null,
  },
  isDragging: {
    type: Boolean,
    default: false,
  },
  dragEnabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['toggle', 'delete', 'drag-handle'])

const cardRef = ref(null)
const swipeOffset = ref(0)
const gesture = ref({
  pointerId: null,
  startX: 0,
  startY: 0,
  mode: '',
})
const particles = ref([])
let particleToken = 0

const categoryName = computed(() => props.category?.name ?? 'Unsorted')
const categoryColor = computed(() => props.category?.color ?? '#A795FF')
const categoryIcon = computed(() => props.category?.icon ?? 'spark')

const timestampLabel = computed(() => {
  const reference = props.task.completedAt || props.task.createdAt
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(reference))
})

const fallbackCopy = computed(() =>
  props.task.completed
    ? 'Completed with a soft particle finish.'
    : 'Ready for the next deliberate move.',
)

const cardStyle = computed(() => ({
  '--swipe-x': `${props.isDragging ? 0 : swipeOffset.value}px`,
}))

function emitDragHandle(event) {
  emit('drag-handle', {
    event,
    height: cardRef.value?.offsetHeight ?? 118,
  })
}

function shouldIgnoreGesture(target) {
  return Boolean(target.closest('button, input, textarea, select, a, label'))
}

function handleSurfacePointerDown(event) {
  if (props.isDragging || shouldIgnoreGesture(event.target)) {
    return
  }

  gesture.value = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    mode: '',
  }

  event.currentTarget.setPointerCapture(event.pointerId)
}

function handleSurfacePointerMove(event) {
  if (props.isDragging || event.pointerId !== gesture.value.pointerId) {
    return
  }

  const deltaX = event.clientX - gesture.value.startX
  const deltaY = event.clientY - gesture.value.startY

  if (!gesture.value.mode) {
    if (Math.abs(deltaY) > 10 && Math.abs(deltaY) > Math.abs(deltaX)) {
      gesture.value.mode = 'scroll'
      return
    }

    if (Math.abs(deltaX) > 10 && Math.abs(deltaX) > Math.abs(deltaY)) {
      gesture.value.mode = 'swipe'
    }
  }

  if (gesture.value.mode !== 'swipe') {
    return
  }

  if (event.cancelable) {
    event.preventDefault()
  }

  swipeOffset.value = Math.max(-120, Math.min(120, deltaX))
}

function handleSurfacePointerUp(event) {
  if (event.pointerId !== gesture.value.pointerId) {
    return
  }

  if (gesture.value.mode === 'swipe') {
    if (swipeOffset.value <= -84) {
      swipeOffset.value = -112
      window.setTimeout(() => {
        emit('toggle', props.task.id)
        swipeOffset.value = 0
      }, 90)
    } else if (swipeOffset.value >= 96) {
      swipeOffset.value = 112
      window.setTimeout(() => {
        emit('delete', props.task.id)
        swipeOffset.value = 0
      }, 90)
    } else {
      swipeOffset.value = 0
    }
  } else {
    swipeOffset.value = 0
  }

  resetGesture(event)
}

function resetGesture(event) {
  if (gesture.value.pointerId !== null) {
    event.currentTarget.releasePointerCapture(gesture.value.pointerId)
  }

  gesture.value = {
    pointerId: null,
    startX: 0,
    startY: 0,
    mode: '',
  }
}

function resetSwipe(event) {
  swipeOffset.value = 0
  resetGesture(event)
}

function spawnParticles() {
  particleToken += 1
  const token = particleToken

  particles.value = Array.from({ length: 10 }, (_, index) => {
    const angle = -0.9 + (index / 9) * 1.8
    const distance = 34 + Math.round(Math.random() * 34)
    const x = Math.cos(angle) * distance
    const y = Math.sin(angle) * distance - 18
    const delay = Math.random() * 60
    const hueShift = Math.round(Math.random() * 18)

    return {
      id: `${token}_${index}`,
      style: {
        '--particle-x': `${x}px`,
        '--particle-y': `${y}px`,
        '--particle-delay': `${delay}ms`,
        '--particle-hue': `${hueShift}deg`,
      },
    }
  })

  window.setTimeout(() => {
    if (particleToken === token) {
      particles.value = []
    }
  }, 760)
}

watch(
  () => props.task.completedAt,
  (nextValue, previousValue) => {
    if (nextValue && nextValue !== previousValue) {
      spawnParticles()
    }
  },
)
</script>
