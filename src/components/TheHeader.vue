<template>
  <div class="header-container">
    <div class="header-content">
      <router-link to="/home" class="logo-container" :aria-label="t('nav.home')">
        <img
          :src="isDark ? '/junlin-camera-dark.png' : '/junlin-camera.png?v=violet'"
          alt=""
          width="48"
          height="48"
        />
      </router-link>

      <!-- Navigation (Desktop) -->
      <nav class="nav-links desktop-nav">
        <router-link to="/home" class="nav-item" active-class="active">{{ t('nav.home') }}</router-link>
        <a
          href="/daily"
          class="nav-item"
          :class="{ active: route.path === '/daily' }"
          @click.prevent="handleNavClick('/daily')"
          >{{ t('nav.daily') }}</a
        >
        <a
          href="/portfolio"
          class="nav-item"
          :class="{ active: route.path === '/portfolio' }"
          @click.prevent="handleNavClick('/portfolio')"
          >{{ t('nav.portfolio') }}</a
        >
        <router-link to="/about" class="nav-item" active-class="active">{{
          t('nav.about')
        }}</router-link>
        <button
          class="theme-toggle"
          type="button"
          @click="toggleTheme"
          :aria-label="isDark ? t('theme.light') : t('theme.dark')"
          :title="isDark ? t('theme.light') : t('theme.dark')"
        >
          <el-icon class="bulb-icon" :class="{ 'is-lit': !isDark }"><CustomBulb /></el-icon>
        </button>

        <!-- Language Switcher (Toggle) -->
        <div class="lang-toggle" @click="toggleLanguage" :title="t('language.switch')">
          <div class="lang-stack" :class="{ 'is-en': locale === 'en' }">
            <span class="lang-label lang-zh">中</span>
            <span class="lang-label lang-en">En</span>
          </div>
        </div>
      </nav>

      <button
        class="hamburger-btn"
        :aria-label="t('nav.menu')"
        :aria-expanded="isMobileMenuOpen"
        @click="toggleMobileMenu"
      >
        <span class="bar top"></span>
        <span class="bar middle"></span>
        <span class="bar bottom"></span>
      </button>
    </div>

    <!-- Mobile Menu (Teleported to body to avoid z-index/positioning issues) -->
    <Teleport to="body">
      <transition name="fade">
        <div v-if="isMobileMenuOpen" class="mobile-nav-overlay" @click="closeMobileMenu"></div>
      </transition>

      <transition name="slide-right">
        <div v-if="isMobileMenuOpen" class="mobile-nav-drawer">
          <div class="drawer-header">
            <span class="drawer-title text-code">&lt;{{ t('nav.menu') }} /&gt;</span>
            <div class="drawer-close-btn" @click="closeMobileMenu">
              <span class="bar top"></span>
              <span class="bar bottom"></span>
            </div>
          </div>
          <div class="drawer-content">
            <router-link to="/home" class="mobile-nav-item" active-class="active">{{
              t('nav.home')
            }}</router-link>
            <a
              href="/daily"
              class="mobile-nav-item"
              :class="{ active: route.path === '/daily' }"
              @click.prevent="handleNavClick('/daily')"
              >{{ t('nav.daily') }}</a
            >
            <a
              href="/portfolio"
              class="mobile-nav-item"
              :class="{ active: route.path === '/portfolio' }"
              @click.prevent="handleNavClick('/portfolio')"
              >{{ t('nav.portfolio') }}</a
            >
            <router-link to="/about" class="mobile-nav-item" active-class="active">{{
              t('nav.about')
            }}</router-link>

            <div class="divider"></div>

            <div class="mobile-actions">
              <button class="action-item theme-toggle" type="button" @click="toggleTheme">
                <span>{{ isDark ? t('theme.light') : t('theme.dark') }}</span>
                <el-icon class="bulb-icon" :class="{ 'is-lit': !isDark }"><CustomBulb /></el-icon>
              </button>
              <div class="action-item" @click="toggleLanguage">
                <span>{{ locale === 'zh' ? 'Switch to English' : '切换到中文' }}</span>
                <div class="lang-stack mobile" :class="{ 'is-en': locale === 'en' }">
                  <span class="lang-label lang-zh">中</span>
                  <span class="lang-label lang-en">En</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { h, ref, onMounted, onUnmounted, watch } from 'vue'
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

const router = useRouter()
const route = useRoute()
const { t, locale } = useI18n()

// 处理日常/作品集导航点击：若已在目标页面则触发刷新事件，否则正常跳转
const handleNavClick = (path: string) => {
  if (route.path === path) {
    window.dispatchEvent(new CustomEvent('refresh-page', { detail: path }))
  } else {
    router.push(path)
  }
  closeMobileMenu()
}

const isMobileMenuOpen = ref(false)

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
  if (isMobileMenuOpen.value) {
    document.body.style.overflow = 'hidden' // Prevent background scrolling
  } else {
    document.body.style.overflow = ''
  }
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
  document.body.style.overflow = ''
}

// Close menu when route changes
watch(
  () => router.currentRoute.value.fullPath,
  () => {
    closeMobileMenu()
  },
)

// 未手动选择时跟随系统，不把系统默认值写成用户的选择。
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
const preference = ref(localStorage.getItem('user-theme'))
const isDark = ref(preference.value ? preference.value === 'dark' : systemTheme.matches)
const syncSystemTheme = () => {
  if (!preference.value) isDark.value = systemTheme.matches
}
const toggleTheme = () => {
  isDark.value = !isDark.value
  preference.value = isDark.value ? 'dark' : 'light'
  localStorage.setItem('user-theme', preference.value)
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

const toggleLanguage = () => {
  locale.value = locale.value === 'zh' ? 'en' : 'zh'
  localStorage.setItem('user-locale', locale.value)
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
  width: 100%;
  height: 60px; /* Reduced height slightly for a sleeker look */
  background: var(--jv-surface);
  --color-text-primary: var(--jv-copy);
  --color-text-secondary: var(--jv-copy);
  --color-accent-primary: var(--jv-accent);
  --color-text-muted: var(--jv-copy);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  justify-content: center;
  position: sticky;
  top: 0;
  z-index: 1000;
  transition: all 0.3s ease;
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
  display: inline-flex;
  flex: none;
  align-items: center;
  filter: drop-shadow(1px 1px #fff5dc);

  &:focus-visible {
    outline: 2px solid #ffdf35;
    outline-offset: 2px;
  }
}
.hamburger-btn {
  font: inherit;
  background: none;
  border: 0;
  color: inherit;
  cursor: pointer;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: clamp(10px, 2vw, 32px);

  .nav-item {
    font-size: 0.95rem;
    color: var(--color-text-secondary);
    position: relative;
    padding: 6px 0;
    font-family: var(--font-family-base);
    font-weight: 500;
    transition: color 0.2s ease;

    /* Indicator line (like active tab in VSCode) */
    &::after {
      content: '';
      position: absolute;
      bottom: -18px; /* Push to bottom of header */
      left: 0;
      width: 100%;
      height: 2px;
      background-color: var(--color-accent-primary);
      transform: scaleX(0);
      opacity: 0;
      transition:
        transform 0.2s ease,
        opacity 0.2s ease;
    }

    &:hover {
      color: var(--color-text-primary);
      text-decoration: none;

      &::after {
        transform: scaleX(1);
        opacity: 0.4;
      }
    }

    &.active {
      color: var(--color-text-primary);

      &::after {
        transform: scaleX(1);
        opacity: 1;
      }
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
  transition: all 0.3s ease;
  color: var(--color-text-secondary);

  &:hover {
    background-color: var(--color-surface-hover);
    color: var(--color-text-primary);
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
  margin-left: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px 6px;
  border-radius: 6px;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: var(--color-surface-hover);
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

  /* Default: zh active (left, blue), en inactive (right, gray) */
  .lang-zh {
    left: 1px;
    color: var(--color-accent-primary);
    font-size: 0.85rem;
  }

  .lang-en {
    left: 20px;
    color: var(--color-text-muted, #888);
    font-size: 0.72rem;
    opacity: 0.45;
  }

  /* English active: en left blue, zh right gray */
  &.is-en {
    .lang-zh {
      left: 22px;
      color: var(--color-text-muted, #888);
      font-size: 0.72rem;
      opacity: 0.45;
    }

    .lang-en {
      left: 1px;
      color: var(--color-accent-primary);
      font-size: 0.85rem;
      opacity: 1;
    }
  }
}

.hamburger-btn {
  display: none;
  cursor: pointer;
  width: 40px;
  height: 40px;
  border-radius: 4px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 5px;
  transition: all 0.2s ease;

  .bar {
    display: block;
    width: 22px;
    height: 2px;
    background-color: var(--color-accent-primary); /* Theme Blue */
    border-radius: 3px;
    transition: all 0.3s ease;
  }

  &:hover {
    background-color: var(--color-surface-hover);

    .bar {
      background-color: var(--color-text-primary); /* Darker on hover */
    }
  }

  &:active {
    transform: scale(0.95);
  }
}

/* Close Button in Drawer */
.drawer-close-btn {
  cursor: pointer;
  width: 28px; /* Slightly smaller container */
  height: 28px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  border-radius: 4px;
  transition: all 0.3s ease;
  color: var(--color-text-secondary); /* Base color */

  .bar {
    position: absolute;
    display: block;
    width: 18px; /* Smaller X */
    height: 2px; /* Thinner */
    background-color: currentColor;
    border-radius: 3px;
    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.5, 1);
  }

  .bar.top {
    transform: rotate(45deg);
  }

  .bar.bottom {
    transform: rotate(-45deg);
  }

  &:hover {
    background-color: var(--color-surface-hover);
    color: var(--color-text-primary); /* Darker on hover */
    transform: rotate(90deg); /* Rotate effect on hover */
  }

  &:active {
    transform: rotate(90deg) scale(0.75); /* Distinct click squeeze */
    transition-duration: 0.1s;
  }
}

/* Mobile Menu Overlay */
.mobile-nav-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: 2000;
}

/* Mobile Menu Drawer */
.mobile-nav-drawer {
  position: fixed;
  top: 0;
  right: 0;
  width: 280px;
  height: 100vh;
  background-color: var(--color-surface);
  border-left: 1px solid var(--color-border);
  z-index: 2001;
  display: flex;
  flex-direction: column;
  box-shadow: -5px 0 30px rgba(0, 0, 0, 0.3);

  .drawer-header {
    height: 60px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;
    border-bottom: 1px solid var(--color-border);

    .drawer-title {
      font-size: 1.1rem;
      color: var(--color-accent-primary);
      font-weight: 600;
    }

    .close-btn {
      cursor: pointer;
      color: var(--color-text-secondary);
      padding: 4px;
      transition: color 0.2s;

      &:hover {
        color: var(--color-text-primary);
      }
    }
  }

  .drawer-content {
    flex: 1;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 15px;

    .mobile-nav-item {
      font-size: 1.1rem;
      color: var(--color-text-primary);
      padding: 12px 16px;
      border-radius: 6px;
      transition: background-color 0.2s;
      font-weight: 500;

      &:hover,
      &.active {
        background-color: var(--color-surface-hover);
        color: var(--color-accent-primary);
      }
    }

    .divider {
      height: 1px;
      background-color: var(--color-border);
      margin: 10px 0;
    }

    .mobile-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;

      .action-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        border-radius: 6px;
        cursor: pointer;
        color: var(--color-text-secondary);
        transition: all 0.2s;

        &:hover {
          background-color: var(--color-surface-hover);
          color: var(--color-text-primary);
        }

        .el-icon {
          font-size: 1.2rem;
        }
      }
    }
  }
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.5, 1);
}

.slide-right-enter-from,
.slide-right-leave-to {
  transform: translateX(100%);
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
