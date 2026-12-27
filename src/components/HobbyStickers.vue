<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ref } from 'vue'

const { t, tm } = useI18n()
const wall = ref<HTMLElement>()
const icons = import.meta.glob('../assets/hobbies/*.svg', { eager: true, import: 'default' }) as Record<
  string,
  string
>
let drag: { x: number; y: number } | null = null
function offset(el: HTMLElement) {
  return { x: Number(el.dataset.x || 0), y: Number(el.dataset.y || 0) }
}
function move(el: HTMLElement, x: number, y: number) {
  if (!wall.value) return
  const bounds = wall.value.getBoundingClientRect()
  const rect = el.getBoundingClientRect()
  const origin = offset(el)
  const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))
  const dx = clamp(x, origin.x + bounds.left - rect.left, origin.x + bounds.right - rect.right)
  const dy = clamp(y, origin.y + bounds.top - rect.top, origin.y + bounds.bottom - rect.bottom)
  el.dataset.x = String(dx)
  el.dataset.y = String(dy)
  el.style.translate = `${dx}px ${dy}px`
}
function start(e: PointerEvent) {
  if (e.button !== 0 || !e.isPrimary) return
  const el = e.currentTarget as HTMLElement
  const { x, y } = offset(el)
  drag = { x: e.clientX - x, y: e.clientY - y }
  el.setPointerCapture(e.pointerId)
}
function onMove(e: PointerEvent) {
  if (drag && e.isPrimary) move(e.currentTarget as HTMLElement, e.clientX - drag.x, e.clientY - drag.y)
}
function onKey(e: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
  e.preventDefault()
  const el = e.currentTarget as HTMLElement
  const { x, y } = offset(el)
  move(
    el,
    x + (e.key === 'ArrowLeft' ? -12 : e.key === 'ArrowRight' ? 12 : 0),
    y + (e.key === 'ArrowUp' ? -12 : e.key === 'ArrowDown' ? 12 : 0),
  )
}
</script>

<template>
  <section class="stickers" ref="wall" :aria-label="t('about.sections.hobbies')">
    <button
      v-for="item in tm('about.hobbies')"
      :key="item.icon"
      type="button"
      @pointerdown="start"
      @pointermove="onMove"
      @lostpointercapture="drag = null"
      @keydown="onKey"
    >
      <span class="sticker" :class="item.icon">
        <img :src="icons[`../assets/hobbies/${item.icon}.svg`]" alt="" />
        {{ item.name }}
      </span>
    </button>
  </section>
</template>

<style scoped lang="less">
.stickers {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 15px;
  padding: 38px 0;
}
// 外层只负责定位和拖动，内层的翘起不会改变拖拽边界。
button {
  font: 800 1rem sans-serif;
  color: #161122;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: grab;
  touch-action: none;
  user-select: none;
  rotate: -6deg;
  &:nth-child(2n) {
    --paper: #d7fc49;
    --tilt: -9deg;
    rotate: 5deg;
  }
  &:nth-child(3n) {
    --paper: #ff5182;
    rotate: -3deg;
  }
  &:focus-visible {
    outline: 3px solid #386aff;
    outline-offset: 5px;
    z-index: 2;
  }
  &:active {
    cursor: grabbing;
    z-index: 3;
  }
}
.sticker {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 9px;
  background: var(--paper, #fff4da);
  border: 3px solid;
  box-shadow: 4px 4px #141224;
  pointer-events: none;
  transform-origin: 45% 80%;
  transition: transform .28s cubic-bezier(.2, 1.7, .4, 1), box-shadow .2s;
}
img {
  width: 26px;
  height: 26px;
}
@media (hover: hover) and (pointer: fine) {
  button:hover {
    z-index: 2;
  }
  button:hover .sticker {
    box-shadow: 6px 9px #141224;
  }
}
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  button:hover .sticker {
    transform: translateY(-6px) rotate(var(--tilt, 9deg)) scale(1.1);
  }
  button:hover img {
    animation: bounce .44s ease-out;
  }
  button:hover .football img {
    animation: roll .55s ease-out;
  }
}
button:active .sticker {
  box-shadow: 1px 2px #141224;
  transform: translateY(2px) scale(.97);
  transition-duration: .1s;
}
@keyframes bounce {
  40% { transform: translateY(-7px) rotate(-16deg); }
  70% { transform: translateY(1px) rotate(9deg); }
}
@keyframes roll {
  45% { transform: translateY(-6px) rotate(165deg); }
  to { transform: rotate(360deg); }
}
</style>
