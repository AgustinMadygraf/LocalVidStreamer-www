<script setup lang="ts">
import { computed } from "vue";
import type { SubtitleStatus } from "@/features/watch/subtitle.domain";

const props = defineProps<{
  status: SubtitleStatus;
}>();

const statusClass = computed(() => {
  if (props.status.color === "green") {
    return "alert-success";
  }

  if (props.status.color === "orange") {
    return "alert-warning";
  }

  return "alert-danger";
});
</script>

<template>
  <p class="alert mb-0 subtitle-status" :class="statusClass">{{ props.status.message }}</p>
</template>

<style scoped>
.subtitle-status {
  font-size: 0.86rem;
}
</style>
