<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { RouterView } from "vue-router";
import AppHeader from "@/components/AppHeader.vue";
import AppSidebar from "@/components/AppSidebar.vue";

const SIDEBAR_STORAGE_KEY = "app.sidebar.collapsed";
const sidebarCollapsed = ref(false);

function toggleSidebar(): void {
  sidebarCollapsed.value = !sidebarCollapsed.value;
}

onMounted(() => {
  if (typeof window === "undefined") {
    return;
  }

  sidebarCollapsed.value = window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
});

watch(sidebarCollapsed, (isCollapsed) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(SIDEBAR_STORAGE_KEY, isCollapsed ? "1" : "0");
});
</script>

<template>
  <a href="#main-content" class="skip-link">Saltar al contenido principal</a>
  <div class="app-shell">
    <AppHeader
      :sidebar-collapsed="sidebarCollapsed"
      @toggle-sidebar="toggleSidebar"
    />
    <div
      class="container-xxl app-layout"
      :class="{ 'app-layout--collapsed': sidebarCollapsed }"
    >
      <AppSidebar :collapsed="sidebarCollapsed" />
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
  min-height: calc(100vh - 80px);
  width: 100%;
}

.app-layout {
  display: grid;
  grid-template-columns: var(--layout-sidebar-expanded) minmax(0, 1fr);
  gap: var(--space-4);
  padding-top: var(--space-4);
}

.app-layout--collapsed {
  grid-template-columns: var(--layout-sidebar-collapsed) minmax(0, 1fr);
}

.skip-link {
  position: absolute;
  left: var(--space-3);
  top: -50px;
  z-index: 2000;
  background: var(--surface-card);
  border: 1px solid var(--line-soft);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-3);
  text-decoration: none;
  color: var(--text-primary);
}

.skip-link:focus {
  top: var(--space-3);
}

@media (max-width: 991px) {
  .app-layout {
    grid-template-columns: 1fr;
    gap: var(--space-3);
    padding-top: var(--space-3);
  }
}
</style>
