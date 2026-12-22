<template>
  <MovieCarousel :cards="movies" @select="onSelect" :paused="selectedMovie != null" />
  <MovieDetail v-if="selectedMovie != null" :movie="selectedMovie" @close="onClose" />
</template>



<script setup lang="ts">
import MovieCarousel from '@/components/MovieCarousel.vue'
import MovieDetail from '@/components/MovieDetail.vue'
import { movies } from '@/mocks/movies'
import type { Movie } from './types/movie';
import { ref } from 'vue';

const selectedMovie = ref<Movie | null>(null)

const onSelect = (movie: Movie) => {
  selectedMovie.value = movie
}

const onClose = () => {
  selectedMovie.value = null
}

</script>
