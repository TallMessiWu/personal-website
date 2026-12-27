import { ref } from 'vue'

// 装饰动画仅跟随系统设置，不再读取旧版页面按钮留下的偏好。
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
export const motionOff = ref(preference.matches)
preference.addEventListener('change', event => {
  motionOff.value = event.matches
})
