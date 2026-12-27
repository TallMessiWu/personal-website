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
  scroll-margin-top: 60px;
  padding: 3rem 6vw;
  background: var(--jv-archival) url('@/assets/comic/grain.webp');
  background-blend-mode: soft-light;
  color: var(--jv-copy);
}
.heading,
.zoom {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.heading {
  justify-content: space-between;
  margin-bottom: 1.5rem;
}
h2 {
  font-size: 2rem;
  background: #151225;
  color: #d6ff32;
  rotate: -3deg;
  padding: 3px 15px;
}
button {
  cursor: pointer;
  font: inherit;
  border: 0;
  color: inherit;
  background: none;
}
.zoom button {
  padding: 6px 10px;
  background: #191526;
  color: white;
  &:disabled {
    opacity: 0.55;
  }
}
.scroll {
  overflow: auto;
  padding: 4px;
}
.axis {
  position: relative;
  width: calc(100% * var(--zoom));
  height: calc(40px + 68px * var(--lanes));
}
.tick {
  position: absolute;
  left: var(--at);
  height: 100%;
  border-left:1px dashed var(--jv-rule);
  font: 12px monospace;
  padding: 2px;
}
.event {
  position: absolute;
  left: var(--at);
  top: calc(36px + var(--lane) * 68px);
  width: var(--duration);
  padding-top: 10px;
  height: 56px;
  b {
    position: absolute;
    top: 16px;
    left: 50%;
    translate: -50%;
    white-space: nowrap;
    font-size: clamp(12px, 1.15vw, 18px);
  }
  &:before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    height: 9px;
    background: var(--color);
    border: 1px solid;
  }
  &:hover b,
  &:focus-visible b {
    background: var(--color);
    color:#181320;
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
  .scroll {
    max-height: 68svh;
  }
  .axis {
    width: 100%;
    height: calc(580px * var(--zoom));
  }
  .tick {
    top: var(--at);
    left: 0;
    width: 100%;
    height: auto;
    border-left: 0;
    border-top:1px dashed var(--jv-rule);
  }
  .event {
    --width: calc((100% - 39px) / var(--lanes));
    top: var(--at);
    left: calc(39px + var(--lane) * var(--width));
    width: var(--width);
    height: var(--duration);
    padding: 0;
    &:before {
      width: 5px;
      height: 100%;
    }
    b {
      top: 50%;
      left: 10px;
      translate: 0 -50%;
      white-space: normal;
      text-align: left;
      font-size: 12px;
      overflow-wrap: anywhere;
    }
  }
}
</style>
