<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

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
</script>

<template>
  <header class="sticky-top border-bottom app-header">
    <div class="container-xxl py-2 app-header__row">
      <RouterLink class="brand-netflix text-decoration-none" to="/">
        Gioutube
      </RouterLink>

      <form class="app-search" role="search" @submit.prevent="submitGlobalSearch">
        <label for="global-search" class="visually-hidden">Buscar videos</label>
        <input
          id="global-search"
          v-model="searchQuery"
          type="search"
          class="form-control"
          placeholder="Buscar"
        />
        <button type="submit" class="btn btn-light app-search__button">Buscar</button>
      </form>

      <div class="app-header__actions">
        <RouterLink class="btn btn-sm btn-outline-secondary" to="/">Subir</RouterLink>
        <button
          type="button"
          class="btn btn-sm btn-outline-secondary"
          aria-label="Abrir notificaciones"
        >
          Notificaciones
        </button>
        <button type="button" class="btn btn-sm btn-danger" aria-label="Abrir cuenta">
          Cuenta
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background: var(--surface-card);
  border-color: var(--line-soft) !important;
}

.brand-netflix {
  font-family: "Bebas Neue", sans-serif;
  color: var(--brand);
  font-size: 2rem;
  letter-spacing: 0.06em;
  line-height: 1;
  flex: 0 0 auto;
}

.app-header__row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.app-search {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1 1 auto;
  max-width: 700px;
}

.app-search__button {
  white-space: nowrap;
  border: 1px solid var(--line-soft);
}

#global-search {
  border: 1px solid var(--line-soft);
  background: var(--surface-card);
  color: var(--text-primary);
}

.app-header__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.4rem;
  flex: 0 0 auto;
}

@media (max-width: 768px) {
  .app-header__row {
    flex-wrap: wrap;
  }

  .app-search {
    order: 3;
    flex: 1 0 100%;
  }

  .app-header__actions {
    margin-left: auto;
  }
}
</style>
