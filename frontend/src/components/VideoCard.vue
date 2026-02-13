<script setup lang="ts">
import type { VideoSummary } from "@/domain/video";

defineProps<{
  video: VideoSummary;
}>();
</script>

<template>
  <article class="video-card">
    <img class="video-card__thumb" :src="video.thumbnailUrl" :alt="video.title" />
    <div class="video-card__body">
      <div class="video-card__meta">
        <span class="chip">{{ video.category }}</span>
      </div>
      <h3 class="video-card__title">{{ video.title }}</h3>
      <RouterLink class="video-card__cta" :to="video.watchUrl">Watch</RouterLink>
    </div>
  </article>
</template>

<style scoped>
.video-card {
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--surface-700);
  background: linear-gradient(180deg, var(--surface-800), var(--surface-900));
  box-shadow: 0 12px 22px rgba(0, 0, 0, 0.25);
  height: 100%;
  display: flex;
  flex-direction: column;
}

.video-card__thumb {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

.video-card__body {
  padding: 0.9rem;
  display: grid;
  gap: 0.75rem;
}

.video-card__meta {
  display: flex;
  justify-content: space-between;
}

.chip {
  font-size: 0.75rem;
  color: var(--text-primary);
  background: color-mix(in srgb, var(--brand) 70%, black);
  padding: 0.25rem 0.5rem;
  border-radius: 999px;
}

.video-card__title {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.35;
}

.video-card__cta {
  display: inline-flex;
  justify-content: center;
  padding: 0.55rem 0.8rem;
  border-radius: 9px;
  text-decoration: none;
  color: var(--text-primary);
  background: color-mix(in srgb, var(--brand) 75%, black);
}
</style>
