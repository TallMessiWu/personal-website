<template>
  <div class="portfolio-page">
    <div class="page-header">
      <div>
        <small>JUNLINVERSE / COMIC LIBRARY</small>
        <h1 class="page-title">{{ t('portfolio.title') }}</h1>
      </div>
      <button class="shuffle" @click="shuffle">⟳ {{ t('comic.shuffle') }}</button>
    </div>

    <!-- 刷新时的 Loading Bar (撑开式) -->
    <transition name="expand">
      <div v-if="isRefreshing" class="refresh-load-bar">
        <div class="refresh-spinner"></div>
      </div>
    </transition>

    <!-- 加载中（防抖：仅在加载超过 200ms 时才显示） -->
    <div
      v-if="showSkeleton"
      class="portfolio-grid"
      aria-busy="true"
      role="status"
      :aria-label="t('common.loading')"
    >
      <PortfolioCardSkeleton v-for="n in 8" :key="n" :index="n - 1" />
    </div>

    <!-- 数据为空（需确认加载已结束） -->
    <div v-else-if="!isLoading && collections.length === 0" class="end-message">
      <span>·</span>
    </div>

    <!-- 合集网格 -->
    <transition-group v-else name="list" tag="div" class="portfolio-grid">
      <button
        v-for="(item, index) in collections"
        :key="item._id"
        type="button"
        class="portfolio-item"
        :data-world="books.get(item._id)?.world"
        @click="openCollection(item, $event)"
      >
        <span
          class="image-wrapper"
          :aria-busy="
            !!item.thumbnail && !isCollectionCoverLoaded(item) && !hasCollectionCoverFailed(item)
          "
        >
          <span class="book-number">JUNLINVERSE　/　{{ String(index + 1).padStart(2, '0') }}</span>
          <img
            v-if="item.thumbnail && !hasCollectionCoverFailed(item)"
            :src="item.thumbnail"
            referrerpolicy="no-referrer"
            :alt="item.name"
            :class="{ 'is-loaded': isCollectionCoverLoaded(item) }"
            loading="lazy"
            @load="markCollectionCoverLoaded(item)"
            @error="markCollectionCoverFailed(item)"
          />
          <span v-if="item.pinned" class="pinned-indicator">★ {{ t('portfolio.pinned') }}</span>
          <strong class="item-title">{{ item.name }}</strong>
          <span class="post-count">{{ item.postCount }} {{ t('portfolio.posts') }}　 ↗</span>
        </span>
        <time v-if="item.latestPostDate" class="item-meta">{{ item.latestPostDate.split(' ')[0] }}</time>
      </button>
    </transition-group>

    <!-- 分页结束标识 -->
    <div v-if="!isLoading && collections.length > 0" class="end-message">
      <span>·</span>
    </div>

    <!-- Collection Details Modal -->
    <transition name="modal-fade">
      <div
        v-if="activeCollection"
        class="modal-overlay"
        :class="{ 'is-closing': isClosing }"
        @click.self="closeCollection"
      >
        <div class="modal-wrapper" :style="modalStyle">
          <button class="close-btn" :aria-label="t('comic.close')" @click="closeCollection">
            <el-icon><Close /></el-icon>
          </button>
          <div class="modal-content">
            <div class="collection-details" :data-world="books.get(activeCollection._id)?.world">
              <div class="collection-header">
                <h2 class="collection-name">{{ activeCollection.name }}</h2>
                <p v-if="activeCollection.description" class="collection-desc">
                  {{ activeCollection.description }}
                </p>
                <p class="collection-info">
                  {{ activeCollection.postCount }} {{ t('portfolio.posts') }}
                </p>
              </div>

              <!-- Posts Masonry -->
              <FeedTools
                v-if="!isPostsLoading && collectionPosts.length"
                v-model="filter"
                :posts="sortedCollectionPosts"
              />
              <ComicFeed
                v-if="showPostsSkeleton || (!isPostsLoading && collectionPosts.length)"
                :loading="showPostsSkeleton"
                :posts="filtered"
                :styles="prints"
                @open="openPost"
              />

              <!-- Posts End Message -->
              <div v-if="!isPostsLoading && collectionPosts.length > 0" class="end-message in-details">
                <span>·</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- Post Details Modal (Stacked on top) -->
    <transition name="modal-fade">
      <div
        v-if="activePost"
        class="post-modal-overlay"
        :class="{ 'is-closing': isPostClosing }"
        @click.self="closePost"
      >
        <div class="modal-wrapper" :style="postModalStyle">
          <button class="close-btn" :aria-label="t('comic.close')" @click="closePost">
            <el-icon><Close /></el-icon>
          </button>
          <div class="modal-content">
            <daily-card
              :post="activePost"
              :expanded="true"
              :data-world="prints.get(activePost._id)?.world"
            />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, type CSSProperties } from 'vue'
import { mediaKind, shuffle, useUniverse } from '@/composables/useUniverse'
import ComicFeed from '@/components/ComicFeed.vue'
import FeedTools from '@/components/FeedTools.vue'
import { useHead } from '@vueuse/head'
import { useI18n } from 'vue-i18n'
import { Close } from '@element-plus/icons-vue'
import { useBackClose } from '@/composables/useBackClose'
import DailyCard from '@/components/DailyCard.vue'

import PortfolioCardSkeleton from '@/components/PortfolioCardSkeleton.vue'
import {
  fetchCollectionsFromCloud,
  fetchPostsByCollectionId,
  type CollectionDisplay,
} from '@/data/portfolioData'
import type { Post } from '@/data/dailyData'

const { t } = useI18n()

useHead({
  title: computed(() => `${t('nav.portfolio')} | ${t('app.title')}`),
  meta: [
    {
      name: 'description',
      content:
        'Check out my portfolio of web development projects, creative coding experiments, and design works.',
    },
  ],
})

const collections = ref<CollectionDisplay[]>([])
const isLoading = ref(true)
const isRefreshing = ref(false)
const showSkeleton = ref(false)
let skeletonTimer: ReturnType<typeof setTimeout> | null = null

// Modal State
const activeCollection = ref<CollectionDisplay | null>(null)
const collectionPosts = ref<Post[]>([])
const isPostsLoading = ref(false)
const showPostsSkeleton = ref(false)
let postsSkeletonTimer: ReturnType<typeof setTimeout> | null = null
const modalStyle = ref<CSSProperties>({})
const originRect = ref<DOMRect | null>(null)
const isClosing = ref(false)

// 移动端返回按钮拦截
const collectionBack = useBackClose(() => closeCollection())

const books = useUniverse(() => 'shelf', collections)
const loadedCoverKeys = ref<Set<string>>(new Set())
const failedCoverKeys = ref<Set<string>>(new Set())

const getCoverKey = (collection: CollectionDisplay) => `${collection._id}:${collection.thumbnail || ''}`

const isCollectionCoverLoaded = (collection: CollectionDisplay) => {
  return loadedCoverKeys.value.has(getCoverKey(collection))
}

const hasCollectionCoverFailed = (collection: CollectionDisplay) => {
  return failedCoverKeys.value.has(getCoverKey(collection))
}

const markCollectionCoverLoaded = (collection: CollectionDisplay) => {
  const key = getCoverKey(collection)
  const loaded = new Set(loadedCoverKeys.value)
  const failed = new Set(failedCoverKeys.value)
  loaded.add(key)
  failed.delete(key)
  loadedCoverKeys.value = loaded
  failedCoverKeys.value = failed
}

const markCollectionCoverFailed = (collection: CollectionDisplay) => {
  const key = getCoverKey(collection)
  const loaded = new Set(loadedCoverKeys.value)
  const failed = new Set(failedCoverKeys.value)
  loaded.delete(key)
  failed.add(key)
  loadedCoverKeys.value = loaded
  failedCoverKeys.value = failed
}

const sortedCollectionPosts = computed(() => {
  return [...collectionPosts.value].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime()
  })
})

const filter = ref('all')
const filtered = computed(() =>
  filter.value === 'all'
    ? sortedCollectionPosts.value
    : sortedCollectionPosts.value.filter((post) => mediaKind(post) === filter.value),
)
const prints = useUniverse(
  () => 'book:' + activeCollection.value?._id,
  sortedCollectionPosts,
  (post) => mediaKind(post) === 'text',
)

// 判断封面 URL 是否已就绪（非空且不是未解析的 cloud:// fileId）
const hasValidCover = (col: CollectionDisplay) => col.thumbnail && !col.thumbnail.startsWith('cloud://')

// 对没有有效封面的合集，异步加载第一张卡片的图片作为封面。
// SDK 冷启动时 getTempFileURL 可能返回空（cloud:// 未解析），需重试等待 SDK 就绪。
const loadFallbackCovers = async () => {
  const targets = collections.value.filter((c) => !hasValidCover(c))
  if (!targets.length) return

  const findValidUrl = (posts: import('@/data/dailyData').Post[]): string => {
    for (const post of posts) {
      for (const img of post.images ?? []) {
        const url = img.thumbnail || img.image
        if (url && !url.startsWith('cloud://')) return url
      }
    }
    return ''
  }

  await Promise.all(
    targets.map(async (col) => {
      for (let attempt = 0; attempt < 2; attempt++) {
        if (attempt > 0) await new Promise((r) => setTimeout(r, 2000))
        try {
          const posts = await fetchPostsByCollectionId(col._id)
          const url = findValidUrl(posts)
          if (url) {
            const idx = collections.value.findIndex((c) => c._id === col._id)
            if (idx !== -1 && !hasValidCover(collections.value[idx])) {
              collections.value[idx] = { ...collections.value[idx], thumbnail: url }
              const key = getCoverKey(collections.value[idx])
              loadedCoverKeys.value = new Set([...loadedCoverKeys.value, key])
              failedCoverKeys.value = new Set([...failedCoverKeys.value].filter((k) => k !== key))
            }
            return
          }
          if (posts.length === 0 && col.postCount === 0) return
        } catch {
          /* 继续重试 */
        }
      }
    }),
  )
}

let requestId = 0
const openCollection = async (collection: CollectionDisplay, event: MouseEvent) => {
  if (isClosing.value) return

  filter.value = 'all'

  const target = (event.currentTarget as HTMLElement).closest('.portfolio-item') as HTMLElement
  const rect = target.getBoundingClientRect()
  originRect.value = rect

  modalStyle.value = {
    position: 'absolute',
    top: `${rect.top}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    transition: 'none',
    transformOrigin: 'center center',
    zIndex: 2001,
  }

  activeCollection.value = collection
  collectionBack.activate()
  isPostsLoading.value = true

  // 防抖：200ms 后才显示详情骨架屏
  postsSkeletonTimer = setTimeout(() => {
    if (isPostsLoading.value) showPostsSkeleton.value = true
  }, 200)

  nextTick(() => {
    void document.body.offsetHeight
    modalStyle.value = {
      position: 'absolute',
      top: '50%',
      left: '50%',
      width: 'min(95vw, 1200px)',
      height: 'min(95vh, 900px)',
      transform: 'translate(-50%, -50%)',
      transition: 'all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
      zIndex: 2001,
    }
  })

  // 切换漫画时，迟到的旧请求不能替换新卷的帖子。
  const request = ++requestId
  try {
    const result = await fetchPostsByCollectionId(collection._id)
    if (request === requestId) collectionPosts.value = result
  } finally {
    if (request === requestId) {
      if (postsSkeletonTimer) clearTimeout(postsSkeletonTimer)
      showPostsSkeleton.value = false
      isPostsLoading.value = false
    }
  }
}

const closeCollection = () => {
  if (isClosing.value) return
  collectionBack.deactivate()
  requestId++
  if (postsSkeletonTimer) clearTimeout(postsSkeletonTimer)
  showPostsSkeleton.value = false
  if (!originRect.value) {
    activeCollection.value = null
    return
  }

  isClosing.value = true
  modalStyle.value = {
    position: 'absolute',
    top: `${originRect.value.top}px`,
    left: `${originRect.value.left}px`,
    width: `${originRect.value.width}px`,
    height: `${originRect.value.height}px`,
    transform: 'none',
    transition: 'all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
    zIndex: 2001,
    overflow: 'hidden',
  }

  setTimeout(() => {
    activeCollection.value = null
    collectionPosts.value = []
    originRect.value = null
    isClosing.value = false
  }, 400)
}

// Post Detail Modal Logic (Stacked)
const activePost = ref<Post | null>(null)
const postModalStyle = ref<CSSProperties>({})
const postOriginRect = ref<DOMRect | null>(null)
const isPostClosing = ref(false)

const postBack = useBackClose(() => closePost())

const openPost = (post: Post, event: MouseEvent) => {
  if (isPostClosing.value) return
  event.stopPropagation()

  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  postOriginRect.value = rect

  postModalStyle.value = {
    position: 'absolute',
    top: `${rect.top}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    transition: 'none',
    transformOrigin: 'center center',
    zIndex: 3001,
  }

  activePost.value = post
  postBack.activate()

  nextTick(() => {
    void document.body.offsetHeight
    postModalStyle.value = {
      position: 'absolute',
      top: '50%',
      left: '50%',
      width:
        activePost.value?.video || activePost.value?.images?.length
          ? 'min(92vw, 1140px)'
          : 'min(90vw, 630px)',
      height:
        activePost.value?.video || activePost.value?.images?.length
          ? 'min(90vh, 800px)'
          : 'min(80vh, 560px)',
      transform: 'translate(-50%, -50%)',
      transition: 'all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
      zIndex: 3001,
    }
  })
}

const closePost = () => {
  if (isPostClosing.value) return
  postBack.deactivate()
  if (!postOriginRect.value) {
    activePost.value = null
    return
  }

  isPostClosing.value = true
  postModalStyle.value = {
    position: 'absolute',
    top: `${postOriginRect.value.top}px`,
    left: `${postOriginRect.value.left}px`,
    width: `${postOriginRect.value.width}px`,
    height: `${postOriginRect.value.height}px`,
    transform: 'none',
    transition: 'all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
    zIndex: 3001,
    overflow: 'hidden',
  }

  setTimeout(() => {
    activePost.value = null
    postOriginRect.value = null
    isPostClosing.value = false
  }, 400)
}

// 刷新页面数据
const handleRefresh = async () => {
  if (isRefreshing.value || isLoading.value) return

  // 1. 如果有打开的 modal，立即关闭它们（不带动画以立即响应刷新状态）
  if (activePost.value) {
    postBack.deactivate()
    activePost.value = null
    postOriginRect.value = null
    isPostClosing.value = false
  }

  if (activeCollection.value) {
    collectionBack.deactivate()
    requestId++
    if (postsSkeletonTimer) clearTimeout(postsSkeletonTimer)
    showPostsSkeleton.value = false
    activeCollection.value = null
    collectionPosts.value = []
    originRect.value = null
    isClosing.value = false
  }

  isRefreshing.value = true
  const startTime = Date.now()

  try {
    collections.value = await fetchCollectionsFromCloud()
    void loadFallbackCovers()

    const elapsed = Date.now() - startTime
    if (elapsed < 600) {
      await new Promise((resolve) => setTimeout(resolve, 600 - elapsed))
    }
  } catch (error) {
    console.error('Failed to refresh portfolio:', error)
  } finally {
    isRefreshing.value = false
  }
}

const onRefreshEvent = (e: Event) => {
  const customEvent = e as CustomEvent
  if (customEvent.detail === '/portfolio') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    handleRefresh()
  }
}

onMounted(async () => {
  // 防抖：200ms 后才显示骨架屏，避免快速加载时的闪烁
  skeletonTimer = setTimeout(() => {
    if (isLoading.value) showSkeleton.value = true
  }, 200)

  try {
    collections.value = await fetchCollectionsFromCloud()
    void loadFallbackCovers()
  } catch (error) {
    console.error('Failed to load portfolio collections:', error)
  } finally {
    if (skeletonTimer) clearTimeout(skeletonTimer)
    showSkeleton.value = false
    isLoading.value = false
  }

  window.addEventListener('refresh-page', onRefreshEvent)
})

onUnmounted(() => {
  if (skeletonTimer) clearTimeout(skeletonTimer)
  if (postsSkeletonTimer) clearTimeout(postsSkeletonTimer)
  window.removeEventListener('refresh-page', onRefreshEvent)
})
</script>

<style scoped lang="less">
.portfolio-page {
  max-width: 1520px;
  margin: auto;
  padding: 4vw 6vw;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--color-border);
  padding-bottom: 1.5rem;
  margin-bottom: 3rem;
  small {
    font: bold 0.8rem monospace;
    letter-spacing: 0.14em;
  }
}
.page-title {
  font-size: clamp(2rem, 5vw, 4rem);
  margin: 0;
}
.shuffle {
  cursor: pointer;
  background: #ffdf40;
  color: #161325;
  font-weight: 800;
  border: 2px solid;
  padding: 0.65rem 1rem;
  box-shadow: 4px 4px #e93955;
  transform: rotate(-4deg);
}

.end-message {
  opacity: 0.5;
  font-size: 1.5rem;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 200px;
  margin: 40px auto 0;
  gap: 15px;
  color: var(--color-text-secondary);
  font-weight: bold;

  @media (max-width: 767px) {
    margin-top: 20px;
  }

  &.in-details {
    flex-shrink: 0;
    margin: 10px auto 0;

    @media (max-width: 767px) {
      margin-top: 0;
    }
  }

  &::before,
  &::after {
    content: '——';
    flex: 1;
    height: 1px;
    background-color: transparent;
    opacity: 0.5;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.loading-spinner {
  display: flex;
  align-items: center;
  gap: 8px;

  &::before {
    content: '';
    width: 16px;
    height: 16px;
    border: 2px solid var(--color-text-secondary);
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.portfolio-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 3rem 3.5vw;
  @media (max-width: 1199px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (max-width: 767px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem 5vw;
  }
  @media (max-width: 349px) {
    grid-template-columns: 1fr;
  }
}
.portfolio-item {
  background: none;
  border: 0;
  min-width: 0;
  padding: 0;
  color: inherit;
  cursor: pointer;
  text-align: left;
  font: inherit;
  perspective: 900px;
  &:nth-child(odd) .image-wrapper {
    rotate: -2deg;
  }
  &:nth-child(even) .image-wrapper {
    rotate: 2deg;
  }
  &:is(:hover, :focus-visible) .image-wrapper {
    transform: translateY(-8px) rotateY(-9deg);
  }
}
.image-wrapper[aria-busy='true']::before {
  content: '';
  position: absolute;
  inset: 14% 8% 22%;
  background: repeating-linear-gradient(120deg, transparent 0 7px, var(--jv-rule) 7px 8px), var(--stock);
  opacity: 0.75;
  border: 2px solid;
}
.image-wrapper {
  container-type: inline-size;
  display: block;
  position: relative;
  aspect-ratio: 7/10;
  isolation: isolate;
  background: var(--stock) var(--art) center/cover;
  color: var(--ink);
  box-shadow:
    2px 2px #121123,
    4px 4px #ffeacc,
    6px 6px #171526,
    12px 16px 22px #16132444;
  transition: transform 0.3s;
  &:after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, #0006, transparent 2%, #fff6 3%, #0003 4%, transparent 7%);
  }
  img {
    width: 88%;
    height: 67%;
    object-fit: cover;
    position: absolute;
    top: 13%;
    left: 6%;
    opacity: 0;
    transition: opacity 0.25s;
    outline: 2px solid var(--ink);
    &.is-loaded {
      opacity: 1;
    }
  }
}
[data-world='wc'],
[data-world='sumi'],
[data-world='drip'] {
  .image-wrapper img {
    mask: url('@/assets/comic/wash.png') center/100% 100% no-repeat;
    width: 100%;
    left: 0;
  }
}
[data-world='mandala'] .image-wrapper img {
  border-radius: 50% 50% 0 0;
  outline-color: gold;
}
[data-world='comic'],
[data-world='pop'] {
  .image-wrapper img {
    clip-path: polygon(2% 6%, 100% 0, 94% 100%, 0 95%);
  }
  .item-title {
    rotate: -6deg;
    box-shadow: 4px 4px #121324;
  }
}
[data-world='zine'] .image-wrapper img {
  rotate: 5deg;
  mask: url('@/assets/comic/rip.png') center/100% 100% no-repeat;
}
[data-world='jojo'] {
  .image-wrapper img {
    rotate: -5deg;
    box-shadow:
      4px 6px #b6ff98,
      8px 10px #1c0a28;
  }
  .item-title {
    rotate: 4deg;
    font-style: italic;
    box-shadow: 5px 5px #210b2e;
  }
}
[data-world='glitch'] .item-title {
  text-shadow:
    2px 1px #fc2573,
    -2px 0 cyan;
}
[data-world='future'] .image-wrapper img {
  clip-path: polygon(0 10%, 12% 0, 100% 0, 100% 85%, 83% 100%, 0 100%);
}
.item-title {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  position: absolute;
  left: 6%;
  bottom: 14%;
  width: 88%;
  padding: 2% 4%;
  font-size: clamp(1rem, 11cqw, 3.6rem);
  line-height: 1.22;
  background: var(--stock);
  border: 2px solid;
  rotate: -3deg;
}
.book-number,
.post-count,
.pinned-indicator {
  position: absolute;
  left: 0;
  width: 100%;
  background: #14131e;
  color: #ffe8b8;
  font: 700 clamp(0.62rem, 4.5cqw, 1rem) monospace;
  padding: 3% 7%;
}
.post-count {
  bottom: 0;
  text-align: right;
}
.pinned-indicator {
  width: auto;
  top: 15%;
  left: 4%;
  background: #ffdf3c;
  color: #191424;
  rotate: -6deg;
}
.item-meta {
  display: block;
  margin-top: 1.4rem;
  font-size: 0.83rem;
  font-weight: 700;
}

/* Modal Styles (Shared/Inspired by Daily.vue) */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.7);
  z-index: 2000;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.4s ease;

  &.is-closing {
    background-color: transparent;
  }
}

.post-modal-overlay {
  .modal-overlay();
  z-index: 3000; /* Higher than collection modal */
}

.modal-wrapper {
  position: relative;
}

.modal-content {
  background-color: var(--color-surface);
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  border: 1px solid var(--color-border);
  overflow: hidden;
  width: 100%;
  height: 100%;
  position: relative;
  z-index: 105; /* 确保在内部元素之上 */
}

.collection-details {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 40px;
  overflow-y: auto;

  @media (max-width: 767px) {
    padding: 0px 20px 20px; /* 增加底部间距确保 end-message 不被遮挡 */
  }
}

.collection-details {
  background: var(--stock);
  color: var(--ink);
  .collection-header {
    flex: none;
    padding: clamp(1.3rem, 4vw, 3rem);
    background: var(--art) center/cover;
    text-align: center;
    overflow-wrap: anywhere;
    h2,
    p {
      width: fit-content;
      max-width: 100%;
      margin: 0 auto;
      background: var(--stock);
      padding: 0.4em 0.7em;
    }
    h2 {
      font-size: clamp(1.5rem, 4vw, 3rem);
      rotate: -3deg;
    }
    @media (max-width: 767px) {
      padding-top: 70px;
    }
  }
  @media (max-width: 767px) {
    padding-inline: 12px;
  }
}

.close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(0, 0, 0, 0.76);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 200; /* 高于 modal-content 的 105 */
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: rotate(90deg);
  }

  :deep(.el-icon) {
    font-size: 20px;
    color: #fff;
  }

  @media (max-width: 767px) {
    right: 12px;
    top: 12px;
    background: rgba(0, 0, 0, 0.5);
    border: none;
    width: 36px;
    height: 36px;
  }
}

@media (max-width: 767px) {
  .modal-wrapper {
    width: 100% !important;
    height: 100% !important;
    top: 0 !important;
    left: 0 !important;
    transform: none !important;
  }

  .modal-content {
    border-radius: 0;
    border: none;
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

/* List transition */
.list-enter-active,
.list-leave-active {
  transition: all 0.4s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(30px);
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
