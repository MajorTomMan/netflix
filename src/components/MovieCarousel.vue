<template>
  <div class="viewport" ref="viewport" @mouseenter="onMouseEnter" @mouseleave="onMouseExit">
    <div class="track" ref="track" @transitionend.self="onTransitionEnd" @pointerdown="onPointDown"
      @pointermove="onPointMove" @pointerup="onPointUp" @pointercancel="onPointCancel">
      <div class="card" v-for="(card, position) in copyCards" :key="position" @click="onCardClick(card)">
        <div class="info">
          <div class="cover">
            <img v-if="card.cover && !missingCovers.has(card.cover)" :src="card.cover" :alt="card.title"
              draggable="false" @error="missingCovers.add(card.cover)" />
            <span v-else>封面 {{ card.id }}</span>
          </div>
          <div class="detail">
            <span class="title" :title="card.title">{{ card.title }}</span>
            <span class="rating">★ {{ card.rating }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="pagination">
    <button v-for="value in cardCount" :key="value" type="button" class="dot"
      :class="{ active: value - 1 === activeIndex }" :aria-label="`跳转至第 ${value} 部电影`"
      :aria-current="value - 1 === activeIndex" @click="moveTo(value - 1)"></button>
  </div>
  <button class="ctrl" type="button" @click="moveBefore" :disabled="!canMoveBack">上一个</button>
  <button class="ctrl" type="button" @click="moveNext" :disabled="!canMoveForward">下一个</button>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import type { Movie } from '@/types/movie'

// 父组件提供电影列表，子组件只负责展示和切换。
const props = defineProps<{
  cards: Movie[]
  paused: boolean
}>()

const cardCount = computed(() => props.cards.length)
const copyCards = computed(() => {
  return [...props.cards, ...props.cards, ...props.cards]
})
const missingCovers = ref(new Set<string>())

// 以轮播窗口的实际宽度为准，而不是整个浏览器的宽度。
const viewport = useTemplateRef<HTMLDivElement>('viewport')
const track = useTemplateRef<HTMLDivElement>('track')
const screenWidth = ref(0)
const height = ref(150)
const gap = ref(30)

const visibleCount = computed(() => {
  if (screenWidth.value < 480) {
    return 1
  }
  if (screenWidth.value < 768) {
    return 2
  }
  if (screenWidth.value < 1200) {
    return 3
  }
  return 4
})

const width = computed(() => {
  return (screenWidth.value - (visibleCount.value - 1) * gap.value) / visibleCount.value
})
const step = computed(() => width.value + gap.value)
const widthCss = computed(() => `${width.value}px`)
const heightCss = computed(() => `${height.value}px`)
const gapCss = computed(() => `${gap.value}px`)

// index 允许短暂进入前后副本，activeIndex 只用于显示真实索引。
const index = ref(0)
const isAnimating = ref(false)
const isDragging = ref(false)
const startX = ref(0)
const dragOffset = ref(0)
const transitionClass = ref('none')

const activeIndex = computed(() => {
  if (index.value < 0) {
    return index.value + cardCount.value
  }
  if (index.value >= cardCount.value) {
    return index.value - cardCount.value
  }
  return index.value
})

const canMoveBack = computed(() => {
  return cardCount.value > 1 && index.value > -1 && !isAnimating.value && !isDragging.value
})
const canMoveForward = computed(() => {
  return cardCount.value > 1 && index.value < cardCount.value && !isAnimating.value && !isDragging.value
})

const offsetX = computed(() => {
  let offset = (index.value + cardCount.value) * -step.value
  if (isDragging.value) {
    offset += dragOffset.value
  }
  return `${offset}px`
})

const enableTransition = (isEnabled: boolean) => {
  if (isEnabled) {
    transitionClass.value = 'transform 300ms ease-in-out'
  } else {
    transitionClass.value = 'none'
  }
}

const moveBefore = () => {
  if (canMoveBack.value) {
    isAnimating.value = true
    index.value -= 1
  }
}

const moveNext = () => {
  if (canMoveForward.value) {
    isAnimating.value = true
    index.value += 1
  }
}

const moveTo = (targetIndex: number) => {
  if (isAnimating.value || isDragging.value || targetIndex === activeIndex.value) {
    return
  }
  if (targetIndex < 0 || targetIndex >= cardCount.value) {
    return
  }
  isAnimating.value = true
  index.value = targetIndex
}

// 跨过首尾时，先关闭过渡，跳回中间组的同一部电影。
const onTransitionEnd = async () => {
  if (!isAnimating.value) {
    return
  }
  if (index.value >= 0 && index.value < cardCount.value) {
    isAnimating.value = false
    return
  }
  enableTransition(false)
  index.value = activeIndex.value
  await nextTick()
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      enableTransition(true)
      isAnimating.value = false
    })
  })
}

// 拖动期间关闭动画，松手后超过 50px 切换，否则回弹。
const onPointDown = (event: PointerEvent) => {
  if (!event.isPrimary || event.button !== 0 || isAnimating.value || !track.value) {
    return
  }
  startX.value = event.clientX
  isDragging.value = true
  enableTransition(false)
  stopAutoPlay()
}

const onPointMove = (event: PointerEvent) => {
  if (event.isPrimary && isDragging.value) {
    dragOffset.value = event.clientX - startX.value
    if (Math.abs(dragOffset.value) > 5) {
      if (track.value != null && !track.value.hasPointerCapture(event.pointerId)) {
        track.value.setPointerCapture(event.pointerId)
      }

    }
  }
}

const resetDrag = () => {
  isDragging.value = false
  dragOffset.value = 0
  enableTransition(true)
  startAutoPlay()
}

const onPointUp = (event: PointerEvent) => {
  if (!event.isPrimary || !isDragging.value) {
    return
  }
  const offset = event.clientX - startX.value
  resetDrag()
  if (offset < -50) {
    moveNext()
  } else if (offset > 50) {
    moveBefore()
  }
  // 恰好拖到目标位置时，没有剩余距离，也就不会触发 transitionend。
  if (isAnimating.value && track.value) {
    awaitMotionCheck()
  }
}

const awaitMotionCheck = async () => {
  await nextTick()
  if (track.value && track.value.getAnimations().length === 0) {
    await onTransitionEnd()
  }
}

const onPointCancel = (event: PointerEvent) => {
  if (event.isPrimary && isDragging.value) {
    resetDrag()
  }
}

// 每个轮播实例独立维护定时器。
const interval = ref(3000)
const intervalId = ref(0)
const isMouseEnter = ref(false)

const startAutoPlay = () => {
  if (props.paused) {
    return
  }
  if (intervalId.value !== 0 || isMouseEnter.value || isDragging.value) {
    return
  }
  intervalId.value = window.setInterval(moveNext, interval.value)
}

const stopAutoPlay = () => {
  window.clearInterval(intervalId.value)
  intervalId.value = 0
}

const onMouseEnter = () => {
  isMouseEnter.value = true
  stopAutoPlay()
}

const onMouseExit = () => {
  isMouseEnter.value = false
  startAutoPlay()
}

const observer = new ResizeObserver(() => {
  if (viewport.value) {
    screenWidth.value = viewport.value.clientWidth
  }
})

onMounted(() => {
  if (viewport.value) {
    screenWidth.value = viewport.value.clientWidth
    observer.observe(viewport.value)
  }
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      enableTransition(true)
    })
  })
  startAutoPlay()
})

onUnmounted(() => {
  observer.disconnect()
  stopAutoPlay()
})
const emit = defineEmits<{
  select: [movie: Movie]
}>();

const onCardClick = (movie: Movie) => {
  emit("select", movie)
}


watch(() => props.paused, (newValue, oldValue) => {
  if (newValue) {
    stopAutoPlay()
  }
  else {
    startAutoPlay()
  }
})

</script>

<style scoped lang="scss">
.viewport {
  display: flex;
  width: 100%;
  overflow: hidden;
  background-color: #eeeeee;
  outline: 1px dashed red;
}

.track {
  display: flex;
  gap: v-bind(gapCss);
  width: max-content;
  transform: translateX(v-bind(offsetX));
  transition: v-bind(transitionClass);
  touch-action: pan-y pinch-zoom;
  user-select: none;
}

.card {
  display: flex;
  flex-direction: column;
  width: v-bind(widthCss);
  height: v-bind(heightCss);
  box-sizing: border-box;
  flex-shrink: 0;
  background-color: #8cb6c0;
  border: 2px solid #e5b567;
}

.card .info {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.cover {
  display: flex;
  flex: 1;
  min-height: 0;
  align-items: center;
  justify-content: center;
}

.cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail {
  display: flex;
  height: 30px;
  flex-shrink: 0;
  justify-content: space-between;
  align-items: center;
  padding: 0 8px;
  gap: 8px;
}

.title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.rating {
  flex-shrink: 0;
  white-space: nowrap;
}

.pagination {
  display: flex;
  width: 100%;
  height: 20px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background-color: #eeeeee;
  outline: 1px dashed red;
}

.dot {
  width: 10px;
  height: 10px;
  padding: 0;
  border: 2px solid gray;
  border-radius: 50%;
  box-sizing: border-box;
  flex-shrink: 0;
  background-color: transparent;
  cursor: pointer;
}

.dot.active {
  background-color: gray;
}
</style>
