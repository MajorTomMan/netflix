<template>
  <MovieCarousel :cards="movies" @select="onSelect" />
</template>



<script setup lang="ts">
import MovieCarousel from '@/components/MovieCarousel.vue'
import { movies } from '@/mocks/movies'
import type { Movie } from './types/movie';

const onSelect = (movie: Movie) => {
  console.log(movie)
}
</script>
