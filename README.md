# aws-clf-coach

Mười một khoá chứng chỉ AWS: Cloud Practitioner (CLF-C02, 90 ngày), AI Practitioner (AIF-C01, 47 ngày), Solutions Architect Associate (SAA-C03, 180 ngày), Developer Associate (DVA-C02, 87 ngày), CloudOps Engineer Associate (SOA-C03, 90 ngày), Machine Learning Engineer Associate (MLA-C01, 57 ngày), Data Engineer Associate (DEA-C01, 59 ngày), Solutions Architect Professional (SAP-C02, 86 ngày), DevOps Engineer Professional (DOP-C02, 106 ngày), Security Specialty (SCS-C03, 79 ngày) và Advanced Networking Specialty (ANS-C01, 68 ngày). Bạn chọn khoá và ngày bắt đầu; khi đó Claude mới tạo lịch gửi bài buổi sáng và đáp án buổi tối cho khoá đó. Kèm ôn tập ngắt quãng và một web app song ngữ (Tiếng Việt / English) để xem lại bài.

**Học một lần:** chủ đề trùng giữa các chứng chỉ (ví dụ Lambda, KMS, CloudFormation) là cùng một bài. Khoá nào bắt đầu trước sẽ dạy; khoá kia tính ngày đó là đã học, dùng chung tiến độ và quiz, nên lịch ngắn lại.

*Eleven AWS certification courses. Topics shared between certifications are one lesson: the course that starts first teaches it, the others credit it and get a shorter schedule. The learner picks a course and a start date; only then does Claude create that course's scheduled digests.*

- **Start a course:** in the web app, press "Bắt đầu học" on the course, then tell Claude Code (in this repo) `Bắt đầu khoá SAA-C03 từ ngày YYYY-MM-DD`. Pause or stop with `Tạm dừng khoá …` / `Dừng khoá …`.
- **Now:** CLF-C02 runs from 2026-12-22; the other ten courses are not started (see `scheduled-tasks/active.md`)
- **Web app:** https://claude.ai/artifact/1obyfejqXpi9mxPNoiWNjy
- **Video course:** [freeCodeCamp CLF-C02](https://www.youtube.com/watch?v=NhDYbskXRgc)

## Cấu trúc / Layout

| Path | Nội dung / What it is |
|---|---|
| `.claude/skills/aws-clf-coach/SKILL.md` | The skill: how to write the morning and evening digests, the lesson schema, spaced review, rules. It loads by itself in any Claude Code session that has this repo. |
| `.claude/skills/aws-clf-coach/references/syllabus-saa.json` / `.txt` | The 180-day SAA-C03 plan (Secure 30%, Resilient 26%, High-Performing 24%, Cost-Optimized 20%): each topic over two days, 25 reviews, 12 domain practice sets, 6 mocks. Lessons: `lessons/saa-d001` … `lessons/saa-d180`; app routes `#saa`, `#saa-day-N`. |
| `.claude/skills/aws-clf-coach/references/syllabus-{dva,soa,sap,dop,scs,aif,mla,dea,ans}.json` / `.txt` | The newer courses. Days with a `topic` are shared lessons (`|TOPIC: id#part` in the `.txt`). Lessons: `lessons/<c>-dNNN`; app routes `#<c>`, `#<c>-day-N`. |
| `tools/syllabi.py` | Builds those syllabi (and adds topic ids to SAA) from one topic catalogue and the course plans. Change plans there and run `python3 tools/syllabi.py`. |
| `.claude/skills/aws-clf-coach/references/syllabus.json` / `.txt` | The 90-day plan aligned to the four CLF-C02 domains (Cloud Concepts 24%, Security 30%, Technology 34%, Billing 12%). |
| `web-app/index.html`, `app.js`, `styles.css`, `syllabus.json` | Source of the review web app (Vue 3, two pages: dashboard and study; see `web-app/DESIGN.md`) (artifact `0681c4cd-ddc0-439f-bbe4-48fbe3a95fc8`). Lessons are stored in its database, collection `lessons`, documents `lessons/d01` … `lessons/d90`. |
| `web-app/game/` | **Trụ Vững AWS**, the game module: build architectures from AWS services (EC2, ALB, Auto Scaling, Lambda, RDS, DynamoDB, CloudFront, SQS, SES, Route 53, WAF, Fargate, Aurora, SNS, Kinesis, RDS Proxy…) and run simulations with failures. 250 levels (50 each for CLF-C02, SAA-C03, DVA-C02, SOA-C03 and SAP-C02; within a certification no two answers use the same block types and counts), each teaching one concept with an exam tip and a link to the related course day. Study pages show "Chơi màn" for that day's levels. See `web-app/game/README.md`. |
| `web-app/coach.js` | The "Hỏi Coach" chat popup (on every page, beside the lesson): scope rules and prompts. It answers only about AWS and AWS certifications, from Claude's own knowledge plus the course's lesson text: no web search, no tools, no connectors. A quick scope check refuses off-topic questions before the main call, and the coach's instructions refuse them again. |
| `web-app/seed/d01.json` | The full Day 1 lesson, the reference example for every later day. |
| `.claude/agents/student.md`, `.claude/agents/examiner.md` | Two evaluation subagents. **student** studies only what the course delivered and takes an exam, marking what was not taught; **examiner** writes the exam with a sealed key, grades it (the *taught score* is the headline) and audits the content. |
| `.claude/agents/aws-solution-engineer.md` | Game reviewer. An **AWS Cloud Solution Engineer** who plays the game levels blind, reports AWS errors, exploits and weak levels, removes duplicate levels and creates new ones that each teach a new concept. Modes: `review`, `dedupe`, `create`, `full`. Uses the tools in `web-app/game/test/`. |
| `evaluation/` | Week 1 evaluation: exam, answers, grading, both reports, and `improvement-spec.md` (what was changed because of them). |
| `scheduled-tasks/templates.md`, `scheduled-tasks/active.md` | The per-course prompt templates (06:47 and 20:47 Vietnam time) used when a course starts, and the list of scheduled tasks that exist now. |

## Cách dùng / How to use

- In a Claude Code session with this repo, ask: "Bài hôm nay", "Đáp án hôm nay", "AWS ngày 5", "Quiz me", "Thi thử".
- The scheduled tasks read `coach/SKILL.md` and `coach/syllabus.txt` from the web app artifact, not from this repo. **After you change the skill here, upload it to the artifact again** (as `coach/SKILL.md` and `coach/syllabus.txt`) so the daily messages follow the new version.
- The app reads `syllabus.json` for the 90-day grid. If you change the plan, change both copies (`web-app/` and `references/`) and republish the app.
