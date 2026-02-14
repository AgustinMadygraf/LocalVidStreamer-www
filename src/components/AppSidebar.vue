<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";

type SidebarSection =
  | "home"
  | "shorts"
  | "subscriptions"
  | "library"
  | "history";

interface SidebarItem {
  id: SidebarSection;
  label: string;
}

const route = useRoute();

const primaryItems: SidebarItem[] = [
  { id: "home", label: "Inicio" },
  { id: "shorts", label: "Shorts" },
  { id: "subscriptions", label: "Suscripciones" }
];

const personalItems: SidebarItem[] = [
  { id: "library", label: "Biblioteca" },
  { id: "history", label: "Historial" }
];

const activeSection = computed<SidebarSection>(() => {
  const raw = route.query.section;

  if (
    raw === "shorts" ||
    raw === "subscriptions" ||
    raw === "library" ||
    raw === "history"
  ) {
    return raw;
  }

  return "home";
});

function sectionToRoute(section: SidebarSection): { path: string; query?: { section: SidebarSection } } {
  if (section === "home") {
    return { path: "/" };
  }

  return {
    path: "/",
    query: { section }
  };
}
</script>

<template>
  <aside class="app-sidebar" aria-label="Navegacion principal">
    <nav class="app-sidebar__panel">
      <p class="app-sidebar__title">Principal</p>
      <ul class="app-sidebar__list">
        <li v-for="item in primaryItems" :key="item.id">
          <RouterLink
            :to="sectionToRoute(item.id)"
            class="app-sidebar__link"
            :class="{ 'app-sidebar__link--active': activeSection === item.id }"
            :aria-current="activeSection === item.id ? 'page' : undefined"
          >
            {{ item.label }}
          </RouterLink>
        </li>
      </ul>

      <p class="app-sidebar__title">Tu contenido</p>
      <ul class="app-sidebar__list">
        <li v-for="item in personalItems" :key="item.id">
          <RouterLink
            :to="sectionToRoute(item.id)"
            class="app-sidebar__link"
            :class="{ 'app-sidebar__link--active': activeSection === item.id }"
            :aria-current="activeSection === item.id ? 'page' : undefined"
          >
            {{ item.label }}
          </RouterLink>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<style scoped>
.app-sidebar {
  position: sticky;
  top: 72px;
  align-self: start;
}

.app-sidebar__panel {
  width: 220px;
  border-radius: 12px;
  border: 1px solid var(--line-soft);
  background: var(--surface-card);
  padding: 0.85rem 0.6rem;
}

.app-sidebar__title {
  margin: 0.65rem 0.5rem 0.45rem;
  font-size: 0.78rem;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.app-sidebar__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.12rem;
}

.app-sidebar__link {
  display: block;
  text-decoration: none;
  border-radius: 10px;
  padding: 0.56rem 0.72rem;
  color: var(--text-primary);
  font-weight: 600;
}

.app-sidebar__link:hover {
  background: var(--surface-hover);
}

.app-sidebar__link--active {
  background: var(--surface-active);
  color: var(--text-primary);
}

@media (max-width: 991px) {
  .app-sidebar {
    display: none;
  }
}
</style>
