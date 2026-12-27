<script setup lang="ts">
import { computed } from 'vue'
import type { World } from '@/composables/useUniverse'

// 每轮占位里既有媒体，也有短标题和长文字；不生成假帖子或置顶标记。
const variants = [
  ['comic', 'slant', 2],
  ['wc', 'bubble', 4],
  ['mandala', 'arch', 2],
  ['rena', 'note', 1],
  ['glitch', 'film', 2],
  ['zine', 'torn', 2],
  ['pop', 'bubble', 1],
  ['sumi', 'wash', 2],
  ['future', 'film', 1],
  ['drip', 'note', 4],
  ['jojo', 'slant', 2],
  ['noir', 'bubble', 3],
] as const satisfies readonly (readonly [World, string, number])[]
const props = defineProps<{ seed: number }>()
const layout = computed(() => variants[props.seed % variants.length])
</script>

<template>
  <div class="placeholder" :data-world="layout[0]" aria-hidden="true" inert>
    <div
      class="printing"
      :class="layout[1]"
      aria-busy="true"
      :style="{ '--delay': `${(seed % 4) * 130}ms` }"
    >
      <div v-if="!['bubble', 'note'].includes(layout[1])" class="still">
        <i v-if="layout[1] === 'film'"></i>
      </div>
      <div class="lines">
        <b v-for="n in layout[2]" :key="n"></b>
        <small></small>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.placeholder {
  container-type: inline-size;
  pointer-events: none;
}
.printing[aria-busy='true'] {
  position: relative;
  color: var(--ink);
  background: var(--stock);
  padding: 12% 7% 9%;
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: var(--art) center/cover;
    opacity: 0.38;
  }
  &::after {
    animation-delay: var(--delay);
  }
  .still {
    display: grid;
    place-items: center;
    aspect-ratio: 1.4;
    background:
      radial-gradient(var(--jv-rule) 1px, transparent 1.4px) 0 0/7px 7px,
      var(--stock);
    border: 2px solid var(--ink);
    box-shadow: 4px 5px var(--ink);
  }
  .lines {
    background: var(--stock);
    padding: 7%;
    margin-top: 4%;
  }
  b,
  small {
    display: block;
    background: currentColor;
    opacity: 0.23;
    width: 95%;
    height: 2.5cqw;
    margin: 3.5cqw 0;
  }
  b:first-child {
    width: 73%;
    height: 4.5cqw;
    opacity: 0.42;
  }
  b:not(:first-child):last-of-type {
    width: 54%;
  }
  small {
    width: 27%;
    height: 2cqw;
    margin-bottom: 0;
    background: var(--sign);
    opacity: 0.6;
  }
  &.bubble {
    border-radius: 49% 51% 39% 46%;
    padding: 11% 15% 16%;
    border: 2px solid currentColor;
    .lines {
      margin: 0;
      border-radius: 22%;
      padding: 10%;
    }
    b,
    small {
      margin-inline: auto;
    }
  }
  &.note {
    rotate: -2deg;
    outline: 1px solid var(--jv-rule);
    outline-offset: -6px;
    padding-block: 9%;
    .lines {
      margin: 0;
    }
  }
  &.arch {
    border-radius: 50% 50% 0 0/32% 32% 0 0;
    .still {
      aspect-ratio: 1.05;
      border-radius: 50% 50% 0 0;
    }
  }
  &.slant {
    clip-path: polygon(0 6%, 100% 0, 96% 94%, 4% 100%);
    .still {
      rotate: -3deg;
    }
  }
  &.torn {
    mask: url('@/assets/comic/rip.png') center/100% 100% no-repeat;
    .still {
      rotate: 4deg;
      aspect-ratio: 1.1;
    }
  }
  &.film {
    clip-path: polygon(0 11%, 13% 0, 100% 0, 100% 91%, 89% 100%, 0 100%);
    .still {
      aspect-ratio: 16/9;
    }
    i {
      border-left: 8cqw solid var(--sign);
      border-block: 5cqw solid transparent;
      opacity: 0.75;
    }
  }
  &.wash {
    mask: url('@/assets/comic/wash.png') center/115% 115% no-repeat;
    .still {
      aspect-ratio: 1.1;
      border-radius: 50%;
      box-shadow: none;
      border: none;
    }
  }
}
</style>
