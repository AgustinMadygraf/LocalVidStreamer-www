<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

const props = defineProps<{
  sidebarCollapsed: boolean;
}>();

const emit = defineEmits<{
  (event: "toggle-sidebar"): void;
}>();

const route = useRoute();
const router = useRouter();
const searchQuery = ref("");

watch(
  () => route.query.q,
  (rawQuery) => {
    searchQuery.value = typeof rawQuery === "string" ? rawQuery : "";
  },
  { immediate: true }
);

function submitGlobalSearch(): void {
  const normalized = searchQuery.value.trim();

  void router.push({
    path: "/",
    query: normalized ? { q: normalized } : {}
  });
}

function toggleSidebar(): void {
  emit("toggle-sidebar");
}
</script>

<template>
  <header class="app-header border-bottom">
    <div class="container-xxl app-header__row">
      <div class="app-header__left">
        <button
          type="button"
          class="app-header__icon-btn"
          :aria-label="props.sidebarCollapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'"
          :aria-pressed="props.sidebarCollapsed"
          @click="toggleSidebar"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <RouterLink class="app-brand text-decoration-none" to="/">
          Gioutube
        </RouterLink>
      </div>

      <form class="app-search" role="search" @submit.prevent="submitGlobalSearch">
        <label for="global-search" class="visually-hidden">Buscar videos</label>
        <input
          id="global-search"
          v-model="searchQuery"
          type="search"
          class="form-control"
          placeholder="Buscar videos"
          aria-label="Buscar videos"
          autocomplete="off"
        />
        <button type="submit" class="btn btn-light app-search__button" aria-label="Ejecutar busqueda">
          Buscar
        </button>
      </form>

      <div class="app-header__actions" aria-label="Acciones de usuario">
        <RouterLink class="app-header__action-btn" to="/" aria-label="Subir video">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>Subir</span>
        </RouterLink>
        <button
          type="button"
          class="app-header__action-btn"
          aria-label="Abrir notificaciones"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3a5 5 0 0 0-5 5v3.6L5.2 14a1 1 0 0 0 .8 1.6h12a1 1 0 0 0 .8-1.6L17 11.6V8a5 5 0 0 0-5-5m0 18a2.5 2.5 0 0 0 2.3-1.5H9.7A2.5 2.5 0 0 0 12 21" />
          </svg>
          <span>Alertas</span>
        </button>
        <button type="button" class="app-header__avatar-btn" aria-label="Abrir cuenta de usuario">
          <span aria-hidden="true">U</span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 1100;
  background: color-mix(in srgb, var(--surface-card) 94%, white 6%);
  backdrop-filter: blur(10px);
  border-color: var(--line-soft) !important;
}

.app-header__row {
  min-height: 72px;
  display: grid;
  grid-template-columns: auto minmax(320px, 1fr) auto;
  align-items: center;
  gap: var(--space-3);
}

.app-header__left {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.app-brand {
  font-family: "Bebas Neue", sans-serif;
  color: var(--brand);
  font-size: 2rem;
  letter-spacing: 0.06em;
  line-height: 1;
}

.app-header__icon-btn,
.app-header__action-btn,
.app-header__avatar-btn {
  border: 1px solid transparent;
  color: var(--text-primary);
  background: transparent;
}

.app-header__icon-btn {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-pill);
  display: inline-grid;
  place-items: center;
}

.app-header__icon-btn:hover,
.app-header__action-btn:hover,
.app-header__avatar-btn:hover {
  background: var(--surface-hover);
}

.app-header__icon-btn svg,
.app-header__action-btn svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.app-search {
  width: 100%;
  max-width: 760px;
  margin-inline: auto;
  display: flex;
  align-items: center;
  gap: 0;
}

#global-search {
  border: 1px solid var(--line-strong);
  border-right: 0;
  border-radius: var(--radius-pill) 0 0 var(--radius-pill);
  background: var(--surface-card);
  color: var(--text-primary);
  padding-inline: var(--space-3);
  min-height: 40px;
}

.app-search__button {
  min-height: 40px;
  border: 1px solid var(--line-strong);
  border-radius: 0 var(--radius-pill) var(--radius-pill) 0;
  padding-inline: var(--space-4);
  color: var(--text-secondary);
  background: var(--surface-subtle);
}

.app-header__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
}

.app-header__action-btn {
  min-height: 38px;
  border-radius: var(--radius-pill);
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 0 var(--space-2);
  text-decoration: none;
  font-size: 0.84rem;
  font-weight: 700;
}

.app-header__avatar-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-pill);
  display: inline-grid;
  place-items: center;
  font-size: 0.8rem;
  font-weight: 800;
  color: #fff;
  border-color: transparent;
  background: var(--brand);
}

@media (max-width: 991px) {
  .app-header__row {
    grid-template-columns: auto auto;
    gap: var(--space-2);
    padding-top: var(--space-2);
    padding-bottom: var(--space-2);
  }

  .app-search {
    grid-column: 1 / -1;
    order: 3;
    max-width: none;
  }

  .app-header__actions {
    margin-left: auto;
  }

  .app-header__action-btn span {
    display: none;
  }
}
</style>
