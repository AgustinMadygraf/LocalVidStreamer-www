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
  <header class="sticky-top border-bottom border-secondary-subtle app-header">
    <div class="container-xl py-2 app-header__row">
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
        <RouterLink class="btn btn-sm btn-outline-light" to="/">Inicio</RouterLink>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.92),
    rgba(0, 0, 0, 0.62)
  );
  backdrop-filter: blur(12px);
}

.brand-netflix {
  font-family: "Bebas Neue", sans-serif;
  color: var(--brand-bright);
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
}

.app-header__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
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
}
</style>
