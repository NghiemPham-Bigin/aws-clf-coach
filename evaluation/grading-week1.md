# Grading — Week 1 exam (Days 1–7)

Examiner: `examiner` agent, mode `grade`. Exam: `evaluation/exam-week1.md`. Answers: `evaluation/student-answers-week1.md`.
Rules: single answer = 1 point; "(Choose 2)" = 1 point only if both letters are correct (no partial credit, as on CLF-C02).
The exam is over, so the answer key is published below.

## Tóm tắt (Tiếng Việt)
Học viên đạt **20/20 (100 %)**, điểm quy đổi ước tính **1000/1000 → ĐẠT**. Nhưng **12/20 câu đúng là câu NOT TAUGHT** (đoán, loại trừ hoặc kiến thức ngoài khóa học). Nếu chỉ tính điểm do khóa học dạy, học viên đạt **8/20 = 40 % → ~460/1000 → TRƯỢT**. Điểm tuyệt đối này chủ yếu cho thấy đề tuần 1 (do examiner viết) có **distractor quá dễ loại**, không chứng minh khóa học đã dạy đủ. Ngày 2–7 chưa hề được gửi.

## Score summary

| Metric | Result |
|---|---|
| Raw score | **20 / 20 (100 %)** |
| Estimated scaled score (linear 0 % → 100, 100 % → 1000) | **1000** |
| Pass / fail (700) | **PASS** |
| `delivered` questions (8) | 8 / 8 (100 %) |
| `planned` questions (12, Days 2–6 not delivered) | 12 / 12 (100 %) |
| Correct answers the student flagged `NOT TAUGHT` | **12** (Q2, Q4, Q6, Q8, Q9, Q11, Q12, Q14, Q15, Q17, Q18, Q20) |
| Of those, student confidence low / medium | 8 low (Q2, Q4, Q9, Q12, Q14, Q17, Q18, Q20) / 4 medium (Q6, Q8, Q11, Q15) |
| **Course-attributable score** (correct AND taught) | **8 / 20 (40 %) → scaled ≈ 460 → would FAIL** |

Confidence check: the student's own labels were well calibrated — every "high" answer came from d01 and was correct; every planned topic was honestly marked NOT TAUGHT.

### Per domain

| Domain (exam weight) | Questions | Correct | % | Taught by course |
|---|---|---|---|---|
| D1 Cloud Concepts (24 %) | Q1, Q2, Q7, Q10, Q12, Q17 | 6/6 | 100 % | 3/6 (Q1, Q7, Q10) |
| D2 Security & Compliance (30 %) | Q3, Q6, Q11, Q13, Q15, Q20 | 6/6 | 100 % | 2/6 (Q3, Q13) |
| D3 Cloud Technology & Services (34 %) | Q4, Q5, Q9, Q14, Q18 | 5/5 | 100 % | 1/5 (Q5) |
| D4 Billing, Pricing & Support (12 %) | Q8, Q16, Q19 | 3/3 | 100 % | 2/3 (Q16, Q19) |

Domain-weighted course-attributable estimate: 0.24×50 % + 0.30×33 % + 0.34×20 % + 0.12×67 % ≈ **37 %** → scaled ≈ 430.

### Why 100 % is not a trustworthy signal
The 12 NOT TAUGHT questions were all answerable by elimination or general developer knowledge because several distractors were obviously wrong ("Guarantee 100 % uptime", "Rename the root user", "Share the root credentials", "Remove all of the customer's security responsibilities", "The country where the root user signed up"). This is an **exam-design weakness on the examiner's side**; the student's notes (e.g. Q14 "guess by elimination", Q20 "guess by elimination") show exactly this. Future exams need distractors that are real AWS services/concepts used in the wrong place (see `examiner-report.md` §6).

---

## Per-question results

| Q | Key | Student | Result | Domain | Type | Student label |
|---|---|---|---|---|---|---|
| 1 | B | B | ✅ | Concepts | delivered | high |
| 2 | C | C | ✅ | Concepts | planned (D2) | NOT TAUGHT, low |
| 3 | C | C | ✅ | Security | delivered | high |
| 4 | B | B | ✅ | Tech | planned (D4) | NOT TAUGHT, low |
| 5 | BD | BD | ✅ | Tech | delivered | high |
| 6 | D | D | ✅ | Security | planned (D5) | NOT TAUGHT, medium |
| 7 | A | A | ✅ | Concepts | delivered | high |
| 8 | C | C | ✅ | Billing | planned (D3 lab) | NOT TAUGHT, medium |
| 9 | BD | BD | ✅ | Tech | planned (D4) | NOT TAUGHT, low |
| 10 | D | D | ✅ | Concepts | delivered | high |
| 11 | A | A | ✅ | Security | planned (D6) | NOT TAUGHT, medium |
| 12 | B | B | ✅ | Concepts | planned (D2) | NOT TAUGHT, low |
| 13 | BD | BD | ✅ | Security | delivered | medium |
| 14 | D | D | ✅ | Tech | planned (D4; CloudFront D41) | NOT TAUGHT, low |
| 15 | A | A | ✅ | Security | planned (D5/D8) | NOT TAUGHT, medium |
| 16 | B | B | ✅ | Billing | delivered | high |
| 17 | AC | AC | ✅ | Concepts | planned (D3) | NOT TAUGHT, low |
| 18 | C | C | ✅ | Tech | planned (D6) | NOT TAUGHT, low |
| 19 | D | D | ✅ | Billing | delivered | high |
| 20 | BD | BD | ✅ | Security | planned (D5) | NOT TAUGHT, low |

## Per-question feedback

No answer was wrong, so the "why your choice is wrong" part is replaced by "what the course should have given you" where the answer was a guess.

**Q1 — B Rapid elasticity ✅ (delivered, d01 theory §2).** Resources added and removed automatically with demand = elasticity. Resource pooling = shared hardware; measured service = metering. Course did its job. Note: d01 says "scale **up** and down"; the exam usually says scale **out/in** — add that vocabulary.

**Q2 — C PaaS ✅ (planned Day 2, NOT TAUGHT).** PaaS: provider manages hardware, OS, patching, capacity; customer manages app + data (e.g. AWS Elastic Beanstalk). IaaS leaves the OS to you (EC2); SaaS is a finished product. Correct by guessing from the word "Platform". Should be taught by a Day 2 "who manages what" table (IaaS/PaaS/SaaS × hardware/OS/runtime/app/data) with AWS examples.

**Q3 — C Root MFA ✅ (delivered, d01 lab step 2, quiz Q3).** A stolen password is not enough when a second factor is required. Billing alarms/budgets only watch cost; an IAM group does not protect the root user.

**Q4 — B Multiple AZs ✅ (planned Day 4, NOT TAUGHT).** An Availability Zone is one or more discrete data centres with redundant power/networking; AZs in a Region are linked with low-latency networking, so multi-AZ survives a data-centre failure within one Region. Edge locations are for caching/DNS (CloudFront, Route 53), Local Zones put compute near a metro area — neither is the HA pattern. Day 1 uses the word "Region" without defining it; Day 4 must define Region / AZ / edge location / Local Zone with a comparison table.

**Q5 — BD CloudWatch + SNS ✅ (delivered, d01 lab/answer step 5).** CloudWatch alarm watches *EstimatedCharges*; SNS sends the email. CloudTrail logs API calls; S3 is storage; Inspector scans for vulnerabilities. Course taught the *clicks* but never said what CloudWatch or SNS *are* — the student answered from the click path.

**Q6 — D IAM group ✅ (planned Day 5, NOT TAUGHT).** Attach the policy once to a group and manage membership; per-user attachment does not scale; shared users / root break accountability. Correct from developer intuition. Day 5 should teach users vs groups vs roles vs policies and "groups cannot be nested / a group is not an identity that signs in".

**Q7 — A Trade fixed for variable expense ✅ (delivered, d01 theory §3, quiz Q2).** Good transfer from the CapEx/OpEx table.

**Q8 — C Pricing Calculator ✅ (planned Day 3 lab, NOT TAUGHT).** Pricing Calculator estimates the cost of something not yet built. Cost Explorer = analyse past/current spend (with forecast); Budgets = alerts on thresholds; Trusted Advisor = recommendations (cost, security, fault tolerance, performance, service limits, operational excellence). This "four billing tools" comparison is one of the most tested D4 items and should appear by Day 3, not Day 79.

**Q9 — BD Data residency/compliance + proximity ✅ (planned Day 4, NOT TAUGHT).** The four Region-choice factors: compliance/data residency, latency/proximity to users, service availability, pricing. IAM and Support plans are global/account-wide; the sign-up country is irrelevant. Day 4 must list the four factors explicitly (a classic exam item).

**Q10 — D Resource pooling ✅ (delivered, d01 theory §2).**

**Q11 — A IAM user access keys ✅ (planned Day 6, NOT TAUGHT).** CLI needs an access key ID + secret access key of an IAM identity (better: short-term credentials via IAM Identity Center / `aws configure sso`). Never root credentials or root keys; an EC2 key pair is for SSH into an instance. The student did not know what an EC2 key pair is — Day 6 should contrast the three credential types (password+MFA for console, access keys for CLI/SDK, key pairs for SSH).

**Q12 — B Hybrid ✅ (planned Day 2, NOT TAUGHT).** On-premises + cloud connected = hybrid. Guessed from the English word.

**Q13 — BD ✅ (delivered, d01 quiz Q3 explain; answer "Common mistakes").** Use root only for root-only tasks; never create root access keys. Root cannot be renamed. The student flagged correctly that Day 1 never says *why* root is special — add one paragraph "root = unrestricted, cannot be limited by IAM policies (only by SCPs in Organizations)".

**Q14 — D CloudFront ✅ (planned Day 4 "Edge"; CloudFront itself Day 41; NOT TAUGHT).** CloudFront is the CDN that caches content at edge locations. Direct Connect = private line to on-prem; extra AZs do not bring content closer to worldwide users; S3 Glacier = archive. Day 4 should introduce "edge location → CloudFront / Route 53" in one line, even if CloudFront is detailed on Day 41.

**Q15 — A Least privilege ✅ (planned Day 5/8, NOT TAUGHT).** Grant only what is needed. AdministratorAccess / PowerUserAccess over-grant; root is never shared. "Least privilege" is in SKILL.md rules ("Security habits from Day 1: root MFA, no root keys, least privilege") but **not in d01** — SKILL.md's own rule was not applied to Day 1.

**Q16 — B us-east-1 ✅ (delivered, d01 lab step 5, quiz Q4, answer).** Billing metrics are published only in US East (N. Virginia). Best-taught item of Day 1 (lab + quiz + answer + common mistakes all reinforce it).

**Q17 — AC Stop guessing capacity + Go global in minutes ✅ (planned Day 3, NOT TAUGHT).** The six advantages: trade fixed for variable expense; benefit from massive economies of scale; stop guessing capacity; increase speed and agility; stop spending money running and maintaining data centres; go global in minutes. D is reversed; B and E are false. d01 quiz Q2 actively **hurt** here: it used "Go global in minutes" and "Increase speed and agility" as *wrong* options without saying they are real advantages, so the student could not tell whether C was valid.

**Q18 — C CloudShell ✅ (planned Day 6, NOT TAUGHT).** Browser-based shell launched from the console, pre-authenticated with the console identity, AWS CLI pre-installed, nothing to install. Guessed from the name.

**Q19 — D Budgets zero-spend template ✅ (delivered, d01 lab/answer step 4).** Emails once spend exceeds 0.01 USD.

**Q20 — BD Close account + change account settings (root email/password/name) ✅ (planned Day 5, NOT TAUGHT).** These are in the AWS IAM docs list "Tasks that require root user credentials" (others include: restore IAM admin permissions, change/cancel support plan (legacy), register as a Reserved Instance Marketplace seller, configure an S3 bucket for MFA delete, edit/delete an S3 bucket policy that denies all principals, sign up for GovCloud). Day 1 tells the learner to use root "rarely" but never says *for what* — the list should be in Day 1 or Day 5.

---

## Answer key (published after the exam)

| Q | Key | Domain | Type | Taught in | Rationale |
|---|---|---|---|---|---|
| 1 | B | Concepts | delivered | d01 theory §2 | Automatic scale-out/in with demand = rapid elasticity. |
| 2 | C | Concepts | planned (D2) | none | PaaS: provider runs infra + OS + capacity; customer runs app + data. |
| 3 | C | Security | delivered | d01 lab/answer step 2 | MFA blocks sign-in with a stolen password alone. |
| 4 | B | Tech | planned (D4) | none | Multi-AZ = HA within one Region, low-latency links. |
| 5 | BD | Tech | delivered | d01 lab/answer step 5 | CloudWatch alarm triggers, SNS emails. |
| 6 | D | Security | planned (D5) | none | Groups: attach policy once, manage membership. |
| 7 | A | Concepts | delivered | d01 theory §3, summary | Pay-per-use instead of upfront purchase. |
| 8 | C | Billing | planned (D3 lab) | none | Pricing Calculator estimates unbuilt architectures. |
| 9 | BD | Tech | planned (D4) | none | Compliance/data residency, proximity/latency (also service availability, price). |
| 10 | D | Concepts | delivered | d01 theory §2 | Shared hardware, isolated tenants = resource pooling. |
| 11 | A | Security | planned (D6) | none | CLI uses IAM identity access keys (or SSO short-term creds). |
| 12 | B | Concepts | planned (D2) | none | On-prem + AWS connected = hybrid. |
| 13 | BD | Security | delivered | d01 quiz Q3 explain; answer "Common mistakes" | Root only for root tasks; no root access keys. |
| 14 | D | Tech | planned (D4) | none | CloudFront caches at edge locations. |
| 15 | A | Security | planned (D5) | none | Least privilege. |
| 16 | B | Billing | delivered | d01 lab step 5; answer | Billing metrics only in us-east-1. |
| 17 | AC | Concepts | planned (D3) | partial mention, d01 quiz Q2 options | Two of the six advantages; D reversed, B/E false. |
| 18 | C | Tech | planned (D6) | none | CloudShell: browser shell, pre-authenticated, CLI pre-installed. |
| 19 | D | Billing | delivered | d01 lab/answer step 4 | Zero-spend budget emails above 0.01 USD. |
| 20 | BD | Security | planned (D5) | none | Close account and change account settings are root-only (standalone account). |
