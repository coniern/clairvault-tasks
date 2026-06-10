<template>
  <div class="empty-state">
    <div class="empty-state__art" aria-hidden="true">
      <div class="empty-state__halo"></div>
      <div class="empty-state__badge">
        <AppIcon name="spark" :size="20" />
      </div>
    </div>

    <div class="empty-state__copy">
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
    </div>

    <button class="primary-button" type="button" @click="$emit('action')">
      <AppIcon name="plus" :size="16" />
      <span>{{ actionLabel }}</span>
    </button>
  </div>
</template>

<script setup>
import AppIcon from '@/components/AppIcon.vue'

defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  actionLabel: {
    type: String,
    default: 'Create task',
  },
})

defineEmits(['action'])
</script>
