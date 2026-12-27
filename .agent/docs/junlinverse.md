# JUNLINVERSE 维护说明

[正式站](https://tallmessiwu.com/) 使用 `master`。漫画版已合入主分支，`feature/junlinverse` 是首次改版的开发分支，不是后续工作的固定起点。`archive/classic` 保留旧版前端代码，不是 CloudBase 数据快照。

## 视觉语言

- 用不同的美术手法区分页面，而不是给同一套卡片换背景色。首页从漫画封面延续到技术分镜与气泡，日常让真实媒体成为主体，作品集沿用各卷独立封面，关于页用贴纸、时间轴和档案呈现经历。页脚以「未完待续」收尾。
- `TheHeader.vue`：当前页用黄色墨边贴纸，悬停与键盘聚焦时突出章节色，按下回压。手机用四格漫画目录，保留同页刷新、语言和主题开关。灯泡亮起时保留 `#ffb142` 光晕。鼠标移入预览相反状态，移出取消；点击后保持新状态。触屏直接切换，不模拟悬停。浅色使用蓝紫墨线头像，深色使用霓虹头像，浏览器图标同步。
- `ComicCover.vue` 与 `cover.css`：手机标题和人物按同一宽度基准构图，不用屏幕高度撑开两者。检查首页和页脚猫咪静止、悬停时均不裁切。
- 关于页各节保持不同构图：教育经历是校园明信片，工作经历是斜切分镜，项目展示是像素街机，技能树保留三列分组。新增教育或项目时同步检查中英文顺序与 `About.vue` 中的插画映射；手机端不依赖悬停读取信息。

## 数据与展示

- 保留 `/home`、`/daily`、`/portfolio`、`/about` 四个路由。`ComicCover.vue` 使用 `src/assets/comic/` 内的原创图层。日常和作品集仍通过 `src/data/` 读 CloudBase，不读取本地 Demo 数据。
- `dailyData.ts` 当前按日期降序取至多 100 篇。`Daily.vue` 在返回集内先排置顶、再按日期降序，筛选后每批显示 12 篇。没有精选区。注意这不是云端全量分页，排在查询范围外的旧帖即使置顶也不会显示。
- `portfolioData.ts` 对合集按置顶优先、`latestPostDate` 降序排列。`Portfolio.vue` 在合集内按帖子日期降序。帖子与合集的字段见[数据指南](../../src/data/GUIDE.zh.md)。
- `ComicFeed.vue` 只负责预览：DOM 按原顺序渲染，先用网格占位，随后根据实际高度排入最短列。用 `ResizeObserver` 监听尺寸变化，用 `@load.capture` 捕获图片加载并防抖重测。
- `useUniverse.ts` 按列表作用域和内容标识缓存画风与轮廓。合集封面和合集内页共享画风；帖子独立分配，预览和展开共享画风。按顺序避开最近 8 个已分配主题，不保证所有几何邻居均不同。黑色电影仅分配给无媒体帖子。刷新页面或点击「切换宇宙」重新分配。
- `universe.css` 管理画风变量与关键帧，`panels.css` 管理异形轮廓。裁切仅限预览。`DailyCard.vue` 的原图、Live、原生视频和 B 站播放器使用原始媒体，视频附近不用背景模糊。B 站直达链接供嵌入不可用时使用。
- `JourneyTimeline.vue` 按月分配轨道，时间轴短标题使用中英文 `about.timeline[].short`，点击事件展示完整记录。装饰动效跟随系统的「减少动态效果」偏好。
- 日夜色板见 `src/styles/editions.less`。默认跟随系统，手动切换后保存在 `user-theme`，不改变随机画风分配或媒体颜色。
- 慢加载超过 200ms 时，日常和合集内页使用 `ComicFeed.vue` 布局混合图文骨架，书架使用 7:10 的漫画骨架。加载期间不显示虚构文字和置顶状态。

## 发布与归档

- `gitee`：`https://gitee.com/tallmessiwu/personal-website.git`，腾讯云开发 CI/CD 触发源。
- `github`：`https://github.com/TallMessiWu/personal-website.git`，GitHub Actions 部署源。两端推送规则见 [AGENTS.md](../../AGENTS.md)。
- [部署工作流](../../.github/workflows/deploy.yml) 监听推送至 `master` 和以 `master` 为目标的 PR。当前没有将部署步骤限定为 push；有可用密钥时，PR 也可能清空并重发托管目录。不要把 PR 当成无副作用的预览。
- 发布后按提交 SHA 核对 CI 结果，再对比正式首页的入口脚本与同一版本 `dist/index.html` 的资源名。普通请求和带版本参数的请求结果不同时，先排查缓存。

## 本地验证

运行 `npm run dev`（Vite 自动热更新），打开终端输出的地址。执行 `npm run build` 检查 Vue 类型并打包。验证置顶与分页、筛选清空、切换画风、详情与全屏逐层返回、双语和窄屏显示。测试时以云端实际数量为准，不依赖固定帖子编号或固定合集数量。

中英文 README 共用 [docs/screenshots/](../../docs/screenshots/) 下的 `home.webp`、`daily.webp`、`portfolio.webp`、`about.webp`。主要视觉改版后用生产预览重截，等待字体和首屏图片加载完毕。截图不放到 `public/`，避免随站点部署。
