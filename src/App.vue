<script setup lang="ts">
import { RouterView } from "vue-router";
import AppHeader from "@/components/AppHeader.vue";
import AppSidebar from "@/components/AppSidebar.vue";
</script>

<template>
  <a href="#main-content" class="skip-link">Saltar al contenido principal</a>
  <div class="app-shell">
    <AppHeader />
    <div class="container-xxl app-layout">
      <AppSidebar />
      <main id="main-content" class="app-main">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: var(--surface-app);
}

.app-main {
  min-height: calc(100vh - 72px);
  width: 100%;
}

.app-layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 1rem;
  padding-top: 1rem;
}

.skip-link {
  position: absolute;
  left: 0.75rem;
  top: -50px;
  z-index: 1000;
  background: var(--surface-card);
  border: 1px solid var(--line-soft);
  border-radius: 8px;
  padding: 0.5rem 0.7rem;
  text-decoration: none;
  color: var(--text-primary);
}

.skip-link:focus {
  top: 0.75rem;
}

@media (max-width: 991px) {
  .app-layout {
    grid-template-columns: 1fr;
  }
}
</style>
