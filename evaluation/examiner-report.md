# Examiner report — Week 1 (Days 1–7)

Inputs: sealed key, `evaluation/exam-week1.md`, `evaluation/student-answers-week1.md`, `evaluation/student-report.md`, screenshots `evaluation/student-screens/`, `web-app/seed/d01.json`, `web-app/seed/index.json`, `.claude/skills/aws-clf-coach/references/syllabus.json` (+ `syllabus.txt`, `web-app/syllabus.json`), `.claude/skills/aws-clf-coach/SKILL.md`, `scheduled-tasks/morning.md`, `scheduled-tasks/evening.md`, `web-app/app.js`. Detailed per-question grading: `evaluation/grading-week1.md`.

## Tóm tắt (Tiếng Việt)
- **Kết quả:** 20/20 (1000/1000, ĐẠT) — nhưng 12/20 câu đúng là **NOT TAUGHT**. Điểm do khóa học thực sự dạy: **8/20 = 40 % (~460/1000, TRƯỢT)**. Một phần lỗi thuộc về đề của examiner: distractor quá dễ loại.
- **Vấn đề lớn nhất:** chỉ có `d01.json`; Ngày 2–7 (kể cả ngày ôn tập tuần 1) không tồn tại và không có cơ chế phát hiện/bù bài.
- **Lỗi nội dung Day 1:** định nghĩa *Measured service* sai trọng tâm (trùng với pay-as-you-go); quiz Q2 dùng 2 lợi ích *thật* của cloud làm đáp án sai mà không giải thích; câu "toàn bộ khóa học nằm trong Free Tier" là lời hứa sai (và Free Tier đã đổi sang mô hình credit từ 15/07/2025); lab đăng ký tài khoản có thể đã lỗi thời; thiếu clean-up, thiếu exam traps, lý thuyết 304 từ (< 600).
- **Syllabus:** Ngày 4 (hạ tầng toàn cầu) gắn nhầm domain `concepts` (thực ra là Domain 3); Billing (12 %) gần như chỉ dạy ở tuần 12; nhiều lab dựa trên Free Tier 12 tháng cũ (Day 15, 44, 78); số câu quiz ngày ôn tập mâu thuẫn với SKILL.md.
- **Đồng ý** với gần hết báo cáo của học viên; **không đồng ý** ở cách tính cân bằng syllabus (đếm ngày thay vì theo task statement) và đề xuất bỏ hẳn tính "giấu đáp án đến tối".

---

## 1. Results

| | Result |
|---|---|
| Raw | **20/20 (100 %)** — scaled **1000**, **PASS** |
| Delivered (8) / Planned (12) | 8/8 · 12/12 |
| Correct but `NOT TAUGHT` | **12** (8 of them low confidence) |
| Course-attributable (correct AND taught) | **8/20 = 40 % → ≈ 460 → FAIL** |

| Domain | Score | Taught by course |
|---|---|---|
| Cloud Concepts | 6/6 | 3/6 |
| Security & Compliance | 6/6 | 2/6 |
| Cloud Technology & Services | 5/5 | 1/5 |
| Billing, Pricing & Support | 3/3 | 2/3 |

**Reading the result.** The course taught Day 1 well enough that every Day 1 question was answered with high confidence and correctly. Everything else came from guessing, word associations ("Platform", "hybrid", "Shell") and elimination of weak distractors. On a real CLF-C02 exam, where distractors are real services used in the wrong place (e.g. "Amazon CloudFront vs AWS Global Accelerator vs AWS Direct Connect vs Amazon Route 53"), this student would currently be well under 700.

**Examiner self-critique (exam design).** My Week 1 exam was too easy to guess: Q13 A/C/E, Q17 B/E, Q9 A/C/E, Q15 B/C/D, Q3 A/B were all eliminable without AWS knowledge. Also, by the CLF-C02 exam guide, deployment models (Q12, hybrid) belong to Task 3.1 (Domain 3), not Domain 1 — I mis-tagged it, as the syllabus mis-tags Day 4. Next exams will use AWS-real distractors and report a "course-attributable" score as the headline number.

## 2. Student weak areas
Not visible from errors (there are none), so taken from the NOT TAUGHT + low-confidence answers:
1. **Global infrastructure** (Region vs AZ vs edge location vs Local Zone; Region-choice factors) — Q4, Q9, Q14, all low.
2. **Service/deployment models** (IaaS/PaaS/SaaS, hybrid) — Q2, Q12, low.
3. **IAM identities and credentials** (groups, least privilege, access keys vs key pairs vs passwords, root-only tasks) — Q6, Q11, Q15, Q20.
4. **Six advantages of cloud** — Q17 low, and actively confused by d01 quiz Q2.
5. **Billing tool selection** (Pricing Calculator vs Cost Explorer vs Budgets vs Trusted Advisor) — Q8.
6. **What the Day 1 services actually are** — CloudWatch, SNS, Budgets were used as click paths, never defined (Q5 was answered from the click path, not understanding).

## 3. Content audit — errors found (quote + fix)

| # | File / location | Quote | Problem | Fix |
|---|---|---|---|---|
| E1 | d01 `theory.en` §2 (+ `vi` "dùng bao nhiêu trả bấy nhiêu") | "**Measured service**: you pay only for what you use." | Wrong focus. NIST measured service = resource usage is automatically **metered, monitored, controlled and reported**; "pay only for what you use" is the pay-as-you-go pricing model / the "trade fixed for variable expense" advantage. Creates exactly the confusion the student reported. | "Measured service: usage is metered automatically, so it can be monitored, controlled and reported (and billed per use)." vi: "Mức sử dụng được đo tự động, nên có thể theo dõi, kiểm soát, báo cáo (và tính tiền theo mức dùng)." |
| E2 | d01 `quiz[1]` options + `explain` | Wrong options "Go global in minutes", "Increase speed and agility", "Stop spending money on physical security" | B and C are **real** six-advantage items; D is a near-paraphrase of the real advantage "Stop spending money running and maintaining data centers". The key (A) is still best for the scenario, but the explanation never says B/C are real advantages, so a beginner learns a false negative (it cost the student confidence on exam Q17). | Keep A; explain: "B and C are also among the six advantages, but the scenario is about paying per use instead of buying upfront." Replace D with a false item (e.g. "Eliminate all security responsibilities"). |
| E3 | d01 `theory` closing note | "everything in this course stays within the **AWS Free Tier** if you clean up" | A promise that is false for this syllabus (NAT Gateway — Day 42 lab itself says "they cost money hourly" — is never free; EIPs and public IPv4 addresses bill hourly; ALB/RDS depend on the account's plan). Also, since 15 July 2025 the AWS Free Tier for **new accounts** is credit-based (free plan / paid plan with sign-up and activity credits, free plan ends after 6 months or when credits run out) instead of the old 12-month offers. Contradicts SKILL.md "Prices are examples, never promises". | "Most labs fit in the AWS Free Tier/credits if you clean up the same day; labs that bill hourly are marked ⚠. Check the current Free Tier page — the offer changed in 2025." |
| E4 | d01 `lab` step 1, `answer` step 1 | "card … SMS verification → choose **Basic support - Free**" | Likely outdated sign-up flow: accounts created after 15 July 2025 choose a **Free plan or Paid plan**; the learner (account created 22 Dec 2026) will see screens not described. Verify against the current sign-up page. | Add the plan choice (recommend Free plan for the course, explain upgrade-to-paid is needed for some services) + "screens change; follow the AWS 'Create an AWS account' docs if they differ". |
| E5 | d01 `lab` step 3 | "turn on *Receive Free Tier usage alerts*" | Wording tied to the legacy 12-month Free Tier; for credit-based free-plan accounts the alert options differ (credit/plan alerts). Verify. | "Turn on the Free Tier / credit usage alerts and *Receive CloudWatch billing alerts* (names may differ slightly)." |
| E6 | d01 (missing fact) | Lab step 2 presents root MFA as optional good practice | AWS now **enforces** MFA for the root user of standalone accounts (rolled out from 2024; passkeys/FIDO keys supported). Worth one line; verify current scope in AWS docs. | Add: "AWS now requires MFA on the root user; you may be asked to register it at first sign-in. Register two devices if you can." |
| E7 | d01 `theory` §2 | "Rapid elasticity: scale **up** and down automatically" | Imprecise for the exam: elasticity is usually *scale out/in* (add/remove resources); "scale up" = bigger instance (vertical). Exam distractors exploit this. | "acquire and release resources quickly (often automatically) as demand changes — scale **out** and **in**." |
| E8 | d01 `theory` §3 table, en vs vi | en "Deploy to a Region in minutes" / vi "Deploy sang Region khác trong vài phút" | Minor EN/VI mismatch; also "Region" is used without definition. | Align both: "Deploy to another AWS Region in minutes" + a one-line definition of Region. |
| E9 | d01 `quiz[2]` `q.vi` / `q.en` | "(Choose 2)" / "(Chọn 2)" in the text | App adds its own badge (`app.js` l.247 `t().choose(...)`) → "(Choose 2) (choose 2)". | Remove the suffix from the data and state in SKILL.md that the app adds it. |
| E10 | d01 `quiz[4]` | "What is the passing score of the CLF-C02 exam?" | Trivia, not a CLF-C02 task statement; wastes 20 % of the day's quiz. Fact itself is correct (700; Associate 720). | Replace with a scenario item (e.g. MFA vs IAM group vs budget). |
| E11 | d01 `quiz[3]` explain | "Billing metrics are published only in **us-east-1**." | Correct but violates SKILL.md ("why the tempting wrong one is wrong"). | Add: "The Region closest to you is tempting, but the Billing namespace does not exist there." |
| E12 | `syllabus.json` Day 4 | `"domain": "concepts"` for "Regions, AZs, Edge, Local Zones" | CLF-C02 puts global infrastructure in **Domain 3, Task 3.2**. Mis-tags dashboard domain progress and inflates "concepts". Also Day 2 deployment models are Task 3.1. | Tag Day 4 `tech`; note Day 2 spans D1/D3. |
| E13 | `syllabus.json` Day 14, 63, 70 vs SKILL.md | "Week 2 review + **20**-question quiz", "**30**-question" | SKILL.md: "review days: 15". Contradiction → generator will be inconsistent. | Make SKILL.md say "the number in the syllabus title, default 15". |
| E14 | `syllabus.json` Day 15 / 44 / 78 | "t2.micro/t3.micro … (Free Tier)", "Free Tier RDS MySQL", "Find 5 always-free and 5 **12-month-free** offers" | 12-month free offers no longer exist for accounts created after 15 July 2025; free-plan eligible EC2 types changed (t3/t4g micro/small, some flex types; t2.micro not universal). The learner's account (Dec 2026) is a new-model account. | Rewrite labs to "Free plan / credits"; Day 78 "explain the 2025 credit-based Free Tier vs always-free services". Verify instance types at generation time. |
| E15 | `syllabus.json` Day 80 | "Compare Basic/Developer/Business/Enterprise On-Ramp/Enterprise" | AWS has been revising its Support plan line-up; verify the current plans before Day 80 is generated (the exam may still use older names — teach both if so). | Add "check current Support plans page" to the Day 80 prompt. |
| E16 | `syllabus.json` `lab` | plain English strings | Shown in VI mode untranslated (student finding, confirmed). | `lab: {en, vi}` in all three syllabus copies. |

Spec compliance of d01 against SKILL.md (measured): theory **304 / 354 words** (spec 600–1000); no "exam traps"; comparison table present (1); lab has goal, time, steps, questions — **no clean-up/cost note**; quiz 5 items, 1 "choose 2" ✓; answer has steps, answers, common mistakes — **no clean-up steps, no expected output**; summary 5 bullets ✓. SKILL.md rule "Security habits from Day 1: root MFA, no root keys, **least privilege**" — least privilege absent from d01.

Facts I checked and found **correct** in d01: definition of cloud computing; 65 questions (50 scored + 15 unscored), 90 min, 700/1000, ~100 USD, Pearson VUE/online; domain weights 24/30/34/12; zero-spend budget threshold 0.01 USD; billing metric only in us-east-1; SNS subscription must be confirmed; console path for root MFA; Reserved/Savings Plans as optional discounts; Associate pass 720.

## 4. Coverage gaps vs CLF-C02 task statements (Days 1–7)

| Task statement | Planned in Week 1 | Delivered |
|---|---|---|
| 1.1 Benefits of the AWS Cloud (six advantages, elasticity, HA, global reach) | D1, D3 | Partial (D1: elasticity, CapEx/OpEx only; six advantages never listed) |
| 1.4 Cloud economics (fixed vs variable, on-prem costs, BYOL, rightsizing, managed services) | D3 | Partial (CapEx/OpEx table) |
| 2.3 Access management (root protection, IAM users/groups/roles/policies, least privilege, Identity Center) | D5, D6 | Root MFA + "no root keys" only; root-only tasks, least privilege missing |
| 3.1 Deploying & operating (Console/CLI/SDK/CloudShell/IaC; cloud/hybrid/on-prem; connectivity) | D2, D6 | **None** |
| 3.2 Global infrastructure (Regions, AZs, edge; HA; multi-Region) | D4 | **None** ("Region" used undefined) |
| 4.2 Billing & cost tools (Budgets, Cost Explorer, Pricing Calculator…) | D1, D3 | Budgets + CloudWatch billing alarm (as clicks only) |
| Week review (spaced repetition + 15-question quiz) | D7 | **None** |

Plan-level gaps (whole syllabus):
- **Billing & Support (12 % of the exam) is back-loaded**: apart from Day 19 (EC2 pricing) it lives in Days 78–81. Cost Explorer vs Budgets vs Pricing Calculator vs Trusted Advisor is a top-frequency item and is needed from Week 1 (exam Q8).
- **Security (30 %) has 15 days vs Technology (34 %) 43 days**; the counts are acceptable only if security is woven into the tech labs (KMS on S3, SGs on EC2…). Shared Responsibility arrives on Day 11 — fine — but should be previewed on Day 1/2 (it is the single most tested concept).
- Migration (7 Rs, CAF) late (Day 13, Day 73) — acceptable.
- Day 1 spends its concept budget on the NIST 5 characteristics (not named in the CLF-C02 guide) rather than the AWS six advantages (named). Keep NIST short, put six advantages first.

## 5. Assessment design problems

1. **Quiz depth**: 5 recall items per day, ~1 sentence stems. CLF-C02 items are 2–4 sentence scenarios with real-service distractors. Day 1 had no scenario item except Q2.
2. **Explanations**: only one of five explains a wrong option (SKILL.md requires it for all).
3. **True statements used as wrong options without disclosure** (quiz Q2) — damages learning.
4. **No mixed-review quiz exists** because Day 7 was never generated; spaced repetition is untestable.
5. **App scoring**: submission allowed with blanks (`app.js` l.238 counts unanswered as wrong with no warning) → dashboard accuracy polluted (student saw 20 %).
6. **No "course-attributable" signal anywhere**: the app has no way to know whether the student guessed. A confidence toggle (sure / unsure) per quiz answer would expose lucky guesses.
7. **My own exam**: distractors too weak (see §1); next exams: every distractor a real AWS service/concept.

## 6. Agreement / disagreement with the student report

**Agree (verified):**
- Only `d01.json` exists (`web-app/seed/index.json` = `["d01.json"]`); Days 2–7 and the Day 7 review missing; no back-fill. This is the #1 cause of 12 NOT TAUGHT answers.
- Theory 304/354 words, no exam traps — confirmed by count.
- Lab uses CloudWatch/SNS/Budgets/Region without definitions — confirmed.
- Measured-service blur — confirmed and escalated to a factual error (E1).
- Quiz Q2 distractors are real advantages — confirmed (E2).
- Duplicate "(Choose 2) (choose 2)" and blank submission — confirmed in `app.js` l.238, l.247.
- Planned lab English-only in VI mode — confirmed (`syllabus.json` `lab` is a string).
- Suspected outdated sign-up / Free Tier facts — confirmed as very likely (E3–E5, E14), plus root MFA enforcement (E6).
- No clean-up/cost note, no success criteria — confirmed vs SKILL.md.
- Calendar: Day 7 review on Monday 28 Dec, Days 3–4 on 24–25 Dec — correct.

**Disagree / nuance:**
- *"All 8 delivered answers came from the course, so Day 1 worked"* — true, but Q5 was answered from a click path, not understanding (student could not say what SNS is). Day 1 taught procedures more than concepts.
- *Syllabus balance by day counts* (student: concepts 12.5 % vs 24 %, tech 60 % vs 34 %): the measure is misleading — Day 4 (global infra) and Day 2 (deployment models) are Domain 3 by the exam guide, and many "tech" days carry security/billing content. The real imbalance is **timing**: billing is almost entirely in Week 12 and the six advantages/Shared Responsibility come late. Fix the order, not just the counts.
- *Move the full click-path to the morning and use the evening only for verification*: partly disagree. A zero-knowledge learner needs the click-path in the morning (agree), but the evening "answer" should keep the **lab questions' answers and the quiz explanations** behind the spoiler gate — retrieval practice before seeing answers is good pedagogy. Proposal: morning = steps + expected result; evening = reasons, answers, mistakes, clean-up.
- *Screenshots needed*: the markdown format forbids images; linking the official AWS docs page per step is the better fix (agree with the student's fallback).
- *Streaks / motivation features*: low exam impact; rank below content work.
- The student did not notice the Free Tier **promise** in the theory note (E3), the Day 4 mis-tag (E12), or the review-quiz size conflict (E13).

## 7. Top 10 improvements (ranked)

1. **[content] Generate and commit Days 2–7 (including Day 7 review, 15 scenario questions).**
   Problem: 12/20 exam items untaught. Evidence: `index.json` = `["d01.json"]`; grading: course-attributable 40 %. Change: write `d02`–`d07.json` per SKILL.md (Day 2 who-manages-what table; Day 3 six advantages + Pricing Calculator vs Cost Explorer vs Budgets vs Trusted Advisor; Day 4 Region/AZ/edge/Local Zone table + 4 Region-choice factors; Day 5 users/groups/roles/policies, least privilege, root-only tasks; Day 6 password vs access keys vs key pairs, CloudShell). Impact: Week 1 course-attributable score 40 % → ~85–90 %; ≈ +10–15 pp on the final exam's Domain 1/3 items.

2. **[skill/schedule] Back-fill and gap detection.**
   Problem: missed runs leave silent gaps. Evidence: Days 2–7 missing, no warning anywhere; `morning.md` only writes today. Change: morning task checks `lessons/d01..dN` and writes any missing ones (oldest first, cap 3 per run), reports "back-filled Day X"; app shows "Not delivered — ask 'AWS day N'" for past missing days. Impact: prevents the whole failure mode of this week.

3. **[content] Fix Day 1 factual errors and outdated facts (E1–E7).**
   Problem: measured-service definition, misleading quiz Q2, Free Tier promise, 2025 Free Tier/sign-up changes, root MFA enforcement. Evidence: §3. Change: patch `d01.json` (en + vi) and add a SKILL.md rule: "verify sign-up, Free Tier and Support plan facts against current AWS pages; never promise free". Impact: avoids teaching wrong definitions on a 24 %-weight domain and avoids surprise bills (learner trust).

4. **[skill] Enforce the lesson spec with a checklist the generator must pass before saving.**
   Problem: d01 (the reference example!) breaks SKILL.md: 304 words, no exam traps, no clean-up, explanations without wrong-option reasoning, least privilege missing. Evidence: §3 spec compliance. Change: add a "Before saving" checklist to SKILL.md (word counts, exam-traps heading, "Clean-up & cost" heading, every term used in the lab defined in theory, every explain mentions the tempting wrong option, no "(Choose 2)" in text) and rewrite d01 to meet it, since every later day copies d01. Impact: raises all 89 future lessons; ≈ +5 pp.

5. **[content/skill] CLF-C02-style quizzes: scenario stems, real-service distractors, no trivia, confidence flag.**
   Problem: recall-only 1-line items; trivia (quiz Q5); true statements as wrong options. Evidence: d01 `quiz`; student and my exam both show elimination works. Change: SKILL.md: ≥3 of 5 items are 2–3-sentence scenarios; distractors must be real AWS services/concepts; ban trivia; add "sure/unsure" per answer in the app and count "unsure but right" separately. Impact: practice scores that predict the real exam; ≈ +5–8 pp via better discrimination practice.

6. **[schedule/content] Re-sequence Billing & Support and core concepts earlier.**
   Problem: Billing 12 % mostly in Days 78–81; Shared Responsibility Day 11; Day 4 mis-tagged. Evidence: `syllabus.txt` D78–D81, D4. Change: keep topics (SKILL.md forbids changing a day's topic) but add a fixed "Exam corner" block to each review day (7, 14, 21…) rotating billing tools, Support plans, Shared Responsibility; re-tag Day 4 `tech`. Impact: earlier and spaced exposure to ~12 % + the most tested security concept; ≈ +3–5 pp.

7. **[skill] Morning lab = complete steps + expected result; evening = reasons, answers, clean-up.**
   Problem: click-paths arrive at 20:47. Evidence: d01 `lab` vs `answer`; `morning.md`/`evening.md`. Change: update SKILL.md morning/evening split as in §6; link the official AWS docs page for each console step. Impact: labs completed the same morning → more hands-on retention.

8. **[content] Update Free-Tier-dependent labs for the 2025 credit-based Free Tier.**
   Problem: Days 15, 44, 78 (and Day 1 sign-up) assume 12-month free offers / t2.micro. Evidence: E14. Change: rewrite lab lines and add ⚠ hourly-cost markers (NAT GW, EIP/public IPv4, ALB, RDS) to `syllabus.json` (all three copies). Impact: no surprise bills; correct exam answers on Free Tier questions.

9. **[app] Quiz integrity and phone usability.**
   Problem: blank submission, duplicate choose-2 badge, tabs hidden at 375 px, targets < 44 px. Evidence: `app.js` l.238/l.247; screenshots `06`, `10`. Change: block or warn on blanks; strip "(Choose 2)" from text or skip badge when present; scrollable tab bar with fade + auto-scroll active tab; 44 px targets. Impact: accurate weak-area stats (needed for "Quiz me" weighting), Quiz/Answers reachable on phone.

10. **[app/content] Bilingual syllabus labs and correct status for past undelivered days.**
   Problem: English planned labs in VI mode; "sẽ được gửi vào buổi sáng Thứ 4, 23 thg 12" shown on 28 Dec. Evidence: screenshot `08`; `app.js` l.28/l.45 `notYet`. Change: `lab: {en, vi}`; past + missing → "Chưa được gửi / Not delivered" with the "AWS day N" instruction; "Học bài hôm nay" goes to the first unfinished delivered day. Impact: clearer next step; small direct exam impact, supports #2.
