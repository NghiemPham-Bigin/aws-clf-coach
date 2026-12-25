# Review: SOA-C03 levels (`web-app/game/levels/soa.js`, `soa-en.js`), 2026-12-25

## Tóm tắt (tiếng Việt)

- Đã xem cả 50 màn SOA (46 màn mới + 4 màn cũ), đọc story/lesson/exam/hint/why bằng cả tiếng Việt và tiếng Anh, chạy `probe.js` trên 45 màn (đáp án, trap, start và hơn 60 thiết kế thay thế).
- Kết quả: **27 giữ nguyên, 23 cần sửa, 0 cần xoá**. Không có màn nào sai nặng về AWS; phần lớn lỗi là chi tiết đã cũ hoặc nói quá (Fargate "khởi động trong vài giây", SnapStart chỉ cho Java, giới hạn đổi chế độ DynamoDB, Aurora Global Database tự chuyển Region, Performance Insights, tên Kinesis Data Firehose).
- Lỗi về **tính trung thực của mô hình**:
  - `soa-mock-serverless` qua màn (2★) mà không cần SQS, chỉ cần thêm CloudFront.
  - `soa-serverless-dr` gần như lặp lại `soa-pilot-light`, và `why` giải thích sai lý do RDS trượt màn: thật ra là vì quá nhiều kết nối, không phải vì Region.
  - `soa-fargate-spot` nói "Spot gánh phần lớn tải", nhưng mô phỏng cho thấy On-Demand gánh một nửa.
  - Bốn màn (`aurora-acu`, `cache-flush`, `az-aurora`, `aurora-global`) đều giải bằng "thay RDS bằng Aurora", vì khối Aurora của engine vừa rẻ, vừa tự co giãn, vừa Multi-AZ, vừa Global. Cần thêm câu lưu ý trong lesson. Đề xuất sửa engine ở cuối báo cáo.
  - `soa-xray-async` và `soa-perf-insights` gọi tên một tính năng giám sát mà người chơi không hề dùng: thực chất chúng dạy SQS và ElastiCache. Nên đổi `learn` cho trung thực.
- Thứ tự màn: `soa-game-day` đứng thứ 3, nhưng cần ASG nhiều AZ, Multi-AZ, Read Replica và SES dự phòng, là những thứ màn 16–42 mới dạy. Nên chuyển nó xuống chương "Bộ luyện domain".
- Năm màn tổng hợp cuối: nên thêm trap cho cả năm. Các trap đề xuất đều đã thử bằng probe và đều trượt màn.
- Giáo trình SOA không có ngày nào dạy SQS, SNS, SES, DynamoDB, Aurora, WAF, Spot hay Savings Plans, nhưng khoảng 30 màn dùng chúng, nên danh sách `study` của các màn đó chỉ trỏ về một ngày gần đúng.

## Verdicts

| # | Level | Verdict | Reason |
|---|---|---|---|
| 1 | soa-rds-proxy | keep | Accurate; trap fails for the taught reason (57%). |
| 2 | soa-cache-policy | keep | Accurate (optional: CacheHitRate is an *additional* metric). |
| 3 | soa-game-day | fix | Needs 4 concepts taught only in levels 16–42; move it to the domain practice chapter. |
| 4 | soa-r53-failover | fix | Add the real health-check timing; the game's "3 s" is learned as fact by 3 later levels. |
| 5 | soa-ddb-throttle | keep | Accurate; numbers match the probe. |
| 6 | soa-kinesis-reshard | fix | h2 says "$750 more"; the probe gives $720. |
| 7 | soa-xray-async | fix | The level tests SQS decoupling, not X-Ray; make `learn` honest; X-Ray SDK/daemon note. |
| 8 | soa-queue-age | keep | Honest: the metric is the symptom, more consumers is the fix. Numbers OK (31.8%). |
| 9 | soa-sns-fanout | keep | Accurate. |
| 10 | soa-rightsize | keep | Accurate (30 h of metrics, findings classes). |
| 11 | soa-perf-insights | fix | The level tests cache-aside; PI/Database Insights retention wording is outdated. |
| 12 | soa-lambda-memory | keep | Accurate; 26/37/62 ms and $331/$303 match the probe. |
| 13 | soa-aurora-acu | keep | Accurate (0.5 ACU steps, 0-ACU auto-pause). |
| 14 | soa-ddb-ondemand | fix | Mode-switch limit is stated imprecisely. |
| 15 | soa-cache-flush | fix | Third "swap to Aurora" fix; add the realistic defenses and the scaling caveat. |
| 16 | soa-asg-multi-az | keep | Accurate. |
| 17 | soa-alb-lambda | keep | Accurate. |
| 18 | soa-target-tracking | keep | Accurate; 2.9% / 2.5% losses match. |
| 19 | soa-asg-warmup | keep | Accurate; trap 95.7%. |
| 20 | soa-asg-max | keep | Accurate; max 6 = 97.9%, max 8 = $606. |
| 21 | soa-rds-multi-az | keep | Accurate (60–120 s, cluster < 35 s). |
| 22 | soa-read-replica | keep | Accurate. |
| 23 | soa-az-aurora | fix | Aurora fails over to a reader only if one exists; `learn` "Losing an AZ" is vague. |
| 24 | soa-pilot-light | keep | Good trap (95.9%); numbers match. |
| 25 | soa-aurora-global | fix | Cross-Region failover is not automatic; the game makes it instant. |
| 26 | soa-serverless-dr | fix | Same solve as soa-pilot-light; the RDS claim in `why` gives the wrong reason. |
| 27 | soa-ecs-scaling | keep | Accurate. |
| 28 | soa-lambda-to-ecs | fix | Story calls the same API both "lookup" and "payment". |
| 29 | soa-ecs-az | keep | Weak overlap with soa-ecs-scaling and soa-asg-multi-az (headroom), but numbers match. |
| 30 | soa-fargate-spot | fix | w1 "Spot carries most of the load" is false in the simulation (On-Demand runs 5.1 tasks on average). |
| 31 | soa-ecs-fast | fix | "Fargate task starts in seconds, no OS to boot" is misleading. |
| 32 | soa-lambda-pc | fix | SnapStart is not Java-only; add the real concurrency formula. |
| 33 | soa-lambda-reserved | fix | h3 wording ("shared limit of 1,000"); add the concurrency formula. |
| 34 | soa-spot-workers | keep | Accurate; 97.2% with 4 workers matches. |
| 35 | soa-savings-baseline | keep | Accurate. |
| 36 | soa-cost-capstone | fix | Add a trap: "buy Savings Plans before right-sizing" (fails at $675). |
| 37 | soa-waf-rate | fix | List of WAF-protected resources is incomplete (minor). |
| 38 | soa-r53-active-active | keep | Accurate; 87.3% start, 98.2% answer. |
| 39 | soa-s3-static | keep | Accurate (OAC, ACM in us-east-1). |
| 40 | soa-api-cache | keep | Accurate (TTL 300/3600 s, 0.5–237 GB). |
| 41 | soa-black-friday | keep | Accurate (AWS Countdown). |
| 42 | soa-ses-failover | fix | "Kinesis Data Firehose" was renamed Amazon Data Firehose. |
| 43 | soa-sqs-lambda | keep | Accurate (6× visibility timeout). |
| 44 | soa-rel-capstone | fix | w1 says ECS "grows to 7 when an AZ is lost"; it runs 7 all the time. Add a trap. |
| 45 | soa-deploy-capstone | keep | Fine as a capstone; note it tests no deployment concept despite day 74. |
| 46 | soa-sec-capstone | keep | Accurate; without WAF 98.1% matches h2. |
| 47 | soa-net-capstone | fix | w2 "fixed-fleet failover answers 89% of reads" cannot be reproduced (94.2%). |
| 48 | soa-mock-serverless | fix | Passes 2★ with CloudFront only; SQS is not needed. Tighten the budget and add a trap. |
| 49 | soa-mock-3tier | fix | Add a trap: replicas without Multi-AZ (97.7%). |
| 50 | soa-mock-final | fix | Add a trap: everything but WAF (96.8%). |

Totals: keep 27, fix 23, remove 0.

## Probe spot-checks (numbers in hints/why vs probe)

Checked against `probe.js` (answer, trap, start and alternatives) on 45 levels. All numbers matched except:
- soa-kinesis-reshard h2 ($750 → probe $720).
- soa-net-capstone w2 (89%; nearest design is 94.2%).
- soa-fargate-spot w1 (load split).
- soa-rel-capstone w1 (task count).
- soa-serverless-dr w2 (reason for the RDS failure).

Probe outputs used:
- soa-perf-insights: replica alternative FAIL 45.9%; trap 2★ $230; ref $190.
- soa-aurora-acu: db.m7g.large 95.1%; start $350.
- soa-cache-flush: m7g $250 1★; trap $272.
- soa-az-aurora: RDS Multi-AZ 2★ $325; ASG only 94.4%.
- soa-pilot-light: Lambda in both Regions 2★ $331; ASG standby min 2 1★ $418.
- soa-aurora-global: max 1 → 90.2%; trap 70.0%.
- soa-serverless-dr: active-active wiring also passes 3★ at $317 (ref $316). Harmless, but the failover wire is not what is tested.
- soa-ecs-az: min 3 → 98.8%; start 97.4%.
- soa-fargate-spot: all On-Demand 2★ $338; ref e avg 5.1 tasks, s 5 tasks.
- soa-ecs-fast: ASG m7g min 2/max 3 passes 1★ $255.
- soa-lambda-pc: 250 → 49.7 ms; trap 53.3 ms.
- soa-lambda-reserved: conc 200 → 34.8%; no proxy 92.3%.
- soa-mock-serverless: CloudFront only (email still sent from the API Lambda) PASS 2★ $318.
- soa-net-capstone: fixed 2+2 active-active 2★ $455. The reference "ASG min 1 max 2" always runs 2+2, so its ASG never scales.

## Findings and exact fixes

Format: field: old → new. VI first, then EN. Strings are quoted exactly as in the files.

### 1. soa-game-day: order and prerequisites
The answer needs a multi-AZ ASG, RDS Multi-AZ, Read Replicas and a fallback SES. These are taught in soa-asg-multi-az (#16), soa-rds-multi-az (#21), soa-read-replica (#22) and soa-ses-failover (#42), yet the level sits at #3. A learner cannot solve it from what came before.

Fix:
- Move the object to chapter `'Bộ luyện domain'`, directly before `soa-rel-capstone`, and set `day: 25` → `day: 73` (Reliability practice; the syllabus has no FIS day).
- soa.js chapter topic: `'RDS Proxy · CloudFront · game day · Route 53'` → `'RDS Proxy · CloudFront · Route 53'`.
- soa-en.js `CH['Vận hành hằng ngày'][1]`: same change.

### 2. soa-r53-failover: the engine's 3-second detection taught as fact
soa-serverless-dr w1 and soa-net-capstone w1 say "Route 53 moves … after 3 seconds". Real Route 53 health checks need request interval × failure threshold (30 s × 3 by default, 10 s × 3 with fast interval), plus the record TTL. Add this once, here.
- VI lesson, append: ` Thực tế health check cần khoảng thời gian kiểm × ngưỡng lỗi (mặc định 30 giây × 3, nhanh 10 giây × 3) cộng TTL của bản ghi; trong game là 3 giây.`
- EN lesson, append: ` In real AWS, detection takes request interval × failure threshold (30 s × 3 by default, 10 s × 3 with fast interval) plus the record TTL; the game uses 3 seconds.`

### 3. soa-kinesis-reshard: h2 number
Probe: without Kinesis $2,030; answer $1,310; difference $720.
- VI h2: `thì tốn thêm khoảng $750.` → `thì tốn thêm khoảng $720.`
- EN h2: `costs about $750 more.` → `costs about $720 more.`

### 4. soa-xray-async: honest concept, current X-Ray tooling
The player never uses X-Ray. The trace is given in the story, and the move is "put the slow call in SQS" (the first SQS-decoupling level in SOA).
- VI `learn: 'AWS X-Ray'` → `learn: 'Đọc X-Ray trace, tách việc chậm ra SQS'`.
- EN `learn: 'AWS X-Ray'` → `learn: 'Read an X-Ray trace, move the slow call to SQS'`.
- VI exam: `EC2/ECS: chạy X-Ray daemon hoặc ADOT collector, và role cần quyền ghi X-Ray.` → `EC2/ECS: chạy CloudWatch agent hoặc ADOT collector (OpenTelemetry; X-Ray SDK và daemon đã vào chế độ bảo trì), và role cần quyền ghi X-Ray.`
- EN exam: `EC2/ECS: run the X-Ray daemon or the ADOT collector, with a role allowed to write to X-Ray.` → `EC2/ECS: run the CloudWatch agent or the ADOT collector (OpenTelemetry; the X-Ray SDKs and daemon are in maintenance mode), with a role allowed to write to X-Ray.`
- See "Could not verify": the maintenance-mode status.

### 5. soa-perf-insights: honest concept, Database Insights
The level tests cache-aside: ElastiCache instead of a bigger instance. Performance Insights is only the diagnosis in the story. AWS has moved Performance Insights into CloudWatch Database Insights:
- Standard mode, free: 7 days of DB load history.
- Advanced mode, paid: 15 months, plus execution plans and lock analysis.

Fix:
- VI `learn: 'Performance Insights'` → `learn: 'Performance Insights chỉ ra câu SQL, ElastiCache gánh thay'`.
- EN `learn: 'Performance Insights'` → `learn: 'Performance Insights finds the SQL, ElastiCache takes it'`.
- VI exam: `Performance Insights: top SQL, wait event, lưu 7 ngày miễn phí.` → `Database Insights (gồm Performance Insights): top SQL, wait event; chế độ Standard miễn phí lưu 7 ngày, chế độ Advanced lưu 15 tháng.`
- EN exam: `Performance Insights: top SQL, wait events, 7 days of history free.` → `Database Insights (which includes Performance Insights): top SQL, wait events; Standard mode keeps 7 days free, Advanced mode keeps 15 months.`

### 6. soa-ddb-ondemand: mode switching
DynamoDB allows provisioned → on-demand up to 4 times in a rolling 24 hours; on-demand → provisioned at any time.
- VI lesson: `Số lần đổi chế độ của một bảng bị giới hạn trong mỗi 24 giờ.` → `Đổi bảng từ provisioned sang on-demand tối đa 4 lần trong 24 giờ; đổi ngược lại thì lúc nào cũng được.`
- EN lesson: `How often a table can switch modes is limited within each 24 hours.` → `A table can switch from provisioned to on-demand up to four times in a rolling 24 hours, and back to provisioned at any time.`
- VI exam: `Đổi chế độ provisioned sang on-demand bị giới hạn số lần trong 24 giờ.` → `Provisioned → on-demand: tối đa 4 lần mỗi 24 giờ.`
- EN exam: `Switching from provisioned to on-demand is limited to a few times per 24 hours.` → `Provisioned → on-demand: at most four times per rolling 24 hours.`

### 7. soa-cache-flush, soa-az-aurora, soa-aurora-global, soa-aurora-acu: the Aurora silver bullet
In the engine, one `aurora` block is all of these at once, at $40–$110:
- serverless (scales instantly, no slowdown);
- Multi-AZ with a ready reader;
- a Global Database (it survives `regionDown`, `sim.js` line 255).

So four levels are solved by "replace RDS with Aurora". In AWS:
- Aurora fails over to a reader in ~30 s **only if an Aurora Replica exists**. Without one, Aurora creates a new writer, which takes several minutes.
- Each Serverless v2 instance (writer and reader) bills at least its minimum ACUs.
- Aurora Global Database needs an explicit cross-Region failover or switchover.
- Serverless v2 scales fast, but not from a small minimum to a large capacity in one second.

The exam's default answer for "survive a DB/AZ failure" is still RDS Multi-AZ. Text fixes:

**soa-az-aurora**
- VI lesson: `Aurora lưu 6 bản dữ liệu trên 3 AZ và chuyển sang reader thường dưới 30 giây; Aurora Serverless v2 còn trả theo lượng dùng nên rẻ khi tải CSDL nhỏ.` → `Aurora lưu 6 bản dữ liệu trên 3 AZ và, nếu cluster có reader (Aurora Replica) ở AZ khác, chuyển sang reader thường dưới 30 giây; không có reader thì Aurora phải tạo writer mới, mất vài phút. Aurora Serverless v2 trả theo lượng dùng nên rẻ khi tải CSDL nhỏ (writer và reader đều tính tiền).`
- EN lesson: `Aurora keeps 6 copies of the data across 3 AZs and fails over to a reader, usually in under 30 seconds; Aurora Serverless v2 also bills by use, so it is cheap when the database load is small.` → `Aurora keeps 6 copies of the data across 3 AZs and, if the cluster has a reader (Aurora Replica) in another AZ, fails over to it usually in under 30 seconds; without a reader Aurora must create a new writer, which takes minutes. Aurora Serverless v2 bills by use, so it is cheap when the database load is small (the writer and the reader are both billed).`
- VI `learn: 'Mất một AZ'` → `learn: 'Aurora chịu lỗi AZ'`. EN `learn: 'Losing an AZ'` → `learn: 'Aurora across AZs'`.

**soa-aurora-global**
- VI lesson: `Khi Region chính hỏng, promote một Region phụ thành chính (managed failover hoặc switchover) trong khoảng một phút.` → `Khi Region chính hỏng, bạn (hoặc automation) phải chủ động failover sang một Region phụ, thường trong khoảng một phút; switchover dùng cho chuyển có kế hoạch, không mất dữ liệu. Trong game việc chuyển này xảy ra ngay.`
- EN lesson: `When the primary Region fails, promote a secondary Region to primary (managed failover or switchover) in about a minute.` → `When the primary Region fails, you (or your automation) must start a cross-Region failover to a secondary Region, usually done in about a minute; switchover is for planned moves with no data loss. The game makes this switch instant.`

**soa-cache-flush**
- VI lesson, append: ` Trong thực tế cách đầu tiên là ElastiCache có replica Multi-AZ; Aurora Serverless v2 co giãn nhanh nhưng từ min ACU nhỏ vẫn cần vài giây tới vài chục giây, nên đặt min ACU đủ cao.`
- EN lesson, append: ` In real AWS the first defense is ElastiCache with Multi-AZ replicas; Aurora Serverless v2 scales fast, but from a small minimum ACU it still needs seconds to tens of seconds, so set the minimum high enough.`

Engine proposal: see the end of this report.

### 8. soa-serverless-dr: duplicate of soa-pilot-light; wrong reason in `why`
- soa-pilot-light (#24) already teaches the same move: add API Gateway + Lambda in the standby Region on a fallback wire, shared DynamoDB global table.
- w2 "With RDS more than 70% of requests are lost" is misleading. The RDS design answers only 10% because Lambda connects straight to RDS (connection penalty), not because RDS is Regional.
- Fix: make "a single-Region relational DB is useless for multi-Region" the real decision. Add `proxy` to the palette so the RDS design fails for the Region reason.
  - `palette: ['dns', 'apigw', 'lambda', 'ddb', 'db']` → `['dns', 'apigw', 'lambda', 'ddb', 'proxy', 'db']`; `maxNodes: 6` → `7`.
  - trap → `{ d: [['r:dns','g1:apigw','f1:lambda','g2:apigw','f2:lambda','x:proxy','d:db:tier=M'], ['c>r','r>g1','r>g2!','g1>f1','g2>f2','f1>x','f2>x','x>d']], expect: 'fail' }`. Probe (draft): FAIL 66.7%, the loss is `x (Region chính gián đoạn)`. The answer is unchanged: PASS 3★ $316.
  - VI w2: `Dùng RDS thì mất hơn 70% yêu cầu.` → `Dùng RDS (dù qua RDS Proxy) thì CSDL vẫn nằm ở Region đã hỏng: chỉ trả lời khoảng 67% yêu cầu.`
  - EN w2: `With RDS more than 70% of requests are lost.` → `With RDS, even through RDS Proxy, the database stays in the failed Region: only about 67% of requests are answered.`
  - VI h3: `Đừng dùng RDS: nó chỉ nằm ở một Region.` keep (now true in the simulation too).
- Re-run `find-cheaper soa-serverless-dr --depth2` after adding `proxy`.

### 9. soa-lambda-to-ecs: lookup vs payment
- VI story: `API thanh toán chỉ được mất tối đa 0,1% yêu cầu.` → `API này chỉ được mất tối đa 0,1% yêu cầu.`
- EN story: `The payment API may lose at most 0.1% of requests.` → `The API may lose at most 0.1% of requests.`

### 10. soa-fargate-spot: w1 contradicts the simulation; modeling note
- Probe: On-Demand service averages 5.1 tasks, Spot 5 tasks; the bill is e $122 + s $36. The ALB splits the load, so On-Demand carries about half. The saving over all On-Demand is $12 ($326 vs $338).
- In ECS this is normally **one** service with a capacity provider strategy (base on FARGATE, weight on FARGATE_SPOT). The game models it as two services.

Fix:
- VI w1: `Lúc thường, Spot gánh phần lớn tải với giá 30%; hoá đơn $326.` → `Lúc thường ALB chia tải cho hai service: 5 task Spot với giá 30% và khoảng 5 task On-Demand; hoá đơn $326.`
- EN w1: `Normally Spot carries most of the load at 30% of the price; the bill is $326.` → `Normally the ALB splits the load between the two services: 5 Spot tasks at 30% of the price and about 5 On-Demand tasks; the bill is $326.`
- VI lesson, append: ` Trong game hai phần này là hai service sau cùng một ALB.`
- EN lesson, append: ` The game models the two parts as two services behind one ALB.`

### 11. soa-ecs-fast: Fargate start-up time
A Fargate task is not "seconds, no OS": AWS still provisions a micro-VM and an ENI and pulls the image. It typically takes tens of seconds to about a minute, still usually faster than launching and bootstrapping an EC2 instance. For EC2 itself, the exam answer to slow scale-out is a warm pool, which the engine lacks.
- VI lesson: `Task Fargate khởi động trong vài giây (image nhỏ, không phải boot hệ điều hành), còn EC2 mới phải boot, chạy user data và qua health check.` → `Task Fargate thường khởi động trong vài chục giây (không có instance để launch và cấu hình; phần lâu nhất là kéo image), còn EC2 mới phải boot, chạy user data và qua health check, thường vài phút.`
- EN lesson: `A Fargate task starts in seconds (a small image, no operating system to boot), while a new EC2 instance must boot, run its user data and pass health checks.` → `A Fargate task usually starts within tens of seconds (no instance to launch and bootstrap; pulling the image takes most of the time), while a new EC2 instance must boot, run its user data and pass health checks, often for a few minutes.`
- Optionally add to the exam tip `SOCI (lazy loading) speeds up large images`.

### 12. soa-lambda-pc: SnapStart; concurrency sizing
- SnapStart supports Java, Python and .NET.
- The game counts 1 concurrency per unit of work per second. Real concurrency = requests/s × average duration.

Fix:
- VI exam: `Java có thể dùng SnapStart.` → `Java, Python và .NET có thể dùng SnapStart.`
- EN exam: `Java can use SnapStart.` → `Java, Python and .NET can use SnapStart.`
- VI lesson, append: ` Thực tế concurrency = số request mỗi giây × thời gian chạy trung bình (500 request/giây × 0,1 giây = 50); game tính một đơn vị concurrency cho mỗi việc/giây.`
- EN lesson, append: ` In real AWS, concurrency = requests per second × average duration (500 requests/s × 0.1 s = 50); the game counts one unit of concurrency per unit of work per second.`

### 13. soa-lambda-reserved: h3 wording
- VI h3: `Trả về mức chung 1.000.` → `Bỏ reserved concurrency: hàm quay về dùng phần chung của tài khoản (mặc định 1.000).`
- EN h3: `Go back to the shared limit of 1,000.` → `Remove the reserved concurrency: the function goes back to the account's shared pool (1,000 by default).`
- Optionally add the formula sentence from #12 to the lesson.

### 14. soa-waf-rate: protected resources
- VI lesson: `AWS WAF gắn vào ALB, API Gateway, CloudFront hoặc AppSync.` → `AWS WAF gắn vào CloudFront, ALB, API Gateway (REST), AppSync, Cognito user pool, App Runner và Verified Access.`
- EN lesson: `AWS WAF attaches to an ALB, API Gateway, CloudFront or AppSync.` → `AWS WAF attaches to CloudFront, an ALB, API Gateway (REST), AppSync, Cognito user pools, App Runner and Verified Access.`

### 15. soa-ses-failover: Firehose name
- VI exam: `Kinesis Data Firehose` → `Amazon Data Firehose, EventBridge`.
- EN exam: `Kinesis Data Firehose` → `Amazon Data Firehose, EventBridge`.

### 16. soa-rel-capstone: w1; add a trap
Probe: ECS averages 7.0 tasks for the whole run. Target tracking at 60% already needs about 7 tasks, so it never "grows when an AZ is lost".
- VI w1: `ECS lên 7 task để gánh tải khi một AZ mất; SES dự phòng giữ email đúng hạn.` → `Target tracking giữ khoảng 7 task (CPU gần 60%), nên mất một AZ vẫn đủ task trong lúc chờ task mới; SES dự phòng giữ email đúng hạn.`
- EN w1: `ECS grows to 7 tasks to carry the load when an AZ is lost; the fallback SES keeps emails on time.` → `Target tracking keeps about 7 tasks (CPU near 60%), so losing an AZ still leaves enough tasks while replacements start; the fallback SES keeps emails on time.`
- trap (scaling fixed, SES forgotten): `{ d: [['l:lb','e:ecs:min=4,max=7','y:ddb','q:queue','w:worker:count=2','p:prov'], ['c>l','l>e','e>y','e>q','q>w','w>p']], expect: 'fail' }`. Probe: FAIL, emails 65.8% (matches w2 "66%").

### 17. soa-net-capstone: unreproducible number
- Probes:
  - failover with 2 fixed instances in each Region: 94.2% of reads;
  - failover with 2 fixed + 1 standby instance: 80.6%;
  - failover with an ASG (1–2): 84.7%.
- None gives 89%.
- VI w2: `failover với fleet cố định chỉ còn 89% lượt đọc.` → `failover với hai instance cố định ở mỗi Region chỉ còn 94% lượt đọc.`
- EN w2: `failover with a fixed fleet answers only 89% of reads.` → `failover with two fixed instances in each Region answers only 94% of reads.`
- Note: the reference ASGs (min 1, max 2) always run 2 instances. Fixed 2 + 2 active-active also passes (2★, $455 vs $454). Harmless, but h3 could say "two instances per Region" instead.

### 18. soa-mock-serverless: SQS not needed; add a trap
Probe: CloudFront only (emails still sent by the API Lambda) PASS 2★ $318. The lesson's main claim, "email through SQS so Lambda uses less concurrency", is not needed to pass. The latency and delivery rules do not separate the two designs (tested with a draft latency rule: 18 vs 20.7 ms).

Fix:
- rule `{ m: 'cost', max: 350 }` → `{ m: 'cost', max: 312 }`. Draft probe with 315: answer PASS 3★ $308; CloudFront-only FAIL $318. 312 leaves a margin on both sides.
- VI story: `hoá đơn không quá $350 mỗi giờ.` → `hoá đơn không quá $312 mỗi giờ.`
- EN story: `a bill of at most $350 an hour.` → `a bill of at most $312 an hour.`
- trap: `{ d: [['f:cdn','g:apigw','l:lambda','y:ddb','p:prov'], ['c>f','c>g','g>l','l>y','l>p']], expect: 'fail' }`.
- Optionally add to VI/EN hint 3: `Chỉ thêm CloudFront thì tốn $318, vượt ngân sách.` / `CloudFront alone costs $318, over budget.`

### 19. Traps for the other no-trap capstones (all probed: FAIL)
- **soa-cost-capstone**. The lesson says "buying a commitment before right-sizing commits you to the waste".
  - trap: `{ d: [['l:lb','a:app:tier=L,count=3,buy=ri','r:replica:tier=M,count=2','d:db:tier=L','q:queue','w:worker:count=4,buy=ri','p:prov'], ['c>l','l>a','a>r','a>d','a>q','q>w','w>p']], expect: 'fail' }`. FAIL: $675 > $300.
  - Right-sizing + cache without Savings Plans also fails ($335). Good teaching.
- **soa-mock-3tier**. The exam tip "answers often solve only half the problem".
  - trap: `{ d: [['l:lb','a:app:tier=M,asg=true,min=3,max=5,zone=AB','r:replica:tier=M,count=2','d:db','q:queue','w:worker:count=2','p:prov'], ['c>l','l>a','a>r','a>d','a>q','q>w','w>p']], expect: 'fail' }`. FAIL: 97.7%, matches w2 "2.3%".
- **soa-mock-final**
  - trap without WAF: `{ d: [['f:cdn','l:lb','a:app:tier=M,asg=true,min=3,max=6','h:cache','d:db','q:queue','k:worker:count=3','p:prov','p2:prov:flavor=ap-southeast-1'], ['c>f','c>l','l>a','a>h','h>d','a>q','q>k','k>p','k>p2!']], expect: 'fail' }`. FAIL: 96.8%, matches w2 "more than 3%".
- **soa-rel-capstone**: see #16.

### 20. Minor, optional
- soa-cache-policy lesson: `Theo dõi CacheHitRate trong CloudWatch` → `Theo dõi CacheHitRate (metric bổ sung, phải bật cho distribution) trong CloudWatch`. EN: `Watch CacheHitRate in CloudWatch` → `Watch CacheHitRate (an additional metric you turn on for the distribution) in CloudWatch`.
- soa-cache-policy h3 and soa-rightsize keep a single EC2 instance with no ALB. That is correct as "cheapest", but in production a single instance is a single point of failure. A one-line note would help.
- soa-deploy-capstone (day 74, Deployment domain) tests ECS scaling + SQS + Lambda, nothing about deployment. Acceptable as a capstone; the lesson's CloudFormation sentence is advice, not tested.
- soa-ecs-az overlaps soa-ecs-scaling (the move is "set max > min"). Its new idea, N+1 headroom against AZ loss, is thin but real.

## Course-level notes

1. **Syllabus gaps.** `web-app/syllabus-soa.json` has no day on SQS/SNS, SES, DynamoDB, Aurora, ElastiCache, Kinesis, WAF, Spot or Savings Plans. About 30 SOA levels use them, so their `day`/`study` only approximates. Examples:
   - soa-spot-workers and soa-savings-baseline → day 44 (governance);
   - soa-waf-rate → day 50 (SG/NACL);
   - soa-sns-fanout → day 10 (EventBridge);
   - soa-kinesis-reshard and soa-ddb-throttle → day 3 (CloudWatch).

   These are the best available days, not wrong. The fix belongs in the syllabus or the `STUDY` map, not the levels.
2. **Exam weight.** SOA-C03 has five domains (Monitoring/Performance, Reliability, Deployment, Security, Networking). The dedicated cost-optimization domain of SOA-C02 is gone. Five cost-centred levels (#28, #34, #35, #36, plus #30) are good ops practice but low exam weight. Deployment (domain 3) has no level that tests a deployment concept, because the engine cannot express one.
3. **Engine proposal (Aurora/DynamoDB realism).** Give the `aurora` block two settings:
   - `readers` (0/1). Survives `dbDown` quickly only with 1; the reader costs a second minimum-ACU instance.
   - `global` (false/true). Survives `regionDown` only when true; costs an extra secondary cluster; failover adds a short write outage (e.g. 10 s in game time).

   Optionally a `global` cost on `ddb` for replicated writes. Files: `sim.js` (TYPES.aurora, `simulate()` line ~255 region set and the dbDown path), `js/play/panels.js`, `js/coach-prompt.js`, `test/signature.js`, the `STUDY` maps. Levels to retune: soa-az-aurora, soa-aurora-global, soa-cache-flush, soa-alb-lambda, soa-lambda-reserved, soa-api-cache, soa-ecs-az, soa-asg-warmup, soa-lambda-pc, plus Aurora levels in other courses.

## Could not verify (no web access in this review)

- The exact current status of Performance Insights vs CloudWatch Database Insights. Deprecation dates of the PI console and paid tiers; the 7-day Standard / 15-month Advanced retention is from memory.
- That the X-Ray SDKs/daemon are in maintenance mode (announced for 2026, from memory). If unsure, drop that parenthesis in #4.
- That Aurora Global Database now allows up to 10 secondary Regions (the level says 10; I believe this is current).
- DynamoDB's "4 switches to on-demand per rolling 24 h" (from memory of the 2024/2025 docs).
- Whether AWS's newer Database Savings Plans cover RDS. If so, soa-savings-baseline could mention them; not required.
- Browser play was not re-run (the caller said play-browser passes). No game file was edited.
