<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

interface Journey {
  start: string
  end: string
  title: string
  description: string
  short: string
}
const { t, tm } = useI18n()
const zoom = ref(1)
const dialog = ref<HTMLDialogElement>()
const selection = ref(0)
const events = computed(() => tm('about.timeline') as Journey[])
const selected = computed(() => events.value[selection.value])

// 时间位置使用月份序号，不依赖不同浏览器对本地化日期的解析。
function monthIndex(date: string) {
  const zh = date.match(/^(\d{4})年(\d{1,2})月/)
  if (zh) return Number(zh[1]) * 12 + Number(zh[2]) - 1
  const [month, year] = date.split(' ')
  if (year)
    return (
      Number(year) * 12 + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').indexOf(month)
    )
  const now = new Date()
  return now.getFullYear() * 12 + now.getMonth()
}

const chart = computed(() => {
  const entries = events.value
    .map((item, index) => ({
      item,
      index,
      from: monthIndex(item.start),
      to: monthIndex(item.end) + 1,
    }))
    .sort((a, b) => a.from - b.from)
  const start = entries[0]?.from ?? 0
  const end = Math.max(start + 1, ...entries.map((e) => e.to))
  const position = (month: number) => `${(100 * (month - start)) / (end - start)}%`
  const ticks = []
  for (let m = Math.ceil(start / 12) * 12; m < end; m += 12) {
    ticks.push({ year: m / 12, at: position(m) })
  }
  const ends: number[] = []
  const bars = entries.map((entry) => {
    let lane = ends.findIndex((last) => last <= entry.from)
    if (lane < 0) lane = ends.length
    ends[lane] = entry.to
    return {
      ...entry,
      lane,
      style: {
        '--at': position(entry.from),
        '--duration': position(start + entry.to - entry.from),
        '--lane': lane,
        '--color': ['#ffc643', '#fa699a', '#76d5d3', '#b9a2ff', '#ff8768'][entry.index % 5],
      },
    }
  })
  return { bars, ticks, lanes: ends.length }
})

function inspect(index: number) {
  selection.value = index
  dialog.value?.showModal()
}
</script>

<template>
  <section v-if="chart.bars.length" class="journey" id="timeline">
    <div class="heading">
      <h2>{{ t('about.sections.timeline') }}</h2>
      <div class="zoom">
        <button :aria-label="t('comic.zoomOut')" :disabled="zoom <= 1" @click="zoom -= 0.5">−</button>
        <output>{{ zoom * 100 }}%</output>
        <button :aria-label="t('comic.zoomIn')" :disabled="zoom >= 4" @click="zoom += 0.5">＋</button>
        <button @click="zoom = 1">{{ t('comic.zoomReset') }}</button>
      </div>
    </div>
    <div class="scroll">
      <div class="axis" :style="{ '--zoom': zoom, '--lanes': chart.lanes }">
        <span v-for="tick in chart.ticks" :key="tick.year" class="tick" :style="{ '--at': tick.at }">{{
          tick.year
        }}</span>
        <button
          v-for="bar in chart.bars"
          :key="bar.index"
          class="event"
          :style="bar.style"
          :aria-label="`${bar.item.title} ${bar.item.start} — ${bar.item.end}`"
          @click="inspect(bar.index)"
        >
          <b>{{ bar.item.short }}</b>
        </button>
      </div>
    </div>
    <dialog ref="dialog" aria-labelledby="journey-title" @click.self="dialog?.close()">
      <article v-if="selected">
        <button :aria-label="t('comic.close')" @click="dialog?.close()">×</button>
        <small>{{ selected.start }} — {{ selected.end }}</small>
        <h3 id="journey-title">{{ selected.title }}</h3>
        <p>{{ selected.description }}</p>
      </article>
    </dialog>
  </section>
</template>

<style scoped lang="less">
.journey {
  --rail: #18152a;
  --map: #fff6df;
  --grid: #25476a15;
  --frame: #3dc6d1;
  html[data-theme='dark'] & {
    --map: #201e38;
    --grid: #84eaff18;
    --frame: #332e66;
  }
  scroll-margin-top: 60px;
  padding: clamp(40px, 5vw, 76px) max(7%, calc((100% - 1250px) / 2));
  background:
    radial-gradient(#12122c36 1px, transparent 1.5px) 0 0 / 6px 6px,
    linear-gradient(118deg, transparent 13%, #fff5dd33 13% 16%, transparent 16% 70%, #14122520 70% 82%, transparent 82%),
    var(--frame);
  color: var(--jv-copy);
  border-block: 5px solid var(--rail);
}
.heading,
.zoom {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.heading {
  gap: 16px;
  justify-content: space-between;
  margin-bottom: 1.6rem;
}
h2 {
  font: 2rem/1.4 var(--font-chapter);
  text-transform: uppercase;
  background: var(--rail);
  color: #d6ff32;
  rotate: -3deg;
  padding: 3px 15px;
  box-shadow: 5px 4px #ff416a;
}
button {
  cursor: pointer;
  font: inherit;
  border: 0;
  color: inherit;
  background: none;
}
.zoom {
  gap: 4px;
  padding: 4px;
  color: var(--rail);
  background: #fff2d9;
  border: 3px solid;
  box-shadow: 4px 4px;
  output {
    padding: 0 5px;
    font: 700 0.87rem var(--font-archive);
  }
  button {
    min-height: 36px;
    min-width: 36px;
    padding: 4px 9px;
    background: var(--rail);
    color: white;
    &:disabled { opacity: 0.52; cursor: default; }
    &:not(:disabled):is(:hover, :focus-visible) { background: #bb1844; }
  }
}
.scroll {
  overflow: auto;
  padding: 18px 16px 0;
  border: 4px solid var(--rail);
  box-shadow: 6px 7px var(--rail);
  background:
    linear-gradient(90deg, var(--grid) 1px, transparent 1px) 0 0 / 20px 20px,
    linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 20px 20px,
    var(--map);
}
.axis {
  position: relative;
  isolation: isolate;
  width: calc(100% * var(--zoom));
  height: calc(56px + 68px * var(--lanes));
  &::before {
    content: '';
    position: absolute;
    inset: 12% -16px 0;
    background: url('@/assets/comic/transit.svg') center bottom / auto 81% repeat-x;
    opacity: 0.22;
    html[data-theme='dark'] & { opacity: 0.38; }
    z-index: -1;
  }
}
.tick {
  position: absolute;
  left: var(--at);
  height: 100%;
  border-left: 1px dashed var(--jv-rule);
  font: 700 12px var(--font-archive);
  padding: 2px 5px;
  &::after {
    content: '';
    position: absolute;
    top: 26px;
    left: -3px;
    width: 5px;
    height: 5px;
    background: currentColor;
    rotate: 45deg;
  }
}
.event {
  position: absolute;
  left: var(--at);
  top: calc(42px + var(--lane) * 68px);
  width: var(--duration);
  height: 56px;
  color: var(--rail);
  &::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    height: 12px;
    border: 2px solid;
    border-radius: 12px;
    background: var(--color);
  }
  &::after {
    content: '';
    position: absolute;
    left: 0;
    top: -2px;
    width: 12px;
    height: 12px;
    border: 3px solid;
    background: #fff6db;
    border-radius: 50%;
  }
  b {
    position: absolute;
    top: 20px;
    left: 50%;
    translate: -50%;
    white-space: nowrap;
    background: var(--color);
    border: 2px solid;
    box-shadow: 2px 2px;
    padding: 2px 7px;
    font-size: clamp(12px, 1vw, 16px);
    rotate: -2deg;
  }
  &:nth-of-type(even) b { rotate: 2deg; }
  &:is(:hover, :focus-visible) {
    z-index: 1;
    b { background: var(--rail); color: var(--color); rotate: 0deg; }
    &::after { background: #f62f60; }
  }
}
dialog {
  margin: auto;
  border: 3px solid;
  max-width: min(92vw, 520px);
  overflow: auto;
  color: var(--jv-copy);
  background: var(--jv-card);
  box-shadow: 6px 7px #fa4872;
  &::backdrop {
    background: #181623b8;
  }
  article {
    padding: 28px;
  }
  h3 {
    margin: 12px 0;
    font-size: 1.4rem;
  }
  button {
    float: right;
    font-size: 26px;
    line-height: 1;
    padding: 5px;
  }
}
@media (max-width: 780px) {
  .journey { padding: 36px 5% 42px; }
  .scroll {
    max-height: 74svh;
    padding: 12px 6px;
  }
  .axis {
    width: 100%;
    height: calc(560px * var(--zoom));
    &::before {
      // 手机把角楼放在时间轴中段，避开底部密集的事件标签。
      inset: 0;
      background-size: auto clamp(96px, 30vw, 158px);
      background-position: 48% 43%;
      mask-image: linear-gradient(black 47%, transparent 56%);
    }
  }
  .tick {
    top: var(--at);
    left: 0;
    width: 100%;
    height: auto;
    padding-left: 0;
    border-left: 0;
    border-top: 1px dashed var(--jv-rule);
    &::after { display: none; }
  }
  .event {
    --width: calc((100% - 39px) / var(--lanes));
    top: var(--at);
    left: calc(39px + var(--lane) * var(--width));
    width: var(--width);
    height: var(--duration);
    padding: 0;
    &::before { width: 8px; height: 100%; }
    &::after { left: -3px; top: 0; width: 8px; height: 8px; }
    b {
      top: 50%;
      left: 11px;
      translate: 0 -50%;
      max-width: calc(100% - 13px);
      white-space: normal;
      text-align: left;
      padding: 2px;
      font-size: clamp(11px, 3vw, 12px);
      overflow-wrap: anywhere;
    }
  }
}
@media (min-width: 781px) and (max-width: 1060px) {
  .event b { padding: 2px 4px; font-size: 12px; }
}
</style>
