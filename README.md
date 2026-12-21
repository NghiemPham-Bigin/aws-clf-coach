# aws-clf-coach

Học AWS trong 180 ngày: 90 ngày Cloud Practitioner (CLF-C02), rồi 90 ngày Solutions Architect Associate (SAA-C03). Bài học buổi sáng, đáp án buổi tối, ôn tập ngắt quãng và một web app song ngữ (Tiếng Việt / English) để xem lại bài.

*A 180-day AWS coach for a developer starting from zero: CLF-C02 for 90 days, then SAA-C03 for 90 days. A Claude skill, two daily scheduled tasks and a bilingual review web app.*

- **CLF-C02 Day 1:** 2026-12-22 · **SAA-C03 Day 1:** 2027-03-22 (Asia/Ho_Chi_Minh)
- **Web app:** https://claude.ai/artifact/1obyfejqXpi9mxPNoiWNjy
- **Video course:** [freeCodeCamp CLF-C02](https://www.youtube.com/watch?v=NhDYbskXRgc)

## Cấu trúc / Layout

| Path | Nội dung / What it is |
|---|---|
| `.claude/skills/aws-clf-coach/SKILL.md` | The skill: how to write the morning and evening digests, the lesson schema, spaced review, rules. It loads by itself in any Claude Code session that has this repo. |
| `.claude/skills/aws-clf-coach/references/syllabus-saa.json` / `.txt` | Course 2: the 90-day SAA-C03 plan (Secure 30%, Resilient 26%, High-Performing 24%, Cost-Optimized 20%), starting 2027-03-22, the day after CLF Day 90. Lessons: `lessons/saa-d01` … `lessons/saa-d90`; app routes `#saa`, `#saa-day-N`. |
| `.claude/skills/aws-clf-coach/references/syllabus.json` / `.txt` | The 90-day plan aligned to the four CLF-C02 domains (Cloud Concepts 24%, Security 30%, Technology 34%, Billing 12%). |
| `web-app/index.html`, `app.js`, `styles.css`, `syllabus.json` | Source of the review web app (Vue 3, two pages: dashboard and study; see `web-app/DESIGN.md`) (artifact `0681c4cd-ddc0-439f-bbe4-48fbe3a95fc8`). Lessons are stored in its database, collection `lessons`, documents `lessons/d01` … `lessons/d90`. |
| `web-app/seed/d01.json` | The full Day 1 lesson, the reference example for every later day. |
| `.claude/agents/student.md`, `.claude/agents/examiner.md` | Two evaluation subagents. **student** studies only what the course delivered and takes an exam, marking what was not taught; **examiner** writes the exam with a sealed key, grades it (the *taught score* is the headline) and audits the content. |
| `evaluation/` | Week 1 evaluation: exam, answers, grading, both reports, and `improvement-spec.md` (what was changed because of them). |
| `scheduled-tasks/morning.md`, `scheduled-tasks/evening.md` | The prompts and schedules of the two daily scheduled tasks (06:47 and 20:47 Vietnam time). |

## Cách dùng / How to use

- In a Claude Code session with this repo, ask: "Bài hôm nay", "Đáp án hôm nay", "AWS ngày 5", "Quiz me", "Thi thử".
- The scheduled tasks read `coach/SKILL.md` and `coach/syllabus.txt` from the web app artifact, not from this repo. **After you change the skill here, upload it to the artifact again** (as `coach/SKILL.md` and `coach/syllabus.txt`) so the daily messages follow the new version.
- The app reads `syllabus.json` for the 90-day grid. If you change the plan, change both copies (`web-app/` and `references/`) and republish the app.
