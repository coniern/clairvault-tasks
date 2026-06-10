import { computed, reactive, ref, watch } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'clairvault-todos:v1'

export const CATEGORY_COLOR_OPTIONS = [
  '#FF7A9E',
  '#8C7DFF',
  '#58C9FF',
  '#FFB95E',
  '#65E6AE',
  '#F38FFF',
]

export const CATEGORY_ICON_OPTIONS = [
  'briefcase',
  'spark',
  'code',
  'heart',
  'book',
  'palette',
  'compass',
]

const CATEGORY_PRESETS = [
  { name: 'Work', color: '#8C7DFF', icon: 'briefcase' },
  { name: 'Personal', color: '#FF7A9E', icon: 'heart' },
  { name: 'Study', color: '#58C9FF', icon: 'book' },
  { name: 'Creative', color: '#FFB95E', icon: 'palette' },
]

function createId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`
}

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return 'light'
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function createSeedCategories() {
  return CATEGORY_PRESETS.map((preset) => ({
    id: createId('category'),
    name: preset.name,
    color: preset.color,
    icon: preset.icon,
    createdAt: new Date().toISOString(),
  }))
}

function normalizeCategory(category) {
  return {
    id: category.id || createId('category'),
    name: String(category.name || 'Category').trim().slice(0, 24) || 'Category',
    color: CATEGORY_COLOR_OPTIONS.includes(category.color)
      ? category.color
      : CATEGORY_COLOR_OPTIONS[0],
    icon: CATEGORY_ICON_OPTIONS.includes(category.icon)
      ? category.icon
      : CATEGORY_ICON_OPTIONS[0],
    createdAt: category.createdAt || new Date().toISOString(),
  }
}

function normalizeTask(task, fallbackCategoryId, index) {
  const createdAt = task.createdAt || new Date().toISOString()
  const completed = Boolean(task.completed)

  return {
    id: task.id || createId('task'),
    title: String(task.title || 'Untitled task').trim().slice(0, 120) || 'Untitled task',
    notes: String(task.notes || '').trim().slice(0, 220),
    categoryId: task.categoryId || fallbackCategoryId,
    completed,
    createdAt,
    completedAt: completed ? task.completedAt || createdAt : null,
    order: Number.isFinite(task.order) ? task.order : index,
  }
}

function sanitizeStatusFilter(status) {
  return ['all', 'active', 'completed'].includes(status) ? status : 'all'
}

function sortTasks(items) {
  return [...items].sort((left, right) => {
    if (left.order !== right.order) {
      return left.order - right.order
    }

    return left.createdAt.localeCompare(right.createdAt)
  })
}

export const useTodoStore = defineStore('todo', () => {
  const tasks = ref([])
  const categories = ref([])
  const theme = ref(getSystemTheme())
  const filters = reactive({
    status: 'all',
    category: 'all',
  })
  const hydrated = ref(false)

  const categoryMap = computed(
    () => new Map(categories.value.map((category) => [category.id, category])),
  )

  const orderedTasks = computed(() => sortTasks(tasks.value))

  const filteredTasks = computed(() =>
    orderedTasks.value.filter((task) => {
      if (filters.status === 'active' && task.completed) {
        return false
      }

      if (filters.status === 'completed' && !task.completed) {
        return false
      }

      if (filters.category !== 'all' && task.categoryId !== filters.category) {
        return false
      }

      return true
    }),
  )

  const totalCount = computed(() => tasks.value.length)
  const completedCount = computed(
    () => tasks.value.filter((task) => task.completed).length,
  )
  const pendingCount = computed(() => totalCount.value - completedCount.value)
  const filteredTotalCount = computed(() => filteredTasks.value.length)
  const filteredCompletedCount = computed(
    () => filteredTasks.value.filter((task) => task.completed).length,
  )
  const filteredCompletionRate = computed(() => {
    if (!filteredTotalCount.value) {
      return 0
    }

    return Math.round(
      (filteredCompletedCount.value / filteredTotalCount.value) * 100,
    )
  })

  function ensureCategories() {
    if (!categories.value.length) {
      categories.value = createSeedCategories()
    }
  }

  function ensureActiveCategoryFilter() {
    if (
      filters.category !== 'all' &&
      !categories.value.some((category) => category.id === filters.category)
    ) {
      filters.category = 'all'
    }
  }

  function hydrateFromLocalStorage() {
    if (hydrated.value) {
      return
    }

    ensureCategories()

    if (typeof window === 'undefined') {
      hydrated.value = true
      return
    }

    try {
      const rawState = window.localStorage.getItem(STORAGE_KEY)
      if (!rawState) {
        hydrated.value = true
        return
      }

      const parsedState = JSON.parse(rawState)
      const nextCategories = Array.isArray(parsedState.categories)
        ? parsedState.categories.map(normalizeCategory)
        : []

      categories.value = nextCategories.length ? nextCategories : categories.value

      const fallbackCategoryId = categories.value[0]?.id ?? createId('category')
      tasks.value = Array.isArray(parsedState.tasks)
        ? parsedState.tasks.map((task, index) =>
            normalizeTask(task, fallbackCategoryId, index),
          )
        : []

      theme.value = ['light', 'dark'].includes(parsedState.theme)
        ? parsedState.theme
        : getSystemTheme()
      filters.status = sanitizeStatusFilter(parsedState.filters?.status)
      filters.category = parsedState.filters?.category || 'all'
      ensureActiveCategoryFilter()
    } catch (error) {
      console.error('Failed to restore Clairvault state.', error)
      ensureCategories()
      filters.status = 'all'
      filters.category = 'all'
      theme.value = getSystemTheme()
    } finally {
      hydrated.value = true
    }
  }

  function persistToLocalStorage() {
    if (!hydrated.value || typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        tasks: tasks.value,
        categories: categories.value,
        theme: theme.value,
        filters: {
          status: filters.status,
          category: filters.category,
        },
      }),
    )
  }

  function setTheme(nextTheme) {
    theme.value = nextTheme === 'dark' ? 'dark' : 'light'
  }

  function setStatusFilter(nextStatus) {
    filters.status = sanitizeStatusFilter(nextStatus)
  }

  function setCategoryFilter(nextCategoryId) {
    filters.category =
      nextCategoryId === 'all' ||
      categories.value.some((category) => category.id === nextCategoryId)
        ? nextCategoryId
        : 'all'
  }

  function addCategory(payload) {
    const name = String(payload.name || '').trim().slice(0, 24)
    if (!name) {
      return null
    }

    const existing = categories.value.find(
      (category) => category.name.toLowerCase() === name.toLowerCase(),
    )
    if (existing) {
      return existing
    }

    const category = normalizeCategory({
      id: createId('category'),
      name,
      color: payload.color,
      icon: payload.icon,
      createdAt: new Date().toISOString(),
    })

    categories.value = [...categories.value, category]
    return category
  }

  function addTask(payload) {
    ensureCategories()
    const fallbackCategoryId = categories.value[0]?.id ?? createId('category')
    const nextCategoryId =
      payload.categoryId &&
      categories.value.some((category) => category.id === payload.categoryId)
        ? payload.categoryId
        : fallbackCategoryId

    const nextTask = normalizeTask(
      {
        id: createId('task'),
        title: payload.title,
        notes: payload.notes,
        categoryId: nextCategoryId,
        completed: false,
        createdAt: new Date().toISOString(),
        order: tasks.value.length,
      },
      fallbackCategoryId,
      tasks.value.length,
    )

    tasks.value = [...sortTasks(tasks.value), nextTask].map((task, index) => ({
      ...task,
      order: index,
    }))
  }

  function removeTask(taskId) {
    tasks.value = sortTasks(tasks.value)
      .filter((task) => task.id !== taskId)
      .map((task, index) => ({
        ...task,
        order: index,
      }))
  }

  function toggleTask(taskId) {
    tasks.value = tasks.value.map((task) => {
      if (task.id !== taskId) {
        return task
      }

      const completed = !task.completed
      return {
        ...task,
        completed,
        completedAt: completed ? new Date().toISOString() : null,
      }
    })
  }

  function reorderTasks(taskId, nextVisibleIndex, visibleIds = []) {
    const orderedIds = orderedTasks.value.map((task) => task.id)
    if (!orderedIds.includes(taskId)) {
      return
    }

    const visibleOrderedIds = visibleIds.filter((visibleId) =>
      orderedIds.includes(visibleId),
    )
    const visibleWithoutMoving = visibleOrderedIds.filter(
      (visibleId) => visibleId !== taskId,
    )
    const safeIndex = Math.max(
      0,
      Math.min(visibleWithoutMoving.length, nextVisibleIndex),
    )

    const previousVisibleId =
      safeIndex > 0 ? visibleWithoutMoving[safeIndex - 1] : null
    const nextVisibleId =
      safeIndex < visibleWithoutMoving.length
        ? visibleWithoutMoving[safeIndex]
        : null

    const reorderedIds = orderedIds.filter((orderedId) => orderedId !== taskId)

    let insertionIndex = 0
    if (nextVisibleId) {
      insertionIndex = reorderedIds.indexOf(nextVisibleId)
    } else if (previousVisibleId) {
      insertionIndex = reorderedIds.indexOf(previousVisibleId) + 1
    }

    reorderedIds.splice(insertionIndex, 0, taskId)

    const taskById = new Map(tasks.value.map((task) => [task.id, task]))
    tasks.value = reorderedIds.map((orderedId, index) => ({
      ...taskById.get(orderedId),
      order: index,
    }))
  }

  watch(
    [
      tasks,
      categories,
      theme,
      () => filters.status,
      () => filters.category,
    ],
    persistToLocalStorage,
    { deep: true },
  )

  return {
    addCategory,
    addTask,
    categories,
    categoryFilter: computed(() => filters.category),
    categoryMap,
    completedCount,
    filteredCompletedCount,
    filteredCompletionRate,
    filteredTasks,
    filteredTotalCount,
    hydrateFromLocalStorage,
    orderedTasks,
    pendingCount,
    persistToLocalStorage,
    removeTask,
    reorderTasks,
    setCategoryFilter,
    setStatusFilter,
    setTheme,
    statusFilter: computed(() => filters.status),
    tasks,
    theme,
    toggleTask,
    totalCount,
  }
})
