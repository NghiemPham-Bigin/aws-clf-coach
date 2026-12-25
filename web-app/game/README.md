# Trụ Vững AWS (game module)

A puzzle game inside the AWS Coach app. The learner builds an architecture from AWS services, then runs a simulation with failures. It is based on the engine of [Trụ Vững](https://github.com/NghiemPham-Bigin/still-standing) (system-design puzzle), with the physical blocks (servers, databases, load balancers) replaced by AWS services and AWS mechanics.

The game is bilingual (Vietnamese / English) and uses the theme of the AWS Coach app (white background, green components, Fraunces + DM Sans, dark mode). Language and theme are shared with the study app through `localStorage` (`clf-lang`, `clf-theme`): switching either in one place applies to the other. Prices and capacities are game numbers for comparing options, not AWS prices.

- UI strings use `tr(vi, en)` (from `js/store.js`, available in every template).
- Level text in English lives in `levels-en.js`, keyed by level id; `sim.js` applies it when the language is English.

Blocks use the official **AWS Architecture Icons** (release 01/30/2026, from the npm package `aws-icons` 3.3.0): EC2, Elastic Load Balancing, Lambda, API Gateway, RDS, DynamoDB, ElastiCache, CloudFront, SQS, SES, Route 53, AWS WAF, Fargate, Aurora, SNS, Kinesis Data Streams, the RDS Proxy resource icon, and the General Resource "Users" icon. The original SVGs are in `icons/` (see `icons/NOTICE.md`); `js/aws-icons.js` inlines them for the board.

## Levels

| Course | Levels | Chapters |
|---|---|---|
| CLF-C02 | 50 | Your first servers in the cloud → Scale and pay for what you use → Storage, databases and delivery → Decoupling, Spot and multiple Regions → Saving money in the cloud → Running without interruption → Containers, messaging and security → Scaling and long-term commitments → Serverless and real-time data → Designing for failure → Optimizing cost and performance → Capstones and mock exams |
| SAA-C03 | 50 | Resilient design → High performance → Smart scaling → Edge and protection → Resilient, fast databases → Decoupling the tiers → Serverless deep dive → Cost optimization → Advanced resilience → Advanced cost optimization → Exam-style scenarios → Domain practice |
| DVA-C02 | 50 | Lambda: invocation and performance → API Gateway: the front door → DynamoDB for developers → S3 and CloudFront for developers → Queues and events → Streaming with Kinesis → Caching for applications → Containers on ECS and Fargate → SAM and a complete serverless app → Elastic Beanstalk → Weekly reviews → Relational databases for developers → Troubleshooting and optimization → Domain reviews and mock exams |
| SOA-C03 | 50 | Day-to-day operations → Monitoring & performance → EC2, ELB & Auto Scaling → Databases, backup & DR → Containers, serverless & cost → Security, networking & CDN → Domain practice → Mock exams |
| SAP-C02 | 50 | Organizations with many accounts → Event-driven new solutions → Data for new solutions → Multi-Region disaster recovery → Improving existing systems → Migration & modernization → Professional long scenarios → Mock exams & weak areas |

Each level (`levels.js`) has a story, the lesson it teaches (`lesson`), an exam tip (`exam`), the related course day (`day`, linked to `../index.html#day-N` or `#saa-day-N`), tiered hints, a reference answer with the reasons, and often a `trap`: the design a learner tends to try first, which must fail or earn fewer stars. Star budgets come from the answer's cost (3★ = the answer, 2★ = up to 25% more).

Each level also gets a `study` list (built at the end of `levels.js`): the level's own day first, then the course days that teach each block, setting, incident and budget rule the level uses (at most 8). The Brief panel shows it as "Lessons to study for this level", with titles from the course syllabus and a ✓ for days marked done in the AWS Coach app (`<course>-prog` in localStorage; a lesson shared between courses counts once). A failed run lists up to three lessons not studied yet.

No two levels share an answer (counted per service, size, Auto Scaling range and setting), and no two teach the same concept; `AUDIT.md` records how the duplicates were removed.

## AWS mechanics in the simulator (`sim.js`)

- **EC2**: instance types (t3.medium, m7g.large, c7g.xlarge), Availability Zone, purchase option (On-Demand, Savings Plans −40%, Spot −70% and switched off during `spotReclaim`). A level offers only the purchase options, Lambda memory sizes, DynamoDB capacity modes and API Gateway caching it teaches; Spot appears only where it can be reclaimed. Savings Plans on an Auto Scaling group discount only the min. More than one instance in a block needs an ALB in front.
- **Outages hit any AZ or Region**: `zoneDown`, `regionDown` and `provOut` are simulated in every AZ / Region (both AZs, both Regions, SES in each Region) and the worst case is scored.
- **Auto Scaling group**: target tracking at 60%, 20 s warm-up, 15 s scale-in cooldown, starts at min, needs an ALB in front. AZ 1a + 1b replaces lost instances when one AZ fails. Billed by average running instances.
- **Lambda**: concurrency cap (50 / 200 / 1,000 / 5,000), throttling, cold-start latency, unaffected by an AZ outage, billed by work done. **API Gateway** and **DynamoDB on-demand** are billed by use as well.
- **RDS** sizes, **Multi-AZ** failover after ~1 s, **Read Replica** (reads only), **ElastiCache**, **CloudFront** (+ S3), **SQS**, EC2 workers, **SES** per Region with a fallback route.
- Events: `spike`, `ramp`, `zoneDown`, `dbDown`, `cacheFlush`, `provOut` (SES Region), `spotReclaim`.

## Coach

The "Coach AI" button asks Claude through the page's `sample` capability, with the open level as context: the story, rules, the player's design and last run (failed goals, where requests were lost), the hints and how many are open, the study list with what is done, and the reference answer with its reasons. The coach guides step by step, points to lessons from the study list, and gives the full answer only when asked. The study app's coach also knows the level catalogue and the levels that use the open lesson. It answers only about AWS and AWS certifications (`js/coach-prompt.js`), with no web search, tools or backend, and refuses anything else with a fixed sentence. It works only when the app is opened on claude.ai.

## Run and test

```bash
cd web-app && python3 -m http.server 8765   # then open http://localhost:8765/game/index.html
```

```bash
node web-app/game/test/check-levels.js       # every answer passes with 3 stars, traps fail, start designs fail, English text complete, study days exist
node web-app/game/test/check-duplicates.js   # within each certification, no two answers use the same block types and counts, no repeated concept (--course, --list)
node web-app/game/test/probe.js <id> [trap|start|'<json design>']   # simulate any design on a level (--file draft.js for a draft level)
node web-app/game/test/play-browser.js       # play every level in Chromium through the UI (--lang, --only, --shots, --design)
node web-app/game/test/find-cheaper.js       # search for a design cheaper than each reference (--depth2 for two changes in a row)
```

Progress is kept in this browser (`truvung-aws.v1`) and, on claude.ai, in the artifact store at `data/users/<id>/game`.

The `aws-solution-engineer` subagent (`.claude/agents/aws-solution-engineer.md`) uses these tools to review the levels, remove duplicates and create new levels.
