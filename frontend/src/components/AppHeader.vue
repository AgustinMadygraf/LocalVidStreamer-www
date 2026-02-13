<template>
  <header class="app-header">
    <div class="container app-header__inner">
      <RouterLink class="brand" to="/">Gioutube</RouterLink>
      <nav class="app-nav" aria-label="Main">
        <RouterLink class="app-nav__link" to="/">Inicio</RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 20;
  backdrop-filter: blur(14px);
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.88),
    rgba(0, 0, 0, 0.48)
  );
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.app-header__inner {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  color: var(--brand-bright);
  text-decoration: none;
  font-family: "Bebas Neue", sans-serif;
  font-size: 2rem;
  letter-spacing: 0.06em;
  line-height: 1;
}

.app-nav {
  display: flex;
  gap: 1rem;
}

.app-nav__link {
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.92rem;
  letter-spacing: 0.03em;
  position: relative;
  padding: 0.25rem 0;
}

.app-nav__link.router-link-active {
  color: var(--text-primary);
}

.app-nav__link.router-link-active::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -0.2rem;
  height: 2px;
  background: var(--brand);
}
</style>
