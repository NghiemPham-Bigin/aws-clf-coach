# Student report — end of Week 1 (Days 1–7)

## Tóm tắt (Tiếng Việt)
Sau tuần 1, mình chỉ thực sự được học **Ngày 1** (`web-app/seed/d01.json`). Ngày 2–7 chỉ có tiêu đề và một dòng lab trong syllabus, nên trong bài thi tuần 1 có **12/20 câu (60%) là NOT TAUGHT**: IaaS/PaaS/SaaS, hybrid, Region/AZ/Edge, IAM user/group/policy, least privilege, CLI/CloudShell, Pricing Calculator, các tác vụ chỉ root làm được. Bài Ngày 1 rõ ràng, song ngữ tốt, phần billing alarm rất thực tế, nhưng lý thuyết chỉ ~300 từ (SKILL.md yêu cầu 600–1000), lab thiếu mục dọn dẹp/chi phí, và giải thích cách bấm chỉ đến vào buổi tối (20:47) trong khi mình làm lab buổi sáng. Web app đẹp, dễ tập trung; lỗi chính: ngày đã qua mà chưa có bài vẫn ghi "sẽ được gửi vào buổi sáng …", lab dự kiến chỉ có tiếng Anh khi chọn Tiếng Việt, trên điện thoại tab Đáp án/Quiz bị khuất, quiz cho nộp khi chưa trả lời hết. Ưu tiên số 1: **phải có bài Ngày 2–7 trong dự án** (và cơ chế bù bài bị lỡ).

---

## 1. What I could learn, and what I could not

**Learned well (Day 1):** definition of cloud ("on-demand delivery of IT resources over the internet with pay-as-you-go pricing"), the 5 NIST characteristics, CapEx → OpEx, exam format (65 Q / 90 min / 700), root MFA, zero-spend budget, CloudWatch billing alarm + SNS, "billing metrics live only in us-east-1". Every exam question that used these I could answer with high confidence (Q1, Q3, Q5, Q7, Q10, Q16, Q19; Q13 medium).

**Could not learn:** everything from Days 2–6, because those lessons do not exist in the project (`web-app/seed/index.json` = `["d01.json"]`). Exam questions I had to guess: Q2 (PaaS), Q12 (hybrid), Q4/Q9/Q14 (AZs, Region choice, CloudFront/edge), Q6/Q15/Q20 (IAM groups, least privilege, root-only tasks), Q11/Q18 (access keys, CloudShell), Q8 (Pricing Calculator), Q17 (six advantages). That is **12/20 NOT TAUGHT**.

**Against the CLF-C02 domains:** Week 1 is supposed to cover Cloud Concepts (Days 1–4), the first Security topic (Day 5) and access methods (Day 6). Delivered: ~1/4 of the Cloud Concepts week, 0 % of the Security and Technology parts.

**Against the goal "host on EC2, auto-scale, use Lambda":** nothing yet, which is expected in Week 1 — but Day 1 never shows the learner *where* that goal is in the plan. One paragraph "Week 3 EC2 → Week 4 ALB/ASG → Week 8 Lambda" in Day 1 §5 would help motivation.

**Syllabus balance (from `syllabus.json`, 72 non-review/non-exam days):** concepts 9 days (12.5 % vs 24 % exam weight), security 15 (21 % vs 30 %), tech 43 (60 % vs 34 %), billing 5 (7 % vs 12 %). The dashboard shows this too ("Công nghệ & Dịch vụ 0/43", "Billing 0/5"; screenshot `01`). Technology is over-weighted because of the hands-on goal; Cloud Concepts and Billing are under-weighted for the exam.

## 2. Lesson quality (Day 1)

Good: friendly, short sentences, the on-prem vs cloud table, bilingual content matches line-by-line, "No penalty for guessing" is a useful exam tip.

Problems:
- **Too short for the spec.** SKILL.md asks "theory: 600–1000 words per language … a comparison table … and 'exam traps'". d01 theory is **304 words (en) / 354 (vi)** and has **no "exam traps" section**.
- **Jargon used before it is explained.** The lab (morning) asks me to create "a **zero-spend budget** in AWS Budgets" and "a **CloudWatch billing alarm**", but the theory never says what AWS Budgets, CloudWatch or SNS are. SNS first appears only in the evening `answer` ("create a new **SNS topic**"). "Region" is used ("Region must be us-east-1") but never defined; "Availability Zone" never appears.
- **Measured service is blurred with pay-as-you-go.** Theory §2: "Measured service: you pay only for what you use." That is the same sentence as the definition of pay-as-you-go and of the CapEx→OpEx advantage, so in the exam I had to work out which label goes with which scenario. The `answer` has a better wording ("usage is metered, so AWS can tell you exactly what you are spending") — put that in the theory.
- **Quiz Q2 teaches a misleading idea:** the wrong options "Go global in minutes" and "Increase speed and agility" are *real* advantages of cloud. The explanation does not say so, so as a beginner I concluded they were not advantages; this made exam Q17 harder.
- **"One of the six advantages"** (quiz Q2 explain) — the other five are never listed on Day 1. Either list them or say "Day 3 covers all six".
- **Vietnamese mixing:** heading "1. Cloud computing trong một câu" mixes languages while the body says "Điện toán đám mây". Fine for terms, but headings should be consistent.
- **Suspected outdated facts (flagged by me, please verify against AWS docs):** account sign-up and Free Tier have changed recently (new accounts may be asked to choose a free vs paid plan with credits); the lab text "choose the Basic (free) support plan" and "Receive Free Tier usage alerts" may no longer match the console screens. SKILL.md itself says "say 'check the AWS docs' when a limit or price may have changed" — Day 1 has no such note.

## 3. Lab quality (Day 1)

- **Click-path arrives 14 hours late.** The morning lab (06:47, `scheduled-tasks/morning.md`) gives only goals ("turn on **MFA** for it"); the actual clicks ("top-right account menu → *Security credentials* → … → *Add MFA*") are in the evening `answer` (20:47, `evening.md`). A zero-knowledge learner doing the lab in the morning will get stuck at step 1; the Answers tab is hidden behind "Try the lab yourself before you look."
- **No clean-up / cost section**, although SKILL.md says "Every lab ends with clean-up" and "lab: … a clean-up / cost note". Day 1 creates nothing billable, but it should say so ("nothing to delete today; the SNS topic and the budget are free").
- **Missing success criteria:** how do I know the alarm works? (e.g. "state shows *OK* or *Insufficient data* — that is normal for the first hours"; "you received and clicked the SNS confirmation email").
- **Risk not mentioned:** the ~1 USD card hold is mentioned only in the answer; nothing about protecting the root email account itself or saving MFA recovery codes / a second MFA device.
- **No screenshots** (the markdown format forbids images — see SKILL.md "no HTML, no images"). For a learner who has never seen the AWS console, at least describe what the screen looks like or link to the official AWS docs page for each step.

## 4. Quiz and review

- Day 1 quiz: 5 questions, 1 "choose 2" — good. Difficulty: easy, all are recall. Q5 ("passing score 700") is trivia, not exam content. Questions are shorter than real CLF-C02 scenario questions (compare exam Q1/Q16, which are 2–3 sentence scenarios).
- Explanations exist and appear after "Check" (screenshot `06`), but several do not say why the tempting wrong answer is wrong, as SKILL.md requires — e.g. Q4 explain is only "Billing metrics are published only in **us-east-1**."
- **The quiz can be submitted with unanswered questions**: I answered only Q1, pressed Check, and got "Đúng: 1/5", which lowered "Quiz đúng" on the dashboard to 20 %. No warning.
- Duplicate label: question 3 shows "(Choose 2) (choose 2)" — the text already contains "(Choose 2)" and the app adds its own badge (screenshot `06`).
- **Spaced review cannot be judged:** Day 1 `review` says "From Day 2 onward this tab repeats key points…", but Days 2–7 do not exist, so no review was ever shown. The Day 7 "Week 1 review + 15-question quiz" — the most important day of the week — is missing (screenshot `08`, and Day 7 shows the same placeholder).

## 5. Web app UX

What helped:
- Separate Dashboard and Study pages; the Study card is focused, one tab at a time, the spoiler gate on Answers is a good idea.
- "Danh sách ngày / All days" drawer: week headers, search works ("IAM" → Days 5, 6, 8, 9, 10, 14, 67), Esc closes it (screenshot `07`).
- Theme toggle and VI/EN switch work instantly and are remembered (screenshot `03`). Light theme is clean.
- No horizontal page scroll at 375 px (scrollWidth 375 on both pages); no console errors.

What got in the way / bugs:
1. **Past, undelivered days use future tense.** With the clock set to 28 Dec (Day 7), Day 2 says "Bài này sẽ được gửi vào buổi sáng **Thứ 4, 23 thg 12**." — a date in the past (screenshot `08`). It should say the lesson was not delivered and how to get it (e.g. "Ask the coach: 'AWS day 2'").
2. **"Học bài hôm nay" on Day 7 opens an empty placeholder** (`#day-7`), while "Bài tiếp theo" points to Day 1. Two different "next" ideas on one page.
3. **Planned lab is English-only in Vietnamese mode**: "Bài thực hành dự kiến: Map 10 real products to IaaS/PaaS/SaaS…" and "Thực hành: Create an AWS account…" on the dashboard — `syllabus.json` `lab` is a plain string, not `{en, vi}`.
4. **Phone: tabs overflow with no hint.** At 375 px the tab bar is 706 px wide in a 301 px box; only "Lý thuyết", "Thực hành" and part of the key icon are visible, Answers/Key points/Review/Quiz are hidden with no arrow or fade (screenshot `10`).
5. **Touch targets below 44 px** on phone: logo 40×40, Dashboard/Study nav 42×40, VI/EN 40×38 and 44×38, tabs 42 px high.
6. On the phone the header nav is icon-only (grid/book icons) — I had to guess which is Dashboard.
7. Before Day 1 (real date 21 Dec) the dashboard shows "Chưa bắt đầu" and "90 Ngày đến kỳ thi" — fine, but there is no "starts tomorrow 22 Dec" message.

## 6. Daily schedule / digests

- Morning 06:47 (theory + lab ≈ 45 min lab + reading) and evening 20:47 (answers) fit a working developer, but the **lab instructions should be complete in the morning**; the evening should check, explain and add clean-up.
- Calendar: Day 1 = Tue 22 Dec, so Day 3 = 24 Dec and Day 4 = 25 Dec (Christmas Eve/Day), Days 5–6 (IAM + CLI, the hardest labs of the week) fall on Sat/Sun — good — but the Week 1 review lands on Monday 28 Dec, a workday.
- If a scheduled run fails or I miss a day, nothing tells me; the web app just shows a placeholder. A "missed lessons" indicator and one-click "generate Day N" would keep me on track.
- Motivation: streak counter, a short "today in 3 bullets" at the top of the push notification, and showing "you are X days from your first EC2 web server (Day 16)".

## 7. Top 10 improvements (ranked)

1. **[content] Deliver Days 2–7 into the project.**
   Problem: only `d01.json` exists; 12/20 Week 1 exam answers were NOT TAUGHT. Evidence: `web-app/seed/index.json` = `["d01.json"]`; screenshot `08-day2-not-delivered-vi.png`. Change: generate and commit `d02.json`–`d07.json` (Day 7 with the 15-question week review), following SKILL.md. Impact: Week 1 exam coverage from 40 % to ~100 %.
2. **[skill/schedule] Detect and back-fill missed lessons.**
   Problem: if a morning run fails, the lesson never exists and nobody notices. Evidence: Days 2–7 missing with no warning anywhere. Change: the morning task also checks that all days < N exist and writes missing ones; the app shows "not delivered — ask 'AWS day N'" for past days. Impact: no silent gaps.
3. **[content] Make Day 1 theory meet the spec and define every term the lab uses.**
   Problem: 304 words vs 600–1000; no exam traps; CloudWatch, SNS, Budgets, Region used undefined. Evidence: d01 `theory`; lab steps 4–5. Change: add a short "Tools you will touch today" section (Budgets, CloudWatch, SNS, Region in one line each), an "exam traps" box (e.g. Measured service vs pay-as-you-go; Budgets vs Cost Explorer vs Pricing Calculator), and list all six advantages or point to Day 3. Impact: fewer guesses in Domain 1 and 4 questions.
4. **[content/skill] Put the full click-path in the morning lab.**
   Problem: steps arrive at 20:47 in `answer`; the morning lab says only "turn on MFA". Evidence: d01 `lab` vs `answer`; `scheduled-tasks/morning.md`. Change: SKILL.md: morning lab = numbered console clicks + expected result + success check; evening = verification, explanations, common mistakes, clean-up. Impact: a beginner can finish the lab on the same morning.
5. **[app] Correct status text for past undelivered days, and one "today" target.**
   Problem: "Bài này sẽ được gửi vào buổi sáng Thứ 4, 23 thg 12" on 28 Dec; "Học bài hôm nay" → empty Day 7 while "Bài tiếp theo" → Day 1. Evidence: screenshots `08`, `01`. Change: past + missing → "Chưa được gửi / Not delivered" with instructions; "today" button goes to the first unfinished delivered lesson. Impact: less confusion, clearer next step.
6. **[app] Phone tab bar and touch targets.**
   Problem: 4 of 6 tabs hidden at 375 px with no affordance; targets 38–42 px. Evidence: screenshot `10-mobile-study-theory.png`, measured tab bar 706/301 px. Change: icon+short label tabs that fit, or a fade/arrow and scroll-into-view of the active tab; minimum 44×44 px. Impact: Quiz and Answers reachable on the phone, where most review happens.
7. **[content] Quiz explanations must address the tempting wrong option; avoid distractors that are true.**
   Problem: quiz Q2 uses real advantages as wrong options without saying so; Q4 explanation is one line. Evidence: d01 `quiz[1]`, `quiz[3]`. Change: "'Go global in minutes' is also an advantage, but the scenario is about paying per use"; replace trivia Q5 with a scenario question. Impact: deeper understanding, closer to real exam style.
8. **[app] Quiz validation and duplicate "choose 2".**
   Problem: can submit with blanks (1/5 counted, accuracy 20 %); "(Choose 2) (choose 2)". Evidence: run on `#day-1`; screenshot `06`. Change: require all answers (or warn), and do not add the badge when the text already says "(Choose 2)". Impact: honest progress stats, cleaner UI.
9. **[content/app] Bilingual syllabus lab lines.**
   Problem: VI mode shows English planned labs. Evidence: Day 2 placeholder and dashboard "Thực hành: Create an AWS account…". Change: make `lab` `{en, vi}` in `syllabus.json` (both copies) and use `pick()` in the app. Impact: consistent Vietnamese experience.
10. **[content/schedule] Add lab clean-up/cost + success criteria, and rebalance the syllabus toward exam weights.**
   Problem: Day 1 lab has no clean-up section or success check; syllabus gives Billing 5 days (7 %) vs 12 % weight and Concepts 9 days (12.5 %) vs 24 %. Evidence: d01 `lab`; dashboard bars "0/43 tech, 0/5 billing". Change: mandatory "Clean-up & cost" + "You are done when…" in every lab; add billing/concepts recaps inside review days (7, 14, 21…) to make up the weight. Impact: safer labs; better Domain 1 and 4 scores.

## Screenshots
`evaluation/student-screens/` (deviceScaleFactor 1, clock set to 2026-12-28 = Day 7 except where noted):
`01-dashboard-day7-vi-light.png`, `02-dashboard-full.png`, `03-dashboard-dark-en.png`, `04-study-day1-theory-en.png`, `05-quiz-before.png`, `06-quiz-after-check.png`, `07-drawer-en.png`, `08-day2-not-delivered-vi.png`, `09-mobile-dashboard.png`, `10-mobile-study-theory.png`, `11-mobile-quiz.png`.
(Note: in the full-page screenshots `02`/`05`/`06` the sticky header appears mid-page — that is a full-page capture artefact, not an app bug.)
