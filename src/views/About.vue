<template>
  <div class="about-page">
    <!-- 1. Profile Hero Section (Full Width) -->
    <div class="profile-hero-wrapper">
      <div class="profile-hero-content">
        <button
          type="button"
          class="avatar-wrapper"
          :aria-label="t('about.profile.showPhoto')"
          :aria-pressed="showPhoto"
          @pointerenter="onPortraitHover($event, true)"
          @pointerleave="onPortraitHover($event, false)"
          @click="showPhoto = !showPhoto"
        >
          <img src="@/assets/comic/cut.webp" alt="" class="avatar" />
          <img
            src="@/assets/comic/portrait-photo.webp"
            alt=""
            class="portrait-photo"
            fetchpriority="low"
          />
          <PortraitGlitch />
        </button>
        <div class="profile-info">
          <small>03　/　PERSONAL ARCHIVE</small>
          <h1 class="name" :lang="locale" :aria-label="t('about.profile.name')">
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
          <section class="highlight-card education-card" aria-labelledby="education-heading">
            <h3 id="education-heading">{{ t('about.sections.education') }}</h3>
            <div class="postcards">
              <a
                v-for="(edu, index) in educationList"
                :key="edu.school"
                class="postcard"
                :href="campuses[index]?.url"
                :title="t('about.schoolLink')"
                target="_blank"
                rel="noopener noreferrer"
              >
                <div v-if="campuses[index]" class="campus" aria-hidden="true">
                  <img :src="campuses[index].art" alt="" loading="lazy" />
                  <PortraitGlitch :style="{ '--portrait-image': `url(${campuses[index].art})` }" />
                  <span class="postmark">{{ campuses[index].city }}</span>
                </div>
                <div class="letter">
                  <span class="item-meta">{{ edu.year }}</span>
                  <h4 class="item-main">
                    {{ edu.school }}
                    <span aria-hidden="true">↗</span>
                  </h4>
                  <p>{{ edu.degree }}</p>
                </div>
              </a>
            </div>
          </section>

          <!-- Work Experience Card -->
          <div class="highlight-card work-card">
            <div class="card-header">
              <el-icon><Briefcase /></el-icon>
              <h3>{{ t('about.sections.experience') }}</h3>
            </div>
            <div class="card-content">
              <div v-for="(job, index) in workList" :key="index" class="list-item">
                <div class="work-art" aria-hidden="true"></div>
                <div class="job-heading">
                  <div class="job-meta">
                    <span class="item-sub">{{ t(`about.highlights.work[${index}].role`) }}</span>
                    <span class="item-meta">{{ job.year }}</span>
                  </div>
                  <h4 class="item-main">{{ job.company }}</h4>
                </div>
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

          <section class="highlight-card projects-card" aria-labelledby="projects-heading">
            <h3 id="projects-heading">{{ t('about.sections.projects') }}</h3>
            <div class="arcade">
              <div class="console" aria-hidden="true">
                <div class="screen">
                  <div :key="activeProject" class="sprite" :style="spriteStyle(activeProject)"></div>
                </div>
                <div class="controls"><i></i><b></b><b></b></div>
              </div>
              <div class="project-list">
                <a
                  v-for="(proj, index) in projectList"
                  :key="proj.link"
                  :href="proj.link"
                  rel="noopener noreferrer"
                  target="_blank"
                  class="project-link"
                  :class="{ selected: activeProject === index }"
                  @pointerenter="activeProject = index"
                  @focus="activeProject = index"
                >
                  <span class="sprite" :style="spriteStyle(index)" aria-hidden="true"></span>
                  <h4 class="item-main">
                    {{ proj.name }}
                    <el-icon class="link-icon"><TopRight /></el-icon>
                  </h4>
                  <p class="item-desc">
                    {{ Array.isArray(proj.desc) ? proj.desc.join('\n') : proj.desc }}
                  </p>
                </a>
              </div>
            </div>
          </section>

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
                  <span v-for="(skill, index) in group.items" :key="skill" class="skill-pill">
                    <svg v-if="skillMarks[key][index]" aria-hidden="true" viewBox="0 0 24 24">
                      <use :href="`${skillSprite}#${skillMarks[key][index]}`" />
                    </svg>
                    <span>{{ skill }}</span>
                  </span>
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
import { computed, ref } from 'vue'
import skillSprite from '@/assets/comic/skill-marks.svg?no-inline'
import columbia from '@/assets/comic/columbia.svg?no-inline'
import ucsd from '@/assets/comic/ucsd.svg?no-inline'
import PortraitGlitch from '@/components/PortraitGlitch.vue'
import JourneyTimeline from '@/components/JourneyTimeline.vue'
import HobbyStickers from '@/components/HobbyStickers.vue'
import { useI18n } from 'vue-i18n'
import { useHead } from '@vueuse/head'
import { Message, Briefcase, Cpu, TopRight, Document } from '@element-plus/icons-vue'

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

const campuses = [
  { city: 'NEW YORK', art: columbia, url: 'https://www.columbia.edu/' },
  { city: 'SAN DIEGO', art: ucsd, url: 'https://ucsd.edu/' },
]
type Education = { school: string; degree: string; year: string }
type Project = { name: string; link: string; desc: string | string[] }
const educationList = computed(() => tm('about.highlights.education') as Education[])
const workList = computed(() => tm('about.highlights.work') || [])
const projectList = computed(() => tm('about.highlights.projects') as Project[])
const showPhoto = ref(false)

function onPortraitHover(event: PointerEvent, visible: boolean) {
  if (event.pointerType === 'mouse') showPhoto.value = visible
}

const activeProject = ref(0)
// 横向图集的三个画面与项目展示顺序一致。
const spriteStyle = (index: number) => ({ backgroundPosition: `${(index % 3) * 50}% 0` })

// 分档技能（精通 / 熟练 / 了解）
const SKILL_TIERS = ['expert', 'proficient', 'familiar'] as const
type SkillTier = (typeof SKILL_TIERS)[number]
type SkillGroup = { label: string; items: string[] }

// 对应两种语言中各技能组的顺序，标签文案仍由 i18n 提供。
const skillMarks: Record<SkillTier, string[]> = {
  expert: ['python', 'torch', 'bolt', 'branch', 'chain', 'cone', 'loop', 'function', 'plug', 'search'],
  proficient: ['quant', 'prompt', 'api', 'stream', 'lens', 'learn', 'sql', 'flask', 'async'],
  familiar: ['tensor', 'vue', 'ts', 'chart', 'java', 'redis', 'leaf'],
}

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
