<script setup lang="ts">
defineProps<{
  kind: "loading" | "error" | "empty" | "info";
  message: string;
}>();
</script>

<template>
  <div class="status-box" :data-kind="kind">{{ message }}</div>
</template>

<style scoped>
.status-box {
  border-radius: 10px;
  padding: 0.8rem 0.9rem;
  border: 1px solid transparent;
  font-size: 0.92rem;
}

.status-box[data-kind="loading"] {
  border-color: color-mix(in srgb, var(--brand) 35%, transparent);
  background: color-mix(in srgb, var(--brand) 8%, transparent);
}

.status-box[data-kind="error"] {
  border-color: rgba(255, 89, 89, 0.5);
  background: rgba(255, 89, 89, 0.12);
}

.status-box[data-kind="empty"] {
  border-color: rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
}

.status-box[data-kind="info"] {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
}
</style>
