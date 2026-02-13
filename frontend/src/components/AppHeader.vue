<template>
  <header class="app-header">
    <div class="container app-header__inner">
      <RouterLink class="brand" to="/">Gioutube</RouterLink>
      <nav class="app-nav" aria-label="Main">
        <RouterLink class="app-nav__link" to="/">Library</RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 10;
  backdrop-filter: blur(10px);
  background: color-mix(in srgb, var(--surface-900) 85%, transparent);
  border-bottom: 1px solid var(--surface-700);
}

.app-header__inner {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  color: var(--text-primary);
  text-decoration: none;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.app-nav {
  display: flex;
  gap: 1rem;
}

.app-nav__link {
  color: var(--text-secondary);
  text-decoration: none;
}

.app-nav__link.router-link-active {
  color: var(--text-primary);
}
</style>
