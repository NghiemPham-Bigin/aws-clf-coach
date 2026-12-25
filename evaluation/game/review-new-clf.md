# Review: CLF-C02 levels (26 new levels + 24 old ones)

## Tóm tắt

- 50 màn CLF: 26 màn mới (so với `6fc3736`) và 24 màn cũ. Đã chạy `probe.js` với đáp án và bẫy của cả 26 màn mới, cùng 20 thiết kế khác để dò lỗ hổng.
- Kết luận cho 26 màn mới: **16 giữ, 10 sửa, 0 xoá**. Màn cũ: **20 giữ, 4 sửa**.
- Số liệu trong hint và why khớp với probe ở cả 26 màn (chênh lệch chỉ do làm tròn).
- Lỗi AWS và lỗi mô hình chính:
  1. Engine: sự cố AZ chỉ làm EC2 ngừng. RDS một AZ, ElastiCache và Read Replica không bị ảnh hưởng. Vì vậy `clf-capstone-web` và `clf-final` qua màn với RDS không bật Multi-AZ, dù bài học nói "chịu lỗi AZ".
  2. `clf-lambda-az` nói ALB "không phải chọn AZ". Sai: ALB phải bật ít nhất 2 AZ.
  3. `clf-lambda` (màn cũ) nói Lambda "tự co giãn trong vài mili giây". Sai.
  4. `clf-asg-savings` để người chơi hiểu Savings Plans gắn vào ASG. Thực tế Savings Plans là cam kết ở mức tài khoản.
  5. `clf-dax` dạy DAX nhưng người chơi đặt khối ElastiCache.
- Trùng kiến thức: `clf-waf-api` và `clf-edge-waf` giải giống hệt `clf-waf`. `clf-ecs-sp` giải giống `clf-savings` (chỉ khác fact trong lời giảng). `clf-dax` giải giống `clf-elasticache`.
- Màn qua được mà không cần khái niệm đang dạy: `clf-ecs-scaling`. Giữ cố định 4 task ($199) hoặc một c7g.xlarge ($218) vẫn được 2★. Thêm hạn mức $195 là sửa được (đã thử bằng bản nháp).
- Mọi thay đổi bên dưới phải chạy lại check-levels (vi/en), check-duplicates và find-cheaper `--depth2`.

## Verdict table

| Level | Verdict | Reason |
|---|---|---|
| clf-asg-multi-az | fix | The hints never say why the DB must be Aurora (RDS M overloads: 97.3%); the lesson credits Aurora with AZ healing instead |
| clf-ddb-prov | keep | Accurate; trap fails on cost ($358) |
| clf-ecs-scaling | fix | Scaling not needed: fixed 4 tasks $199 (2★), single c7g.xlarge $218 (2★); add a $195 limit |
| clf-asg-savings | fix | Lesson implies Savings Plans attach to an ASG; add a real-world note |
| clf-ecs-sp | keep | Accurate; same click as clf-savings (only the fact "Compute SP covers Fargate" is new) |
| clf-lambda-memory | keep | Accurate; numbers match (26.1 / 37.1 ms) |
| clf-lambda-az | fix | "ALB … no AZ to pick" is wrong |
| clf-sqs-lambda | fix | "Nothing to pay while the queue is empty" is slightly wrong; 250 emails/s is a game number |
| clf-dax | fix | Teaches DAX but the player builds ElastiCache; same play as clf-elasticache (engine proposal) |
| clf-kinesis | keep | Accurate (24 h–365 d, 1,000 rec / 1 MB per shard, Data Firehose name) |
| clf-waf-api | fix | Same play as clf-waf; add the "throttle with concurrency" contrast (probe: 54.5%) |
| clf-no-spof | fix | A single ElastiCache node is also a SPOF; add a note |
| clf-active-active | keep | Accurate; 98.75% and $198 / $326 match |
| clf-aurora-global | keep | Accurate; trap fails at 50% for the right reason |
| clf-sqs-buffer | keep | Accurate; 1,275 backlog / 36 s / 15% late match |
| clf-cloudfront-ttl | keep | Accurate; fixed design 24.2 ms |
| clf-api-cache | keep | Accurate (REST API stage cache, TTL 300 s default) |
| clf-cost-idle | keep | Accurate; weak overlap with clf-lambda (serverless for tiny load) |
| clf-lambda-steady | keep | Good contrast with clf-lambda; numbers match |
| clf-capstone-web | fix | Single-AZ RDS survives the AZ outage only because of the engine; a real design needs Multi-AZ |
| clf-capstone-serverless | keep | Accurate; 58 ms / $254 match |
| clf-mock1 | keep | Exam facts correct (65 q, 50 scored, 90 min, 700, 24/30/34/12 %) |
| clf-edge-waf | fix | Same play as clf-waf; hint 3 wiring reads like WAF on the ALB; relabel as a review |
| clf-mock2 | keep | Numbers match ($214, 56% on time for the trap) |
| clf-mock-billing | keep | Numbers match; support-plan names: see "could not verify" |
| clf-mock3 | keep | Numbers match; global vs Regional services correct |
| clf-lambda (old) | fix | "Scales in milliseconds" is wrong |
| clf-asg (old) | fix | Presents the 20 s warm-up as a real AWS fact |
| clf-multi-az (old) | fix | Single-AZ RDS assumed immune to AZ failure; add a note |
| clf-final (old) | fix | Lesson says "Multi-AZ" but the answer RDS has no standby; AZ outage does not reach RDS |
| other 20 old levels | keep | No AWS errors found |

## Findings and exact fixes

### Engine honesty: AZ outage only hits EC2 (affects capstone-web, final, multi-az, no-spof)
`sim.js` `down()`: `if (e.e === 'zoneDown' && n.type === 'app' && zone === e.zone)`. RDS (no standby), ElastiCache, Read Replica and EC2 Worker never go down in a `zoneDown`. In real AWS, a single-AZ RDS or a single-node cache in the failed AZ is lost.

Preferred fix (engine; caller decides): give `db` (without standby), `cache`, `replica` and `worker` an AZ (default A), and take them down in `zoneDown` like `app`. `db` with `standby` fails over after 1 s, as in `dbDown`. Files: `sim.js` `down()` and settings, `js/play/panels.js` (zone setting for these blocks), `GuidePage.js` rules. All levels with `zoneDown` must be rechecked (clf-multi-az, clf-final, clf-asg-multi-az, clf-no-spof, clf-capstone-web, clf-mock1, and the other courses).

Level-only fix (validated with drafts in `/tmp/claude-0/s/905683221446/scratchpad/sae/rv-clf/d/`): add a `dbDown` over the same window as the `zoneDown`, meaning "the failed AZ held the primary", and turn on Multi-AZ in the answer. This is given below for capstone-web and final. clf-multi-az gets a note only, so it does not become a copy of clf-no-spof.

### clf-capstone-web: fix (level-only, validated)
- `events`: add `{ e: 'dbDown', from: 100, to: 130 }`.
- `answer`: `'d:db:tier=M'` → `'d:db:tier=M,standby=true'`. Trap: `'d:db:tier=M'` → `'d:db:tier=M,standby=true'`, so it fails only for the missing CloudFront.
- Probe of the draft: answer PASS 3★ $407 (99.9%, 22.8 ms). Same without standby: FAIL 97.6%. Trap with standby: FAIL 85.8%. RDS L without standby: FAIL 97.6%.
- Story VI: `giây 100, một AZ mất điện 30 giây.` → `giây 100, một AZ mất điện 30 giây, đúng AZ đang chứa RDS primary.` EN: `at second 100 one AZ loses power for 30 seconds.` → `at second 100 one AZ loses power for 30 seconds, the very AZ that holds the RDS primary.`
- Lesson VI: `RDS giữ dữ liệu.` → `RDS Multi-AZ giữ dữ liệu.` EN: `RDS holds the data.` → `RDS Multi-AZ holds the data.` Also VI `RDS cho CSDL được quản lý.` → `RDS Multi-AZ cho CSDL được quản lý và chịu lỗi AZ.` EN `RDS for a managed database.` → `RDS Multi-AZ for a managed database that survives an AZ failure.`
- Hint 3 VI: append ` Bật Multi-AZ: AZ sập kéo theo RDS primary.` EN: append ` Turn on Multi-AZ: the AZ failure takes the RDS primary with it.`
- Why 2 VI: `Khi một AZ sập, các instance ở AZ kia vẫn đủ sức và ASG khởi động bù: vẫn trả lời 100% yêu cầu.` → `Khi một AZ sập, các instance ở AZ kia vẫn đủ sức, ASG khởi động bù và RDS chuyển sang standby sau khoảng 1 giây: vẫn trả lời 99,9% yêu cầu.` EN: `When one AZ fails, the instances in the other AZ still have enough capacity and the ASG launches replacements: 100% of requests are still answered.` → `When one AZ fails, the instances in the other AZ still have enough capacity, the ASG launches replacements and RDS fails over to the standby in about 1 second: 99.9% of requests are still answered.`
- Why 3 VI: `Tổng $307.` → `Tổng $407.` EN: `Total $307.` → `Total $407.`
- Add why item (VI/EN): `Không bật Multi-AZ thì CSDL ngừng suốt 30 giây AZ sập: chỉ trả lời 97,6%.` / `Without Multi-AZ the database is down for the 30 seconds of the AZ failure: only 97.6% answered.`

### clf-final (old): fix (level-only, validated)
The lesson says "Reliability (nhiều AZ, Multi-AZ, …)", but the answer uses `d:db:tier=M` without standby.
- `events`: add `{ e: 'dbDown', from: 70, to: 95 }`. Answer and trap: `'d:db:tier=M'` → `'d:db:tier=M,standby=true'`.
- Draft probe: answer PASS 3★ $570 (99.6%). Without standby: FAIL 98.1%. Trap (ASG in one AZ) with standby: FAIL 94.3%.
- Story VI: `một AZ mất điện,` → `một AZ mất điện (kéo theo RDS primary),` EN: `one AZ loses power,` → `one AZ loses power (taking the RDS primary with it),`
- Hint 2 VI: append ` Bật Multi-AZ cho RDS.` EN: append ` Turn on Multi-AZ for RDS.`
- Why 2 VI: `RDS cỡ m7g gánh được lúc cache trống.` → `RDS cỡ m7g Multi-AZ gánh được lúc cache trống và chuyển sang standby khi AZ chứa primary sập.` EN: `An m7g-size RDS copes while the cache is empty.` → `An m7g-size Multi-AZ RDS copes while the cache is empty and fails over to the standby when the primary's AZ fails.`

### clf-multi-az (old): fix (text)
Lesson VI: append ` Trong game sự cố AZ chỉ chạm EC2; ngoài đời RDS một AZ cũng có thể nằm trong AZ bị sập, nên tầng CSDL cũng cần Multi-AZ (màn "Không còn điểm hỏng đơn").` EN: append ` In the game an AZ outage only hits EC2; in real AWS a single-AZ RDS can sit in the failed AZ too, so the database tier also needs Multi-AZ (level "No more single points of failure").`

### clf-no-spof: fix (text)
Lesson VI: `Cache chỉ giúp nhanh hơn, không thay được bản dự phòng của CSDL.` → `Cache chỉ giúp nhanh hơn, không thay được bản dự phòng của CSDL. Ngoài đời một node ElastiCache cũng là điểm hỏng đơn (bật Multi-AZ cho replication group); trong game sự cố AZ chỉ chạm EC2.` EN: `A cache only makes things faster; it does not replace a standby for the database.` → `A cache only makes things faster; it does not replace a standby for the database. In real AWS a single ElastiCache node is also a single point of failure (turn on Multi-AZ for the replication group); in the game an AZ outage only hits EC2.`

### clf-asg-multi-az: fix (fairness)
Probe: the same design with `d:db:tier=M` instead of Aurora → FAIL 97.3% (`d overloaded`, 300 reads + 60 writes × 2 = 420 > 400). The hints never tell the learner why Aurora is needed. The lesson implies Aurora is there for AZ healing, but in the game RDS is not hit by the AZ outage at all.
- Hint 3 VI: `ALB → ASG m7g.large (min 1, max 4) trải AZ 1a + 1b → Aurora.` → `ALB → ASG m7g.large (min 1, max 4) trải AZ 1a + 1b → Aurora. RDS db.m7g.large (400) quá tải lúc đông: 300 đọc + 60 ghi × 2 = 420; Aurora Serverless v2 tự thêm capacity.` EN: `ALB → ASG of m7g.large (min 1, max 4) across AZ 1a + 1b → Aurora.` → `ALB → ASG of m7g.large (min 1, max 4) across AZ 1a + 1b → Aurora. An RDS db.m7g.large (400) is overloaded at the peak: 300 reads + 60 writes × 2 = 420; Aurora Serverless v2 adds capacity by itself.`

### clf-ecs-scaling: fix (concept not needed)
Probes: fixed `e:ecs:min=4,max=4` PASS 2★ $199. `a:app:tier=L` alone PASS 2★ $218. The answer costs $189. Adding `{ m: 'cost', max: 195 }` (draft validated) leaves the answer at 3★ $189 and makes fixed-4 ($199) and the single c7g.xlarge ($218) fail.
- `rules`: `[R99]` → `[R99, { m: 'cost', max: 195 }]`.
- Story VI: append ` Hạn mức: $195 mỗi giờ.` EN: append ` Bill limit: $195 an hour.`
- Add why item VI/EN: `Giữ cố định 4 task cả buổi tốn $199, vượt hạn mức.` / `Keeping 4 tasks all the time costs $199, over the limit.`

### clf-asg-savings: fix (model honesty)
Lesson VI: `Cam kết quá tay thì trả tiền cho phần cam kết không dùng.` → `Cam kết quá tay thì trả tiền cho phần cam kết không dùng. Ngoài đời Savings Plans không gắn vào một ASG: AWS tự áp mức giảm lên mọi usage phù hợp trong tài khoản; trong game, bật Savings Plans trên ASG nghĩa là cam kết bằng đúng min.` EN: `Commit too much and you pay for commitment you do not use.` → `Commit too much and you pay for commitment you do not use. In real AWS a Savings Plan is not attached to an ASG: AWS applies the discount automatically to eligible usage in the account; in the game, turning on Savings Plans on an ASG means committing to exactly its min.`
Numbers verified: commit 4 $243, commit 2 $252, On-Demand $308, answer $224.

### clf-lambda-az: fix (AWS error)
Lesson VI: `Lambda, ALB, API Gateway, DynamoDB, S3, SQS là dịch vụ theo Region: AWS tự chạy chúng trên nhiều AZ, bạn không phải chọn AZ hay dựng bản dự phòng.` → `Lambda, API Gateway, DynamoDB, S3, SQS là dịch vụ theo Region: AWS tự chạy chúng trên nhiều AZ, bạn không phải chọn AZ hay dựng bản dự phòng. ALB cũng do AWS vận hành nhưng bạn phải bật ít nhất hai AZ (subnet) cho nó.` EN: `Lambda, ALB, API Gateway, DynamoDB, S3 and SQS are Regional services: AWS runs them across several AZs for you, with no AZ to pick and no standby to build.` → `Lambda, API Gateway, DynamoDB, S3 and SQS are Regional services: AWS runs them across several AZs for you, with no AZ to pick and no standby to build. An ALB is also run by AWS, but you must enable at least two AZs (subnets) for it.`

### clf-sqs-lambda: fix (minor AWS accuracy)
- Lesson VI: `Không còn worker để vá, không trả tiền lúc hàng đợi trống, chỉ trả theo số tin đã xử lý.` → `Không còn worker để vá; tiền Lambda chỉ tính theo số tin đã xử lý (lượt poll SQS vẫn tính phí request SQS, rất nhỏ).` EN: `No workers to patch, nothing to pay while the queue is empty, only the messages processed.` → `No workers to patch; Lambda is billed only for the messages processed (the SQS polling requests are still billed as SQS requests, a tiny amount).`
- Hint 3 VI: `Với giới hạn concurrency 1.000,` → `Trong game, với giới hạn concurrency 1.000,` EN: `With a concurrency limit of 1,000,` → `In the game, with a concurrency limit of 1,000,`

### clf-dax: fix (engine proposal; interim text)
The player places a block named **ElastiCache**. On the exam, "cache for DynamoDB" → DAX, and ElastiCache is the distractor, so the level builds the wrong habit. In play it is also the same as clf-elasticache (app → cache → db).
- Engine proposal: a `dax` block (cap and cost as cache S; ports `app/lambda/ecs` kv → `dax`, `dax` miss → `ddb` only). Files: `sim.js` TYPES/PORTS/ORDER, `js/ui.js` colour, `js/aws-icons.js` (DynamoDB Accelerator icon), STUDY `dax: 45`, `test/signature.js`. Then the answer becomes `app + dax + ddb`, which is unique. clf-lambda-quota and clf-lambda-steady could keep ElastiCache.
- Interim text fix, exam VI: append ` Trên đề, câu hỏi nhắc "DynamoDB" và "micro giây" thì chọn DAX, không chọn ElastiCache.` EN: append ` On the exam, a question that says "DynamoDB" and "microseconds" wants DAX, not ElastiCache.`

### clf-waf-api: fix (concept duplicate of clf-waf)
Both levels are solved by putting WAF in front of the entry point, and the trap fails on the bill in both. To give this level its own idea, contrast WAF with the tempting serverless fix: capping Lambda concurrency. The `conc` setting is already on the menu. Probe of `g:apigw, f:lambda:conc=200, y:ddb`: FAIL, 54.5% answered, $157.
- Hint 2 VI: `Không có WAF, hoá đơn khoảng $373.` → `Không có WAF, hoá đơn khoảng $373. Hạ giới hạn concurrency của Lambda xuống 200 thì chặn được tiền nhưng khách thật cũng bị throttle.` EN: `Without WAF the bill is about $373.` → `Without WAF the bill is about $373. Lowering the Lambda concurrency limit to 200 caps the bill, but real customers get throttled too.`
- Add why item VI/EN: `Giới hạn concurrency 200 không phân biệt bot với khách: chỉ trả lời 54,5% yêu cầu mà vẫn tốn $157.` / `A concurrency limit of 200 cannot tell bots from customers: only 54.5% of requests are answered and it still costs $157.`

### clf-edge-waf: fix (duplicate and misleading wiring)
The engine has no difference between edge WAF and Regional WAF, and `cdn` miss → `waf` → `lb` is the only possible wiring. The level is clf-waf with CloudFront added. Real WAF on CloudFront inspects every request, including cacheable ones, before the cache. Keep it as a day-86 review and relabel:
- learn VI: `WAF trên CloudFront` → `Ôn tập: WAF trên CloudFront (defense in depth)`. EN: `WAF on CloudFront` → `Review: WAF on CloudFront (defense in depth)`. check-duplicates must still pass on `learn`.
- Hint 3 VI: `Gắn WAF vào CloudFront: trong game nối CloudFront (cổng miss) → AWS WAF → ALB → EC2.` → `Gắn WAF vào CloudFront: trong game nối CloudFront (cổng miss) → AWS WAF → ALB → EC2 (ngoài đời web ACL gắn vào distribution và xét mọi request ở edge, trước cả cache).` EN: `Attach WAF to CloudFront: in the game connect CloudFront (miss port) → AWS WAF → ALB → EC2.` → `Attach WAF to CloudFront: in the game connect CloudFront (miss port) → AWS WAF → ALB → EC2 (in real AWS the web ACL is attached to the distribution and inspects every request at the edge, before the cache).`

### clf-lambda (old): fix (AWS error)
Lesson VI: `tự co giãn trong vài mili giây` → `tự co giãn nhanh khi lượng request tăng`. EN: `scales in milliseconds` → `scales quickly as requests grow`. Real Lambda adds up to 1,000 concurrent executions per function every 10 s, and cold starts take 100 ms to seconds.

### clf-asg (old): fix (game number shown as an AWS fact)
Lesson VI: `Instance mới cần khoảng 20 giây để khởi động` → `Instance mới cần thời gian khởi động (khoảng 20 giây trong game, ngoài đời thường một tới vài phút)`. EN: `A new instance needs about 20 seconds to start` → `A new instance needs time to start (about 20 seconds in the game, usually one to a few minutes in real AWS)`.

### Concept-overlap notes (no change required)
- clf-ecs-sp vs clf-savings: same click; only the fact "Compute SP covers Fargate" is new. Keep for the exam fact.
- clf-sqs-buffer vs clf-spot vs clf-mock-billing: all size workers to drain a backlog. sqs-buffer names load leveling, an exam keyword. Keep.
- clf-cost-idle vs clf-lambda: both reward serverless for a tiny load. cost-idle adds Trusted Advisor and idle resources. Keep.
- clf-no-spof and clf-asg-multi-az combine earlier levels (multi-az + multi-az-rds; asg + multi-az). Acceptable as synthesis levels.

### Probe spot-checks (hint and why numbers)
All 26 new answers and traps were probed (output in `/tmp/claude-0/s/905683221446/scratchpad/sae/rv-clf/probes.txt`). Every total, percentage and latency in the hints and why matches. Extra designs checked: asg-savings min 4 and min 2, active-active with c7g, sqs-buffer with 2 workers, asg-multi-az with 2+2, 1+1 and 2+1 fixed instances and with RDS, ecs-scaling with ASG max 4, min 2 max 4, single c7g and fixed 4 tasks, lambda-az with 2 EC2, capstone-web with standby, cloudfront-ttl keeping c7g, edge-waf without CloudFront, waf-api with conc=200.

### Could not verify
- Whether AWS's support-plan line-up has changed since the CLF-C02 guide (the names used in clf-mock-billing: Basic, Developer, Business, Enterprise On-Ramp, Enterprise). They match the CLF-C02 exam guide; check aws.amazon.com/premiumsupport/plans if a newer line-up matters.
- The engine-level AZ fix was not built; only the level-only `dbDown` variants were tested as drafts. find-cheaper cannot run on drafts and must be run after applying.
