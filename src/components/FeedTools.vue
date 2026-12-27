<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { mediaKind, shuffle } from '@/composables/useUniverse'
import type { Post } from '@/data/dailyData'

const props = defineProps<{ posts: Post[] }>()
const filter = defineModel<string>({ required: true })
const { t } = useI18n()
const counts = computed(() => {
  const totals = { all: props.posts.length, video: 0, live: 0, image: 0, text: 0 }
  for (const post of props.posts) totals[mediaKind(post)]++
  return totals
})
</script>

<template>
  <div class="filters">
    <template v-for="(count, key) in counts" :key="key">
      <button v-if="count" type="button" :aria-pressed="filter === key" @click="filter = key">
        {{ t(`comic.${key}`) }} <small>{{ count }}</small>
      </button>
    </template>
    <button type="button" class="mix" @click="shuffle">⟳ {{ t('comic.shuffle') }}</button>
  </div>
</template>

<style scoped lang="less">
.filters {
  display: flex;
  flex-wrap: wrap;
  flex: none;
  gap: 8px;
  margin: 18px 0 28px;
  button {
    cursor: pointer;
    border: 1px solid currentColor;
    border-radius: 30px;
    font: inherit;
    font-size: 0.9rem;
    padding: 8px 14px;
    background: var(--jv-card);
    color: var(--jv-copy);
    &[aria-pressed='true'] {
      background: var(--jv-copy);
      color: var(--jv-surface);
    }
    &:hover,
    &:focus-visible {
      box-shadow: 2px 3px #ff3960;
    }
    &.mix {
      margin-left: auto;
      font-weight: bold;
      background: #ffdf40;
      color: #201825;
    }
  }
  @media (max-width: 700px) {
    gap: 6px;
    button {
      padding: 8px;
      font-size: 0.8rem;
    }
    button.mix {
      margin-left: 0;
    }
  }
}
</style>
