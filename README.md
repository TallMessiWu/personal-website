# JUNLINVERSE · 我的小站

[访问网站](https://tallmessiwu.com/) · [English](./README.en.md) · [旧版网站源码](https://github.com/TallMessiWu/personal-website/tree/archive/classic)

我平时做大模型推理和 Agent 开发，也喜欢拍照、弹吉他、听现场。把这些东西放在同一个网站上，最开始用的是 VS Code 风格。写技术项目挺合适，拿来放房东的猫的演出视频，我总觉得差点意思。

所以这次我把网站做成了一本可以翻的漫画。首页是封面，日常是连载，作品集把同一主题的帖子收成一卷。比如你可以从「日常」点开《日暮里》，也可以在「房东的猫！！！」这本漫画里找到它。两次看到的分镜可能不同，打开的还是同一条记录。

## 四个页面

| [首页](https://tallmessiwu.com/home) · 拿相机的我，和我写的代码 | [日常](https://tallmessiwu.com/daily) · 文字、照片、实况和视频 |
| --- | --- |
| ![日间首页，真人和漫画拼接的封面](./docs/screenshots/home.webp) | ![日常瀑布流，置顶的演出记录和不同画风的分镜](./docs/screenshots/daily.webp) |
| [作品集](https://tallmessiwu.com/portfolio) · 一本漫画，一个合集 | [关于](https://tallmessiwu.com/about) · 经历、项目和爱好 |
| ![夜间漫画书架，按主题陈列的合集](./docs/screenshots/portfolio.webp) | ![关于页的拼贴档案、抱猫头像和可拖动的贴纸](./docs/screenshots/about.webp) |

在「关于」里，教育经历是两张校园明信片，工作经历是斜切分镜。把鼠标移到不同项目上，旁边的像素街机就会换画面。用键盘聚焦也可以。手机上，画面直接放在项目名旁边。

## 画风怎么切换？

我喜欢《蜘蛛侠：纵横宇宙》里不同画风共存的感觉。这里也用了 12 套视觉主题：水彩、美漫、文艺复兴手稿、波普、朋克拼贴、曼陀罗纹样、行动绘画、水墨、黑色电影、未来主义、JOJO 风格漫画和数字故障。

- **「切换宇宙」换画风，不换内容。** 分配时尽量避开近期出现的画风。合集封面和内页用同一套主题，每篇帖子再独立分配。点开帖子，详情沿用刚才那张卡片的画风。置顶和时间顺序不变。
- **灯泡切换日夜模式。** 默认跟随系统，也可以手动选择。鼠标悬停时只有灯泡预览亮灭，点击才切换全站主题、导航头像和浏览器图标。换语言或调整窗口大小不会重抽画风。
- **媒体保留原色。** 黑白画风只分配给纯文字帖。多图可以左右滑动，静态照片和 Live Photo 可以混排。实况默认静音，可重播、开声音。视频支持原生播放器和 B 站嵌入。

## 本地运行

需要 Node.js `^20.19.0` 或 `>=22.12.0` 和 npm。CI 使用 Node.js 22。

```bash
git clone https://github.com/TallMessiWu/personal-website.git
cd personal-website
npm ci
npm run dev
```

打开 Vite 输出的本地地址，通常是 `http://localhost:5173`。开发服务器支持热更新。

```bash
npm run type-check  # 只做 Vue / TypeScript 类型检查
npm run build       # 类型检查并构建到 dist/
npm run preview     # 本地预览上一步的构建产物
```

日常和作品集读取腾讯云 CloudBase，不使用截图或本地演示数据。要换成自己的内容，请在 [CloudBase 初始化文件](./src/utils/tcb.ts) 中指定自己的环境，启用匿名登录，配置站点域名和公开内容的读取权限。按[数据录入指南](./src/data/GUIDE.zh.md)准备 `posts` 和 `collections`。首页和关于页的大部分文案在[中英文语言包](./src/locales/)中。

## 从哪里开始看代码

这是一个 Vue 3 + TypeScript 单页应用，用 Vite 构建，配合 Vue Router、Vue I18n、Element Plus 和 Less。

| 想改什么 | 从这里找 |
| --- | --- |
| 四个页面和导航 | [views](./src/views/) · [router](./src/router/index.ts) · [TheHeader.vue](./src/components/TheHeader.vue) |
| 漫画封面、画风和日夜配色 | [ComicCover.vue](./src/components/ComicCover.vue) · [useUniverse.ts](./src/composables/useUniverse.ts) · [styles](./src/styles/) · [美术素材](./src/assets/comic/) |
| 帖子列表、详情和逐层返回 | [ComicFeed.vue](./src/components/ComicFeed.vue) · [DailyCard.vue](./src/components/DailyCard.vue) · [useBackClose.ts](./src/composables/useBackClose.ts) |
| 数据读取和合集关联 | [dailyData.ts](./src/data/dailyData.ts) · [portfolioData.ts](./src/data/portfolioData.ts) |

更多实现细节见 [JUNLINVERSE 维护说明](./.agent/docs/junlinverse.md)。

## 部署与版本

[`master`](https://github.com/TallMessiWu/personal-website/tree/master) 是正式版本。改版前的 VS Code 风格保留在 [`archive/classic`](https://github.com/TallMessiWu/personal-website/tree/archive/classic)。

[GitHub Actions 工作流](./.github/workflows/deploy.yml) 使用 CloudBase CLI 部署 `dist/`。自行部署时，需要在仓库的 Actions Secrets 中配置 `TCB_SECRET_ID`、`TCB_SECRET_KEY`、`TCB_ENV_ID`。不要把 API 密钥写进前端。

**注意：** 当前工作流在推送到 `master` 或向 `master` 提交 PR 时都会触发，部署步骤没有单独的事件限制，且部署前会尝试清空目标托管目录。使用自己的环境前，请核对触发条件、密钥权限和目标环境。

- 前端：[GitHub](https://github.com/TallMessiWu/personal-website) · [Gitee](https://gitee.com/tallmessiwu/personal-website)
- 后台管理：[GitHub](https://github.com/TallMessiWu/personal-website-admin) · [Gitee](https://gitee.com/tallmessiwu/personal-website-admin)
- 许可证：[MIT + NO CLAUDE（MITNC-1.0）](./LICENSE)
