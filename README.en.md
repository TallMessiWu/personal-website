# JUNLINVERSE · My Personal Website

[Visit the site](https://tallmessiwu.com/) · [中文](./README.md) · [Classic version](https://github.com/TallMessiWu/personal-website/tree/archive/classic)

I work on LLM inference and AI agents. I also take photos, play guitar and go to concerts. My old site looked like VS Code. That worked quite well for engineering projects, but a concert video by The Landlord’s Cat felt a bit out of place.

So I turned the site into a comic book. The homepage is the cover, Daily is the ongoing series, and each collection in Portfolio is a volume. You can find the same recording of 《日暮里》 in Daily and in the band’s collection. The artwork around it might be different, but you are still watching the same performance.

## Four pages

| [Home](https://tallmessiwu.com/home) · Behind the camera and the code | [Daily](https://tallmessiwu.com/daily) · Notes, photos, Live Photos and videos |
| --- | --- |
| ![Daytime cover combining my photo with a comic portrait](./docs/screenshots/home.webp) | ![Daily feed with a pinned concert recording and mixed comic panels](./docs/screenshots/daily.webp) |
| [Portfolio](https://tallmessiwu.com/portfolio) · One volume per collection | [About](https://tallmessiwu.com/about) · My background, projects and hobbies |
| ![Collections arranged on a comic shelf in night mode](./docs/screenshots/portfolio.webp) | ![A collage of my profile, my cat and draggable hobby stickers](./docs/screenshots/about.webp) |

On the About page, my education takes the form of two campus postcards. My work history runs through a series of diagonal comic panels. Hover over a project or focus it with the keyboard to change the picture on the arcade screen. On a phone, each picture sits next to its project title.

## How the artwork works

I liked how different visual styles coexist in *Spider-Man: Across the Spider-Verse*. The site draws on 12 styles: watercolor, American comics, Renaissance sketches, pop art, punk collage, mandala patterns, action painting, ink wash, film noir, futurism, JoJo-inspired manga and digital glitches.

- **Shuffle changes the artwork, not the content.** The site tries to avoid repeating recently used styles. A collection shares its look with its cover. Each post gets its own style and keeps it when opened. Pinned posts and chronological order stay intact.
- **The light bulb switches between day and night.** The site follows your system preference until you choose a theme. Hovering previews the bulb’s opposite state. Clicking changes the theme, navigation portrait and favicon. Switching languages or resizing the window does not reshuffle the artwork.
- **Photos and videos keep their original colors.** Film noir is reserved for text-only posts. You can swipe through a mix of stills and Live Photos, replay a clip and turn on sound. Live Photos start muted. Videos use either the native player or an embedded Bilibili player.

## Run locally

Use Node.js `^20.19.0` or `>=22.12.0` with npm. CI uses Node.js 22.

```bash
git clone https://github.com/TallMessiWu/personal-website.git
cd personal-website
npm ci
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`. The development server supports hot reload.

```bash
npm run type-check  # Check Vue and TypeScript types only
npm run build       # Check types and build into dist/
npm run preview     # Serve the production build locally
```

Daily and Portfolio read from Tencent CloudBase. The screenshots are not a local dataset. To use your own content, set your environment ID in [the CloudBase client](./src/utils/tcb.ts), enable anonymous sign-in, allow your site’s domain and grant read access to public content. See the [data guide](./src/data/GUIDE.en.md) for the `posts` and `collections` schemas. Most of the copy for Home and About lives in the [Chinese and English locale files](./src/locales/).

## Where to start in the code

This is a Vue 3 and TypeScript single-page application built with Vite. It uses Vue Router, Vue I18n, Element Plus and Less.

| What to change | Where to look |
| --- | --- |
| Pages and navigation | [views](./src/views/) · [router](./src/router/index.ts) · [TheHeader.vue](./src/components/TheHeader.vue) |
| Cover, visual styles and day/night palettes | [ComicCover.vue](./src/components/ComicCover.vue) · [useUniverse.ts](./src/composables/useUniverse.ts) · [styles](./src/styles/) · [artwork](./src/assets/comic/) |
| Post previews, details and back navigation | [ComicFeed.vue](./src/components/ComicFeed.vue) · [DailyCard.vue](./src/components/DailyCard.vue) · [useBackClose.ts](./src/composables/useBackClose.ts) |
| Queries and collection membership | [dailyData.ts](./src/data/dailyData.ts) · [portfolioData.ts](./src/data/portfolioData.ts) |

For more implementation details, see the [maintenance notes in Chinese](./.agent/docs/junlinverse.md).

## Deployment and versions

[`master`](https://github.com/TallMessiWu/personal-website/tree/master) is the production branch. The previous VS Code design is preserved on [`archive/classic`](https://github.com/TallMessiWu/personal-website/tree/archive/classic).

The [GitHub Actions workflow](./.github/workflows/deploy.yml) deploys `dist/` with the CloudBase CLI. To deploy your own copy, configure `TCB_SECRET_ID`, `TCB_SECRET_KEY` and `TCB_ENV_ID` in the repository’s Actions secrets. Keep API credentials out of the frontend.

**Before deploying:** Both pushes to `master` and pull requests targeting `master` trigger the workflow. The deployment steps have no separate event guard and attempt to clear the target hosting directory before uploading. Check the triggers, secret permissions and target environment first.

- Frontend: [GitHub](https://github.com/TallMessiWu/personal-website) · [Gitee](https://gitee.com/tallmessiwu/personal-website)
- Admin: [GitHub](https://github.com/TallMessiWu/personal-website-admin) · [Gitee](https://gitee.com/tallmessiwu/personal-website-admin)
- License: [MIT + NO CLAUDE (MITNC-1.0)](./LICENSE)
