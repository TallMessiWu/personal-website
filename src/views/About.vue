<template>
  <div class="about-page">
    <!-- 1. Profile Hero Section (Full Width) -->
    <div class="profile-hero-wrapper">
      <div class="profile-hero-content">
        <div class="avatar-wrapper">
          <img src="@/assets/comic/cut.webp" :alt="t('about.profile.name')" class="avatar" />
        </div>
        <div class="profile-info">
          <small>03　/　PERSONAL ARCHIVE</small>
          <h1 class="name" :aria-label="t('about.profile.name')">
            <span v-for="(letter, i) in t('about.profile.name')" :key="i" aria-hidden="true">{{
              letter
            }}</span>
          </h1>
          <p class="title">{{ t('about.profile.title') }}</p>
          <p class="bio">{{ t('about.profile.bio') }}</p>
          <div class="resume-wrapper">
            <el-button type="primary" round plain class="resume-btn" @click="openResume">
              <el-icon class="el-icon--left"><Document /></el-icon>
              {{ t('about.profile.resume') }}
            </el-button>
          </div>
          <div class="social-links">
            <a href="https://gitee.com/tallmessiwu" target="_blank" class="social-btn">
              <img src="@/assets/social_media_icons/gitee.svg" alt="Gitee" class="gitee-style" />
            </a>
            <a href="https://github.com/TallMessiWu" target="_blank" class="social-btn">
              <img src="@/assets/social_media_icons/github.svg" alt="GitHub" class="github-style" />
            </a>
            <a href="mailto:Junlin-Wu@foxmail.com" class="social-btn" aria-label="Email">
              <el-icon :size="20"><Message /></el-icon>
            </a>
          </div>
        </div>
      </div>
      <HobbyStickers />
    </div>
    <JourneyTimeline />
    <div class="content-container">
      <!-- Info & Highlights Section -->
      <section class="section-container info-highlights">
        <!-- Highlights Grid -->
        <div class="highlights-grid">
          <!-- Education Card -->
          <div class="highlight-card education-card">
            <div class="card-header">
              <el-icon><School /></el-icon>
              <h3>{{ t('about.sections.education') }}</h3>
            </div>
            <div class="card-content">
              <div v-for="(edu, index) in educationList" :key="index" class="list-item">
                <div class="item-main">{{ edu.school }}</div>
                <div class="item-sub">{{ edu.degree }}</div>
                <div class="item-meta">{{ edu.year }}</div>
              </div>
            </div>
          </div>

          <!-- Work Experience Card -->
          <div class="highlight-card work-card">
            <div class="card-header">
              <el-icon><Briefcase /></el-icon>
              <h3>{{ t('about.sections.experience') }}</h3>
            </div>
            <div class="card-content">
              <div v-for="(job, index) in workList" :key="index" class="list-item">
                <div class="item-main">{{ job.company }}</div>
                <div class="item-sub">{{ t(`about.highlights.work[${index}].role`) }}</div>
                <div class="item-meta">{{ job.year }}</div>
                <div class="item-desc">
                  <template v-if="Array.isArray(job.desc)">
                    <div v-for="(line, i) in job.desc" :key="i" class="desc-line">{{ line }}</div>
                  </template>
                  <template v-else>
                    {{ job.desc }}
                  </template>
                </div>
              </div>
            </div>
          </div>

          <!-- Projects Card -->
          <div class="highlight-card projects-card">
            <div class="card-header">
              <el-icon><Folder /></el-icon>
              <h3>{{ t('about.sections.projects') }}</h3>
            </div>
            <div class="card-content">
              <a
                v-for="(proj, index) in projectList"
                :key="index"
                :href="proj.link"
                target="_blank"
                class="list-item project-link"
              >
                <div class="item-main">
                  {{ proj.name }}
                  <el-icon class="link-icon"><TopRight /></el-icon>
                </div>
                <div class="item-desc">
                  <template v-if="Array.isArray(proj.desc)">
                    <div v-for="(line, i) in proj.desc" :key="i" class="desc-line">{{ line }}</div>
                  </template>
                  <template v-else>
                    {{ proj.desc }}
                  </template>
                </div>
              </a>
            </div>
          </div>

          <!-- Skills Card (内含 3 个独立 panel) -->
          <div class="highlight-card skills-card">
            <div class="card-header">
              <el-icon><Cpu /></el-icon>
              <h3>{{ t('about.sections.skills') }}</h3>
            </div>
            <div class="skills-panels">
              <div
                v-for="(group, key) in skillsGroups"
                :key="key"
                class="skill-panel"
                :class="`tier-${key}`"
              >
                <div class="panel-header">
                  <span class="panel-dot"></span>
                  <span class="panel-label">{{ group.label }}</span>
                  <span class="panel-count">{{ group.items.length }}</span>
                </div>
                <div class="panel-items">
                  <span v-for="skill in group.items" :key="skill" class="skill-pill">{{ skill }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import JourneyTimeline from '@/components/JourneyTimeline.vue'
import HobbyStickers from '@/components/HobbyStickers.vue'
import { useI18n } from 'vue-i18n'
import { useHead } from '@vueuse/head'
import { Message, School, Briefcase, Folder, Cpu, TopRight, Document } from '@element-plus/icons-vue'

const { t, tm, locale } = useI18n()

// Resume Download Logic
const openResume = () => {
  const resumeFile = locale.value === 'zh' ? '吴俊霖_AI工程师.pdf' : 'Junlin_Wu_AI_Engineer.pdf'
  window.open(`/${resumeFile}`, '_blank')
}

useHead({
  title: computed(() => `${t('nav.about')} | ${t('app.title')}`),
  meta: [
    {
      name: 'description',
      content: 'Learn more about TallMessiwu, my background, skills, and journey as a developer.',
    },
  ],
})

// Data Helpers
const educationList = computed(() => tm('about.highlights.education') || [])
const workList = computed(() => tm('about.highlights.work') || [])
const projectList = computed(() => tm('about.highlights.projects') || [])
// 分档技能（精通 / 熟练 / 了解）
const SKILL_TIERS = ['expert', 'proficient', 'familiar'] as const
type SkillTier = (typeof SKILL_TIERS)[number]
type SkillGroup = { label: string; items: string[] }
const skillsGroups = computed(() => {
  const raw = tm('about.highlights.skills') as Record<string, SkillGroup> | undefined
  if (!raw) return {} as Record<SkillTier, SkillGroup>
  return SKILL_TIERS.reduce(
    (acc, tier) => {
      if (raw[tier]) acc[tier] = raw[tier]
      return acc
    },
    {} as Record<SkillTier, SkillGroup>,
  )
})
</script>

<style scoped lang="less" src="../styles/archive.less"></style>
