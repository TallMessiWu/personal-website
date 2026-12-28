<template>
  <router-view v-slot="{ Component }">
    <transition name="page" mode="out-in">
      <component :is="Component" />
    </transition>
  </router-view>

  <!-- 回到顶部按钮 -->
  <transition name="back-to-top">
    <button
      v-show="showBackToTop"
      class="back-to-top-btn"
      @click="scrollToTop"
      :aria-label="t('common.backToTop')"
    >
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="currentColor">
        <path d="M2 16 17 2l13 14-9-1-1 12-10 2 1-14Z" />
        <path d="m4 20 3-1-1 6-2 1zm20-1 3 1-1 8-2-1z" />
      </svg>
    </button>
  </transition>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";

import { useI18n } from "vue-i18n";

const { t } = useI18n();
const showBackToTop = ref(false);

const handleScroll = () => {
  showBackToTop.value = window.scrollY > 300;
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
};

onMounted(() => {
  window.addEventListener("scroll", handleScroll);
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped>
.back-to-top-btn {
  position: fixed;
  bottom: 32px;
  right: 32px;
  z-index: 9999;
  --ink: #171326;
  width: 48px;
  height: 48px;
  padding: 0;
  display: grid;
  place-items: center;
  border: 3px solid var(--ink);
  border-radius: 5px 9px 4px 7px;
  background: radial-gradient(#17132626 1px, transparent 1.2px) 0 0 / 5px 5px #ffe12b;
  color: var(--ink);
  box-shadow: 0 0 0 2px #fff7df, 4px 5px 0 1px var(--ink);
  rotate: -6deg;
  cursor: pointer;
  transition: transform 150ms ease, rotate 150ms ease;
}

.back-to-top-btn:focus-visible {
  outline: 3px solid #ff4477;
  outline-offset: 5px;
}

@media (hover: hover) {
  .back-to-top-btn:hover {
    rotate: 0deg;
    transform: translateY(-3px);
  }
}

.back-to-top-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 0 0 0 2px #fff7df, 2px 3px 0 1px var(--ink);
}

.back-to-top-enter-active,
.back-to-top-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.back-to-top-enter-from,
.back-to-top-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

@media (max-width: 767px) {
  .back-to-top-btn {
    bottom: 20px;
    right: 20px;
    width: 44px;
    height: 44px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .back-to-top-btn {
    transition: none;
  }
}
</style>

<style>
/* Global style to force hide back-to-top when any modal/expanded card is open */
body.modal-open, body:has(.collection-details), body:has(dialog[open]) {
  overflow: hidden !important;
}

body.modal-open .back-to-top-btn, body:has(.collection-details) .back-to-top-btn {
  opacity: 0 !important;
  pointer-events: none !important;
  transform: translateY(12px) !important;
}
</style>
