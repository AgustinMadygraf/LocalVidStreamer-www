import { watch } from "vue";
import { useRoute, useRouter } from "vue-router";

interface CatalogSearchActions {
  setSearchTerm(value: string): void;
}

export function useCatalogSearchSync(catalogStore: CatalogSearchActions): {
  onSearchInput(event: Event): void;
  syncSearchFromRoute(): void;
} {
  const route = useRoute();
  const router = useRouter();

  function syncSearchFromRoute(): void {
    const rawQuery = route.query.q;
    catalogStore.setSearchTerm(typeof rawQuery === "string" ? rawQuery : "");
  }

  function onSearchInput(event: Event): void {
    const target = event.target;

    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    const normalized = target.value;
    catalogStore.setSearchTerm(normalized);

    void router.replace({
      path: "/",
      query: normalized.trim().length > 0 ? { q: normalized } : {}
    });
  }

  watch(
    () => route.query.q,
    () => {
      syncSearchFromRoute();
    }
  );

  return {
    onSearchInput,
    syncSearchFromRoute
  };
}
