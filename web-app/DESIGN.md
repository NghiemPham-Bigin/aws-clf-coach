# Thiết kế web app / Web app design

Giao diện theo template **EcoTrack – Sustainability Platform** (https://uupm.cc/demo/sustainability-platform), áp dụng quy tắc UX của skill **ui-ux-pro-max** (`.claude/skills/ui-ux-pro-max`, bản b8226e2 từ github.com/nextlevelbuilder/ui-ux-pro-max-skill, MIT).

The skill's `--design-system` search for "education learning platform certification study tracker" proposed Claymorphism with indigo + orange and Baloo 2 / Comic Neue. The requested template takes precedence for the look; the skill supplies the UX rules and the pre-delivery checklist.

## Tokens

Light is the default, as in the template; dark appears only when the learner picks it with the toggle (the choice wins over the theme the claude.ai viewer sets).

| Token | Light (default) | Dark (neutral charcoal, green only on components) |
|---|---|---|
| `--bg` | #ffffff white | #121413 |
| `--bg-alt` (alternate bands) | #f6f8f6 | #181b1a |
| `--card` | #ffffff | #1d2120 |
| `--ink` | #1b4332 forest | #eef2ef |
| `--mute` | #4f6f63 | #a9b2ad |
| `--line` | #e3e8e4 | #2d3330 |
| `--primary` → `--primary-2` (gradient) | #1f7a1f → #3fa34d | #5cc46b → #7fd48b |
| `--tint` (badges, selected) | #e9f4e7 | #203026 |

Domain colours: Cloud Concepts #3d8fc4, Security #c2502a, Technology #2f8f3a, Billing #c98a00, Review #7a8f84, Exam #1b4332.

Type: **Fraunces** 600/700 for headings, **DM Sans** 400/500/700 for body (16px, line-height 1.6). Pill buttons and badges (radius 999px), cards radius 20px with a 1px border and a soft green shadow.

## Pages (Vue 3, no build step)

**Coach chat (popup)**: a floating, non-modal chat panel on every page, opened by the round button at the bottom right, the "Hỏi Coach" nav link, "Hỏi Coach về bài này" or an old `#coach` link. It uses the artifact capability `sample`, declared without web search. On a study page it takes that day's title and key points as context (removable). On screens 1180px and wider the lesson moves left so nothing is covered; on phones it is a bottom sheet. Esc closes it and returns focus. Streamed answers use the app's escaped markdown; history stays in this browser (`clf-coach-chat`); off-topic questions get a fixed bilingual refusal.

Two courses share the pages: CLF-C02 (`#dashboard`, `#plan`, `#day-N`) and SAA-C03 (`#saa`, `#saa-plan`, `#saa-day-N`). Course cards at the top of the dashboard switch between them; progress is kept per course. A course without an active `enroll/<course>` document shows a start card (date picker → `requested`, then the sentence to send Claude).


The app is `index.html` + `styles.css` + `app.js`, with Vue 3.5.46 bundled as `vendor/vue-3.5.46.global.prod.js` (MIT, `vendor/VUE-LICENSE`). Routes are plain hashes, so the browser Back button works:

- **Dashboard `#dashboard`** (also `#plan`, which scrolls to the grid): sticky nav with page tabs (Dashboard / Study), light/dark toggle, VI/EN toggle; hero with "live" progress card (ring + per-domain bars) and two floating stat cards; "Up next" card (first ready lesson not done yet, else today); 90-day grid.
- **Study `#day-N`**: one lesson in a centred 900px column for focus. Top bar: back to dashboard, "All days" drawer (search, grouped by week, Esc closes and returns focus), day N/90, previous/next (also ← →). Pill tabs (scroll sideways on phones), answers hidden until revealed or the day is done, quiz with right/wrong marks and explanations, mark as done.

Components in `app.js`: `AppHeader`, `DashboardPage`, `StudyPage`, `DayDrawer`, `QuizPanel`, `Ic` (SVG icon). One reactive `store` holds language, theme, syllabus, lessons, progress and the route.

## UX checklist applied (ui-ux-pro-max)

- SVG icons from one family (Lucide-style strokes), decorative icons `aria-hidden`; no emoji or text glyphs as icons.
- Touch targets ≥ 44px, visible focus ring, `cursor:pointer` on controls, hover/press transitions 200ms.
- Text contrast ≥ 4.5:1 in light and dark; right/wrong shown by icon + word, not colour alone.
- `prefers-reduced-motion` disables transitions and smooth scroll.
- Checked at 375px and 1280px with no horizontal scroll, in light and dark.
