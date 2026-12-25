# Review: SAA-C03 levels (29 new + 21 old), 2026-12-25

## Tóm tắt (tiếng Việt)

- Đã đọc toàn bộ 50 màn SAA (VI + EN), và chạy `probe.js` trên cả 29 màn mới (đáp án, bẫy hoặc thiết kế ban đầu, cùng các thiết kế thay thế, tổng cộng hơn 60 lần chạy). Các con số trong hint/why khớp với kết quả probe, trừ một chỗ (saa-cache-layers h0).
- Kết quả **29 màn mới: 16 giữ, 13 sửa, 0 xoá**. **21 màn cũ: 20 giữ, 1 sửa** (saa-asg-az).
- Lỗi AWS cần sửa: OAC bị viết như thể dùng được với S3 website endpoint; tên đội ứng cứu cũ "DRT" (nay là Shield Response Team); `Cache-Control: max-age=0` làm mất hiệu lực mục cache chứ không "bỏ qua" cache; RDS Proxy chỉ truy cập được từ trong VPC; reader của Aurora Serverless v2 cũng tính tiền; Multi-AZ DB cluster không có cho SQL Server; burst capacity của DynamoDB trên AWS thật sẽ đỡ được đợt tăng trong saa-ddb-ondemand; câu "web tier không chạy Spot" mâu thuẫn với saa-spot-mix.
- Mô hình chưa trung thực: (1) saa-cache-vs-replica cho lượt cache miss đi thẳng tới RDS mà không qua RDS Proxy và không bị phạt kết nối; (2) saa-sns-fanout coi "một queue chỉ nhận một nửa" là lý do dùng SNS, trong khi app có thể tự ghi vào hai queue; (3) trong engine, Aurora Serverless v2 rẻ hơn RDS ngay cả với tải đều (hoà vốn khoảng 75% công suất RDS; trên AWS thật SV2 chỉ thắng khi tải trung bình thấp hơn nhiều so với đỉnh).
- Lỗ hổng: saa-waf-alb qua màn (1★) mà không cần WAF, bằng một c7g.xlarge + ElastiCache. Sửa bằng `tiers: { app: ['M'] }` (đã thử bằng bản nháp: thiết kế đó trở nên không hợp lệ, đáp án vẫn 3★).
- Ngày học: saa-waf-alb đang trỏ ngày 17 (SG/NACL), nên chuyển sang ngày 97 (WAF); khi đó đổi saa-waf-api sang ngày 99.
- Nhóm khái niệm gần nhau, nên giữ (lý do ở dưới): waf-alb/waf-api, aurora-ha/aurora-serverless, async-email/load-leveling/sqs-buffer, alb-lambda/lambda-az.

## Verdicts

| Level | New? | Verdict | Reason |
|---|---|---|---|
| saa-asg-az | old | fix | Lesson states the 20-second warm-up as an AWS fact |
| saa-dr-cost | new | fix | h2 says Aurora SV2 is cheaper than RDS for a steady load; that holds only in the game |
| saa-sqs-buffer | old | keep | |
| saa-warm-standby | old | keep | |
| saa-serverless-dr | old | keep | |
| saa-graviton | old | keep | |
| saa-dax | old | keep | |
| saa-cache-size | old | keep | |
| saa-provisioned-conc | old | keep | |
| saa-kinesis | old | keep | |
| saa-cache-layers | new | fix | h0 latency is 56 ms in the text, but probe gives 60.1 ms with no cache |
| saa-spot-mix | old | keep | |
| saa-asg-warmup | old | keep | |
| saa-ecs-fast | old | keep | |
| saa-static-site | new | fix | Exam tip pairs the website endpoint with OAC; OAC works only with the REST endpoint |
| saa-cloudfront-offload | new | keep | Numbers verified (trap $445) |
| saa-cdn-policy | new | keep | Numbers verified (start 11.9%) |
| saa-waf-alb | new | fix | Passes without WAF (1★); day 17 should be 97; "DRT" is the old name |
| saa-apigw-cache | new | fix | `max-age=0` invalidates the cache entry; it does not "bypass" the cache |
| saa-rds-multiaz | new | fix | Mentions Multi-AZ DB cluster in a SQL Server story; clusters are MySQL/PostgreSQL only |
| saa-read-replica | new | keep | Numbers verified ($385; 2× M replicas $415 2★) |
| saa-aurora-ha | new | fix | h2 implies the failover reader is free; a reader is a second, billed instance |
| saa-ddb-writes | new | keep | Numbers verified (min 8 → 99.4%) |
| saa-rds-proxy | new | fix | "(or use the proxy endpoint)" is wrong; RDS Proxy is reachable only from inside the VPC |
| saa-cache-vs-replica | new | fix | Model: cache misses reach RDS without the proxy and with no connection penalty |
| saa-spot-workers | new | keep | Numbers verified (4 workers 91.7%, Lambda $167 2★) |
| saa-lambda-consumer | new | keep | Numbers verified (80.3%, 4 workers $190 1★) |
| saa-sns-fanout | new | fix | The 50% loss is a game rule; the real reason for SNS is not stated |
| saa-async-email | new | keep | Numbers verified (84 → 44 ms, worker $161 2★) |
| saa-load-leveling | new | keep | Numbers verified (82.7%, 89.7%, start $335) |
| saa-lambda-memory | new | keep | Numbers verified (47.1 → 36 ms, $138 → $158) |
| saa-alb-lambda | new | keep | Numbers verified (API Gateway $28, $456) |
| saa-lambda-az | new | keep | Numbers verified (37.5% answered, ASG $170 1★) |
| saa-replatform | new | fix | h2 assumes MySQL, but the story never names the engine |
| saa-waf-api | old | keep | Moves from day 97 to day 99 (see waf-alb); concept is close to waf-alb but has its own angle (denial of wallet) |
| saa-rightsizing | new | keep | Numbers verified (start $337) |
| saa-lambda-vs-ec2 | old | keep | |
| saa-static-stability | old | keep | |
| saa-ses-quota | old | keep | |
| saa-baseline-ri | new | keep | Numbers verified ($336, $391, min 2 $251, no cache $202) |
| saa-aurora-serverless | new | keep | Numbers verified (max 3 → 86.9 ms, RDS L $458); see engine note E3 |
| saa-ddb-prov | new | keep | Numbers verified |
| saa-ddb-ondemand | new | fix | In real AWS, burst capacity would absorb this spike; the lesson says so but the level shows the opposite |
| saa-3tier-capstone | old | keep | Day 118 title says Aurora but the answer uses RDS (minor) |
| saa-serverless-capstone | old | keep | |
| saa-black-friday | old | keep | |
| saa-secure-capstone | new | keep | Numbers verified (89.6% / $831; 95.9% without the proxy) |
| saa-perf-capstone | new | keep | Numbers verified (98.7%, 61.8 ms, $647) |
| saa-resilient-capstone | new | keep | Numbers verified (85.5%, RDS $380, worker $289) |
| saa-cost-capstone | new | fix | "The web tier does not run on Spot" contradicts the mixed-instances guidance in saa-spot-mix |

**Counts:** new levels: 16 keep, 13 fix, 0 remove. Old levels: 20 keep, 1 fix.

## Probe spot-checks (new levels)

I ran the answer of all 29 new levels; all pass at 3★, at the costs stated in `why`. I also ran the trap, the start design or an alternative on 27 of them (see the table). Every hint/why number I checked matches the probe output, except saa-cache-layers h0 (finding F2).

## Findings and exact fixes

Files: `web-app/game/levels/saa.js` (VI) and `web-app/game/levels/saa-en.js` (EN). Old text → new text.

### F1. saa-static-site: OAC does not work with the S3 website endpoint (AWS accuracy)
OAC (like OAI) works only with the bucket's REST endpoint. With the website endpoint, the origin is a custom origin and the bucket must be public.
- VI `exam`: `S3 website endpoint không hỗ trợ HTTPS → đặt CloudFront phía trước. "Chỉ cho đọc qua CloudFront" → OAC` → `S3 website endpoint không hỗ trợ HTTPS và cần bucket public → dùng CloudFront với REST endpoint của bucket. "Chỉ cho đọc qua CloudFront" → OAC (chỉ dùng với REST endpoint, không dùng với website endpoint)`
- EN `exam`: `The S3 website endpoint does not support HTTPS → put CloudFront in front. "Readable only through CloudFront" → OAC` → `The S3 website endpoint does not support HTTPS and needs a public bucket → use CloudFront with the bucket's REST endpoint. "Readable only through CloudFront" → OAC (REST endpoint only, not the website endpoint)`

### F2. saa-cache-layers h0: latency number does not match probe
Probe of `cdn → apigw → lambda → ddb` with no cache: read latency 60.1 ms, Lambda $500 (56 ms is the figure *with* ElastiCache).
- VI h0: `độ trễ đọc gần 56 ms` → `độ trễ đọc khoảng 60 ms`
- EN h0: `read latency is almost 56 ms` → `read latency is about 60 ms`

### F3. saa-waf-alb: passes without WAF, wrong day, old team name
- **Exploit:** `[["a:app:tier=L","h:cache","d:db"],["c>a","a>h","h>d"]]` → `PASS 1★ cost $190`: 100% answered with no WAF, because the cache absorbs the bot reads.
  Fix: add `tiers: { app: ['M'] }` to the level (the story already says "one m7g.large"). Checked with a draft (`probe.js --file`): the answer stays 3★ at $135; `tier=L` becomes invalid; 2×M + ALB + cache costs $215 and fails; 1×M + cache answers 71.5% and fails.
- **Day:** `learn: 'AWS WAF trên ALB', day: 17,` → `learn: 'AWS WAF trên ALB', day: 97,`. Day 17 is SG/NACL; day 97 teaches WAF. To keep one main lesson per day, change saa-waf-api `learn: 'AWS WAF cho API Gateway', day: 97,` → `day: 99,` (WAF part 2).
- **Accuracy:** the Shield Advanced team is now the **Shield Response Team (SRT)**.
  - VI exam: `Advanced có đội ứng cứu DRT` → `Advanced có đội ứng cứu Shield Response Team (SRT)`
  - EN exam: `Advanced adds the DDoS Response Team` → `Advanced adds the Shield Response Team (SRT)`

### F4. saa-apigw-cache: `max-age=0` (AWS accuracy)
A request with `Cache-Control: max-age=0` invalidates that cache entry and fetches a fresh response. It needs the `execute-api:InvalidateCache` permission when "Require authorization" is on.
- VI exam: `Client có thể gửi Cache-Control: max-age=0 để bỏ qua cache nếu được cấp quyền.` → `Client có quyền execute-api:InvalidateCache có thể gửi Cache-Control: max-age=0 để làm mới mục cache đó.`
- EN exam: `Clients can send Cache-Control: max-age=0 to bypass the cache if they are authorised to.` → `Clients with the execute-api:InvalidateCache permission can send Cache-Control: max-age=0 to refresh that cache entry.`

### F5. saa-rds-multiaz: Multi-AZ DB cluster engines (AWS accuracy)
The story is SQL Server, but Multi-AZ DB clusters exist only for MySQL and PostgreSQL.
- VI exam: `Multi-AZ DB cluster (hai standby đọc được) failover nhanh hơn, thường dưới 35 giây.` → `Multi-AZ DB cluster (hai standby đọc được, chỉ cho MySQL và PostgreSQL) failover nhanh hơn, thường dưới 35 giây.`
- EN exam: `A Multi-AZ DB cluster (two readable standbys) fails over faster, usually under 35 seconds.` → `A Multi-AZ DB cluster (two readable standbys, MySQL and PostgreSQL only) fails over faster, usually under 35 seconds.`

### F6. saa-aurora-ha h2: the failover reader is not free (AWS accuracy / honesty)
Fast failover needs a reader instance in another AZ, and that reader is billed (its own ACUs). A cluster with only a writer recreates the instance instead, which is much slower.
- VI h2: `Aurora Serverless v2 tự failover sang reader và chỉ tính phần đã dùng: thử thay RDS bằng Aurora.` → `Cụm Aurora Serverless v2 có writer và một reader ở AZ khác: failover sang reader, cả hai đều tính theo ACU đã dùng. Thử thay RDS bằng Aurora.`
- EN h2: `Aurora Serverless v2 fails over to a reader by itself and only bills what it used: try Aurora instead of RDS.` → `An Aurora Serverless v2 cluster with a writer and a reader in another AZ fails over to the reader, and both bill only the ACUs they use. Try Aurora instead of RDS.`

### F7. saa-rds-proxy: reaching the proxy (AWS accuracy)
RDS Proxy cannot be public. It is reachable only from inside its VPC (or from a peered or connected network), so the Lambda must be attached to the VPC.
- VI exam: `Lambda cần chạy trong VPC (hoặc dùng proxy endpoint) để tới RDS.` → `RDS Proxy chỉ truy cập được từ trong VPC, nên Lambda phải gắn vào VPC (subnet ở nhiều AZ).`
- EN exam: `Lambda must run in the VPC (or use the proxy endpoint) to reach RDS.` → `RDS Proxy is reachable only from inside the VPC, so the Lambda must be attached to the VPC (subnets in several AZs).`

### F8. saa-cache-vs-replica: cache misses bypass RDS Proxy (model honesty, engine)
In the answer, reads go Lambda → ElastiCache → RDS and writes go Lambda → RDS Proxy → RDS. In real AWS, the Lambda runs the miss query itself, so those connections need the proxy too. In the engine, the cache's miss port cannot connect to `proxy` (`INVALID: ElastiCache không nối được tới RDS Proxy`), and misses are not charged the Lambda connection penalty (`CONN`). Evidence: the answer passes with `db.t4g.medium` taking 60 miss reads + 40 write units; with the penalty, that database would only have 60 units of capacity.
- **Engine change (proposal):** in `sim.js` `PORTS.cache`, add `'proxy'` to the miss port targets. In `simulate()`, apply `CONN` to cache → RDS/Aurora misses when the cache is fed by Lambda and the miss does not go through the proxy. Then change the answer to `["g:apigw","k:lambda","h:cache","x:proxy","d:db"],["c>g","g>k","k>h","k>x","h>x","x>d"]`, re-tune, and run check-levels and find-cheaper. The same pattern may apply wherever Lambda → cache → RDS/Aurora is used: grep the other courses.
- **Text, if the engine is not changed:**
  - VI h2: `Lambda → ElastiCache (kv) → RDS cho lượt đọc, Lambda → RDS Proxy → RDS cho lượt ghi.` → `Lambda → ElastiCache (kv) → RDS cho lượt đọc, Lambda → RDS Proxy → RDS cho lượt ghi. (Trên AWS thật, lượt trượt cache cũng đi qua RDS Proxy; game vẽ gọn lại.)`
  - EN h2: `... → RDS for writes.` → `... → RDS for writes. (On real AWS, cache misses also go through RDS Proxy; the game draws it in short.)`

### F9. saa-sns-fanout: the stated reason for SNS is a game rule (honesty)
`app → q1, app → q2` with no SNS answers only 50.0%, because the engine splits a job port's jobs across queues. In real AWS the app could write to both queues itself. The real reason for SNS is that the producer does not need to know the receivers.
- VI h0: `Một queue chỉ giao mỗi tin cho một consumer: chỉ gửi được một nửa số email cần gửi.` → `Một queue chỉ giao mỗi tin cho một consumer. Trong game, nối ứng dụng tới hai queue thì việc bị chia đôi, không nhân đôi.`
- EN h0: `A queue hands each message to one consumer only: only half of the required emails are sent.` → `A queue hands each message to one consumer only. In the game, wiring the app to two queues splits the jobs instead of copying them.`
- VI w1: `Không có SNS, mỗi đơn chỉ vào một queue: chỉ gửi được 50% số email cần.` → `Không có SNS, mỗi đơn chỉ vào một queue: chỉ gửi được 50% số email cần. Trên AWS thật, app có thể tự ghi vào hai queue, nhưng khi đó phải sửa code mỗi lần có bên nhận mới; SNS tách bên gửi khỏi bên nhận.`
- EN w1: `Without SNS each order goes into one queue only: only 50% of the required emails are sent.` → `Without SNS each order goes into one queue only: only 50% of the required emails are sent. On real AWS the app could write to both queues itself, but every new receiver would then need a code change; SNS decouples the sender from the receivers.`

### F10. saa-replatform: engine not named
h2 says "MySQL compatible", but the story only says "RDS db.r7g.xlarge".
- VI story: `một RDS db.r7g.xlarge, giống hệt` → `một RDS for MySQL db.r7g.xlarge, giống hệt`
- EN story: `an RDS db.r7g.xlarge, exactly like` → `an RDS for MySQL db.r7g.xlarge, exactly like`

### F11. saa-ddb-ondemand: burst capacity would absorb this spike on real AWS (honesty)
The table normally uses about 30 of 500 provisioned units. DynamoDB keeps up to 300 seconds of unused capacity as burst, so a spike to 620 units while the cache refills would usually be served. The level's lesson even mentions burst capacity. The exam answer (on-demand for unpredictable spikes) is still right, because burst capacity is best-effort. Say so:
- VI lesson: `phần vượt bị throttle (burst capacity chỉ giữ được vài phút capacity chưa dùng)` → `phần vượt có thể bị throttle (burst capacity giữ tối đa 300 giây capacity chưa dùng, nhưng chỉ là best-effort: AWS không cam kết, nên không thiết kế dựa vào nó)`
- EN lesson: `anything above it is throttled (burst capacity only keeps a few minutes of unused capacity)` → `anything above it may be throttled (burst capacity keeps up to 300 seconds of unused capacity, but it is best-effort and not guaranteed, so do not design around it)`

### F12. saa-cost-capstone: "the web tier does not run on Spot" (exam advice)
This contradicts saa-spot-mix, which puts part of the web tier on Spot behind an On-Demand base, and AWS guidance for mixed instances policies.
- VI lesson: `Web tier không chạy trên Spot vì bị thu hồi là mất khách.` → `Không đặt toàn bộ web tier lên Spot: phần nền phải là On-Demand/Savings Plans, Spot chỉ cho phần dư (mixed instances policy).`
- EN lesson: `The web tier does not run on Spot, because a reclaim loses customers.` → `Never put the whole web tier on Spot: keep the base on On-Demand/Savings Plans and use Spot only for the extra (mixed instances policy).`

### F13. saa-dr-cost h2: Aurora cheaper than RDS for a steady load (engine pricing, see E3)
- VI h2: `Aurora Serverless v2 (rẻ hơn RDS db.m7g.large cho tải này)` → `Aurora Serverless v2 (trong game rẻ hơn RDS db.m7g.large cho tải này)`
- EN h2: `Aurora Serverless v2 (cheaper than RDS db.m7g.large for this load)` → `Aurora Serverless v2 (in the game, cheaper than RDS db.m7g.large for this load)`

### F14. saa-asg-az (old): warm-up stated as an AWS fact
- VI lesson: `Trong lúc chờ instance mới (khoảng 20 giây)` → `Trong lúc chờ instance mới (trong game 20 giây; trên AWS thật thường vài phút)`
- EN lesson: `(about 20 seconds)` → `(20 seconds in the game; usually a few minutes on real AWS)`

## Engine-level notes (not fixable in level text alone)

- **E1:** cache → proxy wiring and the connection penalty for misses (F8).
- **E2:** a job port wired to several queues splits the jobs (F9). This is fine as long as the text says so.
- **E3: Aurora Serverless v2 is too cheap for steady load.** The engine bills Aurora $10 + 0.3 per work unit. It is therefore cheaper than a right-sized RDS up to about 100/150 units (S), 300/400 (M) and 700/1000 (L), i.e. up to about 75% utilisation. On real AWS, an ACU-hour costs roughly 3–4× a provisioned instance of the same memory, so Serverless v2 wins only when average load is well below peak. As a result, "swap RDS for Aurora" wins in aurora-ha, aurora-serverless, dr-cost, replatform and resilient-capstone, while the exam says "steady load → provisioned + Reserved". Consider raising Aurora's usage price, or giving the `aurora` block a provisioned mode. Any change needs check-levels and find-cheaper on every course.

## Concept groups (judgment; the block-set check passes)

- **saa-waf-alb / saa-waf-api:** both need "put WAF with a rate-based rule in front". Keep both: waf-alb teaches WAF vs SG/NACL to protect availability; waf-api teaches denial of wallet on serverless (the API still answers, the bill explodes). The day split (97 / 99) makes the difference visible.
- **saa-aurora-ha / saa-aurora-serverless:** both are solved by "swap RDS for Aurora". Keep: one needs built-in failover (the RDS trap without Multi-AZ loses 42%), the other needs capacity that follows a 4× ramp. E3 makes the pair feel like one trick; fixing E3 would sharpen both.
- **saa-async-email / saa-load-leveling / saa-sqs-buffer:** latency, burst and downstream outage respectively. Keep all three.
- **saa-alb-lambda / saa-lambda-az:** cost of the front door vs multi-AZ compute. Keep both; lambda-az reuses the ALB → Lambda wiring taught by alb-lambda.
- **saa-apigw-cache / saa-cache-layers / saa-perf-capstone:** a single layer, several layers, and a capstone. Keep.

## Fairness and other notes

- All new levels can be solved from the brief and the hints. The hints go from the symptom to the fix, and h2 nearly gives the answer.
- The `learn` topics of the capstones are vague (`Tình huống bảo mật`, `Tình huống hiệu năng`, `Tình huống bền bỉ`, `Tình huống chi phí`). Optional: name the combination, e.g. `OAC + WAF + RDS Proxy`.
- saa-secure-capstone draws CloudFront → WAF → API Gateway. On AWS, the web ACL is attached to the CloudFront distribution (CLOUDFRONT scope, created in us-east-1) or to the API stage. Optional: one sentence in the lesson.
- saa-rightsizing ends at 86% steady utilisation with min = max = 4. Real right-sizing leaves headroom or keeps auto scaling. Optional: one sentence in the lesson.
- saa-3tier-capstone (old) is on day 118, whose title is "ALB + ASG + Aurora + ElastiCache", but the answer uses RDS Multi-AZ + replicas. Minor.
- VI/EN: numbers match in every story, hint and why. The only differences are numbers written as words ("gấp 3" ↔ "triples").
