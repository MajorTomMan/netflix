<template>
  <MovieCarousel :cards="movies" />
</template>

<script setup lang="ts">
import MovieCarousel from '@/components/MovieCarousel.vue'
import { movies } from '@/mocks/movies'
</script>
