<template>
  <div>{{ props.movie.title }}</div>
  <button @click="onClose">关闭</button>
</template>



<script setup lang="ts">
import type { Movie } from '@/types/movie';


const props = defineProps<{
  movie: Movie
}>()

const emit = defineEmits<{
  close: []
}>();

const onClose = () => {
  emit("close")
}



</script>
