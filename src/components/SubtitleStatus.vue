<script setup lang="ts">
import type { SubtitleStatus } from "@/features/watch/subtitle.domain";

defineProps<{
  status: SubtitleStatus;
}>();
</script>

<template>
  <p class="subtitle-status" :data-color="status.color">{{ status.message }}</p>
</template>

<style scoped>
.subtitle-status {
  margin: 0;
  padding: 0.6rem 0.75rem;
  border-radius: 8px;
  border: 1px solid transparent;
  font-size: 0.86rem;
}

.subtitle-status[data-color="green"] {
  color: var(--ok);
  border-color: color-mix(in srgb, var(--ok) 45%, transparent);
  background: color-mix(in srgb, var(--ok) 15%, transparent);
}

.subtitle-status[data-color="orange"] {
  color: var(--warn);
  border-color: color-mix(in srgb, var(--warn) 45%, transparent);
  background: color-mix(in srgb, var(--warn) 14%, transparent);
}

.subtitle-status[data-color="red"] {
  color: var(--danger);
  border-color: color-mix(in srgb, var(--danger) 45%, transparent);
  background: color-mix(in srgb, var(--danger) 15%, transparent);
}
</style>
