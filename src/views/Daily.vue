

<template>
  <div class="daily-page">
    <div class="page-header">
      <div class="title-row">
        <h1 class="page-title">{{ t('daily.title') }} <span class="highlight">{{ t('daily.highlight') }}</span></h1>
        <button v-if="!isLoading && posts.length" type="button" class="shuffle" @click="shuffle">
          ⟳ {{ t('comic.shuffle') }}
        </button>
      </div>
      <p class="subtitle">{{ t('daily.subtitle') }}</p>
    </div>

    <!-- 刷新时的 Loading Bar (撑开式) -->
    <transition name="expand">
      <div v-if="isRefreshing" class="refresh-load-bar">
        <div class="refresh-spinner"></div>
      </div>
    </transition>

    <ComicFeed v-if="showSkeleton || !isLoading" :loading="showSkeleton" :posts="visiblePosts" :styles="prints" @open="openPost" />

    <!-- Load More Trigger (Sentinel) -->
    <div ref="loadTrigger" class="load-trigger" v-show="!isLoading">
      <div v-if="hasMore" class="loading-spinner">
        <span>{{ t('common.loading') }}</span>
      </div>
      <div v-else class="end-message">
        <span>·</span>
      </div>
    </div>

    <!-- Details Modal Overlay -->
    <transition name="modal-fade">
      <div v-if="activePost" class="modal-overlay" :class="{ 'is-closing': isClosing }" @click.self="closePost">
        <div class="modal-wrapper" :style="modalStyle">
           <button class="close-btn" :aria-label="t('comic.close')" @click="closePost">
            <el-icon><Close /></el-icon>
          </button>
          <div class="modal-content">
             <daily-card :post="activePost" :data-world="prints.get(activePost._id)?.world" />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { useHead } from '@vueuse/head';
import DailyCard from '@/components/DailyCard.vue';
import ComicFeed from '@/components/ComicFeed.vue';
import { mediaKind, shuffle, useUniverse } from '@/composables/useUniverse';

import { Close } from '@element-plus/icons-vue';
import { ref, onMounted, onUnmounted, nextTick, computed, type CSSProperties } from 'vue';
import { useI18n } from 'vue-i18n';
import { useBackClose } from '@/composables/useBackClose';

const { t } = useI18n();

useHead({
  title: computed(() => `${t('nav.daily')} | ${t('app.title')}`),
  meta: [
    {
      name: 'description',
      content: 'Glimpses into my daily life, thoughts, and random musings.'
    }
  ]
})

import { fetchPostsFromCloud, type Post } from '@/data/dailyData';

const posts = ref<Post[]>([]);
const isLoading = ref(true);
const isRefreshing = ref(false);
const showSkeleton = ref(false);
let skeletonTimer: ReturnType<typeof setTimeout> | null = null;

// Lazy Loading State
const page = ref(1);
const pageSize = 12; // Load 12 posts per batch
const loadTrigger = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null;

// Sort posts: Pinned first, then by Date descending
const sortedPosts = computed(() => {
  return [...posts.value].sort((a, b) => {
    // 1. Pinned status (pinned comes first)
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;

    // 2. Date descending (newest first)
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
});

const prints = useUniverse(() => 'daily', sortedPosts, post => mediaKind(post) === 'text');
const visiblePosts = computed(() => sortedPosts.value.slice(0, page.value * pageSize));
const hasMore = computed(() => visiblePosts.value.length < sortedPosts.value.length);

const loadMore = () => {
  if (hasMore.value) {
    page.value++;
  }
};


// 刷新页面数据
const handleRefresh = async () => {
  if (isRefreshing.value || isLoading.value) return;

  isRefreshing.value = true;
  // 模拟数据加载过程以平滑显示图标，防止闪烁太快
  const startTime = Date.now();

  try {
    const cloudPosts = await fetchPostsFromCloud();

    // 确保 loading 最少显示 600ms 以增加视觉上的真实感
    const elapsed = Date.now() - startTime;
    if (elapsed < 600) {
      await new Promise(resolve => setTimeout(resolve, 600 - elapsed));
    }

    posts.value = cloudPosts;
    page.value = 1; // 重置分页
  } catch (error) {
    console.error('Failed to refresh daily posts:', error);
  } finally {
    isRefreshing.value = false;
  }
};

const onRefreshEvent = (e: Event) => {
  const customEvent = e as CustomEvent;
  if (customEvent.detail === '/daily') {
    // 回到顶部后再刷新，或者直接刷新
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleRefresh();
  }
};

onMounted(async () => {

  // 防抖：200ms 后才显示骨架屏，避免快速加载时的闪烁
  skeletonTimer = setTimeout(() => {
    if (isLoading.value) showSkeleton.value = true;
  }, 200);

  // Fetch data from CloudBase
  try {
    const cloudPosts = await fetchPostsFromCloud();
    posts.value = cloudPosts;
  } catch (error) {
    console.error('Failed to load daily posts:', error);
  } finally {
    if (skeletonTimer) clearTimeout(skeletonTimer);
    showSkeleton.value = false;
    isLoading.value = false;
  }

  // Setup Intersection Observer for Infinite Scroll
  observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && hasMore.value && !isLoading.value) {
      loadMore();
    }
  }, {
    rootMargin: '200px',
    threshold: 0.1
  });

  if (loadTrigger.value) {
    observer.observe(loadTrigger.value);
  }

  window.addEventListener('refresh-page', onRefreshEvent);
});

onUnmounted(() => {

  if (skeletonTimer) clearTimeout(skeletonTimer);
  if (observer) {
    observer.disconnect();
  }
  window.removeEventListener('refresh-page', onRefreshEvent);
});

const activePost = ref<Post | null>(null);
const modalStyle = ref<CSSProperties>({});
const originRect = ref<DOMRect | null>(null);
const isClosing = ref(false);

// 移动端返回按钮拦截：返回时关闭卡片而非导航
const postBack = useBackClose(() => closePost());

const openPost = (post: Post, event: MouseEvent) => {
  if (isClosing.value) return;

  // 1. Calculate start position
  const target = event.currentTarget as HTMLElement;
  const rect = target.getBoundingClientRect();
  originRect.value = rect;

  // 2. Set initial style to match the card's current position
  modalStyle.value = {
    position: 'absolute',
    top: `${rect.top}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    transition: 'none',
    transformOrigin: 'center center',
    zIndex: 2001 // Ensure above overlay
  };

  activePost.value = post;
  postBack.activate();

  // 3. Next tick, animate to center
  nextTick(() => {
    // Force reflow
    void document.body.offsetHeight;

    modalStyle.value = {
      position: 'absolute', // Fixed visually by overlay context, but calculating center relative to overlay
      top: '50%',
      left: '50%',
      width: post.video || post.images?.length ? 'min(92vw, 1140px)' : 'min(90vw, 630px)',
      height: post.video || post.images?.length ? 'min(90vh, 800px)' : 'min(80vh, 560px)', // Expand height
      transform: 'translate(-50%, -50%)',
      transition: 'all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
      zIndex: 2001
    };
  });
};

const closePost = () => {
  if (isClosing.value) return;
  postBack.deactivate();

  if (!originRect.value) {
    activePost.value = null;
    return;
  }

  isClosing.value = true;

  // Animate back to original position
  modalStyle.value = {
     position: 'absolute',
     top: `${originRect.value.top}px`,
     left: `${originRect.value.left}px`,
     width: `${originRect.value.width}px`,
     height: `${originRect.value.height}px`,
     transform: 'none', // Reset transform
     transition: 'all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
     zIndex: 2001,
     overflow: 'hidden' // Ensure content doesn't spill during shrink
  };

  // Clear after animation
  setTimeout(() => {
    activePost.value = null;
    originRect.value = null;
    isClosing.value = false;
  }, 400); // Match transition duration
};
</script>

<style scoped lang="less">
.daily-page {
  max-width: 1460px;
  margin: 0 auto;
  padding: 34px 5vw;
}

.page-header {
  text-align: left;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--color-border);
  padding-bottom: 20px;

  .title-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
  }

  .shuffle {
    cursor: pointer;
    border: 1px solid currentColor;
    border-radius: 30px;
    padding: 8px 14px;
    font: 700 0.9rem var(--font-family-base);
    background: #ffdf40;
    color: #201825;

    &:is(:hover, :focus-visible) {
      box-shadow: 2px 3px #ff3960;
    }
  }

  .page-title {
    font-size: 2.5rem;
    color: var(--color-text-primary);
    margin: 0;
    font-weight: 700;

    .highlight {
      color: var(--color-accent-primary);
    }
  }

  .subtitle {
    font-family: var(--font-family-base);
    color: var(--color-text-secondary);
    font-size: 1.1rem;
  }
}


.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.7); /* Darker overlay */
  z-index: 2000;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.4s ease;

  &.is-closing {
    background-color: transparent;
  }
}

.modal-wrapper {
  position: relative;
  /* Styling that was previously on modal-content for positioning/sizing is now handled via inline style binding on this wrapper */
}

.modal-content {
  background-color: var(--color-surface);
  border-radius: 12px; /* Match card border radius */
  box-shadow: 0 20px 60px rgba(0,0,0,0.5);
  border: 1px solid var(--color-border);
  overflow: hidden;
  width: 100%;
  height: 100%;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 12px; /* Moved further down */
  left: auto; right: 12px;

  background: rgba(0,0,0,.76);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 50%;
  width: 44px; /* Slightly larger */
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: all 0.2s;

  &:hover {
    background: rgba(255,255,255,0.2);
    transform: rotate(90deg);
    border-color: rgba(255,255,255,0.3);
  }

  :deep(.el-icon) {
    font-size: 24px;
    color: #fff;
  }
}

/* Transitions */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

@media (max-width: 767px) { /* Adjust breakpoint for mobile/tablet */
  .daily-page {
    padding: 20px 16px;
  }

  .page-header {
    margin-bottom: 30px;

    .page-title { font-size: 2rem; }
    .subtitle { font-size: 1rem; }
  }



  .modal-wrapper {
    width: 100% !important; /* Override JS width */
    height: 100% !important; /* Full screen on mobile */
    max-width: none;
    max-height: none;
    top: 0 !important;
    left: 0 !important;
    transform: none !important;
  }

  .modal-content {
    border-radius: 0;
    border: none;
  }

  .close-btn {
    /* On mobile, keep it inside or top-right float over content */
    top: 15px;
    right: 15px;
    border: none;
  }
}

.load-trigger {
  width: 100%;
  height: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
  color: var(--color-text-secondary);
  font-size: 0.9rem;
}

.loading-spinner {
  display: flex;
  align-items: center;
  gap: 8px;

  &::before {
    content: "";
    width: 16px;
    height: 16px;
    border: 2px solid var(--color-text-secondary);
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.end-message {
  opacity: 0.5;
  font-size: 1.5rem;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 200px;
  gap: 15px;
  color: var(--color-text-secondary);
  font-weight: bold;

  &::before,
  &::after {
    content: "——";
    flex: 1;
    height: 1px;
    background-color: transparent;
    opacity: 0.5;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.refresh-load-bar {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 60px;
  overflow: hidden;
  margin-bottom: 40px;
  position: relative;
  width: 100%;
}

.refresh-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--color-accent-primary);
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

/* 撑开动画 */
.expand-enter-active,
.expand-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.expand-enter-from,
.expand-leave-to {
  height: 0;
  opacity: 0;
  margin-bottom: 0;
}
</style>

