import { mkdir, readFile, writeFile } from 'node:fs/promises'
import subsetFont from 'subset-font'

// Fontsource：得意黑、Noto Sans SC Black 6.0.0；Anton、Bangers、Space Mono Bold 6.0.1。
// 得意黑衍生版按保留字名要求更名为 JV Slant，授权见 public/font-licenses。
const zh = JSON.parse(await readFile('src/locales/zh.json', 'utf8'))
const { nav, home, comic, about } = zh
const headings = [
  ...Object.values(nav),
  ...Object.values(home.hero),
  comic.work,
  home.focus.title,
  home.focus.subtitle,
  home.stats.title,
  home.projects.title,
  home.projects.more,
  ...home.quotes.map(quote => quote.text),
  zh.footer.ending,
  ...Object.values(about.sections),
  ...Object.values(zh.notFound),
  about.profile.name,
  about.profile.title,
  about.profile.resume,
]
const chinese = headings.join('').replace(/[\x00-\x7f]/g, '')
const latin = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')

await mkdir('src/assets/fonts', { recursive: true })
for (const [name, text] of Object.entries({
  'jv-slant': chinese,
  'noto-sans-sc': chinese,
  anton: latin,
  bangers: latin,
  'space-mono': latin,
})) {
  const source = await readFile(`scripts/fonts/${name}.woff2`)
  const font = await subsetFont(source, text, {
    targetFormat: 'woff2',
    preserveNameIds: [0, 13, 14],
  })
  await writeFile(`src/assets/fonts/${name}.woff2`, font)
}
