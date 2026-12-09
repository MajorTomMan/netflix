<template>
  <div class="viewport">
    <div class="track" @transitionend="onTransitionEnd">
      <div class="card" v-for="(card, index) in copyCards" :key="index">
        {{ card }}
      </div>
    </div>
  </div>
  <button class="ctrl" @click="moveBefore" :disabled="!canMoveBack">
    上一个
  </button>
  <button class="ctrl" @click="moveNext" :disabled="!canMoveForward">
    下一个
  </button>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
const screenWidth = ref(600)
const screenWidthCss = computed(() => {
  return `${screenWidth.value}px`
})
const width = ref(200)
const widthCss = computed(() => {
  return `${width.value}px`
})
const height = ref(150)
const heightCss = computed(() => {
  return `${height.value}px`
})
const gap = ref(30)
const gapCss = computed(() => {
  return `${gap.value}px`
})
const step = computed(() => { return width.value + gap.value })
const cardCount = ref(6)
const index = ref(0)
const previousIndex = ref(0 - cardCount.value)
const nextIndex = ref(index.value + cardCount.value)

const cards = computed(() => {
  return Array.from({ length: cardCount.value }, (_, index) => {
    return index + 1
  })
})

const copyCards = computed(() => {
  return [...cards.value, ...cards.value, ...cards.value]
})

console.log(copyCards.value)
const canMoveBack = computed(() => {
  return index.value > -1
})

const canMoveForward = computed(() => {
  return index.value < cardCount.value
})
const trackWidth = computed(() => {
  return Math.max(0, (cardCount.value - 1) * step.value + width.value)
})
const transitionClass = ref("transform 300ms ease-in-out 0ms")
const maxMove = computed(() => {
  return Math.max(0, trackWidth.value - screenWidth.value);
})
const minMove = ref(0)
const offsetX = computed(() => {
  const offset = (index.value + cardCount.value) * -step.value
  return `${offset}px`
})


const moveBefore = () => {
  if (canMoveBack.value) {
    index.value = index.value - 1
  }
}

const moveNext = () => {
  if (canMoveForward.value) {
    index.value = index.value + 1
  }
}

const onTransitionEnd = async () => {
  if (index.value < 0) {
    transitionClass.value = "none"
    index.value += cardCount.value
    await nextTick()
  } else if (index.value >= cardCount.value) {
    transitionClass.value = "none"
    index.value -= cardCount.value
    await nextTick()
  }
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      transitionClass.value = "transform 300ms ease-in-out 0ms"
    })
  })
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
  gap: v-bind(gapCss);
  /*  由内容控制宽度*/
  width: max-content;
  /* 控制元素位移 */
  transform: translateX(v-bind(offsetX));
  transition: v-bind(transitionClass)
}

.card {
  display: flex;
  width: v-bind(widthCss);
  height: v-bind(heightCss);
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
