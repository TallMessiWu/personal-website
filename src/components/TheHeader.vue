<template>
  <div class="header-container">
    <div class="header-content">
      <router-link to="/home" class="logo-container" :aria-label="t('nav.home')">
        <img
          :src="avatarSrc"
          alt=""
          width="48"
          height="48"
        />
        <PortraitGlitch :style="{ '--portrait-image': `url(${avatarSrc})` }" />
      </router-link>

      <nav class="nav-links desktop-nav" :aria-label="t('nav.menu')">
        <router-link
          v-for="page in pages"
          :key="page"
          :to="'/' + page"
          class="nav-item"
          active-class="active"
          @click="handleNavClick(page)"
          >{{ t('nav.' + page) }}</router-link
        >
        <button
          class="theme-toggle"
          type="button"
          @pointerenter="previewTheme"
          @pointerleave="previewing = false"
          @pointercancel="previewing = false"
          @click="toggleTheme"
          :aria-label="isDark ? t('theme.light') : t('theme.dark')"
          :title="isDark ? t('theme.light') : t('theme.dark')"
        >
          <el-icon class="bulb-icon" :class="{ 'is-lit': bulbLit }"><CustomBulb /></el-icon>
        </button>

        <button
          class="lang-toggle"
          type="button"
          @click="toggleLanguage"
          :aria-label="t('language.switch')"
        >
          <span class="lang-stack" :class="{ 'is-en': locale === 'en' }">
            <span class="lang-label lang-zh">中</span>
            <span class="lang-label lang-en">En</span>
          </span>
        </button>
      </nav>

      <button
        class="hamburger-btn"
        :aria-label="t('nav.menu')"
        type="button"
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
        @click="drawer?.showModal()"
      >
        <span class="bar top"></span>
        <span class="bar middle"></span>
        <span class="bar bottom"></span>
      </button>
    </div>

    <dialog
      ref="drawer"
      id="mobile-menu"
      class="mobile-nav-drawer"
      aria-labelledby="menu-title"
      @click.self="closeMobileMenu"
    >
      <div class="drawer-content">
        <div class="drawer-header">
          <h2 id="menu-title">{{ t('nav.menu') }}</h2>
          <button
            type="button"
            class="drawer-close-btn"
            autofocus
            :aria-label="t('comic.close')"
            @click="closeMobileMenu"
          >
            ×
          </button>
        </div>
        <nav :aria-label="t('nav.menu')">
          <router-link
            v-for="(page, index) in pages"
            :key="page"
            :to="'/' + page"
            class="mobile-nav-item"
            active-class="active"
            @click="handleNavClick(page)"
          >
            <span aria-hidden="true">0{{ index }}</span>
            {{ t('nav.' + page) }}
          </router-link>
        </nav>
        <div class="mobile-actions">
          <button
            class="theme-toggle"
            type="button"
            @pointerenter="previewTheme"
            @pointerleave="previewing = false"
            @pointercancel="previewing = false"
            @click="toggleTheme"
          >
            {{ isDark ? t('theme.light') : t('theme.dark') }}
            <el-icon class="bulb-icon" :class="{ 'is-lit': bulbLit }"><CustomBulb /></el-icon>
          </button>
          <button type="button" @click="toggleLanguage">
            {{ locale === 'zh' ? 'Switch to English' : '切换到中文' }}
            <b aria-hidden="true">{{ locale === 'zh' ? 'En' : '中' }}</b>
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { computed, h, nextTick, ref, onMounted, onUnmounted, watch } from 'vue'
import PortraitGlitch from './PortraitGlitch.vue'
import { motionOff } from '@/composables/useMotion'
import { useI18n } from 'vue-i18n'

const CustomBulb = {
  name: 'CustomBulb',
  render() {
    return h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        width: '1em',
        height: '1em',
      },
      [
        h('path', {
          d: 'M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7zm2.85 11.1l-.85.6V16h-4v-2.3l-.85-.6C7.93 12.37 7 11.24 7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 2.24-.93 3.37-2.15 4.1z',
        }),
      ],
    )
  },
}

const route = useRoute()
const { t, locale } = useI18n()
const pages = ['home', 'daily', 'portfolio', 'about'] as const
const drawer = ref<HTMLDialogElement>()
const desktop = window.matchMedia('(min-width: 768px)')

function closeMobileMenu() {
  drawer.value?.close()
}

function handleNavClick(page: (typeof pages)[number]) {
  // 原地点击日常和作品集仍刷新当前数据，其余导航交给 RouterLink。
  if ((page === 'daily' || page === 'portfolio') && route.path === '/' + page) {
    window.dispatchEvent(new CustomEvent('refresh-page', { detail: route.path }))
  }
  closeMobileMenu()
}

watch(() => route.fullPath, closeMobileMenu)
onMounted(() => desktop.addEventListener('change', closeMobileMenu))
onUnmounted(() => desktop.removeEventListener('change', closeMobileMenu))

// 未手动选择时跟随系统，不把系统默认值写成用户的选择。
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
const preference = ref(localStorage.getItem('user-theme'))
const isDark = ref(preference.value ? preference.value === 'dark' : systemTheme.matches)
const avatarSrc = computed(() => isDark.value ? '/junlin-camera-dark.png' : '/junlin-camera.png?v=violet')
const syncSystemTheme = () => {
  if (!preference.value) isDark.value = systemTheme.matches
}

// 悬停只预览灯泡。点击后保持新状态，直到鼠标再次移入。
const previewing = ref(false)
const bulbLit = computed(() => (previewing.value ? isDark.value : !isDark.value))
function previewTheme(event: PointerEvent) {
  previewing.value = event.pointerType === 'mouse'
}

// 浏览器只捕获当前视口；等 Vue 更新完文字和主题再获取新画面。
function withScreenGlitch(update: () => void) {
  if (motionOff.value || !document.startViewTransition) return update()
  document.startViewTransition(() => {
    update()
    return nextTick()
  })
}

function toggleTheme() {
  withScreenGlitch(() => {
    previewing.value = false
    isDark.value = !isDark.value
    preference.value = isDark.value ? 'dark' : 'light'
    localStorage.setItem('user-theme', preference.value)
  })
}
watch(
  isDark,
  (dark) => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    const icon = document.querySelector<HTMLLinkElement>('#site-icon')
    if (icon) icon.href = dark ? '/favicon-dark.ico' : '/favicon.ico?v=violet'
  },
  { immediate: true },
)

function toggleLanguage() {
  withScreenGlitch(() => {
    locale.value = locale.value === 'zh' ? 'en' : 'zh'
    localStorage.setItem('user-locale', locale.value)
  })
}

// Update browser title when locale changes
watch(
  locale,
  () => {
    document.title = t('app.title')
  },
  { immediate: true },
)

onMounted(() => systemTheme.addEventListener('change', syncSystemTheme))
onUnmounted(() => systemTheme.removeEventListener('change', syncSystemTheme))
</script>

<style scoped lang="less">
.header-container {
  --ink: #171326;
  --yellow: #ffe12b;
  --trim: #ff4168;
  --spring: cubic-bezier(0.2, 1.55, 0.35, 1);
  width: 100%;
  height: 60px;
  color: var(--jv-copy);
  background: var(--jv-surface);
  border-bottom: 3px solid var(--ink);

  html[data-theme='dark'] & {
    --trim: #65efde;
    border-bottom-color: #4a405e;
  }

  // 网点从头像一侧渐隐，不影响中英文导航的对比度。
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(var(--jv-rule) 0.8px, transparent 1px) 0 0 / 6px 6px;
    mask-image: linear-gradient(105deg, black, transparent 46%);
    pointer-events: none;
  }
  display: flex;
  justify-content: center;
  position: sticky;
  top: 0;
  z-index: 1000;
  transition:
    background-color 0.25s ease,
    color 0.25s ease;
  :is(a, button):focus-visible {
    outline: 3px solid var(--jv-accent);
    outline-offset: 3px;
  }
}

.header-content {
  width: 100%;
  max-width: 1200px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
}

.logo-container {
  position: relative;
  display: inline-flex;
  flex: none;
  isolation: isolate;
  &::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 2px -6px 1px;
    background: var(--yellow);
    clip-path: polygon(
      0 47%,
      23% 39%,
      10% 5%,
      41% 25%,
      59% 0,
      66% 25%,
      95% 14%,
      79% 42%,
      100% 64%,
      75% 68%,
      77% 98%,
      49% 78%,
      26% 100%,
      20% 73%
    );
    transform: scale(0.7);
    transition: transform 0.24s var(--spring);
  }
  img {
    filter: drop-shadow(1px 1px #fff5dc);
    transition: transform 0.24s var(--spring);
  }
  .fracture {
    inset: 0;
    transform: translateY(-2px) rotate(-7deg);
  }
  &:is(:hover, :focus-visible, :active) {
    --glitch-display: block;
  }
  &:is(:hover, :focus-visible) {
    &::before {
      transform: scale(1.12) rotate(9deg);
    }
    img {
      transform: translateY(-2px) rotate(-7deg);
    }
  }
  &:active img {
    transform: scale(0.92);
  }
}

.nav-links {
  display: flex;
  align-items: center;
  gap: clamp(8px, 1.1vw, 20px);
}

.nav-item,
.mobile-nav-item,
.drawer-header h2 {
  font-family: var(--font-chapter);
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.035em;
}

.nav-item {
  --swatch: var(--yellow);
  --tilt: -4deg;
  display: grid;
  place-items: center;
  position: relative;
  isolation: isolate;
  min-height: 42px;
  padding: 0 16px;
  white-space: nowrap;
  color: inherit;
  text-decoration: none;
  transition: color 0.14s;

  &[href='/daily'] {
    --swatch: #87e8ed;
    --tilt: 4deg;
  }
  &[href='/portfolio'] {
    --swatch: #ff89ac;
  }
  &[href='/about'] {
    --swatch: #cbf958;
    --tilt: 4deg;
  }

  &::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 4px 0;
    border: 2px solid var(--ink);
    background: var(--swatch);
    box-shadow: 3px 3px var(--ink);
    opacity: 0;
    transform: scale(0.8, 0.45) skew(-8deg);
    transition:
      transform 0.22s var(--spring),
      opacity 0.14s;
  }
  &:is(.active, :focus-visible) {
    color: var(--ink);
    &::before {
      opacity: 1;
      transform: rotate(var(--tilt)) skew(-6deg);
    }
  }
  &.active::before {
    background: var(--yellow);
    box-shadow: 3px 3px var(--trim);
  }
  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: var(--ink);
      &::before {
        opacity: 1;
        transform: translateY(-2px) rotate(var(--tilt)) skew(-6deg) scale(1.05);
      }
    }
  }
  &:active {
    color: var(--ink);
    &::before {
      opacity: 1;
      transform: translate(2px, 2px) skew(-6deg);
      box-shadow: none;
    }
  }
}

.theme-toggle {
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  min-height: 40px;
  font: inherit;
  background: transparent;
  border: 0;
  padding: 8px;
  border-radius: 50%;
  transition: transform 0.15s ease;
  color: var(--jv-copy);
  &:active {
    transform: scale(0.92);
  }

  .bulb-icon {
    font-size: 1.3rem;
    transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);

    // 在暖色纸张上补足原版灯泡的光晕，避免被背景色吃掉。
    &::before {
      content: '';
      position: absolute;
      inset: -0.68em;
      z-index: -1;
      pointer-events: none;
      background: radial-gradient(circle, #fffde1 5%, #ffdd5580 32%, #ffb14238 52%, transparent 72%);
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    &.is-lit {
      color: #ffb142;
      filter: drop-shadow(0 0 8px #ffb142);
      transform: scale(1.1);

      &::before {
        opacity: 1;
      }
    }
  }
}
.lang-toggle {
  background: var(--jv-card);
  color: var(--jv-copy);
  border: 2px solid var(--jv-copy);
  box-shadow: 2px 2px var(--jv-copy);
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 6px 9px;
  transform: rotate(2deg);
  transition:
    transform 0.2s var(--spring),
    box-shadow 0.2s;

  &:is(:hover, :focus-visible) {
    transform: translateY(-2px) rotate(-4deg);
    box-shadow: 3px 3px var(--trim);
  }
  &:active {
    transform: translate(2px, 2px);
    box-shadow: none;
  }
}

.lang-stack {
  display: flex;
  flex-direction: row;
  align-items: center;
  position: relative;
  height: 22px;
  width: 36px;

  .lang-label {
    font-weight: 700;
    user-select: none;
    transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    line-height: 1;
  }

  .lang-zh,
  &.is-en .lang-en {
    left: 0;
    color: var(--jv-accent);
    font-size: 0.9rem;
    opacity: 1;
  }

  .lang-en,
  &.is-en .lang-zh {
    left: 21px;
    color: var(--jv-copy);
    font-size: 0.75rem;
    opacity: 0.75;
  }
}

.hamburger-btn {
  display: none;
  cursor: pointer;
  width: 44px;
  height: 38px;
  border: 2px solid var(--ink);
  box-shadow: 3px 3px var(--trim);
  background: var(--yellow);
  rotate: -4deg;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 4px;
  transition:
    transform 0.2s var(--spring),
    box-shadow 0.2s;

  .bar {
    width: 22px;
    height: 3px;
    transform: skew(-18deg);
    background: var(--ink);
  }
  .middle {
    translate: 2px 0;
  }
  &:active {
    transform: translate(2px, 2px);
    box-shadow: none;
  }
}

.mobile-nav-drawer {
  position: fixed;
  inset: 0 0 0 auto;
  width: min(87vw, 370px);
  height: 100%;
  max-height: 100dvh;
  max-width: none;
  margin: 0;
  padding: 0;
  border: 0;
  border-left: 4px solid #161325;
  background: var(--jv-surface);
  color: var(--jv-copy);
  overscroll-behavior: contain;

  &::backdrop {
    background: #100c20a8;
  }
  &[open] {
    animation: slide-in 0.26s ease-out;
  }
}
@keyframes slide-in {
  from {
    transform: translateX(100%);
  }
}
.drawer-content {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 30px;
  padding: max(24px, env(safe-area-inset-top)) 22px max(24px, env(safe-area-inset-bottom));
  background: radial-gradient(var(--jv-rule) 0.45px, transparent 1px) 0 0 / 10px 10px;
  nav {
    display: grid;
    gap: 15px;
  }
  &::after {
    content: '';
    flex: 1;
    margin: 0 -22px calc(-1 * max(24px, env(safe-area-inset-bottom)));
    background: url('@/assets/comic/comic.webp') center bottom / cover;
    clip-path: polygon(0 18%, 100% 0, 100% 100%, 0 100%);
  }
  button {
    cursor: pointer;
    color: inherit;
    background: none;
    font: inherit;
    border: 0;
  }
}
.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  h2 {
    background: #151325;
    color: #ffdf32;
    font-size: 1.5rem;
    rotate: -4deg;
    padding: 3px 15px;
    box-shadow: 4px 4px #ff4764;
  }
  .drawer-close-btn {
    font: 2rem/1 sans-serif;
    width: 44px;
    height: 44px;
  }
}
.mobile-nav-item {
  transition:
    transform 0.2s var(--spring),
    box-shadow 0.2s;
  &:is(:hover, :focus-visible) {
    transform: translateX(-4px);
  }
  &:active {
    transform: translate(2px, 2px);
    box-shadow: none;
  }
  --scene: url('@/assets/comic/burst.webp');
  background: #191522;
  border: 3px solid #171422;
  display: flex;
  align-items: center;
  gap: 12px;
  isolation: isolate;
  position: relative;
  padding: 16px 12px;
  min-height: clamp(62px, 10svh, 96px);
  font-size: 1.38rem;
  color: #fff3dc;
  text-decoration: none;
  box-shadow: 4px 4px #171422;
  &[href='/daily'] {
    --scene: url('@/assets/comic/wc.webp');
  }
  &[href='/portfolio'] {
    --scene: url('@/assets/comic/mandala.webp');
  }
  &[href='/about'] {
    --scene: url('@/assets/comic/news.webp');
  }
  &::before {
    content: '';
    position: absolute;
    inset: 0 0 0 53%;
    background: var(--scene) center / cover;
    z-index: -1;
    clip-path: polygon(22% 0, 100% 0, 100% 100%, 0 100%);
  }
  span {
    font: 700 1rem var(--font-archive);
  }
  &.active {
    background: #ffe02d;
    color: #171422;
    rotate: -2deg;
    box-shadow: 4px 5px #ff4466;
  }
  &:focus-visible {
    outline: 3px solid var(--jv-accent);
    outline-offset: 4px;
  }
}
.mobile-actions {
  button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    border-radius: 0;
    border-top: 1px solid var(--jv-rule);
    padding: 13px 8px;
    font-weight: 700;
  }
}

@media (max-width: 767px) {
  .nav-links {
    display: none;
  }

  .hamburger-btn {
    display: flex;
  }
}
</style>
