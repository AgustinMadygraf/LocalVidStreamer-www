<script setup lang="ts">
import { computed, ref } from "vue";
import type { VideoSummary } from "@/domain/video";
import { displayTitle } from "@/utils/displayTitle";

type VideoCardLayout = "grid" | "compact";

const props = withDefaults(
  defineProps<{
    video: VideoSummary;
    inMyList?: boolean;
    layout?: VideoCardLayout;
    resumeLabel?: string | null;
  }>(),
  {
    inMyList: false,
    layout: "grid",
    resumeLabel: null
  }
);

const emit = defineEmits<{
  (event: "toggle-my-list", video: VideoSummary): void;
  (event: "add-to-list", video: VideoSummary): void;
}>();

const menuRef = ref<HTMLDetailsElement | null>(null);
const normalizedTitle = computed(() => displayTitle(props.video.title));

function closeMenu(): void {
  if (menuRef.value) {
    menuRef.value.open = false;
  }
}

function onToggleMyList(event: MouseEvent): void {
  event.preventDefault();
  event.stopPropagation();
  emit("toggle-my-list", props.video);
  closeMenu();
}

function onAddToList(event: MouseEvent): void {
  event.preventDefault();
  event.stopPropagation();
  emit("add-to-list", props.video);
  closeMenu();
}

function onMenuClick(event: MouseEvent): void {
  event.stopPropagation();
}
</script>

<template>
  <article
    class="video-card"
    :class="{ 'video-card--compact': props.layout === 'compact' }"
  >
    <RouterLink class="video-card__link text-decoration-none text-reset" :to="props.video.watchUrl">
      <div class="ratio ratio-16x9 video-card__thumb-wrap">
        <img
          class="video-card__thumb"
          :src="props.video.thumbnailUrl"
          :alt="normalizedTitle"
        />
        <span v-if="props.video.durationLabel" class="video-card__duration">
          {{ props.video.durationLabel }}
        </span>
      </div>

      <div class="video-card__body">
        <p class="video-card__meta mb-1 text-capitalize">{{ props.video.category }}</p>
        <h3 class="video-card__title mb-0">{{ normalizedTitle }}</h3>
        <p v-if="props.resumeLabel" class="video-card__resume mb-0">{{ props.resumeLabel }}</p>
      </div>
    </RouterLink>

    <details ref="menuRef" class="video-card__menu" @click="onMenuClick">
      <summary class="video-card__menu-trigger" :aria-label="`Acciones para ${normalizedTitle}`">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="6" cy="12" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="18" cy="12" r="1.8" />
        </svg>
      </summary>

      <ul class="video-card__menu-list">
        <li>
          <button
            type="button"
            class="video-card__menu-item"
            :aria-pressed="props.inMyList"
            @click="onToggleMyList"
          >
            {{ props.inMyList ? "Quitar de mi lista" : "Guardar" }}
          </button>
        </li>
        <li>
          <button type="button" class="video-card__menu-item" @click="onAddToList">
            Agregar a lista
          </button>
        </li>
        <li>
          <button type="button" class="video-card__menu-item" disabled>
            Descargar (proximamente)
          </button>
        </li>
      </ul>
    </details>
  </article>
</template>

<style scoped>
.video-card {
  position: relative;
  border: 1px solid var(--line-soft);
  border-radius: var(--radius-lg);
  background: var(--surface-card);
  overflow: hidden;
  transition: transform 160ms ease, box-shadow 160ms ease;
}

.video-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.video-card__link {
  display: block;
}

.video-card__thumb-wrap {
  overflow: hidden;
  background: var(--surface-subtle);
}

.video-card__thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-card__duration {
  position: absolute;
  right: var(--space-1);
  bottom: var(--space-1);
  z-index: 2;
  border-radius: var(--radius-sm);
  padding: 1px 6px;
  font-size: 0.72rem;
  font-weight: 700;
  color: #fff;
  background: rgba(0, 0, 0, 0.82);
}

.video-card__body {
  padding: var(--space-3);
}

.video-card__meta {
  color: var(--text-muted);
  font-size: 0.8rem;
  line-height: 1.25;
}

.video-card__title {
  color: var(--text-primary);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.5em;
  text-wrap: balance;
}

.video-card__resume {
  margin-top: var(--space-1);
  color: var(--text-muted);
  font-size: 0.78rem;
}

.video-card__menu {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  z-index: 3;
}

.video-card__menu-trigger {
  width: 32px;
  height: 32px;
  display: inline-grid;
  place-items: center;
  cursor: pointer;
  list-style: none;
  border-radius: var(--radius-pill);
  border: 1px solid color-mix(in srgb, var(--line-soft) 70%, transparent 30%);
  background: color-mix(in srgb, var(--surface-card) 84%, white 16%);
  color: var(--text-secondary);
}

.video-card__menu-trigger::-webkit-details-marker {
  display: none;
}

.video-card__menu-trigger svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.video-card__menu-list {
  margin: var(--space-1) 0 0;
  padding: var(--space-1);
  list-style: none;
  min-width: 170px;
  border-radius: var(--radius-md);
  border: 1px solid var(--line-soft);
  box-shadow: var(--shadow-md);
  background: var(--surface-card);
}

.video-card__menu-item {
  width: 100%;
  border: 0;
  text-align: left;
  border-radius: var(--radius-sm);
  padding: var(--space-2);
  background: transparent;
  color: var(--text-primary);
  font-size: 0.85rem;
}

.video-card__menu-item:hover {
  background: var(--surface-hover);
}

.video-card__menu-item:disabled {
  color: var(--text-muted);
}

.video-card--compact .video-card__link {
  display: grid;
  grid-template-columns: 168px minmax(0, 1fr);
  gap: var(--space-2);
  align-items: start;
}

.video-card--compact .video-card__thumb-wrap {
  border-radius: var(--radius-sm);
  margin: var(--space-2);
}

.video-card--compact .video-card__body {
  padding-left: 0;
  padding-top: var(--space-2);
  padding-right: var(--space-2);
}

.video-card--compact .video-card__title {
  font-size: 0.89rem;
}

.video-card--compact .video-card__menu {
  top: var(--space-1);
  right: var(--space-1);
}

@media (max-width: 767px) {
  .video-card--compact .video-card__link {
    grid-template-columns: 1fr;
  }

  .video-card--compact .video-card__thumb-wrap {
    margin: 0;
    border-radius: 0;
  }

  .video-card--compact .video-card__body {
    padding: var(--space-3);
  }
}
</style>
