<script setup lang="ts">
import { worlds } from '@/composables/useUniverse'

defineProps<{ index: number }>()
</script>

<template>
  <div class="book-draft" :data-world="worlds[index % worlds.length]" aria-hidden="true" inert>
    <div aria-busy="true" class="printing" :style="{ '--delay': `${(index % 4) * 120}ms` }">
      <div class="binding"></div>
      <div class="cover-art"></div>
      <div class="caption"></div>
    </div>
    <div class="date"></div>
  </div>
</template>

<style scoped lang="less">
.book-draft {
  min-width: 0;
  color: var(--ink);
}
.printing[aria-busy='true'] {
  position: relative;
  aspect-ratio: 7/10;
  background: var(--stock);
  rotate: -2deg;
  box-shadow:
    2px 2px #151325,
    4px 4px #ffeacb,
    6px 6px #171425,
    12px 16px 22px #16132444;
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--art) center/cover;
    opacity: 0.44;
  }
  &::after {
    animation-delay: var(--delay);
  }
}
.book-draft:nth-child(even) .printing {
  rotate: 2deg;
}
.binding {
  position: absolute;
  inset: 0;
  border-block: solid #171320;
  border-block-width: 7cqw;
  background: linear-gradient(90deg, #130f2155, transparent 3%, #fff6 4%, transparent 6%);
}
.cover-art {
  position: absolute;
  inset: 14% 8% 22%;
  background: repeating-linear-gradient(120deg, transparent 0 7px, var(--jv-rule) 7px 8px), var(--stock);
  border: 2px solid;
  opacity: 0.78;
}
[data-world='wc'] .cover-art,
[data-world='drip'] .cover-art {
  mask: url('@/assets/comic/wash.png') center/100% 100% no-repeat;
}
[data-world='comic'] .cover-art,
[data-world='pop'] .cover-art {
  clip-path: polygon(0 9%, 100% 0, 92% 100%, 0 90%);
}
[data-world='mandala'] .cover-art {
  border-radius: 50% 50% 0 0;
}
[data-world='zine'] .cover-art {
  rotate: 6deg;
  mask: url('@/assets/comic/rip.png') center/100% 100% no-repeat;
}
.caption {
  position: absolute;
  inset: 65% 8% 15%;
  background: var(--stock);
  border: 2px solid;
  rotate: -4deg;
  &::before {
    content: '';
    position: absolute;
    inset: 25% 16% 28% 8%;
    background: currentColor;
    opacity: 0.35;
  }
}
.date {
  height: 10px;
  width: 35%;
  background: var(--jv-rule);
  margin-top: 1.5rem;
}
.book-draft {
  container-type: inline-size;
}
</style>
