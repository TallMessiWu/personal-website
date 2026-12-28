<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch, watchEffect } from 'vue'
import PortraitGlitch from './PortraitGlitch.vue'
import { useI18n } from 'vue-i18n'
import { motionOff } from '@/composables/useMotion'

const { t } = useI18n()
const intro = ref(false)
const meow = ref(false)
const glitch = ref(false)
let timer: ReturnType<typeof setTimeout>

onMounted(() => {
  if (!motionOff.value && !sessionStorage.getItem('cover-seen')) {
    intro.value = true
    sessionStorage.setItem('cover-seen', '1')
  }
})
watch(motionOff, (off) => {
  if (off) intro.value = false
})
onUnmounted(() => clearTimeout(timer))

watchEffect((onCleanup) => {
  if (motionOff.value || intro.value) {
    glitch.value = false
    return
  }
  const delay = glitch.value ? 450 : 6000 + Math.random() * 6000
  const timeout = setTimeout(() => {
    glitch.value = !glitch.value
  }, delay)
  onCleanup(() => clearTimeout(timeout))
})

function parallax(event: PointerEvent) {
  if (motionOff.value || event.pointerType !== 'mouse') return
  const hero = event.currentTarget as HTMLElement
  const bounds = hero.getBoundingClientRect()
  hero.style.setProperty('--x', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 20}px`)
  hero.style.setProperty('--y', `${((event.clientY - bounds.top) / bounds.height - 0.5) * 14}px`)
}
function greet() {
  clearTimeout(timer)
  meow.value = true
  timer = setTimeout(() => {
    meow.value = false
  }, 1500)
}
</script>

<template>
  <section id="spread">
    <div class="hero" :class="{ intro }" @pointermove="parallax">
      <div class="sky"></div>
      <div class="logo">
        <img src="@/assets/comic/mast.webp" alt="JUNLINVERSE" />
        <PortraitGlitch />
      </div>
      <div class="figure">
        <img src="@/assets/comic/ink.webp" alt="" />
        <img
          src="@/assets/comic/real.webp"
          class="face"
          :alt="t('about.profile.name')"
          @animationend="intro = false"
        />
        <PortraitGlitch v-if="glitch" />
        <router-link class="lens" to="/portfolio" :aria-label="t('nav.portfolio')">＋</router-link>
      </div>
      <div class="identity">
        <small>{{ t('home.console.hello') }}</small>
        <h1>
          {{ t('home.hero.title_prefix') }} {{ t('home.hero.developer') }} &amp;
          {{ t('home.hero.content_creator_prefix') }} {{ t('home.hero.content_creator_highlight') }}
        </h1>
        <a href="#work">{{ t('comic.work') }} ↓</a>
      </div>
      <button id="cat" type="button" aria-label="Meow!" @click="greet">
        <img src="@/assets/comic/cat.webp" alt="" /><span v-if="meow">MEOW!</span>
      </button>
      <span class="snap" aria-hidden="true">SNAP!</span>

    </div>
    <router-link class="strip live" to="/daily">
      <img src="@/assets/comic/wc.webp" alt="" /><span>01　{{ t('nav.daily') }} ↗</span>
    </router-link>
    <router-link class="strip lp" to="/portfolio">
      <div class="volumes" aria-hidden="true"><i></i><i></i><i></i></div>
      <span>02　{{ t('nav.portfolio') }} ↗</span>
    </router-link>
    <router-link class="strip punk" to="/about">
      <img src="@/assets/comic/cut.webp" alt="" />
      <PortraitGlitch />
      <span>03　{{ t('nav.about') }} ↗</span>
    </router-link>
  </section>
</template>

<style scoped src="../styles/cover.css"></style>
