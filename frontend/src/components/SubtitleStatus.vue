<script setup lang="ts">
import type { SubtitleStatus } from "@/services/subtitles";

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
  font-size: 0.9rem;
}

.subtitle-status[data-color="green"] {
  color: #9ef6ad;
  border-color: rgba(158, 246, 173, 0.4);
  background: rgba(158, 246, 173, 0.12);
}

.subtitle-status[data-color="orange"] {
  color: #ffd08a;
  border-color: rgba(255, 208, 138, 0.45);
  background: rgba(255, 208, 138, 0.12);
}

.subtitle-status[data-color="red"] {
  color: #ff9f9f;
  border-color: rgba(255, 159, 159, 0.45);
  background: rgba(255, 159, 159, 0.12);
}
</style>
