/* Trụ Vững AWS · English text for the SAP-C02 levels in levels/sap.js. Keys are level ids; hints and why keep the same order as the Vietnamese level.
   CH maps a Vietnamese chapter name to [English name, English topic]. test/check-levels.js checks that every level has a full translation. */
(function (root) {
  const CH = {
    'Cải tiến hệ thống có sẵn': ['Improving existing systems', 'Continuous improvement · migration & modernization'],
  };
  const T = {
    'sap-bottleneck': {
      name: 'More machines are not faster', learn: 'Find the bottleneck',
      story: 'The system is slow and failing; the previous team went up to six c7g.xlarge with no improvement. CloudWatch shows EC2 idle but RDS at 155%. Latency must be under 80 ms.',
      lesson: 'Before improving anything, measure where the bottleneck is (CloudWatch, RDS Performance Insights, X-Ray). Adding capacity to a tier that is not the bottleneck only costs money. Here the bottleneck is database reads: a cache and a replica fix it, and the extra EC2 can go.',
      exam: 'Performance Insights shows the queries and wait events that cost the most load. RDS Proxy pools connections (many Lambdas). Aurora scales reads with replicas and the reader endpoint.',
      hints: ['RDS gets 500 reads + 60 writes × 2 = 620 units/second, more than its 400.', 'The cache only hits 40%: 300 read misses remain, plus 120 units of writes makes 420, still more than an m7g RDS (400). Send the misses to a Read Replica.', 'EC2 only needs 500 + 90 = 590 units/second: two c7g.xlarge behind an ALB are enough.'],
      why: ['The cache takes 40% of the reads, two db.t4g.medium replicas (300) take the 300 misses, and a small primary only handles 120 units of writes.', 'Four spare c7g.xlarge go: the bill drops from $895 to $395, latency about 70 ms.', 'Cache + an m7g RDS alone also costs $395, but the primary is overloaded and almost 5% of writes are lost.'],
    },
    'sap-cost-cut': {
      name: 'Cut cost by 60%', learn: 'Optimize an existing system',
      story: 'The board wants the bill cut from $735 to under $330/hour with no loss of quality. Emails may be up to a minute late. Spot workers will be reclaimed for 20 seconds.',
      lesson: 'Cut cost tier by tier: a cache to drop the large database, commitments (Savings Plans) for the steady tier, Spot for interruptible background work, and remove spare machines. Every change must keep the quality requirements.',
      exam: 'SAP often asks for "most cost-effective while meeting requirements": commitments for the baseline, Spot for batch/workers behind a queue, serverless for irregular load, cache/CDN to shrink the tiers behind, lifecycle rules for storage.',
      hints: ['EC2 needs 400 + 45 + 40 = 485 units/second: three m7g.large behind an ALB are enough.', 'ElastiCache hits 90%: a small RDS is enough.', 'Move the fixed EC2 to Savings Plans; move the workers to Spot and add a few so they catch up after the reclaim.'],
      why: ['Three m7g.large on Savings Plans $126, cache $20, small RDS $40, five Spot workers $23, plus ALB, SQS and SES: $244 in total.', 'After the 20-second reclaim, the workers catch up at the SES maximum (120/second) and stay within the minute.'],
    },
    'sap-capstone': {
      name: 'Professional capstone', learn: 'SAP review',
      story: 'A group\'s e-commerce platform: load doubles, Spot is reclaimed, one AZ is lost, the RDS primary fails, SES in one Region goes down and the cache is wiped. At most 1.5% of reads or writes may be lost, emails must arrive within 20 seconds, limit $1,000/hour.',
      lesson: 'A Professional question asks you to balance several goals at once: fault tolerance at every tier, enough performance at the peak and a reasonable cost. Every choice has trade-offs; pick the option that meets every requirement with the least complexity.',
      exam: 'For long questions: find the hard requirements (RTO/RPO, compliance, budget), drop the options that break them, then compare operational complexity. "Least operational overhead" usually wins when the other options also meet the requirements.',
      hints: ['CloudFront for the 3,000 image requests. The web tier runs steadily all day: two c7g.xlarge per AZ on Savings Plans.', 'When the cache is wiped, read misses fall on the database: send cache misses to one db.m7g.large replica. At the peak writes are 120 × 2 = 240 units/second: you need a db.m7g.large RDS, with Multi-AZ so a standby takes over when the primary fails.', 'Email must arrive within 20 seconds while Spot is reclaimed for 25 seconds: 2 Savings Plans workers as the base + 3 Spot workers, both groups with a fallback SES in ap-southeast-1.'],
      why: ['A Savings Plans web tier in two AZs: cheap, and still carries most of the load when one AZ is lost.', 'The replica takes the read misses when the cache is wiped; Multi-AZ covers the primary failure. Dropping the replica or using a small RDS loses more than 1.5% of reads or writes.', 'Workers mixing a Savings Plans base with Spot and a fallback SES keep email on time: all Spot delays emails during the reclaim, all Savings Plans costs more ($722). $709 in total.'],
    },
    'sap-replatform': {
      name: 'Moving an old app onto containers', learn: 'Replatform (7 Rs)',
      story: 'An old app runs on three c7g.xlarge and a large RDS Multi-AZ, sized for the peak. Leadership wants lower cost and less operations work without rewriting the code. Budget: $350 an hour.',
      lesson: 'Among the 7 Rs of migration, replatform ("lift, tinker and shift") keeps the code but moves it to managed services: package it as containers on Fargate, move the database to Aurora. Less work than refactoring, yet you get automatic scaling and less operations work right away.',
      exam: 'The 7 Rs: retire, retain, rehost (lift and shift, with Application Migration Service), relocate, repurchase (move to SaaS), replatform, refactor. "Few code changes but less operations work" → replatform.',
      hints: ['At the peak the app does (250 + 50 × 1.5) × 2 = 650 units/second; normally only half of that.', 'Package the app as ECS Fargate: each task handles 100 units/second and tasks are added at the peak.', 'Move the database to Aurora: it fails over to a reader when the writer breaks and bills by use.'],
      why: ['ECS min 4 covers 325 units/second in normal times, and max 7 (700) covers the 650 at the peak; with max 6, more than 3% of requests are lost.', 'Aurora has a reader in the cluster, so it fails over to the reader when the writer breaks (typically under 30 seconds in real life), replacing the large RDS Multi-AZ.', 'The bill drops from $845 to about $318.'],
    },
    'sap-refactor': {
      name: 'Refactoring to serverless', learn: 'Refactor (7 R)',
      story: 'An old ordering app runs on three c7g.xlarge and a large RDS, and sends email inside the request. Each order needs two emails: one for the customer, one for the warehouse. Two promotions make load grow 5× for 15 seconds. Leadership accepts a rewrite to get an event-driven architecture that bills by use. Emails must arrive within 20 seconds. Budget: $360 an hour.',
      lesson: 'Refactor (re-architect) is the most work of the 7 Rs: rewriting the app to use cloud-native services. Here API Gateway + Lambda replace EC2, DynamoDB replaces RDS, and email leaves the request path through SNS fan-out: each order is an event sent to two SQS queues, each with its own Lambda reader. The system scales with the load and pays for no idle machines.',
      exam: '"Unpredictable load, pay by use, code changes accepted" → refactor to serverless. "One event, several independent consumers" → SNS fan-out to several SQS queues (or EventBridge). Strangler fig: replace parts of the monolith one by one behind API Gateway or an ALB.',
      hints: ['During a promotion DynamoDB gets (100 + 60 × 2) × 5 = 1,100 units/second, normally only 220: use on-demand.', 'The request Lambda sends the order event to SNS (job port); SNS fans it out to two SQS queues, each read by its own Lambda (event source mapping) that sends through SES.', 'At the peak there are 5 × 10 × 2 = 100 emails/second, so one SES (120) is enough. A Lambda reading the queue is cheaper than keeping EC2 workers running all hour.'],
      why: ['API Gateway + Lambda + DynamoDB on-demand bill only by use: almost nothing when it is quiet.', 'SNS fan-out sends each order to both queues; a slow warehouse does not make customer emails wait. With one queue, half the emails are never sent.', 'Two Lambdas reading the queues cost only about $18, versus $30 for two EC2 workers. $340 in total, versus $635 for the old system.'],
    },
    'sap-active-active': {
      name: 'Two Regions running at once', learn: 'Multi-site active-active',
      story: 'A payment platform serves two markets and needs an RTO close to zero, even if a whole Region is lost. At second 40 one Region is down for 70 seconds. Budget: $560 an hour.',
      lesson: 'Multi-site active-active: both Regions serve traffic (Route 53 latency or weighted routing), and data replicates both ways with DynamoDB global tables. When one Region fails, health checks remove it and the other takes everything; since it is already running and scales by itself, almost no requests are lost.',
      exam: 'RTO and RPO close to 0 → multi-site active-active (the most expensive and complex). Writes in several Regions → DynamoDB global tables (last writer wins). Aurora Global Database has only one writer Region (secondaries use write forwarding).',
      hints: ['Two primary wires from Route 53 split traffic in half; a fallback wire is used only when the primary Region fails.', 'Each Region normally does 230 units/second, and all 460 when the other Region fails.', 'Each Region: ALB + ASG m7g.large min 2, max 6, both connected to one DynamoDB. Click the second wire from Route 53 and set it to Primary.'],
      why: ['Both Regions are already running, so when one fails only about 3 seconds are lost waiting for health checks.', 'The surviving ASG grows from 2 to 4 instances to take twice the load.', 'Active-passive with the same settings costs more ($664) and loses more requests, because the secondary has to grow from 2 instances during failover.'],
    },
  };
  const out = { course: 'sap', CH, T };
  if (typeof module !== 'undefined' && module.exports) module.exports = out; else (root.TV_EN = root.TV_EN || []).push(out);
})(this);
