<template>
  <svg
    class="app-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    :stroke-width="strokeWidth"
    aria-hidden="true"
    v-html="markup"
  ></svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  size: {
    type: Number,
    default: 20,
  },
  strokeWidth: {
    type: Number,
    default: 1.7,
  },
})

const ICONS = {
  plus: '<path d="M12 5v14M5 12h14" />',
  moon: '<path d="M20 14.5A7.5 7.5 0 1 1 9.5 4 6 6 0 0 0 20 14.5Z" />',
  sun: '<circle cx="12" cy="12" r="4.2" /><path d="M12 2.8v2.1M12 19.1v2.1M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2.8 12h2.1M19.1 12h2.1M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5" />',
  spark: '<path d="m12 2 1.7 4.8L18.5 8.5l-4.8 1.7L12 15l-1.7-4.8L5.5 8.5l4.8-1.7L12 2Z" /><path d="M18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9L18 14Z" />',
  layers: '<path d="m12 3 9 4.8-9 4.8-9-4.8L12 3Z" /><path d="m3 12 9 4.8 9-4.8" /><path d="m3 16.8 9 4.8 9-4.8" />',
  check: '<path d="m5.5 12.5 4.2 4.1 8.8-9.2" />',
  trash: '<path d="M4.5 7.5h15" /><path d="M9.2 3.8h5.6l.8 2.4H8.4l.8-2.4Z" /><path d="m8 7.5.7 11h6.6l.7-11" />',
  briefcase: '<rect x="4" y="7.2" width="16" height="11.6" rx="2.2" /><path d="M9 7V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8V7" /><path d="M4 11.2h16" />',
  code: '<path d="m8.3 8.2-4.1 3.8 4.1 3.8" /><path d="m15.7 8.2 4.1 3.8-4.1 3.8" /><path d="m13.8 5.5-3.6 13" />',
  heart: '<path d="M12 20s-7-4.3-7-10.1C5 6.9 7.2 5 9.9 5c1.6 0 2.7.7 3.1 1.8C13.4 5.7 14.5 5 16.1 5 18.8 5 21 6.9 21 9.9 21 15.7 12 20 12 20Z" />',
  book: '<path d="M5.5 5.5A2.5 2.5 0 0 1 8 3h10.5v15.5H8a2.5 2.5 0 0 0-2.5 2.5V5.5Z" /><path d="M8 3v15.5" />',
  palette: '<path d="M12 4a8 8 0 1 0 0 16h1.1a2.4 2.4 0 0 0 0-4.8h-.8a1.7 1.7 0 0 1-1.7-1.7 1.8 1.8 0 0 1 1.8-1.8H14a4 4 0 0 0 0-8Z" /><circle cx="7.8" cy="10" r=".9" /><circle cx="10.7" cy="7.6" r=".9" /><circle cx="15" cy="7.6" r=".9" />',
  compass: '<circle cx="12" cy="12" r="8.5" /><path d="m14.8 9.2-1.9 5.7-5.7 1.9 1.9-5.7 5.7-1.9Z" />',
  swipe: '<path d="M7 6.8 3.8 10 7 13.2" /><path d="M17 17.2 20.2 14 17 10.8" /><path d="M3.8 10H11a4 4 0 1 1 0 8H6.5" /><path d="M20.2 14H13a4 4 0 1 1 0-8h4.5" />',
  drag: '<circle cx="9" cy="8" r="1.2" /><circle cx="15" cy="8" r="1.2" /><circle cx="9" cy="12" r="1.2" /><circle cx="15" cy="12" r="1.2" /><circle cx="9" cy="16" r="1.2" /><circle cx="15" cy="16" r="1.2" />',
  close: '<path d="m6 6 12 12M18 6 6 18" />',
  bolt: '<path d="M13.5 2.5 6.8 12h4L10.5 21.5 17.2 12h-4L13.5 2.5Z" />',
}

const markup = computed(() => ICONS[props.name] ?? ICONS.spark)
</script>
