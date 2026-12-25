# Review: 50 màn DVA-C02 (`web-app/game/levels/dva.js`, `dva-en.js`)

## Tóm tắt (tiếng Việt)

- **Kết quả: 31 giữ nguyên, 19 cần sửa, 0 cần xoá.** Không màn nào sai đến mức phải bỏ. Phần lớn chỗ cần sửa là sửa chữ, chỉ `dva-review-w4` phải sửa cả thiết kế.
- **Lỗi kiến thức AWS (6):** giới hạn SQS đã cũ (từ 8/2025 là 1 MiB chứ không còn 256 KB); câu "Lambda retry 2 lần" bị áp sai cho trường hợp throttle khi gọi bất đồng bộ; câu "RDS lớn nhất là db.r7g.xlarge" chỉ đúng trong game; Multi-AZ trong game chuyển sang standby trong 1 giây nhưng bài học lại ghi 60–120 giây mà không nói rõ là game rút ngắn; global tables thiếu chế độ MRSC (có từ 2025); câu về `Cache-Control: max-age=0` dùng sai nghĩa.
- **Màn ghi nhãn một khái niệm mà game không kiểm tra:** `dva-sdk-retry` (game không mô phỏng retry của SDK), `dva-xray-latency` (game không mô phỏng X-Ray, cách giải thực chất là thêm cache), `dva-async-invoke` và `dva-beanstalk-worker` (cả hai thực chất là chuyển email sang SQS, giống `dva-sqs-lambda`), `dva-review-security` (chỉ kiểm tra WAF). Cách sửa: đặt lại `learn` cho đúng và thêm một câu nói rõ game kiểm tra điều gì.
- **Câu chuyện mâu thuẫn với mô hình (3 màn):** `dva-cache-policy` (ảnh nằm ở S3 nhưng lại đi về Lambda), `dva-review-w10` (câu chuyện ghi "ghi vào DynamoDB" trong khi DynamoDB chỉ có 500 đơn vị), `dva-kinesis` (không có consumer nào ghi vị trí vào DynamoDB).
- **Thiết kế chưa giống thực tế:** `dva-ses-rate-buffer` cần nói rằng phải giới hạn concurrency của consumer, nếu không Lambda vẫn gửi vượt sending rate của SES.
- **Kiểm bằng probe:** 33 màn với hơn 60 thiết kế. Mọi con số trong hint/why mà tôi kiểm đều khớp với probe. Hai bản VI và EN khớp nhau về số liệu ở cả 50 màn.
- **Chưa làm được:** syllabus DVA không có ngày học nào về RDS/Aurora, CloudFront, WAF, Route 53 hay Savings Plans, nên `day` của các màn đó chỉ là ngày gần nhất. Domain 3 (Deployment, 24%) chưa có màn nào vì engine không mô phỏng được.

## Verdicts

| # | Level | Verdict | Reason |
|---|---|---|---|
| 1 | dva-sdk-retry | fix | `learn` names SDK retries/timeouts, but the level only checks "do not add a queue" (F1) |
| 2 | dva-sqs-lambda | keep | Accurate. Event source mapping vs workers for a spiky load |
| 3 | dva-async-invoke | fix | The answer is SQS + ESM, not Lambda async invocation. Concept overlaps #2 (F2) |
| 4 | dva-lambda-memory | keep | Accurate. Numbers match the probe |
| 5 | dva-cold-start | fix | H2 states a game rule ("cold after a minute") as an AWS fact (F3) |
| 6 | dva-rds-proxy | keep | Accurate (66% failover claim is AWS's own) |
| 7 | dva-alb-lambda | keep | Accurate |
| 8 | dva-apigw-cache | fix | `max-age=0` invalidates the entry; it does not "skip the cache" (F4) |
| 9 | dva-waf-api | keep | Accurate (10,000 rps / 5,000 burst, REST stage) |
| 10 | dva-nosql-choice | fix | "the largest RDS (db.r7g.xlarge)" is only true in the game (F5) |
| 11 | dva-ddb-provisioned | keep | Accurate RCU/WCU definitions |
| 12 | dva-ddb-cache | fix | The exam answer for a DynamoDB read cache is DAX. Say the block stands for it (F6) |
| 13 | dva-global-tables | fix | Strong consistency text predates MRSC (2025) (F7) |
| 14 | dva-cdn-ecs | keep | Accurate (OAC, no HTTPS on the website endpoint) |
| 15 | dva-cache-policy | fix | Story puts the images in S3, but the model sends them to Lambda (F8) |
| 16 | dva-load-leveling | keep | Good trap and numbers |
| 17 | dva-sqs-workers | keep | Concept overlap with #23/#24 noted (D2) |
| 18 | dva-ses-rate-buffer | fix | In AWS a queue alone does not pace a Lambda consumer; the ESM max concurrency is needed (F9) |
| 19 | dva-ses-fallback | keep | Accurate. Note: the active-active wire `k>p2` also gets 3★ at $168 (acceptable) |
| 20 | dva-sns-fanout | keep | Accurate |
| 21 | dva-kinesis | fix | Nothing writes positions to DynamoDB, yet maps read them; add the consumer (F10) |
| 22 | dva-cache-flush | keep | Accurate (Memcached has no replication) |
| 23 | dva-lambda-vs-fargate | keep | Accurate (task role vs execution role) |
| 24 | dva-fargate-savings | keep | Accurate. Overlaps #17 on Savings Plans (D2) |
| 25 | dva-ecs-autoscaling | keep | Accurate metric names |
| 26 | dva-ecs-multi-az | keep | Accurate. W2 "$436" matches the probe ($434, m7g ASG) |
| 27 | dva-capstone | keep | SAM facts correct. W3 "three workers $45" matches the probe |
| 28 | dva-beanstalk-web | keep | Accurate (RDS inside the environment is deleted with it) |
| 29 | dva-beanstalk-worker | fix | Needs only what #3 taught. Be honest that Beanstalk itself is not tested (F11) |
| 30 | dva-review-w3 | keep | W2 $169 matches the probe |
| 31 | dva-review-w4 | fix | Almost a copy of #12 plus CloudFront. Make it a real week-4 review (F12) |
| 32 | dva-review-w5 | keep | |
| 33 | dva-review-w6 | keep | |
| 34 | dva-review-w7 | keep | |
| 35 | dva-review-w8 | keep | #28 + #29 by design |
| 36 | dva-rds-multiaz | fix | W1 "fails over after about 1 second" next to the exam's 60–120 s (F13) |
| 37 | dva-read-replica | keep | Accurate (up to 15 replicas) |
| 38 | dva-aurora-serverless | keep | Accurate (min 0 ACU auto-pause, 0.5 ACU steps) |
| 39 | dva-xray-latency | fix | X-Ray is not modelled; the fix is a cache (taught in #12/#22) (F14) |
| 40 | dva-troubleshoot | keep | 1,024 MB → 52.8 ms matches "about 53 ms" |
| 41 | dva-sqs-backlog | keep | Accurate SQS metrics |
| 42 | dva-review-dev | keep | Domain weight 32% is correct |
| 43 | dva-review-w10 | fix | Story says records go into DynamoDB; the 500-unit table cannot take them (F15) |
| 44 | dva-review-security | fix | "Security for a public API", but only WAF is tested (= #9 + CloudFront) (F16) |
| 45 | dva-review-troubleshoot | fix | Async throttling retry behaviour is wrong (F17) |
| 46 | dva-mock-1 | fix | "standby takes over in 1–2 minutes", but the game survives a 30 s outage in 1 s (F18) |
| 47 | dva-mock-2 | keep | #13 + CloudFront, acceptable for a mock |
| 48 | dva-mock-3 | keep | Accurate WAF resource list |
| 49 | dva-mock-4 | keep | |
| 50 | dva-key-numbers | fix | SQS maximum message size is now 1 MiB (F19) |

## AWS accuracy and honesty findings (apply mechanically)

Each "old → new" is an exact substring of the current text. VI is in `levels/dva.js`, EN in `levels/dva-en.js`.

**F1 dva-sdk-retry: `learn` and lesson.** The game does not simulate SDK retries. The level passes on cost alone: a direct call costs $78, and the queue trap costs $85 against an $80 budget.
- learn VI: `Gọi dịch vụ AWS bằng SDK: retry và timeout` → `Gọi SES đồng bộ bằng SDK khi người dùng cần kết quả ngay`
- learn EN: `Calling AWS services with the SDK: retries and timeouts` → `A synchronous SDK call when the user needs the result now`
- lesson, append VI: ` Game không mô phỏng retry của SDK; màn này kiểm tra bạn không thêm hàng đợi khi việc không cần.`
- lesson, append EN: ` The game does not simulate SDK retries; this level checks that you do not add a queue the job does not need.`

**F2 dva-async-invoke: `learn` and lesson.** The answer is SQS + a queue-reading Lambda, which is the same pattern as dva-sqs-lambda. A real Event invocation (no SQS) cannot be built in the engine.
- learn VI: `Gọi đồng bộ vs bất đồng bộ` → `Tách việc chậm khỏi request: đồng bộ vs xử lý bất đồng bộ`
- learn EN: `Synchronous vs asynchronous invocation` → `Taking slow work out of the request: synchronous vs asynchronous processing`
- lesson, append VI: ` Trong game, bước bất đồng bộ được vẽ bằng SQS và một Lambda đọc hàng đợi; gọi Lambda kiểu Event cũng dùng một hàng đợi nội bộ theo cách tương tự.`
- lesson, append EN: ` In the game the asynchronous hand-off is drawn as SQS and a queue-reading Lambda; an Event invocation works the same way with Lambda's own internal queue.`

**F3 dva-cold-start hints[1].** AWS does not publish how long an idle environment is kept.
- VI: `Môi trường nguội sau một phút không có việc` → `Trong game, môi trường nguội sau một phút không có việc (AWS không công bố thời gian thật)`
- EN: `Environments go cold after a minute without work` → `In the game environments go cold after a minute without work (AWS does not publish the real idle time)`

**F4 dva-apigw-cache lesson.** `Cache-Control: max-age=0` makes API Gateway invalidate and refresh that cache entry. When the stage requires authorization for this, the caller needs `execute-api:InvalidateCache`.
- VI: `client gửi Cache-Control: max-age=0 để bỏ qua cache nếu được phép` → `client gửi Cache-Control: max-age=0 để làm mới (invalidate) mục cache đó nếu có quyền execute-api:InvalidateCache`
- EN: `a client can send Cache-Control: max-age=0 to skip the cache if allowed` → `a client can send Cache-Control: max-age=0 to invalidate that cache entry if it has the execute-api:InvalidateCache permission`

**F5 dva-nosql-choice hints[0].** Real RDS goes far above r7g.xlarge (up to 48xlarge).
- VI: `RDS lớn nhất (db.r7g.xlarge)` → `RDS lớn nhất trong game (db.r7g.xlarge)`
- EN: `the largest RDS (db.r7g.xlarge)` → `the largest RDS in the game (db.r7g.xlarge)`

**F6 dva-ddb-cache hints[2].** Exam keywords "DynamoDB + read-heavy + microseconds/minimal code change" point to DAX. Append:
- VI: ` (Trong đề thi, cache dành riêng cho DynamoDB là DAX; khối ElastiCache ở đây đóng vai đó.)`
- EN: ` (On the exam the DynamoDB-specific cache is DAX; the ElastiCache block plays that role here.)`

**F7 dva-global-tables exam.** Since 2025, global tables also offer multi-Region strong consistency (MRSC).
- VI: `Đọc ở Region khác là eventually consistent; muốn strongly consistent thì đọc ở Region vừa ghi.` → `Mặc định (MREC) đọc ở Region khác là eventually consistent; muốn strongly consistent thì đọc ở Region vừa ghi, hoặc tạo global table chế độ multi-Region strong consistency (MRSC, có từ 2025).`
- EN: `Reads in another Region are eventually consistent; for strong consistency read in the Region that was written.` → `By default (MREC) reads in another Region are eventually consistent; for strong consistency read in the Region that was written, or create the global table with multi-Region strong consistency (MRSC, since 2025).`

**F8 dva-cache-policy story.** If the images were in S3, CachingDisabled would send them to S3, not to Lambda. Hint H2 (`2,000 × 0.5` on Lambda) assumes Lambda serves them.
- VI: `Một SPA trên S3 và CloudFront gọi API Lambda qua ALB.` → `Một SPA trên S3 và CloudFront gọi API Lambda qua ALB; ảnh sản phẩm cũng do Lambda đó trả về (origin là ALB).`
- EN: `A SPA on S3 and CloudFront calls a Lambda API through an ALB.` → `A SPA on S3 and CloudFront calls a Lambda API through an ALB; product images are also served by that Lambda (the ALB is the origin).`

**F9 dva-ses-rate-buffer lesson.** In AWS, a Lambda event source mapping scales the consumer up with the backlog. Without a cap it would still send 200/s and get throttled by SES. Append:
- VI: ` Consumer phải được giới hạn tốc độ: với Lambda đọc SQS, đặt maximum concurrency của event source mapping (hoặc reserved concurrency) để không gửi nhanh hơn sending rate của SES.`
- EN: ` The consumer must be paced: for a Lambda reading SQS, set the event source mapping's maximum concurrency (or reserved concurrency) so it never sends faster than the SES sending rate.`

**F10 dva-kinesis lesson.** The story says customers' maps read the positions, but in the answer no write ever reaches DynamoDB. Append:
- VI: ` Phía sau stream, một consumer (Lambda qua event source mapping) đọc theo lô và chỉ ghi vị trí mới nhất của mỗi shipper vào DynamoDB, nên bảng nhận ít lượt ghi hơn nhiều; game không vẽ consumer này.`
- EN: ` Behind the stream a consumer (Lambda through an event source mapping) reads in batches and writes only each courier's latest position to DynamoDB, so the table gets far fewer writes; the game does not draw this consumer.`

**F11 dva-beanstalk-worker lesson.** Solving it needs only "move email out of the request to SQS", which #3 already taught. Append:
- VI: ` Trong game, màn này kiểm tra việc tách email ra hàng đợi; phần riêng của Beanstalk (sqsd, cron.yaml) chỉ có trong bài học.`
- EN: ` In the game this level checks moving email to a queue; the Beanstalk-specific parts (sqsd, cron.yaml) are in the lesson only.`

**F12 dva-review-w4: design change.** Today it has the same palette and answer as #12 plus CloudFront, and it uses nothing from days 23–27 except caching and S3. Make the DynamoDB capacity mode part of the review. I verified this draft with `probe.js --file`:
- add `allow: { ddbProv: true }`
- answer `'y:ddb'` → `'y:ddb:mode=prov,units=500'`. Probe: PASS 3★ at $715 (f $25, l $15, k $630, h $20, y $25).
- rules `{ m: 'cost', max: 830 }` → `{ m: 'cost', max: 740 }`. The current answer (on-demand + cache, $755) then fails. Provisioned 2,000 units without a cache ($770) also fails.
- trap: the current reference answer (on-demand + cache), `expect: 'fail'`
- story, append VI ` Lượt đọc và ghi đều đặn cả ngày.` / EN ` Reads and writes are steady all day.`
- hints[2] VI → `ElastiCache gánh 85% lượt đọc; DynamoDB chỉ còn 180 + 40 × 2 = 260 việc/giây, đều đặn: chuyển sang provisioned 500 đơn vị.` / EN → `ElastiCache takes 85% of reads; DynamoDB is left with 180 + 40 × 2 = 260 units/second, steadily: switch to provisioned 500 units.`
- why[0] VI → `ElastiCache ($20) và DynamoDB provisioned 500 đơn vị ($25) thay cho khoảng $320 on-demand: tổng $715.` / EN → `ElastiCache ($20) and 500 provisioned DynamoDB units ($25) replace about $320 of on-demand: $715 in total.`
- Then run check-levels (vi/en) and `find-cheaper.js dva-review-w4 --depth2`. The block signature does not change.

**F13 dva-rds-multiaz why[0].** The engine fails over in about 1 s. AWS takes 60–120 s, longer than this level's 40 s outage.
- VI: `Multi-AZ chuyển sang standby sau khoảng 1 giây` → `Trong game, Multi-AZ chuyển sang standby sau khoảng 1 giây (thực tế 60–120 giây)`
- EN: `Multi-AZ fails over to the standby after about 1 second` → `In the game Multi-AZ fails over after about 1 second (in AWS it takes 60–120 seconds)`

**F14 dva-xray-latency: `learn` and lesson.** The X-Ray data is given in hint 1. What the player must find is the cache (as in #12/#22): db.r7g.xlarge alone gives 57.0 ms and fails.
- learn VI: `Đọc trace X-Ray để tìm tầng chậm` → `Sửa đúng tầng X-Ray chỉ ra: cache thay vì CSDL lớn hơn`
- learn EN: `Reading X-Ray traces to find the slow tier` → `Fixing the tier X-Ray points at: a cache instead of a bigger database`
- lesson, append VI: ` Game không mô phỏng X-Ray: gợi ý đầu đưa sẵn kết quả trace, màn này kiểm tra cách sửa.`
- lesson, append EN: ` The game does not simulate X-Ray: the first hint gives you the trace, and the level checks the fix.`

**F15 dva-review-w10 story.** With writes going into DynamoDB, 1,200 × 2 units would never fit in 500 provisioned units. In the model the writes go only to Kinesis.
- VI: `1.200 bản ghi ghi vào mỗi giây (vào DynamoDB và Kinesis), 200 lượt đọc` → `1.200 bản ghi mỗi giây ghi vào Kinesis, 200 lượt đọc từ DynamoDB`
- EN: `1,200 records written per second (into DynamoDB and Kinesis) and 200 reads` → `1,200 records written per second into Kinesis and 200 reads from DynamoDB`

**F16 dva-review-security: `learn` and lesson.** Only WAF is needed to pass. Cognito, authorizers and IAM cannot be built in the engine.
- learn VI: `Ôn tập domain 2: bảo mật cho API công khai` → `Ôn tập domain 2: chặn bot trước API công khai (WAF)`
- learn EN: `Domain 2 review: security for a public API` → `Domain 2 review: stopping bots in front of a public API (WAF)`
- lesson, append VI: ` Game chỉ kiểm tra phần WAF; xác thực (Cognito, authorizer) và quyền IAM chỉ có trong bài học.`
- lesson, append EN: ` The game checks only the WAF part; authentication (Cognito, authorizers) and IAM permissions are in the lesson only.`
- Note: the hint path "CloudFront → WAF → API Gateway" also passes 3★ at $221 (probe). In AWS, with CloudFront in front you would attach the web ACL to the distribution; no change needed.

**F17 dva-review-troubleshoot exam.** On asynchronous invocation, the "2 retries" apply to function errors. Throttles and system errors are retried with backoff until the maximum event age (6 h).
- VI: `gọi bất đồng bộ thì Lambda tự retry thêm 2 lần và giữ sự kiện tối đa 6 giờ` → `gọi bất đồng bộ thì sự kiện bị throttle nằm lại hàng đợi nội bộ và được thử lại tới 6 giờ (maximum event age), còn lỗi của hàm được retry thêm 2 lần`
- EN: `for asynchronous calls Lambda retries twice more and keeps the event for up to 6 hours` → `for asynchronous calls a throttled event stays in Lambda's internal queue and is retried for up to 6 hours (maximum event age), while function errors are retried twice`

**F18 dva-mock-1 lesson.** Same issue as F13.
- VI: `RDS Multi-AZ (standby tự lên thay trong khoảng 1–2 phút)` → `RDS Multi-AZ (thực tế standby lên thay trong khoảng 1–2 phút; game rút ngắn còn khoảng 1 giây)`
- EN: `RDS Multi-AZ (the standby takes over in about 1–2 minutes)` → `RDS Multi-AZ (in AWS the standby takes over in about 1–2 minutes; the game shortens it to about 1 second)`

**F19 dva-key-numbers exam.** In August 2025 SQS raised its maximum message payload from 256 KB to 1 MiB.
- VI: `SQS message 256 KB` → `SQS message tối đa 1 MiB (256 KB trước 8/2025, đề cũ vẫn ghi 256 KB)`
- EN: `SQS messages 256 KB` → `SQS messages up to 1 MiB (256 KB before August 2025; older questions still say 256 KB)`

**Optional (not counted as a fix):** dva-sqs-lambda lesson `batch size up to 10,000` → `batch size up to 10,000 for standard queues, 10 for FIFO` (VI `batch size tới 10.000` → `batch size tới 10.000 với hàng đợi standard, 10 với FIFO`).

## Concept duplicates (judgment; the tool passes)

- **D1, "the email leaves the request through SQS":** #2 sqs-lambda, #3 async-invoke, #18 ses-rate-buffer, #29 beanstalk-worker, plus the trap of #1. The real duplicate is #3 ↔ #29: the same symptom (the request waits 300 ms for SES) and the same fix. #29 differs only in using EC2 instead of Lambda. Keep both, with the honest wording of F2/F11. #18 teaches a different reason (a downstream rate limit), so it stays once F9 is applied.
- **D2, "steady load → always-on compute / Savings Plans":** #17 sqs-workers already teaches both halves of #23 (Lambda vs always-on) and #24 (Savings Plans), before them. #32 and #49 repeat it. Savings Plans have little weight on DVA-C02, yet 4 levels reward them. Keep for now. If a level must go later, remove #24 first.
- **Others are reviews or mocks by design:** WAF (#9, #44, #48), active-active Regions (#13, #47), Kinesis shard sizing (#21, #33, #42, #43, #48, #50, six levels), memory + concurrency (#4, #40, #45).

## Probe spot-checks (33 levels, 60+ designs)

Every hint/why number I checked matches the probe. Examples:
- async-invoke: 2 workers, $64 2★ (the why says $30 vs $23)
- capstone: 3 workers, $402 2★; 2 workers fail at 67.4%
- ecs-multi-az: m7g ASG $434 (why says about $436)
- review-w3: SES in the API Lambda, $169
- troubleshoot: 1,024 MB, 52.8 ms
- review-w10: on-demand, $575
- cold-start: pc=500, 42.8 ms
- xray: r7g.xlarge, 57.0 ms
- rds-multiaz: no standby, 66.7%
- mock-1: no fallback, 73.8%
- mock-2: failover 98.5%, active-active 99.3%
- kinesis: one shard 92.9%
- ddb-provisioned: 500 units 55.6%
- ecs-autoscaling: fixed 12 tasks, $512
- sqs-workers: On-Demand workers, $164

Two notes from these checks:
- **Fairness:** every level can be solved from the brief, the block descriptions (SES 120/s, worker 25/s, shard 1,000/s, ECS 100/task) and the hints.
- **Exploits:** the menu blocks the obvious "without the concept" designs (for example `mem=2048` on cold-start, `ddbProv` on review-w4). I found no cheaper passing design.

## Days and the study map

- Days of the RDS levels (#36, #37, #38): all use 69 ("Domain practice set: Development"). The DVA syllabus has no RDS/Aurora day. The same goes for CloudFront (`cdn: 29` points to an S3 day), WAF (`waf: 22`), Route 53 (`dns: 26` points to a DynamoDB day) and purchase options.
- **`STUDY.buy: 30` is wrong:** day 30 is "Amazon SQS…" and does not teach Savings Plans. No DVA day does. Either add Savings Plans content to the day-44 lesson and set `buy: 44`, or leave it and record the gap.
- All other days fit their titles: week reviews 21/28/35/42/49/56/70 and domain or mock days 69–85.
- There is no Domain 3 (Deployment, 24%) review level. CodeDeploy, CodePipeline, Lambda aliases and Beanstalk deployment policies cannot be expressed in the engine. That would need an engine proposal (for example a "deploy" incident in which a bad version is rolled back by canary vs all-at-once).

## Not verified

- The SQS 1 MiB (Aug 2025) and DynamoDB MRSC (2025) dates come from my own knowledge. I did not check them against the docs: no web access was used.
- I did not run play-browser (already passing) and took no screenshots.
- I compared VI and EN numbers automatically for all 50 levels. I checked the meaning by reading about 35 VI strings, not all of them.
