import { computed, ref, type Ref } from 'vue'
import type { Post } from '@/data/dailyData'

// 每次打开站点生成一副新牌。同一页的路由、语言、分页和宽度变化不重抽。
const profiles = {
  wc: ['wash', 'arch'],
  comic: ['slope', 'slice'],
  rena: ['notch', 'arch'],
  pop: ['slope', 'bolt'],
  zine: ['rag', 'slope'],
  mandala: ['arch', 'notch'],
  drip: ['rag', 'wash'],
  sumi: ['wash', 'arch'],
  noir: ['bubble'],
  future: ['notch', 'slice'],
  jojo: ['slice', 'slope'],
  glitch: ['bolt', 'notch'],
} as const
export type World = keyof typeof profiles
export const worlds = Object.keys(profiles) as World[]
const vivid = new Set<World>(['pop', 'zine', 'drip', 'glitch', 'jojo'])
export interface PrintStyle {
  world: World
  shape: string
}
export const edition = ref(0)
export function shuffle() {
  decks.clear()
  edition.value++
}

export function mediaKind(post: Post) {
  if (post.video) return 'video'
  if (post.images?.some((image) => image.video)) return 'live'
  return post.images?.length ? 'image' : 'text'
}

const decks = new Map<string, Map<string, PrintStyle>>()
// 首次分配按展示顺序进行。打散相邻强色，优先补齐尚未出现的画风。
export function useUniverse<T extends { _id: string }>(
  scope: () => string,
  items: Readonly<Ref<T[]>>,
  isText: (item: T) => boolean = () => false,
) {
  return computed(() => {
    const key = `${edition.value}:${scope()}`
    const deck = decks.get(key) ?? new Map<string, PrintStyle>()
    decks.set(key, deck)
    const counts = new Map<World, number>()
    const recent: World[] = []
    const result = new Map<string, PrintStyle>()
    for (const item of items.value) {
      const text = isText(item)
      const id = `${item._id}:${text}`
      let style = deck.get(id)
      if (!style) {
        let best = Infinity
        let world: World = 'wc'
        for (const candidate of worlds) {
          if (!text && candidate === 'noir') continue
          const score =
            (counts.get(candidate) ?? 0) * 2 +
            (recent.includes(candidate) ? 100 : 0) +
            (vivid.has(candidate) && vivid.has(recent[0]) ? 1.5 : 0) +
            Math.random()
          if (score < best) {
            best = score
            world = candidate
          }
        }
        const shapes = profiles[world]
        style = { world, shape: text ? 'bubble' : shapes[Math.floor(Math.random() * shapes.length)] }
        deck.set(id, style)
      }
      result.set(item._id, style)
      counts.set(style.world, (counts.get(style.world) ?? 0) + 1)
      recent.unshift(style.world)
      if (recent.length > 8) recent.pop()
    }
    return result
  })
}
