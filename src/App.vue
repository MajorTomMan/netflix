<template>
  <div class="viewport">
    <div class="track">
      <div class="card">
        1
      </div>
      <div class="card">
        2
      </div>
      <div class="card">
        3
      </div>
      <div class="card">
        4
      </div>
      <div class="card">
        5
      </div>
      <div class="card">
        6
      </div>
    </div>
  </div>
  <button class="ctrl" @click="moveBefore">
    上一个
  </button>
  <button class="ctrl" @click="moveNext">
    下一个
  </button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
const screenWidth = ref(600)
const screenWidthCss = computed(() => {
  return `${screenWidth.value}px`
})
const width = ref(160)
const gap = ref(20)
const step = computed(() => { return width.value + gap.value })
const index = ref(0)
const cardCount = ref(6)
const trackWidth = computed(() => {
  return Math.max(0, (cardCount.value - 1) * step.value + width.value)
})

const maxMove = computed(() => {
  return Math.max(0, trackWidth.value - screenWidth.value);
})
const minMove = ref(0)
const offsetX = computed(() => {
  const offset = step.value * index.value
  const result = between(offset)
  return `-${result}px`
})


const between = (x: number) => {
  const result = Math.min(Math.max(minMove.value, x), maxMove.value)
  return result
}

const moveBefore = () => {
  if (index.value > minMove.value) {
    index.value = index.value - 1
  }

}
const moveNext = () => {
  if (index.value < maxMove.value / step.value) {
    index.value = index.value + 1
  }

}
</script>

<style scoped lang="scss">
.viewport {
  /* 背景颜色 */
  background-color: #eeeeee;
  /* 外边线 */
  outline: 1px dashed red;
}


.card {
  background-color: #8cb6c0;
  /* 外边距 */
  border: 2px solid #e5b567;
  background-clip: content-box;
}


.viewport {
  /* 布局方式 */
  display: flex;

  width: v-bind(screenWidthCss);
  overflow: hidden;
}

.track {
  display: flex;
  /*  让子元素水平居中 */
  justify-content: flex-start;
  /* 子元素之间的间隔 */
  gap: 20px;
  /*  由内容控制宽度*/
  width: max-content;
  /* 控制元素位移 */
  transform: translateX(v-bind(offsetX));
  transition: transform 300ms ease-in-out 0ms;
}

.card {
  display: flex;
  width: 160px;
  height: 150px;
  /* 內边距 */
  padding: 20px;
  /* 保证宽高不变的情况,可以根据Padding自动调整内容区大小 */
  box-sizing: border-box;
  /* 子元素水平居中 */
  justify-content: center;
  /* 子元素垂直居中 */
  align-items: center;
  flex-shrink: 0;
}
</style>
