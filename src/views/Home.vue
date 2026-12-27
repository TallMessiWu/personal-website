<template>
  <div class="home-container">
    <ComicCover />
    <div id="work" class="comic-page">
      <div class="intro-line">
        <b>{{ t('home.code.role') }}</b
        ><span>{{ t('home.hero.subtitle') }}</span>
      </div>
      <!-- Focus Areas Section -->
      <section class="focus-section">
        <div class="section-heading">
          <span class="heading-eyebrow">{{ t('home.focus.title') }}</span>
          <h2 class="heading-title">{{ t('home.focus.subtitle') }}</h2>
        </div>
        <div class="focus-grid">
          <div v-for="(item, idx) in tm('home.focus.items')" :key="idx" class="focus-card">
            <span class="focus-tag">{{ item.tag }}</span>
            <h3 class="focus-title">{{ item.title }}</h3>
            <p class="focus-desc">{{ item.desc }}</p>
          </div>
        </div>
      </section>

      <!-- Highlight Stats Section -->
      <section class="stats-section">
        <div class="section-heading">
          <span class="heading-eyebrow">{{ t('home.stats.title') }}</span>
        </div>
        <div class="stats-grid">
          <div v-for="(item, idx) in tm('home.stats.items')" :key="idx" class="stat-card">
            <div class="stat-value">{{ item.value }}</div>
            <div class="stat-label">{{ item.label }}</div>
            <div class="stat-hint">{{ item.hint }}</div>
          </div>
        </div>
      </section>

      <!-- Featured Projects Section -->
      <section class="projects-section">
        <div class="section-heading with-action">
          <span class="heading-eyebrow">{{ t('home.projects.title') }}</span>
          <router-link class="heading-action" to="/portfolio">
            {{ t('home.projects.more') }} →
          </router-link>
        </div>
        <div class="projects-grid">
          <a
            v-for="(item, idx) in tm('home.projects.items')"
            :key="idx"
            :href="item.link"
            target="_blank"
            rel="noopener"
            class="project-card"
          >
            <div class="project-art" aria-hidden="true">
              <img v-if="projectArt[Number(idx)]" :src="projectArt[Number(idx)]" alt="" />
              <b>{{ String(Number(idx) + 1).padStart(2, '0') }}</b>
            </div>
            <div class="project-card-header">
              <span class="project-stack">{{ item.stack }}</span>
            </div>
            <h3 class="project-name">{{ item.name }}</h3>
            <p class="project-desc">{{ item.desc }}</p>
            <span class="project-link">GitHub ↗</span>
          </a>
        </div>
      </section>

      <!-- Quotes Section (Refactored as "Comments") -->
      <section class="quotes-section">
        <div class="quote-card" v-for="(quote, index) in tm('home.quotes')" :key="index">
          <div class="quote-content">
            <span class="quote-text">"{{ quote.text }}"</span>
          </div>
          <div class="quote-author">
            <span class="author-tag">{{ t(`home.quotes[${index}].author`) }}</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useHead } from '@vueuse/head'
import { useI18n } from 'vue-i18n'

const { t, tm } = useI18n()

import ComicCover from '@/components/ComicCover.vue'
import bankArt from '@/assets/comic/bank.svg'
import agentArt from '@/assets/comic/agent.svg'
import siteArt from '@/assets/comic/site.svg'

const projectArt = [bankArt, agentArt, siteArt]

useHead({
  title: computed(() => `${t('nav.home')} | ${t('app.title')}`),
})
</script>

<style scoped lang="less" src="../styles/home.less"></style>
