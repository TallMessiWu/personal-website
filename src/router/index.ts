import { nextTick } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { motionOff } from '@/composables/useMotion'
import Index from "../views/Index.vue"
import Home from "../views/Home.vue";

const routes = [
  {
    path: '/',
    component: Index,
    name: "Index",
    redirect: "/home",
    children: [
      {
        path: "home",
        component: Home,
        name: "Home"
      },
      {
        path: "daily",
        component: () => import("../views/Daily.vue"),
        name: "Daily"
      },
      {
        path: "portfolio",
        component: () => import("../views/Portfolio.vue"),
        name: "Portfolio"
      },
      {
        path: "about",
        component: () => import("../views/About.vue"),
        name: "About"
      },
      {
        path: ':pathMatch(.*)*',
        component: () => import('../views/NotFound.vue'),
        name: 'NotFound'
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 到这里异步章节已加载。先捕获旧页，放行导航，等新页渲染完再捕获下一帧。
router.beforeResolve((to, from) => {
  if (!from.name || to.name === from.name || motionOff.value || !document.startViewTransition) return

  to.meta.snapshot = true
  return new Promise<void>((resume) => {
    document.startViewTransition(() => new Promise<void>((rendered) => {
      const remove = router.afterEach((target) => {
        if (target !== to) return
        remove()
        nextTick(rendered)
      })
      resume()
    }))
  })
})

export default router