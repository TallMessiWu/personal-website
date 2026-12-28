<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useHead } from '@vueuse/head'

const { t } = useI18n()
useHead({
  title: computed(() => `404 · ${t('notFound.title')} | ${t('app.title')}`),
  meta: [{ name: 'robots', content: 'noindex' }],
})
</script>

<template>
  <section class="lost">
    <h1>
      <span class="signal">404</span>
      <span class="caption">{{ t('notFound.title') }}</span>
    </h1>
    <p>{{ t('notFound.message') }}</p>
    <router-link to="/home"><span aria-hidden="true">←</span> {{ t('notFound.home') }}</router-link>
  </section>
</template>

<style scoped lang="less">
.lost {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: calc(100svh - 60px);
  padding: 5rem 1rem 4rem;
  display: grid;
  place-content: center;
  justify-items: center;
  color: var(--jv-copy);
  text-align: center;
  background: var(--jv-surface) url('@/assets/comic/grain.webp');
  background-blend-mode: soft-light;
  &::before,
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
  }
  &::before {
    background: #171329 url('@/assets/comic/glitch.webp') center / 36rem auto;
    clip-path: polygon(0 27%, 24% 34%, 21% 28%, 100% 3%, 100% 53%, 76% 56%, 80% 64%, 0 76%);
  }
  &::after {
    background: url('@/assets/comic/burst.webp') center / cover;
    clip-path: polygon(0 29%, 53% 43%, 100% 21%, 100% 43%, 34% 55%, 38% 61%, 0 68%);
  }
  h1 {
    position: relative;
    margin: 0;
    rotate: -6deg;
    filter: drop-shadow(6px 8px #111022);
    &::after {
      content: '';
      position: absolute;
      width: 30%;
      aspect-ratio: 1;
      right: -12%;
      top: -12%;
      rotate: 19deg;
      background: url('@/assets/comic/cat.webp') center / contain no-repeat;
    }
  }
  p {
    margin: 3rem 0 1.4rem;
    padding: 0.4em 0.8em;
    background: var(--jv-surface);
    font-weight: 700;
    text-wrap: balance;
  }
  a {
    background: #ddff35;
    color: #141025;
    border: 3px solid #141025;
    box-shadow: 5px 5px #ff2471;
    padding: 0.5em 1.1em;
    font: 1.2rem var(--font-chapter);
    text-decoration: none;
    text-transform: uppercase;
    rotate: -2deg;
    &:is(:hover, :focus-visible) {
      box-shadow: -5px 4px #13dbff, 5px -4px #ff2471;
      rotate: 1deg;
    }
  }
}
.signal {
  display: block;
  font: clamp(8rem, min(31vw, 36svh), 20rem) / 1 var(--font-comic);
  color: #ffea26;
  -webkit-text-stroke: 0.035em #141026;
  text-shadow: -0.04em 0 #36faff, 0.04em 0 #ff2879;
  @media (prefers-reduced-motion: no-preference) {
    animation: lost-signal 5.4s steps(1) infinite;
  }
}
.caption {
  display: block;
  position: relative;
  background: #19132c;
  color: #fff4d6;
  font: clamp(1.5rem, 3vw, 3rem) / 1.3 var(--font-chapter);
  text-transform: uppercase;
  padding: 0.1em 0.7em;
  rotate: 3deg;
}
@keyframes lost-signal {
  35%, 38% { transform: translateX(-3%) skewX(7deg); text-shadow: 0.12em 0 #ff2879, -0.1em 0 #36faff; }
  36%, 40% { transform: translateX(2%); filter: hue-rotate(115deg); }
  42% { transform: none; filter: none; }
}
@media (max-width: 600px) {
  .lost::before {
    clip-path: polygon(0 8%, 100% 23%, 100% 49%, 0 65%);
  }
  .lost::after {
    clip-path: polygon(0 29%, 100% 16%, 100% 54%, 0 42%);
  }
  .signal { font-size: 37vw; }
}
</style>
