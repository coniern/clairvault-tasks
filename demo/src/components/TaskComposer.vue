<template>
  <div class="composer-overlay" @click.self="$emit('close')">
    <div class="composer-panel glass-panel">
      <div class="composer-panel__header">
        <div>
          <span class="section-heading__eyebrow">Create a new card</span>
          <h2>New task</h2>
          <p>Every card feeds the live ring, responds to gestures, and persists locally.</p>
        </div>

        <button class="icon-button" type="button" aria-label="关闭" @click="$emit('close')">
          <AppIcon name="close" :size="18" />
        </button>
      </div>

      <form class="composer-form" @submit.prevent="submitForm">
        <label class="field field--wide">
          <span class="field__label">Title</span>
          <input
            ref="titleInputRef"
            v-model="draft.title"
            class="field__input field__input--large"
            type="text"
            maxlength="120"
            placeholder="Ship the animated showcase layout"
          />
        </label>

        <label class="field field--wide">
          <span class="field__label">Notes</span>
          <textarea
            v-model="draft.notes"
            class="field__input field__textarea"
            rows="4"
            maxlength="220"
            placeholder="Keep the card copy concise and portfolio-ready."
          ></textarea>
        </label>

        <div class="field field--wide">
          <span class="field__label">Category</span>
          <div class="composer-category-grid">
            <button
              v-for="category in categories"
              :key="category.id"
              class="composer-category"
              type="button"
              :class="{ 'composer-category--active': draft.categoryId === category.id }"
              :style="{ '--category-color': category.color }"
              @click="draft.categoryId = category.id"
            >
              <AppIcon :name="category.icon" :size="15" />
              <span>{{ category.name }}</span>
            </button>
          </div>
        </div>

        <div class="composer-panel__footer">
          <div class="composer-panel__hint">
            <AppIcon name="bolt" :size="16" />
            <span>{{ helperCopy }}</span>
          </div>

          <div class="composer-panel__buttons">
            <button class="ghost-button" type="button" @click="$emit('close')">
              Cancel
            </button>
            <button class="primary-button" type="submit" :disabled="!isValid">
              <AppIcon name="plus" :size="16" />
              <span>Add task</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import AppIcon from '@/components/AppIcon.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  categories: {
    type: Array,
    default: () => [],
  },
  defaultCategoryId: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['close', 'submit'])

const titleInputRef = ref(null)
const draft = ref(createDraft(props.defaultCategoryId))

const isValid = computed(() => draft.value.title.trim().length > 0)

const helperCopy = computed(() => {
  if (!props.categories.length) {
    return 'Create a category first to organize the board.'
  }

  return draft.value.categoryId
    ? 'The new card will immediately appear in the current board and update progress.'
    : 'Choose a category so the card can join a filter lane.'
})

function createDraft(defaultCategoryId) {
  return {
    title: '',
    notes: '',
    categoryId: defaultCategoryId || props.categories[0]?.id || '',
  }
}

function resetDraft() {
  draft.value = createDraft(props.defaultCategoryId)
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    emit('close')
  }
}

function submitForm() {
  if (!isValid.value) {
    return
  }

  emit('submit', {
    title: draft.value.title.trim(),
    notes: draft.value.notes.trim(),
    categoryId: draft.value.categoryId,
  })

  resetDraft()
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      resetDraft()
      window.addEventListener('keydown', handleKeydown)
      await nextTick()
      titleInputRef.value?.focus()
      return
    }

    window.removeEventListener('keydown', handleKeydown)
  },
  { immediate: true },
)

watch(
  () => props.defaultCategoryId,
  (nextCategoryId) => {
    if (!draft.value.categoryId || !props.categories.some((category) => category.id === draft.value.categoryId)) {
      draft.value.categoryId = nextCategoryId || props.categories[0]?.id || ''
    }
  },
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>
