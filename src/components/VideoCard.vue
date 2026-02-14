<script setup lang="ts">
import type { VideoSummary } from "@/domain/video";

defineProps<{
  video: VideoSummary;
}>();
</script>

<template>
  <article class="video-card">
    <RouterLink class="video-card__link" :to="video.watchUrl">
      <img class="video-card__thumb" :src="video.thumbnailUrl" :alt="video.title" />
      <div class="video-card__shadow"></div>
      <div class="video-card__body">
        <p class="chip">{{ video.category }}</p>
        <h3 class="video-card__title">{{ video.title }}</h3>
        <p class="video-card__cta">Reproducir</p>
      </div>
    </RouterLink>
  </article>
</template>

<style scoped>
.video-card {
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--surface-900);
  min-width: 220px;
  transition: transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
}

.video-card:hover {
  transform: translateY(-6px) scale(1.03);
  border-color: rgba(255, 255, 255, 0.28);
  box-shadow: 0 18px 35px rgba(0, 0, 0, 0.45);
  z-index: 3;
}

.video-card__link {
  color: inherit;
  text-decoration: none;
  display: block;
  position: relative;
}

.video-card__thumb {
  width: 100%;
  aspect-ratio: 16 / 9.5;
  object-fit: cover;
}

.video-card__shadow {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.95) 0%,
    rgba(0, 0, 0, 0.55) 38%,
    rgba(0, 0, 0, 0.08) 75%
  );
}

.video-card__body {
  padding: 0.75rem;
  display: grid;
  gap: 0.5rem;
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
}

.chip {
  margin: 0;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-primary);
  background: rgba(229, 9, 20, 0.75);
  width: max-content;
  padding: 0.22rem 0.45rem;
  border-radius: 999px;
}

.video-card__title {
  margin: 0;
  font-size: 0.92rem;
  font-family: "Manrope", sans-serif;
  font-weight: 700;
  line-height: 1.3;
}

.video-card__cta {
  margin: 0;
  font-size: 0.74rem;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.12em;
}

@media (max-width: 700px) {
  .video-card {
    min-width: 175px;
  }

  .video-card__title {
    font-size: 0.83rem;
  }
}
</style>
