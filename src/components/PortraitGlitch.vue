<script setup lang="ts">
import { onMounted, ref } from 'vue'

const props = defineProps<{ screen?: boolean }>()
const emit = defineEmits<{ finish: [] }>()
const layer = ref<HTMLElement>()

onMounted(() => {
  if (!props.screen || !layer.value) return
  // 放到顶层，手机菜单展开时也能覆盖整个视口。
  layer.value.showPopover?.()
  const pieces = layer.value.getAnimations({ subtree: true })
  Promise.allSettled(pieces.map(piece => piece.finished)).then(() => emit('finish'))
})
</script>

<template>
  <i
    ref="layer"
    class="fracture"
    :class="{ screen }"
    :popover="screen ? 'manual' : undefined"
    aria-hidden="true"
  >
    <span v-for="piece in 6" :key="piece"></span>
    <svg v-if="screen" width="0" height="0">
      <filter id="jv-left"><feOffset dx="-18" dy="5" /></filter>
      <filter id="jv-right"><feOffset dx="16" dy="-4" /></filter>
    </svg>
  </i>
</template>

<style scoped lang="less">
.fracture {
  display: none;
}
@media (prefers-reduced-motion: no-preference) {
  // 六块共边的碎片铺满贴纸，左下先动，右上最后归位。
  .fracture {
    display: var(--glitch-display, none);
    position: absolute;
    pointer-events: none;
    filter: drop-shadow(-4px 2px #0ff) drop-shadow(5px -2px #ff166b);
    span {
      position: absolute;
      inset: 0;
      opacity: 0;
      background: var(--portrait-image, url('../assets/comic/cut.webp'))
        var(--portrait-position, center) / contain no-repeat;
      animation: portrait-fracture 300ms steps(1) var(--delay);
      filter: hue-rotate(145deg) saturate(2.6);
    }
    span:nth-child(even) {
      background-image: var(--alternate-portrait, var(--portrait-image, url('../assets/comic/cut.webp')));
      filter: contrast(1.3) hue-rotate(285deg) saturate(1.7);
    }
    &.screen {
      display: block;
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      border: 0;
      background: none;
      filter: none;
      overflow: hidden;
      z-index: 9999;
      span {
        background: #00ecff42;
        filter: none;
        backdrop-filter: url(#jv-left) hue-rotate(145deg) saturate(2.6);
      }
      span:nth-child(even) {
        background: #ff197b45;
        filter: none;
        backdrop-filter: url(#jv-right) contrast(1.3) hue-rotate(285deg) saturate(1.7);
      }
    }
    span:nth-child(1) {
      --delay: 0ms;
      --shift: -6%;
      clip-path: polygon(0 66%, 34% 76%, 47% 100%, 0 100%);
    }
    span:nth-child(2) {
      --delay: 24ms;
      --shift: 4%;
      clip-path: polygon(0 32%, 43% 48%, 34% 76%, 0 66%);
    }
    span:nth-child(3) {
      --delay: 40ms;
      --shift: 6%;
      clip-path: polygon(34% 76%, 68% 58%, 100% 81%, 100% 100%, 47% 100%);
    }
    span:nth-child(4) {
      --delay: 68ms;
      --shift: -4%;
      clip-path: polygon(43% 48%, 100% 32%, 100% 81%, 68% 58%, 34% 76%);
    }
    span:nth-child(5) {
      --delay: 90ms;
      --shift: -5%;
      clip-path: polygon(0 32%, 0 0, 42% 0, 59% 28%, 43% 48%);
    }
    span:nth-child(6) {
      --delay: 120ms;
      --shift: 5%;
      clip-path: polygon(42% 0, 100% 0, 100% 32%, 43% 48%, 59% 28%);
    }
  }
}
@keyframes portrait-fracture {
  0% {
    opacity: 0.8;
    transform: translate(var(--shift), 2%);
  }
  30% {
    opacity: 0.95;
    transform: translate(calc(-1 * var(--shift)), -2%) scale(1.08);
  }
  55% {
    transform: translate(var(--shift), 0) rotate(3deg);
  }
  78% {
    opacity: 0.55;
    transform: translate(0, -1%);
  }
  100% {
    opacity: 0;
  }
}
</style>
