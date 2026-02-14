<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  kind: "loading" | "error" | "empty" | "info";
  message: string;
}>();

const alertClass = computed(() => {
  if (props.kind === "loading") {
    return "alert-danger";
  }

  if (props.kind === "error") {
    return "alert-warning";
  }

  if (props.kind === "empty") {
    return "alert-secondary";
  }

  return "alert-info";
});

</script>

<template>
  <div class="alert mb-0 status-box" :class="alertClass" role="status">
    {{ props.message }}
  </div>
</template>

<style scoped>
.status-box {
  letter-spacing: 0.01em;
}
</style>
