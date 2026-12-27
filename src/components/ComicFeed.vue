<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Post } from '@/data/dailyData'
import { mediaKind, type PrintStyle } from '@/composables/useUniverse'

import DailyCardSkeleton from './DailyCardSkeleton.vue'

const props = defineProps<{ posts: Post[]; styles: Map<string, PrintStyle>; loading?: boolean }>()
const ready = ref(new Set<string>())
const emit = defineEmits<{ open: [post: Post, event: MouseEvent] }>()
const { t, locale } = useI18n()
const feed = ref<HTMLElement>()
const cards = computed(() =>
  props.posts.map((post) => {
    const cover = post.images?.[0]
    const kind = mediaKind(post)
    return { post, kind, src: cover?.thumbnail || cover?.image, print: props.styles.get(post._id)! }
  }),
)
const marks = {
  wc: '✦　✧',
  comic: 'SNAP!',
  rena: '',
  pop: 'POW!',
  zine: 'JW!',
  mandala: '',
  drip: '',
  sumi: '',
  noir: 'NOIR',
  future: '⟨ / ⟩',
  jojo: 'ゴゴゴ',
  glitch: '▌▖▗▙ //',
}

// DOM 顺序始终与排序后的数据一致。先由网格占位，再按真实高度定位到最短列。
let frame = 0
let timer: ReturnType<typeof setTimeout> | undefined
let observer: ResizeObserver | undefined
function arrange() {
  const el = feed.value
  if (!el?.clientWidth) return
  const css = getComputedStyle(el)
  const gap = parseFloat(css.columnGap)
  const count = Number(css.getPropertyValue('--cols'))
  const width = (el.clientWidth + gap) / count
  const bottom = Array<number>(count).fill(0)
  const nodes = Array.from(el.children) as HTMLElement[]
  const heights = nodes.map((card) => card.offsetHeight)
  nodes.forEach((card, i) => {
    const col = bottom.indexOf(Math.min(...bottom))
    card.style.left = `${col * width}px`
    card.style.top = `${bottom[col]}px`
    bottom[col] += heights[i] + gap + 12
  })
  el.style.height = `${Math.max(...bottom)}px`
  el.classList.add('measured')
}
function requestLayout() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(arrange)
}
function onLoad() {
  clearTimeout(timer)
  timer = setTimeout(requestLayout, 100)
}
function measure() {
  observer?.disconnect()
  if (!feed.value) return
  observer?.observe(feed.value)
  for (const child of feed.value.children) observer?.observe(child)
  arrange()
}
watch([cards, locale, () => props.loading], () => nextTick(measure))
onMounted(() => {
  observer = new ResizeObserver(requestLayout)
  measure()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  clearTimeout(timer)
})
</script>

<template>
  <div
    class="feed"
    ref="feed"
    @load.capture="onLoad"
    :aria-busy="!!loading"
    :aria-label="loading ? t('common.loading') : undefined"
  >
    <template v-if="loading">
      <DailyCardSkeleton v-for="n in 9" :key="'placeholder-' + n" :seed="n - 1" class="post" />
    </template>
    <template v-else>
      <button
        v-for="{ post, print, kind, src } in cards"
        :key="post._id"
        type="button"
        class="post daily-card"
        :data-post-id="post._id"
        :data-shape="print.shape"
        :data-world="print.world"
        @click="emit('open', post, $event)"
      >
        <span v-if="post.pinned" class="pinflag">★ {{ t('daily.pinned') }}</span>
        <span class="piece" :class="[print.world, src ? 'illustrated' : 'words']">
          <span class="skyprint" aria-hidden="true"></span>
          <span v-if="src" class="frame printing" :aria-busy="!ready.has(src)">
            <img
              :src="src"
              alt=""
              loading="lazy"
              referrerpolicy="no-referrer"
              @load="ready.add(src)"
              @error="ready.add(src)"
            />
          </span>
          <span class="legend">
            <time v-if="kind !== 'text'">{{ post.date.split(' ')[0] }}</time>
            <strong v-if="post.title">{{ post.title }}</strong>
            <span v-if="(!src || !post.title) && post.content" class="extract">{{ post.content }}</span>
            <time v-if="kind === 'text'">{{ post.date.split(' ')[0] }}</time>
            <span v-if="kind === 'text' && post.content" class="more">{{ t('comic.read') }} ＋</span>
          </span>
          <span v-if="kind !== 'text' && print.world !== 'sumi'" class="mark" aria-hidden="true">
            <svg
              v-if="print.world === 'rena'"
              viewBox="0 0 260 114"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M4 108 Q75 4 254 5 L214 39 Q72 46 43 106 Z M24 87 Q64 8 245 17 L75 62 M12 100 L251 8 M50 103 L110 48 L76 34 M92 90 L130 43 L176 8 M44 105 L188 31 L214 12 M2 109 H258"
              />
              <circle cx="50" cy="75" r="34" />
            </svg>
            <template v-else-if="print.world === 'zine'"><i>J</i><i>W</i><i>!</i></template>
            <template v-else>{{ marks[print.world] }}</template>
          </span>
          <span class="fx" aria-hidden="true"></span>
        </span>
      </button>
    </template>
  </div>
</template>

<style scoped lang="less">
.feed {
  display: grid;
  --gap: 24px;
  position: relative;
  flex: none;
  width: 100%;
  --cols: 3;
  gap: var(--gap);
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  align-items: start;
  @media (max-width: 1000px) {
    --cols: 2;
    --gap: 14px;
  }
  @media (max-width: 359px) {
    --cols: 1;
  }
}
.frame[aria-busy='true'] {
  background:
    radial-gradient(var(--jv-rule) 1px, transparent 1.5px) 0 0/7px 7px,
    var(--stock);
  img {
    opacity: 0;
  }
}
.post {
  cursor: pointer;
  display: block;
  position: relative;
  --wash: url('@/assets/comic/wash.png');
  --rip: url('@/assets/comic/rip.png');
  img {
    display: block;
  }
}
.measured .post {
  position: absolute;
  width: calc((100% + var(--gap)) / var(--cols) - var(--gap));
}
</style>
<style scoped src="../styles/panels.css"></style>
