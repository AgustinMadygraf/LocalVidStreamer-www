<script setup lang="ts">
import { RouterView } from "vue-router";
import AppHeader from "@/components/AppHeader.vue";
</script>

<template>
  <div class="app-shell">
    <AppHeader />
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: radial-gradient(
      1200px 500px at 100% -20%,
      color-mix(in srgb, var(--brand) 28%, transparent),
      transparent
    ),
    radial-gradient(
      900px 400px at -20% 100%,
      color-mix(in srgb, #00d0ff 20%, transparent),
      transparent
    ),
    var(--surface-900);
}

.app-main {
  min-height: calc(100vh - 64px);
}
</style>
