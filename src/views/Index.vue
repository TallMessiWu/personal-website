<template>
  <el-container>
    <el-header>
      <the-header />
    </el-header>

    <el-main :data-chapter="$route.name" :class="{ snapshot: $route.meta.snapshot }">
      <router-view />
    </el-main>

    <el-footer>
      <the-footer />
    </el-footer>
  </el-container>
</template>

<script setup lang="ts">
import TheHeader from '@/components/TheHeader.vue'
import TheFooter from '@/components/TheFooter.vue'
</script>

<style scoped lang="less">
.el-main[data-chapter='Daily'] {
  background: #1c1826;
  --color-accent-primary: #ffcc39;
  html[data-theme='light'] & {
    background: #faf2db url('@/assets/comic/grain.webp');
    background-blend-mode: soft-light;
    --color-accent-primary: #ac2a40;
  }
}
.el-main[data-chapter='Portfolio'] {
  background: radial-gradient(ellipse at top right, #482c48, transparent 65%), #10111c;
  --color-text-primary: #fff3d6;
  --color-text-secondary: #d4c1be;
  --color-border: #fff3d650;
  color: var(--color-text-primary);
  html[data-theme='light'] & {
    --color-text-primary: #261a29;
    --color-text-secondary: #584457;
    --color-border: #38273b4d;
    background: #f7ebd1 url('@/assets/comic/grain.webp');
    background-blend-mode: soft-light;
  }
}
.el-main[data-chapter]:not(.snapshot)::before {
  content: '';
  position: fixed;
  inset: 0;
  z-index: 999;
  pointer-events: none;
  opacity: 0;
  background: var(--scene) center / cover;
  animation: var(--entrance) 0.55s ease-out;
}
[data-chapter='Home'] {
  --scene: url('@/assets/comic/burst.webp');
  --entrance: turn-page;
}
[data-chapter='Portfolio'] {
  --scene: url('@/assets/comic/comic.webp');
  --entrance: turn-page;
}
[data-chapter='About'] {
  --scene: url('@/assets/comic/news.webp');
  --entrance: tear-paper;
}
[data-chapter='Daily'] {
  --scene: url('@/assets/comic/paper.webp');
  --entrance: dissolve;
}
</style>
<style>
@keyframes turn-page {
  from {
    opacity: 1;
    clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
  }
  to {
    opacity: 0;
    clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
  }
}
@keyframes dissolve {
  from {
    opacity: 1;
    clip-path: circle(100%);
  }
  to {
    opacity: 0;
    clip-path: circle(0);
  }
}
@keyframes tear-paper {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-105%) rotate(-8deg);
  }
}
</style>
<style scoped lang="less">
.el-container,
.el-header,
.el-main,
.el-footer {
  height: auto;
  padding: 0;
}

.el-header {
  position: sticky;
  top: 0;
  width: 100%;
  z-index: 1000;
}
</style>
