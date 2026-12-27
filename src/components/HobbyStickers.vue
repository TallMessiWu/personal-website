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
function reset() {
  wall.value?.querySelectorAll('button').forEach((el) => move(el, 0, 0))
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
      <img :src="icons[`../assets/hobbies/${item.icon}.svg`]" alt="" />{{ item.name }}
    </button>
  </section>
  <button class="reset" @click="reset">↺ {{ t('comic.resetStickers') }}</button>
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
button {
  font: 800 1rem sans-serif;
  color: #161122;
  background: #fff4da;
  cursor: grab;
  border: 3px solid;
  box-shadow: 4px 4px #141224;
  display: flex;
  align-items: center;
  padding: 6px 9px;
  gap: 8px;
  touch-action: none;
  user-select: none;
  rotate: -6deg;
  &:nth-child(2n) {
    background: #d7fc49;
    rotate: 5deg;
  }
  &:nth-child(3n) {
    background: #ff5182;
    rotate: -3deg;
  }
  &:active,
  &:focus-visible {
    z-index: 2;
    cursor: grabbing;
  }
}
img {
  width: 26px;
  height: 26px;
  pointer-events: none;
}
.reset {
  margin: auto;
  rotate: 0deg;
  background: #12121f;
  color: white;
  cursor: pointer;
  touch-action: auto;
  border: 0;
  font-size: 0.85rem;
}
</style>
