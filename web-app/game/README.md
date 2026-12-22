# Trụ Vững AWS (game module)

A puzzle game inside the AWS Coach app. The learner builds an architecture from AWS services, then runs a simulation with failures. It is based on the engine of [Trụ Vững](https://github.com/NghiemPham-Bigin/still-standing) (system-design puzzle), with the physical blocks (servers, databases, load balancers) replaced by AWS services and AWS mechanics.

The game is bilingual (Vietnamese / English) and uses the theme of the AWS Coach app (white background, green components, Fraunces + DM Sans, dark mode). Language and theme are shared with the study app through `localStorage` (`clf-lang`, `clf-theme`): switching either in one place applies to the other. Prices and capacities are game numbers for comparing options, not AWS prices.

- UI strings use `tr(vi, en)` (from `js/store.js`, available in every template).
- Level text in English lives in `levels-en.js`, keyed by level id; `sim.js` applies it when the language is English.

Blocks use the official **AWS Architecture Icons** (release 01/30/2026, from the npm package `aws-icons` 3.3.0): EC2, Elastic Load Balancing, Lambda, API Gateway, RDS, DynamoDB, ElastiCache, CloudFront, SQS, SES, and the General Resource "Users" icon. The original SVGs are in `icons/` (see `icons/NOTICE.md`); `js/aws-icons.js` inlines them for the board.

## Levels

| Course | Levels | Chapters |
|---|---|---|
| CLF-C02 | 26 | EC2 · ELB · Region/AZ → Auto Scaling, EC2 pricing, serverless → S3/CloudFront, RDS, ElastiCache → SQS, Spot, multi-Region, Well-Architected → saving money (S3 website, pay per request, Budgets, Spot vs Savings Plans) → running without interruption (cold cache, Service Quotas, SQS buffering, HA, serverless capstone) |
| SAA-C03 | 29 | Resilient → High-performing → Auto Scaling deep dive → Cost-optimized → advanced resilience (static stability, cold cache, per-Region quotas, Lambda + SQS) → advanced performance (ASG max, DAX, replicas vs cache, caching layers) → advanced cost (baseline commitments, dev environments, DynamoDB capacity modes) → Scenario mastery (capstones) |
| DVA-C02 | 6 | Serverless for developers: ALB or API Gateway, throttling (429), cache-aside, asynchronous processing with SQS, heavy DynamoDB writes, SAM capstone |
| SOA-C03 | 6 | Day-to-day operations: patch windows by AZ, AWS Health events, scheduled scaling, Compute Optimizer right-sizing, CloudFront offload, FIS game day |
| SAP-C02 | 6 | Improving existing systems: single points of failure, finding the bottleneck, cutting cost, modernizing a monolith, active-active in two Regions, Professional capstone |

Each level (`levels.js`) has a story, the lesson it teaches (`lesson`), an exam tip (`exam`), the related course day (`day`, linked to `../index.html#day-N` or `#saa-day-N`), tiered hints, a reference answer with the reasons, and often a `trap`: the design a learner tends to try first, which must fail or earn fewer stars. Star budgets come from the answer's cost (3★ = the answer, 2★ = up to 25% more).

## AWS mechanics in the simulator (`sim.js`)

- **EC2**: instance types (t3.medium, m7g.large, c7g.xlarge), Availability Zone, purchase option (On-Demand, Savings Plans −40%, Spot −70% and switched off during `spotReclaim`).
- **Auto Scaling group**: target tracking at 60%, 20 s warm-up, 15 s scale-in cooldown, starts at min, needs an ALB in front. AZ 1a + 1b replaces lost instances when one AZ fails. Billed by average running instances.
- **Lambda**: concurrency cap (50 / 200 / 1,000 / 5,000), throttling, cold-start latency, unaffected by an AZ outage, billed by work done. **API Gateway** and **DynamoDB on-demand** are billed by use as well.
- **RDS** sizes, **Multi-AZ** failover after ~1 s, **Read Replica** (reads only), **ElastiCache**, **CloudFront** (+ S3), **SQS**, EC2 workers, **SES** per Region with a fallback route.
- Events: `spike`, `ramp`, `zoneDown`, `dbDown`, `cacheFlush`, `provOut` (SES Region), `spotReclaim`.

## Coach

The "Coach AI" button asks Claude through the page's `sample` capability, with the open level as context. It answers only about AWS and AWS certifications (`js/coach-prompt.js`), with no web search, tools or backend, and refuses anything else with a fixed sentence. It works only when the app is opened on claude.ai.

## Run and test

```bash
cd web-app && python3 -m http.server 8765   # then open http://localhost:8765/game/index.html
```

```bash
node web-app/game/test/check-levels.js       # every answer passes with 3 stars, traps fail, start designs fail, English text complete
```

Progress is kept in this browser (`truvung-aws.v1`) and, on claude.ai, in the artifact store at `data/users/<id>/game`.
