<template>
    <div class="viewport" ref="viewport" @mouseenter="onMouseEnter" @mouseleave="onMouseExit">
        <div class="track" ref="track" @transitionend="onTransitionEnd" @pointerup="onPointUp"
            @pointermove="onPointMove" @pointercancel="onPointCancel" @pointerdown="onPointDown">
            <div class="card" v-for="(card, index) in copyCards" :key="index">
                <div class="info">
                    <div class="cover">
                        <img :src="card.cover" :alt="card.title" draggable="false" />
                    </div>
                    <div class="detail">

                        <span class="title">
                            {{ card.title }}
                        </span>
                        <span class="rating">
                            {{ card.rating }}
                        </span>
                    </div>

                </div>
            </div>
        </div>
    </div>
    <div class="pagination" ref="pagination">
        <div class="dot" ref="dot" v-for="value in cardCount" :key="value"
            :class="{ active: value - 1 === activeIndex }" @click="moveTo(value - 1)">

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
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import type { Movie } from '@/types/movie';


const props = defineProps<{
    cards: Movie[]
}>()



const viewport = useTemplateRef("viewport")
const track = useTemplateRef("track")
const screenWidth = ref(0)
const isDraging = ref(false)
const startX = ref(0)
const endX = ref(0)
const dragOffset = ref(0)
const interval = ref(3000)

const activeIndex = computed(() => {
    if (index.value < 0) {
        return index.value + cardCount.value
    }
    if (index.value >= cardCount.value) {
        return index.value - cardCount.value
    }
    return index.value
})
const visibleCount = computed(() => {
    if (screenWidth.value < 480) {
        return 1
    }
    if (between(480, 767, screenWidth.value)) {
        return 2
    }
    else if (between(768, 1199, screenWidth.value)) {
        return 3
    }
    return 4
})
const transitionClass = ref("transform 300ms ease-in-out 0ms")
const enableTransition = (isEnabled: boolean) => {
    if (isEnabled) {
        return transitionClass.value = "transform 300ms ease-in-out 0ms"
    }
    return transitionClass.value = "none"
}


const between = (left: number, right: number, value: number) => {
    return value >= left && value <= right
}
const width = computed(() => {
    return (screenWidth.value - (visibleCount.value - 1) * gap.value) / visibleCount.value
})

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
const cardCount = computed(() => {
    return props.cards.length
})
const index = ref(0)
const isAnimating = ref(false)


const intervalId = ref(0)


const isMouseEnter = ref(false)

const copyCards = computed(() => {
    return [...props.cards, ...props.cards, ...props.cards]
})
const canMoveBack = computed(() => {
    return index.value > -1 && !isAnimating.value
})

const canMoveForward = computed(() => {
    return index.value < cardCount.value && !isAnimating.value
})

const offsetX = computed(() => {
    let offset = (index.value + cardCount.value) * -step.value
    if (isDraging.value == true) {
        offset += dragOffset.value
    }

    return `${offset}px`
})
const observer = new ResizeObserver(() => {
    if (viewport.value) {
        screenWidth.value = viewport.value.clientWidth
    }
})


onMounted(() => {
    if (viewport.value) {
        observer.observe(viewport.value)
    }
    startAutoPlay()
})
onUnmounted(() => {
    observer.disconnect()
    stopAutoPlay()
})

const moveBefore = () => {
    if (canMoveBack.value) {
        isAnimating.value = true
        index.value = index.value - 1
    }
}

const moveNext = () => {
    if (canMoveForward.value) {
        isAnimating.value = true
        index.value = index.value + 1
    }
}


const moveTo = (targetIndex: number) => {
    if (isAnimating.value) {
        return
    }
    if (activeIndex.value === targetIndex) {
        return
    }
    isAnimating.value = true
    index.value = targetIndex
    console.log(targetIndex)
    console.log(index.value)
}

const onTransitionEnd = async () => {
    console.log(isAnimating.value)
    if (index.value < 0) {
        enableTransition(false)
        index.value += cardCount.value
        await nextTick()
    } else if (index.value >= cardCount.value) {
        enableTransition(false)
        index.value -= cardCount.value
        await nextTick()

    }
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            enableTransition(true)
            isAnimating.value = false
        })
    })
}

const onPointMove = (event: PointerEvent) => {
    if (isDraging.value) {
        dragOffset.value = event.clientX - startX.value
    }
}


const onPointDown = (event: PointerEvent) => {
    if (isAnimating.value || track.value == null) {
        return
    }
    startX.value = event.clientX
    isDraging.value = true
    enableTransition(false)
    track.value.setPointerCapture(event.pointerId)
    stopAutoPlay()
}
const onPointUp = (event: PointerEvent) => {
    if (!isDraging.value) {
        return
    }

    endX.value = event.clientX
    const offset = endX.value - startX.value

    if (offset < -50) {
        moveNext()
    }
    else if (offset > 50) {
        moveBefore()
    }
    resetDrag()
}

const startAutoPlay = () => {
    if (intervalId.value !== 0 || isMouseEnter.value || isDraging.value) {
        return
    }
    intervalId.value = window.setInterval(() => {
        moveNext()
    }, interval.value)
}
const stopAutoPlay = () => {
    clearInterval(intervalId.value)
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

const resetDrag = () => {
    isDraging.value = false
    dragOffset.value = 0
    enableTransition(true)
    startAutoPlay()
}

const onPointCancel = () => {
    if (!isDraging.value) {
        return
    }
    resetDrag()
}
</script>

<style scoped lang="scss">
.viewport {
    /* 背景颜色 */
    background-color: #eeeeee;
    /* 外边线 */
    outline: 1px dashed red;
}

.pagination {
    background-color: #eeeeee;
    outline: 1px dashed red;
}

.card {
    background-color: #8cb6c0;
    /* 外边距 */
    border: 2px solid #e5b567;
    background-clip: content-box;
}

.pagination {
    display: flex;
    width: 100%;
    height: 20px;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.dot {
    width: 10px;
    height: 10px;
    border: 2px solid gray;
    border-radius: 50%;
    box-sizing: border-box;
    flex-shrink: 0;
}

.dot.active {
    background-color: gray;
}

.viewport {
    /* 布局方式 */
    display: flex;
    width: 100%;
    overflow: hidden;
}

.track {
    /* 对子元素使用的布局 */
    display: flex;
    /*  让子元素水平居中 */
    justify-content: flex-start;
    /* 子元素之间的间隔 */
    gap: v-bind(gapCss);
    /*  由内容控制宽度*/
    width: max-content;
    /* 控制元素位移 */
    transform: translateX(v-bind(offsetX));
    transition: v-bind(transitionClass);
    touch-action: pan-y pinch-zoom;
}

.card {
    display: flex;
    /*决定主轴方向 */
    flex-direction: column;
    width: v-bind(widthCss);
    height: v-bind(heightCss);
    /* 保证宽高不变的情况,可以根据Padding自动调整内容区大小 */
    box-sizing: border-box;
    /*控制主轴 */
    justify-content: center;
    /*控制交叉轴 */
    align-items: center;
    flex-shrink: 0;
}

.info .cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.cover {
    display: flex;
    flex: 1;
    min-height: 0;
}

.card .info {
    display: flex;
    width: 100%;
    height: 100%;
    flex-direction: column;
}

.detail {
    display: flex;
    height: 30px;
    flex-shrink: 0;
    flex-direction: row;

    justify-content: space-between;
    align-items: center;
}

.title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
}

.rating {
    overflow: visible;
    flex-shrink: 0;
}
</style>