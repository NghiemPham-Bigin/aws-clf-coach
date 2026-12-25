/* Trụ Vững AWS · English text for the SOA-C03 levels in levels/soa.js. Keys are level ids; hints and why keep the same order as the Vietnamese level.
   CH maps a Vietnamese chapter name to [English name, English topic]. test/check-levels.js checks that every level has a full translation. */
(function (root) {
  const CH = {
    'Vận hành hằng ngày': ['Day-to-day operations', 'RDS Proxy · CloudFront · game day · Route 53'],
  };
  const T = {
    'soa-game-day': {
      name: 'Game day', learn: 'Chaos engineering',
      story: 'The operations team runs a game day with AWS Fault Injection Service: one AZ is lost, the RDS primary fails, then SES in one Region goes down. The reads are reports, each one different, so they cannot be cached. Goal: lose no more than 1% of requests.',
      lesson: 'AWS Fault Injection Service (FIS) runs controlled experiments: stop instances, disrupt an AZ, fail over RDS, with a CloudWatch alarm as the stop condition. A game day shows weak spots before a real incident does.',
      exam: 'FIS: experiment templates (actions, targets, stop conditions). Use it with CloudWatch alarms and SSM runbooks. Resilience Hub assesses an application against its RTO/RPO and suggests improvements.',
      hints: ['Each incident needs its own defense: EC2 across two AZs, Multi-AZ for RDS, a fallback SES in another Region.', 'EC2 needs 300 + 60 + 20 = 380 units/second: an ALB + an ASG of m7g.large with min 2 across AZ 1a + 1b. The reads cannot be cached: send them to a Read Replica (two db.t4g.medium = 300) so a small primary only handles 80 units of writes.', 'Email: two workers cover 40 emails/second, plus a fallback SES in another Region.'],
      why: ['The ASG loses half its instances when one AZ fails and launches replacements in the other AZ; it runs 3 instances on average.', 'The replicas take the 300 reads; a small Multi-AZ RDS ($80) takes over when the primary fails. An m7g Multi-AZ RDS without replicas costs $200.', 'The fallback SES keeps email on time; with a single SES many emails are more than 30 seconds late. $425 in total.'],
    },
    'soa-r53-failover': {
      name: 'Route 53 splitting traffic by mistake', learn: 'Failover routing',
      story: 'A tour booking app runs in a main Region (two c7g.xlarge) with a small standby Region. The previous team made both Route 53 records primary, and the standby Region\'s ASG has max 1. Customers complain the site is slow and failing even without any incident. At second 200 the main Region will go down for 60 seconds. At most 5% of requests may be lost.',
      lesson: 'Route 53 failover routing uses two records, primary and secondary, with a health check on the primary record (for an alias record pointing to an ALB, turn on Evaluate Target Health). When the primary is unhealthy, Route 53 answers with the secondary. If both records take traffic equally, the small standby Region carries half the load every day. The standby Region must also be allowed to scale large enough to take all of the load after the switch.',
      exam: 'Failover routing → active-passive, needs a health check on the primary record. Weighted, latency or multivalue with health checks → active-active. Alias records to an ALB/CloudFront: no query charge, use Evaluate Target Health. A low TTL lets clients move to the new Region sooner.',
      hints: ['The standby Region (one m7g.large) takes half of the 600 + 80 × 1.5 = 720 units/second: overloaded from the start. Make the Route 53 wire to the standby Region a fallback (failover) wire.', 'When the main Region goes down, the standby must carry 720 units/second: max 1 is not enough. Max 3 m7g.large (660) is enough to lose under 5%.', 'With ASG min 1, new instances must start while the standby is overloaded: min 2 keeps part of the capacity ready.'],
      why: ['Failover records: normally all traffic goes to the two c7g.xlarge (900) in the main Region, and the standby runs at its minimum.', 'When the main Region goes down, the standby ASG already has 2 m7g.large and grows to 3: about 4.6% of requests are lost. With min 1, almost 7% are lost.', 'Active-active would keep 3–4 instances running in the standby Region: $705 instead of $630.'],
    },
    'soa-rds-proxy': {
      name: 'Too many connections to RDS', learn: 'RDS Proxy',
      story: 'After the API moved to Lambda, CloudWatch shows RDS DatabaseConnections at the ceiling and the app gets "too many connections" errors. Budget: $300 an hour.',
      lesson: 'Each Lambda environment opens its own database connection; as Lambda scales, connections shoot up and the database spends its effort managing them. RDS Proxy keeps a shared connection pool, multiplexes the connections from Lambda, and holds connections during failover, cutting failover time by up to 66%.',
      exam: 'RDS Proxy: serverless, runs across several AZs, reachable only inside the VPC, supports IAM authentication and reads passwords from Secrets Manager. "Lambda + RDS with too many connections" → RDS Proxy.',
      hints: ['RDS has to do 200 + 40 × 2 = 280 units/second; db.m7g.large handles 400.', 'With Lambda connected straight to RDS, RDS keeps only 40% of its capacity because of too many connections.', 'Put RDS Proxy between Lambda and RDS (data port).'],
      why: ['Through RDS Proxy, RDS can use all 400 units/second for 280 units/second.', 'Connected straight, it would need db.r7g.xlarge ($220), more than RDS Proxy ($15) + db.m7g.large ($100).'],
    },
    'soa-cache-policy': {
      name: 'Cache hit ratio drops to 0', learn: 'CloudFront cache policy',
      story: 'Someone switched the CloudFront cache policy to CachingDisabled while debugging and forgot to switch it back. The cache hit ratio fell to 0%, every image hits EC2, and the team has already added machines. Budget: $200 an hour.',
      lesson: 'A cache policy decides what CloudFront keeps and for how long: the TTLs (min, default, max) and the cache key (headers, cookies, query strings). Putting too much in the cache key, or a TTL of 0, lowers the hit ratio and the origin takes the load. Watch CacheHitRate in CloudWatch and the CloudFront reports.',
      exam: 'Low hit ratio → check the cache key (drop headers, cookies and query strings you do not need), raise the TTL, use the CachingOptimized managed policy. A file must change right away → invalidation (or put a version in the file name).',
      hints: ['Click CloudFront: the cache policy has caching turned off, so 2,500 images per second go to EC2.', 'Turn the cache policy back on (CachingOptimized) so images are served at the edge.', 'Once EC2 only has reads and writes (150 + 22.5 units/second), one m7g.large is enough. Remove the ALB and the spare machines.'],
      why: ['CloudFront serves all 2,500 images per second at the edge.', 'EC2 is left with 172.5 units/second: one m7g.large (220) is enough.', 'The bill drops from $620 to $155.'],
    },
  };
  const out = { course: 'soa', CH, T };
  if (typeof module !== 'undefined' && module.exports) module.exports = out; else (root.TV_EN = root.TV_EN || []).push(out);
})(this);
