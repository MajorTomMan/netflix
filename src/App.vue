<script setup lang="ts"></script>

<template>
  <div class="container_1">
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

</template>

<style scoped>
.container_1 {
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


.container_1 {
  /* 布局方式 */
  display: flex;
  width: 600px;
  /*  让子元素水平居中 */
  justify-content: flex-start;
  /* 子元素之间的间隔 */
  gap: 20px;
  overflow: hidden;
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
