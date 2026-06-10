<template>
  <div class="app-shell" :data-theme="theme">
    <div class="app-background" aria-hidden="true">
      <div class="app-background__mesh"></div>
      <div class="app-background__orb app-background__orb--rose"></div>
      <div class="app-background__orb app-background__orb--sky"></div>
      <div class="app-background__orb app-background__orb--gold"></div>
      <div class="app-background__grid"></div>
    </div>

    <div class="app-frame">
      <header class="hero-panel glass-panel">
        <div class="hero-panel__intro">
          <div class="hero-panel__eyebrow">
            <span class="status-lamp"></span>
            <span>{{ todayLabel }}</span>
          </div>

          <div>
            <h1>Clairvault Tasks</h1>
            <p>
              {{ heroCopy }}
            </p>
          </div>

          <div class="hero-panel__actions">
            <button class="primary-button" type="button" @click="composerOpen = true">
              <AppIcon name="plus" :size="18" />
              <span>New task</span>
            </button>

            <button
              class="icon-button"
              type="button"
              :aria-label="theme === 'light' ? '切换到暗色主题' : '切换到亮色主题'"
              @click="toggleTheme"
            >
              <AppIcon :name="theme === 'light' ? 'moon' : 'sun'" :size="18" />
            </button>
          </div>
        </div>

        <div class="hero-panel__ring">
          <ProgressRing
            :progress="filteredCompletionRate"
            :completed="filteredCompletedCount"
            :total="filteredTotalCount"
          />
        </div>

        <div class="hero-panel__stats">
          <article class="metric-tile">
            <span class="metric-tile__label">In flow</span>
            <strong>{{ pendingCount }}</strong>
            <p>{{ pendingCopy }}</p>
          </article>

          <article class="metric-tile">
            <span class="metric-tile__label">Completed</span>
            <strong>{{ completedCount }}</strong>
            <p>All marked items stay synced to local storage.</p>
          </article>

          <article class="metric-tile">
            <span class="metric-tile__label">Categories</span>
            <strong>{{ categories.length }}</strong>
            <p>Custom labels shape the board and the live progress ring.</p>
          </article>
        </div>
      </header>

      <main class="dashboard-grid">
        <aside class="rail-panel glass-panel">
          <section class="rail-section">
            <div class="section-heading">
              <div>
                <span class="section-heading__eyebrow">Perspective</span>
                <h2>Filters</h2>
              </div>
            </div>

            <div class="pill-row">
              <button
                v-for="option in statusOptions"
                :key="option.id"
                class="filter-pill"
                type="button"
                :class="{ 'filter-pill--active': statusFilter === option.id }"
                @click="todoStore.setStatusFilter(option.id)"
              >
                <AppIcon :name="option.icon" :size="16" />
                <span>{{ option.label }}</span>
              </button>
            </div>
          </section>

          <section class="rail-section">
            <div class="section-heading">
              <div>
                <span class="section-heading__eyebrow">Tag board</span>
                <h2>Categories</h2>
              </div>

              <button
                class="ghost-button"
                type="button"
                @click="categoryFormOpen = !categoryFormOpen"
              >
                <AppIcon name="plus" :size="15" />
                <span>{{ categoryFormOpen ? 'Hide' : 'Add' }}</span>
              </button>
            </div>

            <div class="category-grid">
              <button
                class="category-chip"
                type="button"
                :class="{ 'category-chip--active': categoryFilter === 'all' }"
                @click="todoStore.setCategoryFilter('all')"
              >
                <span class="category-chip__swatch category-chip__swatch--all"></span>
                <span>All categories</span>
                <strong>{{ totalCount }}</strong>
              </button>

              <button
                v-for="category in categories"
                :key="category.id"
                class="category-chip"
                type="button"
                :class="{ 'category-chip--active': categoryFilter === category.id }"
                @click="todoStore.setCategoryFilter(category.id)"
              >
                <span
                  class="category-chip__swatch"
                  :style="{ '--swatch-color': category.color }"
                >
                  <AppIcon :name="category.icon" :size="14" />
                </span>
                <span>{{ category.name }}</span>
                <strong>{{ categoryCount(category.id) }}</strong>
              </button>
            </div>

            <form
              v-if="categoryFormOpen"
              class="category-form"
              @submit.prevent="createCategory"
            >
              <label class="field">
                <span class="field__label">Name</span>
                <input
                  v-model="categoryDraft.name"
                  class="field__input"
                  type="text"
                  maxlength="24"
                  placeholder="Creative sprint"
                />
              </label>

              <div class="field">
                <span class="field__label">Color</span>
                <div class="color-options">
                  <button
                    v-for="color in CATEGORY_COLOR_OPTIONS"
                    :key="color"
                    class="color-option"
                    type="button"
                    :class="{ 'color-option--active': categoryDraft.color === color }"
                    :style="{ '--option-color': color }"
                    @click="categoryDraft.color = color"
                  >
                    <span class="sr-only">Select {{ color }}</span>
                  </button>
                </div>
              </div>

              <div class="field">
                <span class="field__label">Icon</span>
                <div class="icon-options">
                  <button
                    v-for="icon in CATEGORY_ICON_OPTIONS"
                    :key="icon"
                    class="icon-option"
                    type="button"
                    :class="{ 'icon-option--active': categoryDraft.icon === icon }"
                    @click="categoryDraft.icon = icon"
                  >
                    <AppIcon :name="icon" :size="16" />
                  </button>
                </div>
              </div>

              <button class="secondary-button" type="submit">
                <AppIcon name="spark" :size="16" />
                <span>Create category</span>
              </button>
            </form>
          </section>

          <section class="rail-section rail-section--hint">
            <div class="hint-card">
              <div class="hint-card__icon">
                <AppIcon name="swipe" :size="18" />
              </div>
              <div>
                <h3>Micro interactions</h3>
                <p>
                  Swipe left to complete, swipe right to delete, or drag with the
                  handle to reorder the flow.
                </p>
              </div>
            </div>
          </section>
        </aside>

        <section class="list-panel glass-panel">
          <div class="section-heading section-heading--wide">
            <div>
              <span class="section-heading__eyebrow">Current focus</span>
              <h2>{{ boardTitle }}</h2>
              <p>{{ boardSubtitle }}</p>
            </div>

            <button class="ghost-button" type="button" @click="composerOpen = true">
              <AppIcon name="plus" :size="15" />
              <span>Add task</span>
            </button>
          </div>

          <TransitionGroup
            v-if="filteredTasks.length"
            name="task-list"
            tag="div"
            class="task-list"
          >
            <div
              v-for="(task, index) in filteredTasks"
              :key="task.id"
              class="task-list__item"
              :class="{ 'task-list__item--dragging': dragState.activeId === task.id }"
              :style="taskDragStyle(task.id, index)"
            >
              <TaskCard
                :task="task"
                :category="categoryMap.get(task.categoryId)"
                :is-dragging="dragState.activeId === task.id"
                :drag-enabled="filteredTasks.length > 1"
                @toggle="todoStore.toggleTask"
                @delete="todoStore.removeTask"
                @drag-handle="startTaskDrag(task.id, $event)"
              />
            </div>
          </TransitionGroup>

          <EmptyState
            v-else
            title="No tasks in this lens"
            :description="emptyStateCopy"
            action-label="Create a task"
            @action="composerOpen = true"
          />
        </section>
      </main>
    </div>

    <Transition name="composer-fade">
      <TaskComposer
        v-if="composerOpen"
        :open="composerOpen"
        :categories="categories"
        :default-category-id="defaultCategoryId"
        @close="composerOpen = false"
        @submit="createTask"
      />
    </Transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import AppIcon from '@/components/AppIcon.vue'
import EmptyState from '@/components/EmptyState.vue'
import ProgressRing from '@/components/ProgressRing.vue'
import TaskCard from '@/components/TaskCard.vue'
import TaskComposer from '@/components/TaskComposer.vue'
import {
  CATEGORY_COLOR_OPTIONS,
  CATEGORY_ICON_OPTIONS,
  useTodoStore,
} from '@/stores/todoStore'

const todoStore = useTodoStore()
todoStore.hydrateFromLocalStorage()

const {
  categories,
  categoryMap,
  categoryFilter,
  completedCount,
  filteredCompletedCount,
  filteredCompletionRate,
  filteredTasks,
  filteredTotalCount,
  pendingCount,
  statusFilter,
  tasks,
  theme,
  totalCount,
} = storeToRefs(todoStore)

const statusOptions = [
  { id: 'all', label: 'All', icon: 'layers' },
  { id: 'active', label: 'Active', icon: 'spark' },
  { id: 'completed', label: 'Done', icon: 'check' },
]

const composerOpen = ref(false)
const categoryFormOpen = ref(false)
const categoryDraft = reactive({
  name: '',
  color: CATEGORY_COLOR_OPTIONS[0],
  icon: CATEGORY_ICON_OPTIONS[0],
})

const dragState = reactive({
  activeId: null,
  pointerId: null,
  startY: 0,
  currentY: 0,
  originIndex: -1,
  targetIndex: -1,
  itemStep: 132,
  visibleIds: [],
})

const todayLabel = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  weekday: 'long',
}).format(new Date())

const heroCopy = computed(() => {
  if (!totalCount.value) {
    return 'Start with a single focus item. The board will layer motion, light, and progress as the list grows.'
  }

  if (!filteredTotalCount.value) {
    return 'This filter is empty right now. Shift the lens or add a task that belongs in this view.'
  }

  if (filteredCompletionRate.value >= 100) {
    return 'Every task in the current lens is complete. Keep the momentum by adding the next deliberate move.'
  }

  return `The current lens tracks ${filteredTotalCount.value} visible task${filteredTotalCount.value === 1 ? '' : 's'} with a live completion arc and gesture-first controls.`
})

const pendingCopy = computed(() => {
  if (!pendingCount.value) {
    return 'Nothing pending. The board is clear.'
  }

  return `${pendingCount.value} task${pendingCount.value === 1 ? '' : 's'} still moving through the queue.`
})

const boardTitle = computed(() => {
  const statusNames = {
    all: 'All tasks',
    active: 'Active tasks',
    completed: 'Completed tasks',
  }
  const baseLabel = statusNames[statusFilter.value] ?? 'All tasks'
  if (categoryFilter.value === 'all') {
    return baseLabel
  }

  const category = categoryMap.value.get(categoryFilter.value)
  return category ? `${baseLabel} · ${category.name}` : baseLabel
})

const boardSubtitle = computed(() => {
  if (!filteredTotalCount.value) {
    return 'No cards match the current filters. Use another category or create a new task.'
  }

  return 'Press the checkbox for a particle finish, drag the handle to reorder, or use swipe gestures for quick actions.'
})

const emptyStateCopy = computed(() => {
  if (categoryFilter.value !== 'all' || statusFilter.value !== 'all') {
    return 'Nothing matches this filter combination yet. Switch filters or add a task directly into this lane.'
  }

  return 'Build your first luminous task card. New items will persist locally and immediately feed the progress ring.'
})

const defaultCategoryId = computed(() => {
  if (categoryFilter.value !== 'all' && categoryMap.value.has(categoryFilter.value)) {
    return categoryFilter.value
  }

  return categories.value[0]?.id ?? ''
})

function resetCategoryDraft() {
  categoryDraft.name = ''
  categoryDraft.color = CATEGORY_COLOR_OPTIONS[0]
  categoryDraft.icon = CATEGORY_ICON_OPTIONS[0]
}

function createCategory() {
  const category = todoStore.addCategory(categoryDraft)
  if (!category) {
    return
  }

  todoStore.setCategoryFilter(category.id)
  categoryFormOpen.value = false
  resetCategoryDraft()
}

function createTask(payload) {
  todoStore.addTask(payload)
  composerOpen.value = false
}

function toggleTheme() {
  todoStore.setTheme(theme.value === 'light' ? 'dark' : 'light')
}

function categoryCount(categoryId) {
  return tasks.value.filter((task) => task.categoryId === categoryId).length
}

function clearDragState() {
  dragState.activeId = null
  dragState.pointerId = null
  dragState.startY = 0
  dragState.currentY = 0
  dragState.originIndex = -1
  dragState.targetIndex = -1
  dragState.visibleIds = []
  document.body.classList.remove('app-dragging')
  window.removeEventListener('pointermove', handleDragMove)
  window.removeEventListener('pointerup', handleDragEnd)
  window.removeEventListener('pointercancel', handleDragEnd)
}

function startTaskDrag(taskId, payload) {
  if (filteredTasks.value.length < 2 || !payload?.event) {
    return
  }

  dragState.visibleIds = filteredTasks.value.map((task) => task.id)
  dragState.originIndex = dragState.visibleIds.indexOf(taskId)
  if (dragState.originIndex === -1) {
    return
  }

  dragState.activeId = taskId
  dragState.pointerId = payload.event.pointerId
  dragState.startY = payload.event.clientY
  dragState.currentY = payload.event.clientY
  dragState.targetIndex = dragState.originIndex
  dragState.itemStep = Math.max((payload.height ?? 116) + 18, 116)
  document.body.classList.add('app-dragging')

  window.addEventListener('pointermove', handleDragMove, { passive: false })
  window.addEventListener('pointerup', handleDragEnd)
  window.addEventListener('pointercancel', handleDragEnd)
}

function handleDragMove(event) {
  if (dragState.pointerId !== event.pointerId) {
    return
  }

  if (event.cancelable) {
    event.preventDefault()
  }

  dragState.currentY = event.clientY
  const delta = dragState.currentY - dragState.startY
  const deltaSteps = Math.round(delta / dragState.itemStep)
  const nextIndex = dragState.originIndex + deltaSteps
  dragState.targetIndex = Math.max(
    0,
    Math.min(dragState.visibleIds.length - 1, nextIndex),
  )
}

function handleDragEnd(event) {
  if (dragState.pointerId !== null && event.pointerId !== dragState.pointerId) {
    return
  }

  if (
    dragState.activeId &&
    dragState.originIndex !== -1 &&
    dragState.targetIndex !== -1 &&
    dragState.originIndex !== dragState.targetIndex
  ) {
    todoStore.reorderTasks(
      dragState.activeId,
      dragState.targetIndex,
      dragState.visibleIds,
    )
  }

  clearDragState()
}

function taskDragStyle(taskId, index) {
  if (!dragState.activeId) {
    return {}
  }

  if (dragState.activeId === taskId) {
    const delta = dragState.currentY - dragState.startY
    return {
      transform: `translateY(${delta}px) rotate(-1.1deg) scale(1.02)`,
      zIndex: '8',
      transition: 'none',
    }
  }

  const step = dragState.itemStep
  if (
    dragState.targetIndex > dragState.originIndex &&
    index > dragState.originIndex &&
    index <= dragState.targetIndex
  ) {
    return {
      transform: `translateY(-${step}px)`,
    }
  }

  if (
    dragState.targetIndex < dragState.originIndex &&
    index >= dragState.targetIndex &&
    index < dragState.originIndex
  ) {
    return {
      transform: `translateY(${step}px)`,
    }
  }

  return {}
}

watch(
  theme,
  (nextTheme) => {
    document.documentElement.dataset.theme = nextTheme
  },
  { immediate: true },
)

watch(composerOpen, (isOpen) => {
  document.body.classList.toggle('app-modal-open', isOpen)
})

watch(filteredTasks, (nextTasks) => {
  if (!dragState.activeId) {
    return
  }

  const taskIds = nextTasks.map((task) => task.id)
  if (!taskIds.includes(dragState.activeId)) {
    clearDragState()
  }
})

onBeforeUnmount(() => {
  clearDragState()
  document.body.classList.remove('app-modal-open')
})
</script>
