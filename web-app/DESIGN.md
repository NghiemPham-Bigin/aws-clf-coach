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

## Layout (from the template)

1. Sticky blurred nav: logo, section links, light/dark toggle (sun/moon; light by default, the choice is remembered in the browser), language pill toggle, primary CTA.
2. Hero, two columns: badge, serif headline with a gradient phrase, lead, two CTAs, three check items; right: "live" progress card (ring + per-domain bars) with two floating stat cards.
3. Alternate band: centred section header (badge, title, lead), legend, 90-day grid.
4. Lesson area: search + day list card, lesson card with pill tabs, quiz with right/wrong marks and explanations.
5. Dark forest footer.

## UX checklist applied (ui-ux-pro-max)

- SVG icons from one family (Lucide-style strokes), decorative icons `aria-hidden`; no emoji or text glyphs as icons.
- Touch targets ≥ 44px, visible focus ring, `cursor:pointer` on controls, hover/press transitions 200ms.
- Text contrast ≥ 4.5:1 in light and dark; right/wrong shown by icon + word, not colour alone.
- `prefers-reduced-motion` disables transitions and smooth scroll.
- Checked at 375px and 1280px with no horizontal scroll, in light and dark.
