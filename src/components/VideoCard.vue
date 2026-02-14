<script setup lang="ts">
import type { VideoSummary } from "@/domain/video";

const props = withDefaults(
  defineProps<{
    video: VideoSummary;
    inMyList?: boolean;
    showMyListAction?: boolean;
  }>(),
  {
    inMyList: false,
    showMyListAction: false
  }
);

const emit = defineEmits<{
  (event: "toggle-my-list", video: VideoSummary): void;
}>();

function onToggleMyList(event: MouseEvent): void {
  event.preventDefault();
  event.stopPropagation();
  emit("toggle-my-list", props.video);
}
</script>

<template>
  <article class="card border-0 shadow-sm video-card">
    <RouterLink class="video-card__link text-decoration-none text-reset" :to="props.video.watchUrl">
      <img
        class="card-img-top video-card__thumb"
        :src="props.video.thumbnailUrl"
        :alt="props.video.title"
      />
      <div class="card-body d-grid gap-1">
        <p class="badge rounded-pill text-bg-danger align-self-start mb-0">
          {{ props.video.category }}
        </p>
        <h3 class="h6 fw-semibold mb-0">{{ props.video.title }}</h3>
        <p class="small text-secondary mb-0">Reproducir</p>
      </div>
    </RouterLink>

    <div v-if="props.showMyListAction" class="card-footer bg-transparent border-top-0 pt-0">
      <button
        type="button"
        class="btn btn-sm w-100"
        :class="props.inMyList ? 'btn-outline-danger' : 'btn-outline-secondary'"
        :aria-pressed="props.inMyList"
        :aria-label="
          props.inMyList
            ? `Quitar ${props.video.title} de mi lista`
            : `Agregar ${props.video.title} a mi lista`
        "
        @click="onToggleMyList"
      >
        {{ props.inMyList ? "Quitar de mi lista" : "Agregar a mi lista" }}
      </button>
    </div>
  </article>
</template>

<style scoped>
.video-card {
  border-radius: 0.8rem;
  overflow: hidden;
  min-width: 240px;
  transition: transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
  border: 1px solid var(--line-soft);
}

.video-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 24px rgba(15, 15, 15, 0.12);
  z-index: 3;
}

.video-card__link {
  display: block;
  position: relative;
}

.video-card__thumb {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  background: #ececec;
}

@media (max-width: 700px) {
  .video-card {
    min-width: 210px;
  }
}
</style>
