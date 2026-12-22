---
name: aws-clf-coach
description: AWS certification coach for a developer who knows nothing about AWS, with eleven courses the learner starts when they choose: Cloud Practitioner (CLF-C02, 90 days), AI Practitioner (AIF-C01), Solutions Architect – Associate (SAA-C03, 180 days), Developer – Associate (DVA-C02), CloudOps Engineer – Associate (SOA-C03), Machine Learning Engineer – Associate (MLA-C01), Data Engineer – Associate (DEA-C01), Solutions Architect – Professional (SAP-C02), DevOps Engineer – Professional (DOP-C02), Security – Specialty (SCS-C03) and Advanced Networking – Specialty (ANS-C01). Topics shared between courses are one lesson, learned once. Use when the user asks to start, pause or stop a course ("Bắt đầu khoá DVA-C02 từ ngày …"), asks for today's AWS lesson, lab, answers, summary, review, quiz or mock exam, asks "AWS day N" or "<course> day N", or when a scheduled morning/evening AWS digest fires. Writes bilingual (Vietnamese + English) lessons into the "AWS Coach" review web app.
---

# AWS coach: eleven AWS certification courses with shared lessons

Goal: in 90 days, turn a developer with zero AWS knowledge into someone who can host apps on EC2,
build auto-scaling web tiers (ALB + Auto Scaling Group), write Lambda functions and serverless APIs,
and **pass CLF-C02** (65 questions, 90 min, pass 700/1000; domains: Cloud Concepts 24%,
Security & Compliance 30%, Cloud Technology & Services 34%, Billing, Pricing & Support 12%).

Note: the user wrote "CLF-002"; the current exam code is **CLF-C02**.

Second course, best taken after CLF-C02: **AWS Certified Solutions Architect – Associate (SAA-C03)**, 180 days (6 months).
Goal: design secure, resilient, high-performing and cost-optimized architectures and **pass SAA-C03**
(65 questions, 130 min, pass 720/1000; domains: Design Secure Architectures 30%, Design Resilient
Architectures 26%, Design High-Performing Architectures 24%, Design Cost-Optimized Architectures 20%).

Five more courses, each started when the learner chooses: **DVA-C02** (Developer – Associate) and **SOA-C03**
(CloudOps Engineer – Associate), best after CLF-C02; **SAP-C02** (Solutions Architect – Professional), best after SAA-C03;
**DOP-C02** (DevOps Engineer – Professional), best after DVA-C02 or SOA-C03; **SCS-C03** (Security – Specialty), best after an
Associate; and **AIF-C01** (AI Practitioner, foundational, no coding), **MLA-C01** (Machine Learning Engineer – Associate),
**DEA-C01** (Data Engineer – Associate) and **ANS-C01** (Advanced Networking – Specialty). They reuse each other's lessons:
see "Shared lessons".

## Courses and days

Each course starts on the date the learner chooses. The database document `enroll/<course>` holds
`{"course", "start": "YYYY-MM-DD", "status": "requested|active|paused", "triggers": {"morning", "evening"}, "credit": {"<day>": "<course>:<day>"}}`.
**Study index k = (today in Asia/Ho_Chi_Minh − start) + 1**; for courses without credits the syllabus day N = k, otherwise
see "Shared lessons" below. Several courses may run at once.

| Course | `<course>` | Days | Syllabus | Document path | App link |
|---|---|---|---|---|---|
| CLF-C02 | `clf` | 90 | `references/syllabus.json` / `.txt` (`D<n>|…`) | `lessons/dNN` (2 digits) | `#day-N` |
| SAA-C03 | `saa` | 180 | `references/syllabus-saa.json` / `.txt` (`S<n>|…`) | `lessons/saa-dNNN` (3 digits), with `"course": "saa"` | `#saa-day-N` |
| DVA-C02 | `dva` | 87 | `references/syllabus-dva.json` / `.txt` (`DVA<n>|…`) | `lessons/dva-dNNN`, `"course": "dva"` | `#dva-day-N` |
| SOA-C03 | `soa` | 90 | `references/syllabus-soa.json` / `.txt` (`SOA<n>|…`) | `lessons/soa-dNNN`, `"course": "soa"` | `#soa-day-N` |
| SAP-C02 | `sap` | 86 | `references/syllabus-sap.json` / `.txt` (`SAP<n>|…`) | `lessons/sap-dNNN`, `"course": "sap"` | `#sap-day-N` |
| DOP-C02 | `dop` | 106 | `references/syllabus-dop.json` / `.txt` (`DOP<n>|…`) | `lessons/dop-dNNN`, `"course": "dop"` | `#dop-day-N` |
| SCS-C03 | `scs` | 79 | `references/syllabus-scs.json` / `.txt` (`SCS<n>|…`) | `lessons/scs-dNNN`, `"course": "scs"` | `#scs-day-N` |
| AIF-C01 | `aif` | 47 | `references/syllabus-aif.json` / `.txt` (`AIF<n>|…`) | `lessons/aif-dNNN`, `"course": "aif"` | `#aif-day-N` |
| MLA-C01 | `mla` | 57 | `references/syllabus-mla.json` / `.txt` (`MLA<n>|…`) | `lessons/mla-dNNN`, `"course": "mla"` | `#mla-day-N` |
| DEA-C01 | `dea` | 59 | `references/syllabus-dea.json` / `.txt` (`DEA<n>|…`) | `lessons/dea-dNNN`, `"course": "dea"` | `#dea-day-N` |
| ANS-C01 | `ans` | 68 | `references/syllabus-ans.json` / `.txt` (`ANS<n>|…`) | `lessons/ans-dNNN`, `"course": "ans"` | `#ans-day-N` |

The syllabi of SAA and the five newer courses are built by `tools/syllabi.py` (topic catalogue + course plans);
change a plan there and rerun it, never by hand. Exam facts for the newer courses:
DVA-C02 65 questions / 130 min / 720; SOA-C03 (CloudOps Engineer, the new SysOps Administrator exam) 65 / 130 / 720;
SAP-C02 and DOP-C02 75 / 180 / 750; SCS-C03 65 / 170 / 750; AIF-C01 65 / 90 / 700; MLA-C01 and DEA-C01 65 / 130 / 720;
ANS-C01 65 / 170 / 750. Domain weights are in the syllabus generator.
Exam guides change: the Day 1 lesson of each course states the current exam guide, and when unsure says
"check the official exam guide page".

If the course is not started, or the day is before Day 1 or past the end: say so and offer a preview, review or mock instead.

## Shared lessons (learn once)

Advanced courses reuse lessons of other courses. A syllabus day may have `"topic"` and `"part"` (also `|TOPIC: id#part`
at the end of its `.txt` line). **The same topic + part in two courses is one lesson**, with the same title and lab:
the learner studies it once, in the course that owns it, and the other course *credits* that day.

- **Owner of a shared day** for course X: another course Y that has the same topic + part where (1) the learner has
  already marked that day done, else (2) Y is enrolled (status active, requested, paused or done) with an **earlier start
  date** than X (same date: the course listed first in the table above). A course started earlier never credits a
  later one. CLF-C02 shares nothing.
- **Credits are stored** when X starts: `enroll/X.credit = {"<day>": "<course>:<day>"}`. The web app writes it on
  "Bắt đầu học"; on Start, recompute it with the rule above (read `data/users/*/progress` only if you can, otherwise use
  rule 2 alone) and keep it in the merged document. Use the stored map from then on.
- **Calendar:** the learner studies only the days of X that are not credited, in syllabus order.
  `kept` = the syllabus days without a credit. Study index **k = (today in Asia/Ho_Chi_Minh − start) + 1**, and
  **today's syllabus day N = kept[k−1]**. The course ends when k > len(kept). Day numbers in documents, links and
  replies are always the syllabus day N (so `lessons/dva-d012` is DVA syllabus day 12).
- **Never write a lesson for a credited day.** If the learner asks for it, show the owner's lesson
  (`lessons/<owner>-dNNN`, or say it arrives on the owner's schedule) and link it.
- **Spaced review covers credited topics too:** when a credited day falls between today and the review targets,
  add its key points (from the owner lesson's `summary`) to `review`, marked "(đã học ở <CODE> ngày D / learned in <CODE> Day D)".
- **Writing a shared lesson** (one that other courses also list): write it for the general level of the topic, not
  only for the course you are in. Its quiz uses the owner course's exam style; mention in the theory which other
  certifications test it and how ("DVA asks about the code; SOA about operating it").
- **Stopping a course** that owns credits: for each other enrolled course whose `credit` points to it, keep the
  credits for days whose owner lesson already exists (`theory` written); remove the rest from that course's `credit`
  (those days return to its calendar and its dates shift) and tell the learner which days moved.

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

1. Read `enroll/<course>`; compute today's syllabus day N from its `start` and `credit` (see "Shared lessons"); take the day's line from that course's syllabus.
2. **Backfill first:** read the documents of the three previous study days of the same course (kept[k−2], kept[k−3], kept[k−4], only k−i ≥ 1; credited days are never backfilled). For each one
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

## Associate, Professional and Specialty courses (DVA, SOA, MLA, DEA, SAP, DOP, SCS, ANS) and AIF-C01

Same rules as SAA-C03 above (two-day topics: part 1 concepts & guided lab, part 2 scenarios, troubleshooting & exam traps;
⚠ on hourly-billed labs; clean-up as the last step; mocks in chat), with these angles:
- **DVA-C02:** labs write code with an AWS SDK (Python boto3 or JavaScript v3, both shown where short) and the CLI; quiz stems
  quote code, error messages or config (`buildspec.yml`, `appspec.yml`, SAM templates).
- **SOA-C03:** labs operate and break things on purpose, then fix them; quiz stems describe an alarm, a failed stack or an
  outage and ask for the fastest or least-effort fix.
- **SAP-C02, DOP-C02:** the learner holds an Associate certification: do not re-teach it, link to the shared lesson instead.
  Quiz stems are 6–10 sentences with several constraints; "Long-scenario drill" days: 10 scenarios in the lesson, 5 in the quiz.
- **AIF-C01:** foundational like CLF-C02: its own topics take one day each (theory 600–1000 words, CLF-style quiz),
  no code required; labs use the console (Bedrock playground, AI services, SageMaker Canvas) and always say how to stop billing.
  Shared AI topics (Bedrock, responsible AI, AI security) follow the two-day pattern.
- **MLA-C01:** labs use SageMaker with the Python SDK; ⚠ on every endpoint, training job and Studio app; quiz stems give data
  sizes, latency or cost targets and ask for the right training, deployment or monitoring choice.
- **DEA-C01:** labs build a small pipeline step by step on one dataset across the course; quiz stems give data volume,
  freshness and cost constraints.
- **ANS-C01:** draw the route tables and BGP decisions in a table for every scenario; labs that need on-premises equipment
  use a second VPC with a software router, or are design-only and say so.
- **SCS-C03:** every lesson includes a short incident or misconfiguration story and the exact detection signal
  (CloudTrail event name, GuardDuty finding type, Config rule).

## On-demand use

- "Bài hôm nay / today's lesson" → morning digest for today.
- "Đáp án / answers" → evening digest for today.
- "Bắt đầu / Tạm dừng / Dừng khoá X" → "Start, pause, stop a course" above.
- "SAA day N" / "SAA ngày N" (and DVA, SOA, SAP, DOP, SCS) → that course's syllabus day N (path `lessons/<c>-dNNN`);
  for a credited day, show the owner lesson.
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
