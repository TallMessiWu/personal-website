import {createApp} from 'vue'
import { createHead } from '@vueuse/head'

import "./main.less"
import "./styles/fonts.css"
import "./styles/universe.css"
import "./styles/editions.less"

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

import App from './App.vue'
// ⚠️ 必须在 router import 之前引入，确保 popstate 拦截器先于 vue-router 注册
import '@/composables/useBackClose'
import router from './router'
import i18n from './locales/i18n'

const app = createApp(App)
const head = createHead()
app.use(head)

// 使用Element Plus UI 库
app.use(ElementPlus)
// 注册所有
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}

app.use(router)
app.use(i18n)

// SPA 路由回退：从 404.html 跳转回来后恢复原始路径
const redirectPath = sessionStorage.getItem('spa-redirect');
if (redirectPath) {
  sessionStorage.removeItem('spa-redirect');
  router.replace(redirectPath);
}

// 用来处理路由跳转后页面滚动到顶部
router.afterEach((to, from, next) => {
    window.scrollTo(0, 0);
});

app.mount('#app')
