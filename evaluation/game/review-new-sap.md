# Review: SAP-C02 levels (50 levels, 44 new) · 2026-12-25

## Tóm tắt (tiếng Việt)

- Đã đọc cả 50 màn (VI + EN), chạy `probe.js` đáp án và bẫy của cả 50 màn, cộng thêm 14 thiết kế thay thế. Số trong hint/why khớp với probe ở mọi màn đã kiểm (50/50 đáp án, mọi bẫy, 9 phương án thay thế được nêu trong `why`). VI và EN khớp nghĩa và khớp số (script so số: chỉ khác do viết chữ "một"/"1").
- Kết quả: **keep 28 · fix 21 · remove 1**.
- **Sai hoặc lỗi thời về AWS (6):** ElastiCache "500 shard, mỗi shard 5 replica" (thật ra là tối đa 500 node mỗi cluster); Timestream (LiveAnalytics không nhận khách hàng mới từ 06/2025); "không có Savings Plans cho RDS/ElastiCache" (đã có Database Savings Plans từ 12/2025, nhưng đề thi vẫn dùng RI); Multi-AZ "chuyển sau khoảng 1 giây" mâu thuẫn với chính exam tip "60–120 giây"; phạm vi Firewall Manager policy và danh sách tài nguyên của Shield Advanced chưa đúng; "RDS chết cùng Region" bỏ qua cross-Region read replica.
- **Mô hình không trung thực (5):** `sap-drill-imp2` bỏ Multi-AZ trong khi lesson/exam nói "loại phương án bỏ Multi-AZ" (sửa: thêm sự cố `dbDown`, đáp án có standby, $331); `sap-pilot-light` thật ra là warm standby (1 task luôn chạy, engine không cho min 0); `sap-fms-waf`, `sap-sp-share`, `sap-sp-fargate`, `sap-drill-org2` nêu tính năng tổ chức mà engine không có, cần nói rõ màn thực sự kiểm cái gì; `sap-workers-lambda` dạy "một EC2 không cần ALB" như mẹo thi (sai hướng ở mức Professional).
- **Trùng khái niệm:** Kinesis được dạy 4 lần (7, 39, 46, 50): **bỏ `sap-api-stream`** (lặp `sap-kinesis`, và lesson của nó nói API Gateway ghi thẳng vào Kinesis/Firehose không cần Lambda, trong khi đáp án bắt buộc có Lambda). Các màn drill: không màn nào cần bỏ; 5 màn có `learn` mơ hồ, đề xuất tên cụ thể bên dưới.
- **Ngày học sai:** 3 màn ôn tập trỏ về ngày thi thử (73, 74, 79), không dạy khái niệm: đổi sang ngày 37, 40, 22.
- Không kiểm được trực tuyến (không có web): Database Savings Plans (12/2025), Aurora Global Database tối đa 10 Region phụ, Timestream for LiveAnalytics đóng với khách hàng mới. Ghi theo hiểu biết đến 06/2026.

---

## Details (English)

Method: read every level in both languages, ran `probe.js` on every answer and every trap/start design (output in the scratchpad `probe-all.txt`), compared every number in the VI and EN text with a script, and probed 14 extra designs (designs without the concept, alternatives quoted in `why`, the proposed fixes). I did not re-run check-levels, check-duplicates, find-cheaper or play-browser; any level changed below must go through them again.

### Verdict table

| # | Level | Verdict | Reason |
|---|---|---|---|
| 1 | sap-fms-waf | fix | Firewall Manager is named in `learn` but only WAF is tested; say so |
| 2 | sap-sp-share | fix | Organization sharing is not tested; the level tests "commit to the base, not the peak" |
| 3 | sap-sp-fargate | fix | "No Savings Plans for RDS/ElastiCache" is out of date; say what the game's SP option stands for |
| 4 | sap-quota | keep | Accurate (1,000 default, 429, quota templates) |
| 5 | sap-lambda-pc | keep | Accurate; numbers match (38.7 / 41.7 / 40.6 ms) |
| 6 | sap-sqs-buffer | keep | Accurate |
| 7 | sap-kinesis | keep | Accurate; the Kinesis level to keep |
| 8 | sap-waf-apigw | keep | Denial of wallet is a new angle beyond #1 |
| 9 | sap-proxy | keep | Accurate (66% faster failover is the AWS figure) |
| 10 | sap-aurora-sv2 | keep | Accurate (scale to 0 ACU since 2024) |
| 11 | sap-ddb-prov | keep | Accurate |
| 12 | sap-cdn-offload | keep | Accurate |
| 13 | sap-cdn-policy | keep | Accurate |
| 14 | sap-apigw-cache | keep | Accurate (0.5–237 GB, TTL 300 s, REST only) |
| 15 | sap-ses-region | keep | Accurate |
| 16 | sap-serverless-dr | keep | Accurate (MRSC global tables exist since 2025) |
| 17 | sap-warm-standby | fix | "RDS dies with the Region" ignores cross-Region read replicas |
| 18 | sap-pilot-light | fix | 1 task always running is warm standby by AWS's definition; engine cannot do min 0 |
| 19 | sap-active-active | keep | Accurate |
| 20 | sap-bottleneck | keep | Old level, accurate |
| 21 | sap-cache-size | fix | "500 shards, each with up to 5 replicas" is wrong |
| 22 | sap-ddb-cache | fix | Lesson names DAX as the tool, the game uses ElastiCache: say why |
| 23 | sap-cost-cut | keep | Old level |
| 24 | sap-rightsize | keep | Accurate |
| 25 | sap-lambda-mem | keep | Accurate (1,769 MB = 1 vCPU, 10,240 MB / 6 vCPU) |
| 26 | sap-spof | fix | W2 "fails over in about 1 second" contradicts its own exam tip (60–120 s) |
| 27 | sap-decouple | keep | Accurate |
| 28 | sap-cache-flush | keep | Accurate |
| 29 | sap-rehost | keep | Accurate (single instance with no ALB is a game simplification; acceptable here, no incident) |
| 30 | sap-replatform | keep | Old level, accurate |
| 31 | sap-refactor | fix | EN `learn` typo "Refactor (7 R)" |
| 32 | sap-scale-speed | keep | Accurate |
| 33 | sap-workers-lambda | fix | "A single EC2 instance needs no ALB" presented as an exam tip; concurrency hint muddled |
| 34 | sap-drill-org | fix | `learn` vague and not organizational |
| 35 | sap-drill-new | keep | Learn acceptable (sharpen optional, see D) |
| 36 | sap-drill-imp | fix | `learn` vague |
| 37 | sap-drill-mig | fix | `learn` vague |
| 38 | sap-drill-org2 | fix | Firewall Manager scope and Shield Advanced resources stated wrongly |
| 39 | sap-drill-new2 | fix | Timestream advice out of date |
| 40 | sap-capstone | fix | `learn` "SAP review" vague (old level) |
| 41 | sap-drill-imp2 | fix | Answer drops Multi-AZ while lesson and exam forbid it |
| 42 | sap-drill-mig2 | keep | Accurate |
| 43 | sap-drill-org3 | keep | New concept (queue per Region), accurate |
| 44 | sap-drill-new3 | fix | Exam says WAF at the edge, the design puts it at API Gateway |
| 45 | sap-drill-imp3 | fix | `learn` vague |
| 46 | sap-drill-mig3 | keep | Accurate |
| 47 | sap-dr-cache | fix | `day` 73 is a mock exam; teaching day is 37 |
| 48 | sap-user-cache | fix | `day` 74 is a mock review; teaching day is 40 |
| 49 | sap-multiaz-replica | keep | Accurate; trap is the exact confusion |
| 50 | sap-api-stream | remove | Repeats sap-kinesis; its own lesson says the real design needs no Lambda |

Spot-checked with probe (all matched the text): fms-waf, sp-share, sp-fargate, quota, lambda-pc, sqs-buffer, kinesis, waf-apigw, proxy, aurora-sv2, ddb-prov, serverless-dr, warm-standby, pilot-light, active-active, drill-org (incl. W2 $450 / trap 98.3%), drill-new, drill-imp, drill-mig, drill-org2, drill-new2, drill-imp2 (incl. W3 79.5%), drill-mig2, drill-org3, drill-new3, drill-imp3, drill-mig3 (W2 $614), dr-cache, user-cache, multiaz-replica (W3 $495), api-stream; plus every other answer.

Fairness: every level is solvable from brief + hints; the third hint is close to the answer in all 50 (fine for a puzzle, a bit generous for Professional). The palette decoys work (e.g. `cache` in sap-apigw-cache is blocked by `maxNodes: 4`). sap-user-cache correctly refuses the API Gateway cache with a message, so its premise is enforced.

---

### A. AWS accuracy errors

**A1. sap-cache-size `exam`: wrong limit.** Cluster mode allows up to 500 **nodes** per cluster (shards × (1 + replicas)), not 500 shards each with 5 replicas.
- VI: `cluster mode enabled chia dữ liệu tới 500 shard, mỗi shard tới 5 replica;` → `cluster mode enabled chia dữ liệu qua nhiều shard, tối đa 500 node mỗi cluster (ví dụ 500 shard không replica, hoặc 83 shard mỗi shard 5 replica);`
- EN: `cluster mode enabled spreads data over up to 500 shards, each with up to 5 replicas;` → `cluster mode enabled spreads data over many shards, up to 500 nodes per cluster (for example 500 shards with no replica, or 83 shards with 5 replicas each);`

**A2. sap-drill-new2 `exam`: Timestream.** Amazon Timestream for LiveAnalytics stopped accepting new customers in June 2025; the offering for new designs is Timestream for InfluxDB.
- VI: `Amazon Timestream cho dữ liệu chuỗi thời gian IoT.` → `Dữ liệu chuỗi thời gian IoT: Amazon Timestream for InfluxDB.`
- EN: `Amazon Timestream is for IoT time-series data.` → `IoT time-series data: Amazon Timestream for InfluxDB.`

**A3. sap-sp-fargate `exam`: out of date since December 2025** (AWS added Database Savings Plans for RDS/Aurora, DynamoDB, ElastiCache and others). The exam guide predates it, so keep the RI advice and add the caveat.
- VI: `Reserved Instances vẫn cần cho RDS, ElastiCache, Redshift, OpenSearch (không có Savings Plans cho các dịch vụ này).` → `Compute Savings Plans không áp cho RDS, ElastiCache, Redshift, OpenSearch: đề thi dùng Reserved Instances cho các dịch vụ này (từ cuối 2025 AWS có thêm Database Savings Plans, mới hơn đề thi).`
- EN: `Reserved Instances are still needed for RDS, ElastiCache, Redshift and OpenSearch (no Savings Plans for these).` → `Compute Savings Plans do not cover RDS, ElastiCache, Redshift or OpenSearch: the exam expects Reserved Instances for them (AWS added Database Savings Plans in late 2025, newer than the exam).`

**A4. sap-spof `why[1]`: contradicts its own exam tip** ("60–120 seconds").
- VI: `Multi-AZ chuyển sang standby sau khoảng 1 giây: chỉ mất 0,7% yêu cầu.` → `Trong game, standby Multi-AZ nhận việc gần như ngay (ngoài thực tế 60–120 giây): chỉ mất 0,7% yêu cầu.`
- EN: `Multi-AZ fails over to the standby in about 1 second: only 0.7% of requests are lost.` → `In the game the Multi-AZ standby takes over almost at once (60–120 seconds in real AWS): only 0.7% of requests are lost.`

**A5. sap-drill-org2 `exam`: Firewall Manager scope and Shield Advanced.** A Firewall Manager policy is created per Region (CloudFront/global policies separately) and scoped by accounts/OUs, resource type and tags. Shield Advanced also covers EC2 Elastic IPs (and NLB through them), and with WAF it adds automatic layer-7 mitigation.
- VI: `Firewall Manager policy có phạm vi theo OU, tài khoản, Region và resource tag; tự áp cho tài nguyên mới. Shield Advanced bảo vệ DDoS lớp 3/4 cho ALB, CloudFront, Route 53, Global Accelerator và có Shield Response Team.` → `Firewall Manager policy được tạo cho từng Region (policy cho CloudFront là global), phạm vi theo tài khoản/OU, loại tài nguyên và tag; tự áp cho tài nguyên mới. Shield Advanced bảo vệ ALB, CloudFront, Route 53, Global Accelerator và Elastic IP (EC2, NLB), có tự động giảm thiểu DDoS lớp 7 khi dùng cùng WAF và có Shield Response Team.`
- EN: `A Firewall Manager policy is scoped by OU, account, Region and resource tags, and applies itself to new resources. Shield Advanced protects ALB, CloudFront, Route 53 and Global Accelerator against layer 3/4 DDoS and includes the Shield Response Team.` → `A Firewall Manager policy is created per Region (CloudFront policies are global) and scoped by account/OU, resource type and tags, and applies itself to new resources. Shield Advanced protects ALB, CloudFront, Route 53, Global Accelerator and Elastic IPs (EC2, NLB), adds automatic layer-7 DDoS mitigation together with WAF, and includes the Shield Response Team.`

**A6. sap-warm-standby `hints[1]` and `why[2]`: RDS does have a cross-Region option** (cross-Region read replica, promoted by hand, RPO of minutes). The level is right to expect Aurora Global Database, but the reason given is wrong.
- VI H2: `RDS ở Region chính chết cùng Region; Aurora Global Database có bản ở Region phụ.` → `Một RDS chỉ nằm ở Region chính sẽ mất cùng Region; Aurora Global Database có bản ở Region phụ, độ trễ dưới 1 giây và promote trong khoảng 1 phút (cross-Region read replica của RDS phải promote bằng tay và game không có khối này).`
- EN H2: `An RDS instance in the primary Region dies with the Region; Aurora Global Database has a copy in the secondary Region.` → `An RDS instance only in the primary Region is lost with it; Aurora Global Database keeps a copy in the secondary Region with under 1 second of lag and promotes it in about a minute (an RDS cross-Region read replica must be promoted by hand, and the game has no such block).`
- VI W3: `Dùng RDS thay Aurora Global Database thì CSDL mất cùng Region chính: chỉ trả lời 34,7%.` → `Dùng một RDS ở Region chính thay Aurora Global Database thì CSDL mất cùng Region chính: chỉ trả lời 34,7%.`
- EN W3: `Using RDS instead of Aurora Global Database loses the database with the primary Region: only 34.7% answered.` → `Using a single-Region RDS instead of Aurora Global Database loses the database with the primary Region: only 34.7% answered.`

### B. Honesty of the model

**B1. sap-drill-imp2: the answer breaks the level's own rule.** Lesson: "Cost optimization must not remove availability requirements already in place"; exam: "drop options that remove required Multi-AZ". The start has RDS Multi-AZ, the answer is `d:db` without standby (H2: "there is no database incident"). Fix the level so Multi-AZ is required. Probed with a draft:
- Add to `events`: `{ e: 'dbDown', from: 40, to: 55 }`. Answer node `'d:db'` → `'d:db:standby=true'`.
- Results: answer PASS $331, 98.7% answered, 99.2% emails; the same without standby FAILS (96.7%); 3 Savings Plans workers $340; all-Spot workers 90.8% on time; Spot web tier 79.4%; start $1,115 / 99.9%. Run find-cheaper on it after the change.
- VI story: append ` RDS primary sẽ hỏng từ giây 40 đến 55.` before ` Tối đa mất 1,5% yêu cầu` (EN: append ` The RDS primary will fail from second 40 to 55.` before ` At most 1.5% of requests may be lost`). Adjust to the exact sentence order of the story.
- VI H2: `db.t4g.medium là đủ (không có sự cố CSDL).` → `db.t4g.medium là đủ, nhưng giữ Multi-AZ vì primary sẽ hỏng.` EN H2: `so a db.t4g.medium is enough (there is no database incident).` → `so a db.t4g.medium is enough, but keep Multi-AZ because the primary will fail.`
- VI W1: `$291` → `$331`, `98,9%` → `98,7%`. EN W1: `$291` → `$331`, `98.9%` → `98.7%`.
- VI W2: `ba worker Savings Plans tốn $300` → `ba worker Savings Plans tốn $340`. EN W2: `three Savings Plans workers cost $300` → `three Savings Plans workers cost $340`.
- VI/EN W3: `79,5%` → `79,4%` / `79.5%` → `79.4%`.
- `learn` (both): VI `Giảm chi phí mà vẫn giữ khả năng chịu lỗi` → `Cắt chi phí nhưng giữ Multi-AZ, hai AZ và SES dự phòng`; EN `Cutting cost while keeping fault tolerance` → `Cutting cost without dropping Multi-AZ, two AZs or the fallback SES`.

**B2. sap-pilot-light is mechanically warm standby.** AWS: pilot light = data replicated, compute off (or not provisioned) and started by IaC on failover; warm standby = a scaled-down copy that serves. Here the secondary runs 1 ECS task all the time; min 0 gives the same result as min 1 in the engine ($325, 92.5%, the service still bills about 2.9 tasks). The only difference from sap-warm-standby is a smaller min. Keep the level (cost/RTO trade-off is real) but be honest:
- VI lesson, append: ` Trong game, dịch vụ ECS nhỏ nhất là 1 task, nên Region phụ ở đây gần với warm standby rất nhỏ; pilot light thật để phần tính toán ở 0 và dựng nó bằng IaC khi failover.`
- EN lesson, append: ` In the game the smallest ECS service is 1 task, so this secondary Region is really a very small warm standby; a true pilot light keeps compute at zero and creates it with IaC on failover.`
- `learn` VI `Pilot light` → `Chọn chiến lược DR rẻ nhất đạt RTO`; EN `Pilot light` → `The cheapest DR strategy that meets the RTO`. (Engine follow-up, optional: allow ECS `min=0` with a start delay, then the level can teach a real pilot light.)

**B3. Organizational features with no block: say what is really tested.**
- sap-fms-waf: `learn` VI `AWS Firewall Manager + WAF` → `WAF rate-based rule thay cho việc thêm máy (Firewall Manager áp cho cả tổ chức)`; EN `AWS Firewall Manager + WAF` → `A WAF rate-based rule instead of more servers (Firewall Manager pushes it org-wide)`. Lesson, append VI: ` Trong game bạn đặt khối WAF; ngoài thực tế Firewall Manager là thứ đưa luật đó tới mọi tài khoản.` EN: ` In the game you place the WAF block; in AWS, Firewall Manager is what pushes that rule to every account.`
- sap-sp-share: `learn` VI `Chia sẻ Savings Plans qua consolidated billing` → `Cam kết Savings Plans cho phần nền, không cho đỉnh`; EN `Sharing Savings Plans through consolidated billing` → `Commit Savings Plans to the base, not the peak`. Lesson, append VI: ` Game không mô phỏng nhiều tài khoản: màn này kiểm mức cam kết.` EN: ` The game does not model several accounts: this level tests how much to commit.`
- sap-sp-fargate: lesson, append VI: ` Trong game, tuỳ chọn Savings Plans trên ECS là một Compute Savings Plan; EC2 Instance Savings Plan hay RI sẽ để Fargate tính On-Demand như bẫy.` EN: ` In the game the Savings Plans option on ECS stands for a Compute Savings Plan; an EC2 Instance Savings Plan or an RI would leave Fargate On-Demand, as in the trap.`
- sap-drill-org2: lesson already honest about Firewall Manager; only A5 applies.

**B4. sap-workers-lambda: wrong lesson at Professional level.** "A single EC2 instance needs no ALB" is a game rule, not exam advice; on the exam, removing the load balancer in front of the only instance removes health checks and a path to scale or replace it. The concurrency hint also implies capping concurrency stops calls to a failed SES; it only limits how many fail at once (backoff comes from the visibility timeout and retries).
- VI exam: `Việc chạy quá 15 phút → ECS task hoặc AWS Batch. Một EC2 không cần ALB.` → `Việc chạy quá 15 phút → ECS task hoặc AWS Batch.`; EN: `Work longer than 15 minutes → an ECS task or AWS Batch. A single EC2 instance needs no ALB.` → `Work longer than 15 minutes → an ECS task or AWS Batch.`
- VI H3: `Đặt concurrency 200 cho Lambda đọc hàng đợi để không gọi SES vô ích khi SES lỗi; một c7g.xlarge không cần ALB.` → `Đặt concurrency 200 cho Lambda đọc hàng đợi để khi SES lỗi chỉ ít lượt gọi thất bại cùng lúc, tin nhắn chờ trong hàng đợi; một c7g.xlarge trong game không cần ALB.` EN: `Set concurrency 200 on the queue-reading Lambda so it does not call SES in vain while SES fails; one c7g.xlarge needs no ALB.` → `Set concurrency 200 on the queue-reading Lambda so that while SES fails only a few calls fail at a time and messages wait in the queue; in the game one c7g.xlarge needs no ALB.`
- VI W2: `Bỏ ALB trước một instance duy nhất tiết kiệm thêm $15.` → `Trong game, bỏ ALB trước một instance duy nhất tiết kiệm thêm $15 (ngoài thực tế nên giữ ít nhất hai instance ở hai AZ).` EN: `Dropping the ALB in front of a single instance saves another $15.` → `In the game, dropping the ALB in front of a single instance saves another $15 (in production keep at least two instances in two AZs).`
- Probe: default concurrency with no ALB passes at $262 (2★), so the concurrency setting is really tested.

**B5. sap-drill-new3: WAF placement.** The exam tip says CloudFront in front of API Gateway gives "WAF at the edge", but the design and H3 put WAF between CloudFront and API Gateway (the engine only lets WAF sit before ALB/API Gateway). In AWS the web ACL is associated with the distribution or with the API stage.
- VI H3: `Đặt WAF sau CloudFront và trước API Gateway;` → `Gắn WAF vào API Gateway, sau CloudFront (ngoài thực tế cũng có thể gắn web ACL vào CloudFront để chặn ở edge);`
- EN H3: `Put WAF after CloudFront and before API Gateway;` → `Attach WAF to API Gateway, behind CloudFront (in AWS the web ACL can also go on CloudFront to block at the edge);`

**B6. sap-ddb-cache: DAX vs ElastiCache.** The lesson names DAX as the purpose-built cache but the answer is ElastiCache (no DAX block). Add, VI lesson: ` Game không có khối DAX nên dùng ElastiCache; trong đề, "cache cho DynamoDB, ít đổi code" → DAX.` EN: ` The game has no DAX block, so ElastiCache plays the cache; on the exam "cache for DynamoDB with few code changes" → DAX.`

**B7. Concept checked without the key block** (all honest): fms-waf, waf-apigw, drill-org, drill-org2, drill-new3 fail without WAF; proxy, lambda-mem and drill-mig2 fail without RDS Proxy; sp-fargate fails On-Demand; ses-region and drill-new fail without the fallback SES; drill-org3 fails with one shared queue; dr-cache fails without the second cache; multiaz-replica fails without standby; user-cache refuses the API Gateway cache. Only drill-imp2 (B1) and pilot-light (B2) reward a design a real architect would not call by that name.

### C. Duplicates and removal

**C1. Remove sap-api-stream.** Same concept and same trap as sap-kinesis (event writes to Kinesis instead of DynamoDB, one shard per 1,000 records), only with API Gateway + Lambda in front. Its own exam tip says API Gateway integrates directly with Kinesis/Firehose without Lambda, while the engine forces `apigw > lambda` and the answer pays $463 for Lambda: the level rewards the design its lesson calls unnecessary. Kinesis stays taught by sap-kinesis (#7), sap-drill-new2 (#39, peak shard sizing) and sap-drill-mig3 (#46, migration). Remove it from `levels/sap.js` and its `T` entry from `levels/sap-en.js`; record it in `AUDIT.md`; the course drops to 49. If 50 must stay, replace it with a level on a concept no SAP level has (for example S3 lifecycle/storage tiering from day 40, or Global Accelerator) rather than another Kinesis variant.

**C2. Accepted overlaps (keep, different blocks and a distinct angle):** WAF in #1, #8, #34, #38, #44; active-active in #16, #19, #38; ElastiCache in front of DynamoDB in #22 and #48 (#48's angle, per-user data cannot use the shared API cache, is enforced by the engine); Multi-AZ vs replica in #26, #28, #49; Aurora failover replacing RDS Multi-AZ in #30, #37, #42, #46.

### D. Drill levels: learn topics

None of the 12 drills needs removing: each has a trap or start that fails on a specific decision. Proposed `learn` (must stay unique; check-duplicates checks it):

| Level | Current EN learn | Verdict | New learn VI / EN |
|---|---|---|---|
| sap-drill-org | Layered protection for a shared platform | fix | `Bỏ lớp WAF thì mọi tầng sau phải gánh bot` / `Without the WAF layer every tier behind carries the bots` |
| sap-drill-new | An event-driven pipeline that survives peaks and a Regional failure | keep (optional) | `Mỗi consumer fan-out cần SES dự phòng riêng` / `Each fan-out consumer needs its own fallback SES` |
| sap-drill-imp | Improving reliability at several tiers at once | fix | `Tiền tiết kiệm từ cache trả cho hai AZ, Multi-AZ và hàng đợi` / `Savings from the cache pay for two AZs, Multi-AZ and a queue` |
| sap-drill-mig | Modernizing a monolith tier by tier | fix | `Chọn dịch vụ quản lý cho từng tầng trong một wave` / `A managed target for each tier in one migration wave` |
| sap-drill-org2 | Consistent protection in every Region | keep | (fine; could be `WAF giống nhau ở Region failover` / `The same WAF in the failover Region`) |
| sap-drill-new2 | Separating the event write path from the read path | keep (optional) | `Định cỡ shard Kinesis theo đỉnh, không theo trung bình` / `Sizing Kinesis shards for the peak, not the average` |
| sap-capstone (old) | SAP review | fix | `Cân bằng chịu lỗi, hiệu năng và chi phí ở mọi tầng` / `Balancing resilience, performance and cost at every tier` |
| sap-drill-imp2 | Cutting cost while keeping fault tolerance | fix | see B1 |
| sap-drill-mig2 | Refactoring to serverless while keeping a relational database | keep | — |
| sap-drill-org3 | DR for the asynchronous flow too | keep | — |
| sap-drill-new3 | Layered caching and bot blocking for a read-heavy API | keep | — (B5 text fix only, counted as fix) |
| sap-drill-imp3 | Optimizing an existing serverless system | fix | `Cắt hoá đơn serverless theo từng nguồn chi phí` / `Cutting a serverless bill source by source` |
| sap-drill-mig3 | Splitting the event flow from the database during migration | keep | — |

Days of the drills (59–72) match their domain titles; DR in sap-drill-org3 fits day 68 because SAP-C02 Domain 1 includes reliable/resilient architectures.

### E. Wrong `day`

A level's `day` is the first study link; these point to exam days that teach nothing:
- sap-dr-cache: `day: 73` (Mock exam 1) → `day: 37` (DR in depth part 2).
- sap-user-cache: `day: 74` (Mock 1 review) → `day: 40` (performance bottlenecks; caching).
- sap-api-stream: `day: 79` (Mock exam 3) → `day: 22`, only if it is kept.
- sap-multiaz-replica: day 78 (Weak-area review: the services you still mix up) is fine.
- Minor, optional: sap-apigw-cache day 33 (CloudFront) and sap-lambda-pc day 19 have no closer title; leave.

### F. Small text fixes

- sap-refactor EN `learn`: `Refactor (7 R)` → `Refactor (7 Rs)`; VI `Refactor (7 R)` and sap-replatform VI `Replatform (7 R)` are fine in Vietnamese.

### G. Could not verify (no web access)

- Database Savings Plans launch (December 2025) and its covered services: from memory.
- Aurora Global Database "up to 10 secondary Regions" (sap-warm-standby exam): I believe the limit went from 5 to 10 in 2025; check the current Aurora user guide.
- Timestream for LiveAnalytics closed to new customers (June 2025): from memory.
- DynamoDB capacity mode switching ("provisioned to on-demand up to 4 times per 24 hours") in sap-ddb-prov: matches my knowledge of the current guide; not re-checked.
