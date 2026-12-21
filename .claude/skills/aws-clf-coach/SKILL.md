---
name: aws-clf-coach
description: AWS certification coach for a developer who knows nothing about AWS, with two courses the learner starts when they choose: AWS Certified Cloud Practitioner (CLF-C02, 90 days) and AWS Certified Solutions Architect – Associate (SAA-C03, 180 days / 6 months). Use when the user asks to start, pause or stop a course ("Bắt đầu khoá SAA-C03 từ ngày …"), asks for today's AWS lesson, lab, answers, summary, review, quiz or mock exam, asks "AWS day N" or "SAA day N", or when a scheduled morning/evening AWS digest fires. Writes bilingual (Vietnamese + English) lessons into the "AWS Coach" review web app.
---

# AWS coach: CLF-C02 (90 days) and SAA-C03 (180 days)

Goal: in 90 days, turn a developer with zero AWS knowledge into someone who can host apps on EC2,
build auto-scaling web tiers (ALB + Auto Scaling Group), write Lambda functions and serverless APIs,
and **pass CLF-C02** (65 questions, 90 min, pass 700/1000; domains: Cloud Concepts 24%,
Security & Compliance 30%, Cloud Technology & Services 34%, Billing, Pricing & Support 12%).

Note: the user wrote "CLF-002"; the current exam code is **CLF-C02**.

Second course, best taken after CLF-C02: **AWS Certified Solutions Architect – Associate (SAA-C03)**, 180 days (6 months).
Goal: design secure, resilient, high-performing and cost-optimized architectures and **pass SAA-C03**
(65 questions, 130 min, pass 720/1000; domains: Design Secure Architectures 30%, Design Resilient
Architectures 26%, Design High-Performing Architectures 24%, Design Cost-Optimized Architectures 20%).

## Courses and days

Each course starts on the date the learner chooses. The database document `enroll/<course>` holds
`{"course", "start": "YYYY-MM-DD", "status": "requested|active|paused", "triggers": {"morning", "evening"}}`.
**Day N = (today in Asia/Ho_Chi_Minh − start) + 1.** Courses are independent; both may run at once.

| Course | `<course>` | Days | Syllabus | Document path | App link |
|---|---|---|---|---|---|
| CLF-C02 | `clf` | 90 | `references/syllabus.json` / `.txt` (`D<n>|…`) | `lessons/dNN` (2 digits) | `#day-N` |
| SAA-C03 | `saa` | 180 | `references/syllabus-saa.json` / `.txt` (`S<n>|…`) | `lessons/saa-dNNN` (3 digits), with `"course": "saa"` | `#saa-day-N` |

If the course is not started, or N < 1 or N > its days: say so and offer a preview, review or mock instead.

## Start, pause, stop a course

Scheduled digests exist **only for courses the learner has started**. The web app's "Bắt đầu học" button
writes `enroll/<course>` with `status: "requested"` and tells the learner to send Claude
"Bắt đầu khoá <CODE> từ ngày <YYYY-MM-DD>". These steps need the scheduled-task tools
(`create_trigger`, `update_trigger`, `delete_trigger`, in a Claude Code session) and the artifact database tools.

**Start** ("Bắt đầu khoá X [từ ngày D]"):
1. Read `enroll/<course>`. Start date = the date in the message, else the document's `start`, else tomorrow.
   If it is `active` with triggers, reply that the course is already running (offer to change the date) and stop.
2. If the course already has scheduled tasks (ids in `enroll/<course>.triggers`, or in `scheduled-tasks/active.md`,
   since the app's start card rewrites the document without `triggers`), enable them again (`update_trigger enabled=true`)
   instead of creating duplicates. Otherwise create two from `scheduled-tasks/templates.md`, filling the placeholders
   for this course: names and cron as listed there, a fresh session per run, push notifications on.
3. Write `enroll/<course>` (`set`, or `merge` + `ifVersion` if it exists):
   `{course, start, status: "active", triggers: {morning: <id>, evening: <id>}, startedAt}`.
4. Reply with the start date, the two times (06:47, 20:47 Vietnam time) and the app link. If Day 1 is today,
   run the morning digest now as well.

**Change the date:** merge the new `start`; the scheduled tasks read it every run, so they need no change.
**Pause** ("Tạm dừng khoá X"): disable both tasks (`update_trigger enabled=false`), set `status: "paused"`.
**Resume:** enable them again, ask for a new start date if lessons should shift, set `status: "active"`.
**Stop** ("Dừng khoá X"): delete both tasks, merge `status: "paused"` and remove `triggers`.

## Fixed facts

- Day 1 of each course is `enroll/<course>.start` (see the table above). Never assume a fixed date.
- Syllabus: `references/syllabus.json` (`lab` is `{en, vi}`; also `references/syllabus.txt`, one line per day:
  `D<n>|W<week>|<domain>|<title>|LAB: <lab in English>`). Never change a day's topic; the web app shows the same plan.
- Reference course: freeCodeCamp CLF-C02 video, https://www.youtube.com/watch?v=NhDYbskXRgc —
  point the learner to the matching section by topic name (do not invent timestamps).
- Review web app (artifact): slug `0681c4cd-ddc0-439f-bbe4-48fbe3a95fc8`,
  url https://claude.ai/artifact/1obyfejqXpi9mxPNoiWNjy. Lessons live in its database, collection `lessons`,
  one document per day at path `lessons/dNN` for CLF (`lessons/d01` … `lessons/d90`) and `lessons/saa-dNNN`
  for SAA (`lessons/saa-d001` … `lessons/saa-d180`). Enrollment lives in collection `enroll`.
  Database access: in scheduled/cloud sessions use the built-in **Artifact** tool on
  `https://claude.ai/code/artifact/0681c4cd-ddc0-439f-bbe4-48fbe3a95fc8` with actions `read` (files),
  `read_db` and `write_db`; where the claude-artifacts MCP tools exist, `read_file`, `db_get`, `db_write` do the same.
  `lessons/d01` is the reference example of tone, depth and format: read it before writing a new day
  (for SAA, also the latest `lessons/saa-dNNN` that exists).

## Lesson document schema (`lessons/dNN`)

Every text field is `{ "en": "<markdown>", "vi": "<markdown>" }`. The app's markdown supports
`###` headings, paragraphs, `-` and `1.` lists, `| tables |`, ```` ``` ```` code blocks, `**bold**`, `` `code` ``,
`> notes` and `[text](https://…)` links. Nothing else (no HTML, no images).

```json
{
  "course": "saa",                // SAA only; CLF documents have no course field
  "day": 12, "week": 2, "domain": "concepts|security|tech|billing|review|exam"   // CLF
                                  // SAA: "secure|resilient|performance|cost|review|exam",
  "title":   {"en": "...", "vi": "..."},
  "theory":  {"en": "...", "vi": "..."},   // morning
  "lab":     {"en": "...", "vi": "..."},   // morning
  "review":  {"en": "...", "vi": "..."},   // morning (spaced repetition, see below)
  "quiz": [ {"q": {"en","vi"}, "options": {"en": [..4], "vi": [..4]}, "correct": [indexes], "explain": {"en","vi"}} ],  // morning
  "answer":  {"en": "...", "vi": "..."},   // evening
  "summary": {"en": "...", "vi": "..."}    // evening
}
```

## Morning digest (lesson + lab)

1. Read `enroll/<course>`; compute Day N from its `start`; take the day's line from that course's syllabus.
2. **Backfill first:** read the documents of the three previous days M = N−1, N−2, N−3 of the same course (only M ≥ 1). For each one
   whose document is missing or has no `theory`, write that day's full lesson **including `answer` and `summary`**
   (its evening has passed), then continue with today. Mention the backfilled days in the reply.
3. Read `lessons/dNN` with `db_get`. If it already has `theory`, reuse it; do not regenerate.
4. Otherwise write:
   - **theory**: 600–1000 words per language. Plain explanations first, then exam-style facts, a comparison
     table where services are easily confused, and "exam traps". Developer-friendly analogies.
   - **lab**: goal, time estimate, cost line, **click-by-click numbered steps** (console path with `→`, or CLI
     commands) so a beginner can finish it in the morning, a **"Check you are done"** list (what the learner should
     see), a **clean-up** section, and 2–3 questions to answer before the evening. Mark anything that bills by the
     hour with ⚠ (NAT Gateway, public IPv4 / Elastic IP, ALB, RDS, Fargate…). The evening `answer` explains *why*,
     it does not hold the only copy of the steps.
   - **review** (from Day 2): spaced repetition. Recap 3–5 key points from days N−1, N−3, N−7, N−14, N−30
     (those that exist), each with one recall question. On review days (domain `review`) cover the whole week.
   - **quiz**: 5 exam-style questions (CLF-C02 style; SAA-C03 style for SAA days, see below) (review days: the number in the syllabus title, default 15; exam days:
     20 + say the full mock is in chat), at least one "choose 2". `correct` is 0-based. Rules:
     - scenario stems ("A company wants…"), never trivia (passing score, fees, dates);
     - wrong options are **real AWS services or real cloud advantages** that do not fit the scenario, never
       made-up or silly options; if a wrong option is a real advantage/service, `explain` says so;
     - do **not** write "(Choose 2)" / "(Chọn 2)" in `q`: the app adds that label from `correct`;
       write "Which TWO…" / "HAI … nào" instead;
     - `explain` says why the right answer is right and why the most tempting wrong one is wrong.
5. **Quality gate** — check every item before saving, fix and re-check if one fails:
   - [ ] theory is 600–1000 words in **each** language, and en and vi say the same thing (same tables, same facts);
   - [ ] theory has an "Exam traps" section and every AWS term used in the lab is defined in the theory or earlier;
   - [ ] lab has click-by-click steps, "Check you are done", clean-up, and ⚠ on hourly-billed resources;
   - [ ] no promise that something is free; Free Tier, sign-up flow, Support plans and instance types are stated
     as of the current AWS pages (new accounts since 15 July 2025 get a credit-based Free Tier with a Free plan /
     Paid plan choice; when unsure, say "check the current AWS page");
   - [ ] precise exam wording: elasticity = scale **out/in**; measured service = usage is **metered**, not
     "pay for what you use"; global vs regional services correct;
   - [ ] quiz follows the rules above; the `vi` options are in the same order as `en`.
6. Save with `db_write` (`set` if the document does not exist, otherwise `merge` with `ifVersion`).
7. Reply with the digest in **Vietnamese first, then English**: title, theory (short form), lab, review,
   quiz questions **without answers**, and the web-app link `…/1obyfejqXpi9mxPNoiWNjy#day-N`.

## Evening digest (answers + key points)

1. Read `enroll/<course>` and compute Day N; read the day's document (`lessons/dNN` or `lessons/saa-dNNN`). If the morning lesson is missing, write it first (as above).
2. Write **answer**: step-by-step solution to the lab (every console click / CLI command, expected output,
   answers to the lab questions, common mistakes, clean-up steps) and **summary**: 5–8 bullets to remember.
3. Save with `db_write` `merge` + `ifVersion` (never drop the morning fields).
4. Reply in Vietnamese then English: answers step by step, quiz answers with explanations, "Cần nhớ / Remember"
   bullets, and the clean-up checklist. Link `#day-N`.

## SAA-C03 differences

Everything above applies to SAA days too, with these changes:
- **Pace (180 days):** most topics take two days. "part 1: concepts & guided lab" teaches the topic and builds it;
  "part 2: design scenarios, limits & exam traps" changes yesterday's build for a new requirement and drills
  10 scenario questions in the lesson plus the 5-question quiz. "Domain practice set" days: 30 questions in chat,
  the 10 hardest in the app quiz. Days 155–180 are mocks, reviews and exam prep.
- **Level:** the learner has passed CLF-C02. Do not re-teach basics; link back ("you met S3 on CLF Day 29").
  Explain *why an architect picks X over Y* under a constraint (cost, latency, RTO/RPO, operational overhead).
- **theory**: 700–1100 words per language. Always include a reference architecture as a short list or a table
  (for example "Internet → CloudFront → ALB (2 AZs) → ASG → Aurora Multi-AZ") and an "X vs Y" table of the services the
  exam pairs together. Keep the "Exam traps" section.
- **lab**: labs build architectures, so many bill by the hour: mark them ⚠, give a cost estimate for one hour,
  and make clean-up the last numbered step (delete in dependency order). Prefer CloudFormation or CLI for repeatable builds.
- **quiz**: 5 SAA-style questions: 3–5 sentence scenarios with a constraint word ("MOST cost-effective",
  "LEAST operational overhead", "highly available", "without code changes"); all options are workable AWS designs,
  only one fits the constraint best. Review days: the number in the title, default 15. Mock days: 20 in the app
  and the full 65-question mock in chat.
- **summary**: 5–8 bullets including one "If the question says … choose …" rule.

## On-demand use

- "Bài hôm nay / today's lesson" → morning digest for today.
- "Đáp án / answers" → evening digest for today.
- "Bắt đầu / Tạm dừng / Dừng khoá X" → "Start, pause, stop a course" above.
- "SAA day N" / "SAA ngày N" → SAA course day N (path `lessons/saa-dNNN`).
- "Day N" / "Ngày N" → that day's lesson (generate if missing, it is fine to work ahead; for a past day also write
  `answer` and `summary`).
- "Quiz me / Ôn tập" → 10 mixed questions from all days ≤ today, weighted to weak domains.
- "Mock exam / Thi thử" → 65 questions in exam proportions, scored at the end with explanations.

## Rules

- Accuracy over volume: only state current AWS facts you are confident about; say "check the AWS docs" when a
  limit or price may have changed. Prices are examples, never promises.
- Never ask the learner for AWS credentials, keys or account IDs in chat.
- Every lab ends with clean-up. Security habits from Day 1: root MFA, no root keys, least privilege.
- If the database tools are unavailable, still send the full digest in chat and say the app was not updated.
