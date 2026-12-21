# Student answers — Week 1 exam (Days 1–7)

Studied only: `web-app/seed/d01.json` (the only delivered lesson), `.claude/skills/aws-clf-coach/references/syllabus.json` (titles + lab one-liners for Days 2–7), `SKILL.md`, `scheduled-tasks/*.md` and the web app. Days 2–7 were never delivered, so most of their content is `NOT TAUGHT`.

```
Q1: B
Q2: C
Q3: C
Q4: B
Q5: BD
Q6: D
Q7: A
Q8: C
Q9: BD
Q10: D
Q11: A
Q12: B
Q13: BD
Q14: D
Q15: A
Q16: B
Q17: AC
Q18: C
Q19: D
Q20: BD
```

## Source and confidence per question

- **Q1: B** — source: d01.json `theory` §2 "Rapid elasticity: scale up and down automatically with demand" — confidence: high
- **Q2: C** — NOT TAUGHT (Day 2 "Deployment models & service models (IaaS/PaaS/SaaS)" was never delivered; I only know the acronyms from the syllabus title, not what each one manages). Guess: "Platform" sounds like "they run the platform, I bring code". Needed: a who-manages-what table for IaaS/PaaS/SaaS. — confidence: low
- **Q3: C** — source: d01.json `lab` step 2 + `quiz` Q3 explain "Protect root with **MFA**" — confidence: high
- **Q4: B** — NOT TAUGHT (Day 4 "Regions, AZs, Edge, Local Zones" not delivered; Day 1 only says "Deploy to a Region in minutes" and never defines an Availability Zone). Guess: "multiple ... in the Region" matches "stay within a single Region". Needed: Region vs AZ vs edge location vs Local Zone definitions. — confidence: low
- **Q5: BD** — source: d01.json `answer` step 5 "*CloudWatch* → *Alarms* … create a new **SNS topic** `billing-alerts` with your email" — confidence: high
- **Q6: D** — NOT TAUGHT (Day 5 "IAM fundamentals: users, groups, policies" not delivered; Day 1 only says "from Day 5 you will use an IAM user"). Guess from developer intuition (groups/roles in other systems); A and C contradict the Day 1 rule "never share root credentials". — confidence: medium
- **Q7: A** — source: d01.json `quiz` Q2 + explain "paying per use is variable/operational expense… one of the six advantages"; `theory` §3 table "Big upfront purchase (CapEx) vs Pay as you go (OpEx)" — confidence: high
- **Q8: C** — NOT TAUGHT (Day 3 not delivered; only the syllabus lab line "Use AWS Pricing Calculator to estimate a 2-server web app" hints at it. Cost Explorer, Budgets vs Pricing Calculator were never compared; Budgets appears in Day 1 only as an alert tool). — confidence: medium
- **Q9: BD** — NOT TAUGHT (Day 4 not delivered; nothing on how to choose a Region). Guess: latency to users is common sense for a web developer; "compliance" sounds plausible; the other options look irrelevant. — confidence: low
- **Q10: D** — source: d01.json `theory` §2 "Resource pooling: many customers share AWS hardware (multi-tenancy), securely isolated" — confidence: high
- **Q11: A** — NOT TAUGHT (Day 6 not delivered). Hints: syllabus Day 6 lab "create access keys for the IAM user"; d01 `quiz` Q3 explain "Never create root access keys". I do not know what an EC2 key pair is. — confidence: medium
- **Q12: B** — NOT TAUGHT (Day 2 not delivered; the word "hybrid" appears only in the syllabus Day 2 lab line). Guess from the English word "hybrid" = mix of own data centre + cloud. — confidence: low
- **Q13: BD** — source: d01.json `quiz` Q3 explain "Never create root access keys and never share root credentials"; `answer` "Common mistakes: Using root for daily work: from Day 5 you will use an IAM user instead". (Day 1 never says *why* root is special or which tasks need it.) — confidence: medium
- **Q14: D** — NOT TAUGHT (CloudFront is Day 41; "Edge" in the Day 4 title is not explained). Guess by elimination: Glacier sounds like cold storage, Direct Connect sounds like a network link, AZs are in one Region. — confidence: low
- **Q15: A** — NOT TAUGHT ("least privilege" only appears in SKILL.md rules and the Day 8 syllabus title; Day 1 never explains policies or AdministratorAccess/PowerUserAccess). Guess from general security sense. — confidence: medium
- **Q16: B** — source: d01.json `answer` step 5 + "Answers to the questions: Billing metric data is stored only in **us-east-1**"; `quiz` Q4; "Common mistakes: Creating the alarm in another Region and not seeing the *Billing* metric" — confidence: high
- **Q17: AC** — NOT TAUGHT (Day 3 "Six advantages of cloud" not delivered; Day 1 names only one advantage). Hints: d01 `theory` §3 table "Capacity: Guess months ahead → Scale in minutes" (≈ stop guessing capacity) and d01 `quiz` Q2 lists "Go global in minutes" — but there it is a *wrong* option, so I could not tell whether it is a real advantage. D is the reverse of what Day 1 taught. — confidence: low
- **Q18: C** — NOT TAUGHT (Day 6 "Console, CLI, SDK, CloudShell" not delivered; I only know the name CloudShell from the title and guess "shell in the browser/console"). — confidence: low
- **Q19: D** — source: d01.json `lab` step 4 and `answer` step 4 "Zero spend budget … You get an email as soon as spend exceeds 0.01 USD" — confidence: high
- **Q20: BD** — NOT TAUGHT (Day 1 says to use root only rarely, but never lists the root-only tasks). Guess by elimination: creating IAM users, EC2 and alarms sound like everyday admin work; closing the account / changing the root email sound like "owner" actions. — confidence: low

**Totals:** 8 answered from the course (Q1, Q3, Q5, Q7, Q10, Q13, Q16, Q19), **12 NOT TAUGHT** (Q2, Q4, Q6, Q8, Q9, Q11, Q12, Q14, Q15, Q17, Q18, Q20).
