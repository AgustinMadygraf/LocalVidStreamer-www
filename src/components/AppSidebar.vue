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
  icon: string;
}

const props = defineProps<{
  collapsed: boolean;
}>();

const route = useRoute();

const primaryItems: SidebarItem[] = [
  { id: "home", label: "Inicio", icon: "M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { id: "shorts", label: "Shorts", icon: "M9 5v14l8-7zM5 7h2v10H5z" },
  { id: "subscriptions", label: "Suscripciones", icon: "M4 6h16v4H4zm2 6h12v6H6z" }
];

const personalItems: SidebarItem[] = [
  { id: "library", label: "Biblioteca", icon: "M4 7h7v10H4zm9 0h7v10h-7zM4 19h16" },
  { id: "history", label: "Historial", icon: "M12 5a7 7 0 1 1-7 7H3l2.5-2.5L8 12H6a6 6 0 1 0 6-6m-.8 3v4.5l3 1.8" }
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
  <aside
    class="app-sidebar"
    :class="{ 'app-sidebar--collapsed': props.collapsed }"
    aria-label="Navegacion principal"
  >
    <nav class="app-sidebar__panel">
      <p class="app-sidebar__title" :class="{ 'visually-hidden': props.collapsed }">Principal</p>
      <ul class="app-sidebar__list">
        <li v-for="item in primaryItems" :key="item.id">
          <RouterLink
            :to="sectionToRoute(item.id)"
            class="app-sidebar__link"
            :class="{ 'app-sidebar__link--active': activeSection === item.id }"
            :aria-label="item.label"
            :title="props.collapsed ? item.label : undefined"
            :aria-current="activeSection === item.id ? 'page' : undefined"
          >
            <span class="app-sidebar__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path :d="item.icon" />
              </svg>
            </span>
            <span class="app-sidebar__label">{{ item.label }}</span>
          </RouterLink>
        </li>
      </ul>

      <p class="app-sidebar__title" :class="{ 'visually-hidden': props.collapsed }">Tu contenido</p>
      <ul class="app-sidebar__list">
        <li v-for="item in personalItems" :key="item.id">
          <RouterLink
            :to="sectionToRoute(item.id)"
            class="app-sidebar__link"
            :class="{ 'app-sidebar__link--active': activeSection === item.id }"
            :aria-label="item.label"
            :title="props.collapsed ? item.label : undefined"
            :aria-current="activeSection === item.id ? 'page' : undefined"
          >
            <span class="app-sidebar__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path :d="item.icon" />
              </svg>
            </span>
            <span class="app-sidebar__label">{{ item.label }}</span>
          </RouterLink>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<style scoped>
.app-sidebar {
  position: sticky;
  top: 84px;
  align-self: start;
}

.app-sidebar__panel {
  width: var(--layout-sidebar-expanded);
  border-radius: var(--radius-lg);
  border: 1px solid var(--line-soft);
  background: var(--surface-card);
  padding: var(--space-3) var(--space-2);
  transition: width 180ms ease, padding 180ms ease;
}

.app-sidebar--collapsed .app-sidebar__panel {
  width: var(--layout-sidebar-collapsed);
  padding-inline: var(--space-1);
}

.app-sidebar__title {
  margin: var(--space-2) var(--space-2) var(--space-1);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.app-sidebar__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 2px;
}

.app-sidebar__link {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  text-decoration: none;
  border-radius: var(--radius-md);
  padding: var(--space-2);
  color: var(--text-primary);
  font-weight: 700;
  font-size: 0.92rem;
}

.app-sidebar__icon {
  width: 22px;
  height: 22px;
  display: inline-grid;
  place-items: center;
  color: var(--text-secondary);
  flex: 0 0 22px;
}

.app-sidebar__icon svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.app-sidebar__link:hover {
  background: var(--surface-hover);
}

.app-sidebar__link--active {
  background: var(--surface-active);
}

.app-sidebar__link--active .app-sidebar__icon {
  color: var(--text-primary);
}

.app-sidebar__label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.app-sidebar--collapsed .app-sidebar__link {
  justify-content: center;
  padding-inline: 0;
}

.app-sidebar--collapsed .app-sidebar__label {
  width: 0;
  opacity: 0;
}

@media (max-width: 991px) {
  .app-sidebar {
    display: none;
  }
}
</style>
