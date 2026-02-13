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
  border-radius: 8px;
  padding: 0.82rem 0.92rem;
  border: 1px solid transparent;
  font-size: 0.9rem;
  letter-spacing: 0.01em;
}

.status-box[data-kind="loading"] {
  border-color: rgba(229, 9, 20, 0.5);
  background: rgba(229, 9, 20, 0.14);
}

.status-box[data-kind="error"] {
  border-color: rgba(255, 103, 103, 0.56);
  background: rgba(255, 103, 103, 0.16);
}

.status-box[data-kind="empty"] {
  border-color: rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.06);
}

.status-box[data-kind="info"] {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
}
</style>
