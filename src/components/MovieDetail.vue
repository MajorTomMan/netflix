<template>
  <div class="overlay" @click="onClose">
    <div class="dialog" @click.stop>
      <div class="header">
        <div>{{ props.movie.title }}</div>
        <button @click="onClose">关闭</button>
      </div>
      <div class="cover">
        <img :src="props.movie.cover" :alt="props.movie.title">
      </div>
      <div class="detail">
        <div class="rating">
          {{ props.movie.rating }}
        </div>
        <div class="description">
          {{ props.movie.description }}
        </div>

      </div>
    </div>

  </div>

</template>



<script setup lang="ts">

import type { Movie } from '@/types/movie';
import { onMounted, onUnmounted, ref } from 'vue';




let originalOverflow = ''

const props = defineProps<{
  movie: Movie
}>()

const emit = defineEmits<{
  close: []
}>();

const onClose = () => {
  emit("close")
}

const onKeyDown = (event: KeyboardEvent) => {
  if (event.key === "Escape") {
    onClose()
  }
}



onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  originalOverflow = document.body.style.overflow
  document.body.style.overflow = "hidden"
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  document.body.style.overflow = originalOverflow
})







</script>

<style lang="scss" scoped>
.header {
  display: flex;
  width: 100%;
  flex-direction: row;
  justify-content: space-between;
  flex-shrink: 0;
}

.cover {
  display: flex;
  width: 100%;
  flex: 1;
  min-height: 0;
}


.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail {
  display: flex;
  width: 100%;
  flex-shrink: 0;
  flex-direction: column;
}

.overlay {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 101;
}

.dialog {
  display: flex;
  flex-direction: column;
  width: min(400px, 90vw);
  min-height: min(300px, 80vh);
  max-height: 80vh;
  background-color: white;
  padding: 20px;
  box-sizing: border-box;
}


.description {
  width: 100%;
  max-height: 100px;
  overflow-x: hidden;
  overflow-y: auto;
}
</style>