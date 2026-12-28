<template>
  <div class="footer-container">
    <div class="footer-content">
      <div class="final-panel">
        <div class="ending">
          <b>{{ t('footer.ending') }}</b>
          <img src="@/assets/comic/cat.webp" alt="" class="footer-cat" />
        </div>
        <div class="social-links">
          <a
            href="https://space.bilibili.com/10648168"
            target="_blank"
            class="social-item"
            title="Bilibili"
          >
            <img src="@/assets/social_media_icons/bilibili.svg" alt="Bilibili" class="social-icon" />
          </a>
          <a
            href="https://www.douyin.com/user/MS4wLjABAAAAFFxO6T_aOrvOqoQXG8Fwv5wXOnSaAPFzQDEJVN_QLhQ"
            target="_blank"
            class="social-item"
            title="Douyin"
          >
            <img
              src="@/assets/social_media_icons/douyin.svg"
              alt="Douyin"
              class="social-icon douyin-icon"
            />
          </a>
          <a
            href="https://xhslink.com/m/3gbekZOrRlV"
            target="_blank"
            class="social-item"
            title="Xiaohongshu"
          >
            <img
              src="@/assets/social_media_icons/xiaohongshu.svg"
              alt="Xiaohongshu"
              class="social-icon"
            />
          </a>
          <a href="https://weibo.com/u/5901045669" target="_blank" class="social-item" title="Weibo">
            <img
              src="@/assets/social_media_icons/weibo.svg"
              alt="Weibo"
              class="social-icon weibo-style"
            />
          </a>
          <a href="https://gitee.com/tallmessiwu" target="_blank" class="social-item" title="Gitee">
            <img
              src="@/assets/social_media_icons/gitee.svg"
              alt="Gitee"
              class="social-icon gitee-style"
            />
          </a>
          <a
            href="https://www.instagram.com/tallmessiwu/"
            target="_blank"
            class="social-item instagram-style"
            title="Instagram"
          >
            <img
              src="@/assets/social_media_icons/instagram.png"
              alt="Instagram"
              class="social-icon instagram-icon"
            />
          </a>
          <a href="https://github.com/TallMessiWu" target="_blank" class="social-item" title="GitHub">
            <img
              src="@/assets/social_media_icons/github.svg"
              alt="GitHub"
              class="social-icon github-style"
            />
          </a>
        </div>
      </div>
      <div class="colophon">
        <p class="copyright">{{ t('footer.rights') }}</p>
        <div class="beian-links">
          <a
            class="gongan-link"
            href="https://beian.mps.gov.cn/#/query/webSearch?code=32030302308122"
            rel="noreferrer"
            target="_blank"
          >
            <img src="@/assets/beian_icon.png" alt="" class="gongan-icon" />
            苏公网安备32030302308122号
          </a>
          <span class="beian-divider">|</span>
          <a class="icp-link" href="https://beian.miit.gov.cn/" rel="noreferrer" target="_blank">苏ICP备2026009767号-1</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<style scoped lang="less" src="@/styles/footer.less"></style>
