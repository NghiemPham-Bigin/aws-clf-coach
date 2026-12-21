# Improvement spec — after the Week 1 evaluation

Sources: `student-report.md` (student agent), `grading-week1.md` and `examiner-report.md` (examiner agent).

## Result that drove this spec

| Measure | Value |
|---|---|
| Raw score | 20/20 (100 %), scaled ≈ 1000 |
| Answers the student marked NOT TAUGHT | 12 of 20 |
| **Taught score** (what the course actually taught) | **8/20 = 40 %, scaled ≈ 460: FAIL** |

The raw score measured the student's guessing and the exam's weak distractors, not the course.
Only Day 1 existed, it was short, and it contained factual errors.

## Changes made (this upgrade)

| # | Area | Finding | Change |
|---|---|---|---|
| 1 | content | E1 measured service = pay-as-you-go | `seed/d01.json` + DB `lessons/d01`: "usage is metered, monitored, reported" and a trap note |
| 2 | content | E2 quiz Q2 wrong options were real advantages, unexplained | New scenario quiz; explanations say which options are real but do not fit |
| 3 | content | E3 "everything stays in the Free Tier" | Replaced by "nothing is guaranteed free, ⚠ marks hourly billing, Free Tier changed July 2025" |
| 4 | content | E4/E5 sign-up flow and alerts outdated | Lab step 3 Free plan / Paid plan choice; alert names "may differ slightly"; link to AWS guide |
| 5 | content | E6 root MFA now required | Added to lab step 4 |
| 6 | content | E7 "scale up and down" | Elasticity = scale **out/in**, plus a trap |
| 7 | content | E8 Region undefined, en/vi table mismatch | New "Words you need today" section (Region, AZ, console/CLI/SDK, root); tables aligned |
| 8 | content | E10/E11 trivia question, explanation missing tempting option | Q5 is now a root-user scenario; every explanation names the tempting wrong option |
| 9 | content | 304 words, no exam traps, no done-check | Theory 868 (en) / 974 (vi) words with six advantages and "Exam traps"; lab has click-by-click steps, "Check you are done", clean-up, 3 questions |
| 10 | app | E9 "(Choose 2) (choose 2)" | Data no longer carries the suffix; app hides its label if the text already has one |
| 11 | app | Quiz could be submitted blank | "Check" is blocked until every question is answered, with an "answered x/5" counter |
| 12 | app | Past days said "will be sent on the morning of <past date>" | Past days without a lesson say the morning run was missed and the coach will backfill |
| 13 | app | "Start today's lesson" opened an empty page | Goes to today if it exists, otherwise the next ready lesson |
| 14 | app | E16 lab lines English in Vietnamese mode | `syllabus.json` `lab` is now `{en, vi}` for all 90 days |
| 15 | app | Mobile tabs had no scroll hint; 38–42 px targets | Fade mask on the right of the tab bar; tabs, language and page nav ≥ 44 px |
| 16 | syllabus | E12 Day 4 tagged concepts | Day 4 → `tech` (exam guide task 3.2) |
| 17 | syllabus | E14/E15 t2.micro, 12-month offers, Support plan list | Days 15, 44, 78, 80 rewritten for the credit-based Free Tier and "check the live page" |
| 18 | skill | E13 review quiz size conflict | SKILL.md: "the number in the syllabus title, default 15" |
| 19 | skill/schedule | Missed days never filled; steps only arrived in the evening | SKILL.md + morning task: backfill N−1…N−3 with full lessons; morning lab carries click-by-click steps |
| 20 | skill | No quality bar every day could be checked against | SKILL.md "Quality gate" checklist (length per language, en = vi, exam traps, defined terms, done-check, clean-up, ⚠, no "free" promises, precise wording, quiz rules) |
| 21 | assessment | Distractors too easy; raw score hid the gap | `examiner.md`: real-service distractors, task-statement tags, **taught score** as the headline |

## Not done, and why

- **Lessons for Days 2–7 were not pre-written.** Day 1 is 2026-12-22. The daily schedule writes each lesson the morning it is due, and with backfill a missed morning is filled the next day. Writing them now would defeat the daily drip. Run "AWS day N" to work ahead.
- **Billing topics stay mostly in Week 12** (examiner's timing point). Moving days would change the published plan; revisit after Week 4.
- **"Sure / unsure" per quiz answer** (examiner top 5, #5) needs a schema change; deferred.
- E4–E6 were not checked against the live AWS console from this environment; the lesson words them cautiously and points to the AWS guide.

## How to re-evaluate

After Week 1 has run (from 2026-12-29), run the `examiner` agent in `write-exam` mode, then `student`, then `examiner` in `grade` mode. Success = taught score ≥ 70 % on delivered questions.
