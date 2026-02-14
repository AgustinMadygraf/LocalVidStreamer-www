<template>
  <header class="sticky-top border-bottom border-secondary-subtle app-header">
    <nav class="navbar navbar-expand-md navbar-dark py-2">
      <div class="container-xl">
        <RouterLink class="navbar-brand brand-netflix" to="/">
          Gioutube
        </RouterLink>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Alternar navegacion"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div id="mainNavbar" class="collapse navbar-collapse">
          <ul class="navbar-nav me-auto mb-2 mb-md-0">
            <li class="nav-item">
              <RouterLink class="nav-link" to="/">Inicio</RouterLink>
            </li>
          </ul>
          <span class="badge rounded-pill text-bg-danger">Streaming local</span>
        </div>
      </div>
    </nav>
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
}

.nav-link.router-link-active {
  color: var(--text-primary);
  font-weight: 700;
}
</style>
