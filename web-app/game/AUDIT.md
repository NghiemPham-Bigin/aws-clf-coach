# Kiểm tra trùng lặp màn chơi (73 màn → 62 màn)

Hai tiêu chí:
1. **Đáp án khác nhau về số lượng mỗi instance.** Mỗi đáp án được quy về số lượng của từng loại:
   EC2 theo instance type, ASG theo min–max, RDS theo cỡ (có Multi-AZ hay không), Read Replica,
   ElastiCache, Worker, SES, SQS, ALB, CloudFront, API Gateway, Lambda, DynamoDB. Kiểm tra bằng script.
2. **Mỗi màn dạy một kiến thức mới.** Nếu giải màn B chỉ cần áp dụng lại điều đã học ở màn A thì B bị coi là trùng.

## 1. Đáp án trùng số lượng instance: 5 nhóm, 16 màn

| Đáp án (số lượng) | Các màn trùng |
|---|---|
| API Gateway ×1 + Lambda ×1 + DynamoDB ×1 | clf-lambda, clf-quiet-app, clf-lambda-quota, saa-lambda-throttle, saa-dynamodb-scale, saa-ddb-spiky, dva-throttle, dva-ddb-writes, sap-modernize |
| EC2 t3.medium ×1 + RDS db.t4g.medium | clf-ec2, saa-dev-env |
| EC2 m7g.large ×2 + ElastiCache nhỏ + RDS nhỏ | clf-elasticache, clf-spot-web |
| EC2 m7g.large ×1 + RDS nhỏ + SQS + 5 Worker + SES | clf-spot, saa-sqs-buffer |
| ALB + 4 × m7g.large + ElastiCache + RDS Multi-AZ + SQS + 3 Worker + 2 SES | saa-dr, sap-spof |

Kể cả khi tính Lambda theo concurrency (200 / 1.000 / 5.000), nhóm đầu vẫn có 9 màn chỉ dùng 3 mức.

## 2. Trùng kiến thức: 18 nhóm

Màn **in đậm** là màn đầu tiên dạy kiến thức đó và nên giữ. Các màn còn lại trùng.

| # | Kiến thức | Màn |
|---|---|---|
| 1 | Nâng giới hạn concurrency của Lambda | **clf-lambda-quota**, saa-lambda-throttle, dva-throttle |
| 2 | Serverless rẻ khi tải thấp hoặc thất thường | **clf-lambda**, clf-quiet-app, sap-modernize (thêm 7R nhưng cách giải giống hệt) |
| 3 | DynamoDB on-demand chịu tải mà RDS không chịu được | **clf-dynamodb**, **saa-dynamodb-scale**, saa-ddb-spiky, dva-ddb-writes, clf-pay-per-request |
| 4 | Multi-AZ khác Read Replica | **clf-multi-az-rds**, saa-multi-az-vs-replica |
| 5 | Cache trúng ít thì dùng Read Replica | **clf-read-replica**, saa-replica-not-cache |
| 6 | Cache trống, CSDL phải gánh | **clf-cache-flush**, saa-cold-cache |
| 7 | Cache trước DynamoDB để giảm tiền đọc | **saa-dax**, dva-cache-aside |
| 8 | Đưa việc chậm (email) vào SQS | **clf-sqs**, **saa-lambda-sqs** (Lambda tính tiền theo thời gian chờ), dva-async |
| 9 | SQS làm vùng đệm, worker gửi bù | **saa-sqs-buffer**, clf-sqs-burst |
| 10 | SES Region dự phòng | **clf-region**, soa-health-event |
| 11 | Vượt hạn mức SES bằng Region thứ hai | **saa-ses-quota**, sap-event-driven |
| 12 | Cắt bớt hệ thống cấp dư | **clf-budget**, soa-rightsize, saa-dev-env |
| 13 | CloudFront gánh ảnh cho origin | **clf-cloudfront**, soa-origin-offload, saa-cache-layers |
| 14 | Có sẵn máy trước khi tải tăng vọt (nâng min) | **saa-asg-warmup**, soa-scheduled |
| 15 | ASG rẻ hơn giữ máy cho giờ đông | **clf-asg**, saa-asg-cost |
| 16 | Trộn On-Demand và Spot | **saa-spot-mix**, saa-spot-batch, clf-spot-web (Spot không hợp cho web: đã có trong clf-spot và clf-savings) |
| 17 | Mỗi AZ tự gánh đủ tải | **saa-static-stability**, soa-patch-window (kiến thức Patch Manager mới, nhưng cách giải giống hệt) |
| 18 | Màn ôn tổng hợp, không có kiến thức mới | clf-ha-full, clf-festival, saa-global-launch, sap-spof (đáp án giống saa-dr) |

Giữ nguyên, vì kiến thức và đáp án không trùng màn nào: clf-ec2, clf-alb, clf-instance-type, clf-multi-az,
clf-savings, clf-elasticache, clf-spot, clf-final, clf-s3-website, saa-asg-az, saa-dr, saa-cache-size,
saa-graviton, saa-lambda-vs-ec2, saa-cache-saves, saa-asg-max, saa-baseline-ri, saa-serverless-capstone,
saa-3tier-capstone, saa-black-friday, dva-alb-lambda, dva-capstone, soa-game-day, sap-bottleneck,
sap-cost-cut, sap-capstone.

## 3. Đề xuất ban đầu (trước khi sửa)

Bỏ 26 màn thì còn 47 màn:

| Khoá | Hiện tại | Còn lại |
|---|---|---|
| CLF-C02 | 26 | 19 |
| SAA-C03 | 29 | 20 |
| DVA-C02 | 6 | 2 |
| SOA-C03 | 6 | 2 |
| SAP-C02 | 6 | 4 |

Sau đó vẫn phải sửa đáp án của 3 cặp còn trùng: clf-lambda với saa-dynamodb-scale, sap-modernize với
clf-lambda, clf-spot với saa-sqs-buffer.

**Nguyên nhân gốc:** bộ mô phỏng chỉ có 13 loại khối và 7 loại sự cố. Ba khoá DVA, SOA, SAP bị lặp nhiều
nhất vì kiến thức riêng của chúng (SNS fan-out, Kinesis, RDS Proxy, Aurora, Route 53 failover, NAT Gateway
và VPC endpoint, Step Functions...) chưa có khối tương ứng. Muốn có màn mới thật sự cho các khoá này thì
phải thêm khối vào bộ mô phỏng.

## 4. Kết quả sau khi sửa

**Bỏ 29 màn**: các màn trùng ở mục 2, cộng saa-dynamodb-scale (đáp án trùng clf-lambda). Mục 3 đếm thiếu
3 màn. Danh sách đầy đủ: saa-lambda-throttle, dva-throttle, clf-quiet-app,
sap-modernize, saa-ddb-spiky, dva-ddb-writes, clf-pay-per-request, saa-dynamodb-scale, saa-multi-az-vs-replica,
saa-replica-not-cache, saa-cold-cache, dva-cache-aside, dva-async, clf-sqs-burst, soa-health-event,
sap-event-driven, soa-rightsize, saa-dev-env, soa-origin-offload, saa-cache-layers, soa-scheduled, saa-asg-cost,
saa-spot-batch, clf-spot-web, soa-patch-window, clf-ha-full, clf-festival, saa-global-launch, sap-spof.

**Thêm 7 khối vào bộ mô phỏng**: Route 53 (health check, đường Chính/Dự phòng), AWS WAF (chỉ gắn trước ALB
hoặc API Gateway), ECS Fargate (task khởi động 8 giây), Aurora Serverless v2 (failover 1 giây, tính theo dùng),
RDS Proxy, SNS (fan-out), Kinesis Data Streams (1.000 bản ghi/giây mỗi shard). Thêm cài đặt: bộ nhớ và
provisioned concurrency của Lambda, cache của API Gateway, chế độ provisioned của DynamoDB, cache policy của
CloudFront. Thêm 2 sự cố: mất cả Region, bot tấn công.

**Thêm 18 màn mới**, mỗi màn một kiến thức chưa có:

| Khoá | Màn mới |
|---|---|
| CLF-C02 | clf-aurora (Aurora), clf-route53 (Route 53 failover), clf-fargate (ECS trên Fargate), clf-sns (SNS fan-out), clf-waf (WAF & Shield) |
| SAA-C03 | saa-warm-standby (DR nhiều Region, Aurora Global Database), saa-provisioned-conc (cold start), saa-kinesis (Kinesis Data Streams), saa-ecs-fast (Fargate co giãn nhanh hơn EC2), saa-aurora-serverless (Aurora Serverless v2) |
| DVA-C02 | dva-apigw-cache (cache của API Gateway), dva-lambda-memory (bộ nhớ = CPU), dva-sqs-lambda (event source mapping), dva-ddb-provisioned (RCU/WCU) |
| SOA-C03 | soa-rds-proxy (RDS Proxy), soa-cache-policy (cache policy của CloudFront) |
| SAP-C02 | sap-replatform (7 R, replatform), sap-active-active (multi-site active-active) |

**Sửa đáp án 3 màn còn trùng**: clf-lambda-quota thêm ElastiCache; saa-sqs-buffer còn 60 email/giây với 4 worker
(khác clf-spot); saa-serverless-capstone thêm email qua SQS + Lambda đọc hàng đợi.

**Kết quả: 62 màn** (CLF 25, SAA 23, DVA 6, SOA 3, SAP 5). Script so chữ ký đáp án (số lượng từng loại khối,
kèm cỡ, khoảng min–max và cài đặt) cho 62 chữ ký khác nhau, không có hai màn cùng chủ đề `learn`.
`test/check-levels.js` (tiếng Việt và tiếng Anh) xác nhận mọi đáp án đạt 3★, mọi bẫy và thiết kế ban đầu đều thua.

## 2026-12-25: sửa engine theo báo cáo của aws-solution-engineer

Báo cáo `evaluation/game/review-2026-12-25.md` tìm ra 4 lỗ hổng chung của engine. Đã sửa trong `sim.js`:

1. **Spot và Savings Plans dùng được ở mọi màn** → mỗi màn chỉ mở cách mua mà đáp án, bẫy hoặc thiết kế ban đầu của nó dùng (`allowOf()`); Spot chỉ có ở màn có sự cố `spotReclaim`. Ô cài đặt chỉ hiện các cách mua được mở.
2. **Sự cố luôn rơi vào AZ 1a, Region nối trước và SES us-east-1** → `variants()` chạy mọi trường hợp (AZ 1a/1b, hai Region, SES ở từng Region) và chấm theo trường hợp xấu nhất. Ngân sách sao tính theo trường hợp đắt nhất của đáp án. Đề bài ghi "một AZ", "SES ở một Region".
3. **Cache của API Gateway bật được ở mọi màn** → chỉ có ở màn dạy nó (dva-apigw-cache).
4. **Khối EC2 nhiều instance không cần ALB** → bắt buộc ALB phía trước khi một khối EC2 cố định có từ 2 instance.

Màn đổi đáp án theo luật mới: clf-savings (một c7g.xlarge Savings Plans, $178), clf-instance-type (bẫy là một c7g.xlarge), clf-elasticache, clf-cache-flush, sap-bottleneck, sap-cost-cut (thêm ALB).
Chạy lại 31 thiết kế lách luật trong báo cáo: mọi thiết kế dựa vào 4 lỗ hổng trên đều thua hoặc không hợp lệ. Còn lại các màn có đáp án chưa rẻ nhất vì lý do riêng của màn (saa-warm-standby, saa-spot-mix, sap-replatform...): xử lý ở bước sửa từng màn.


## 2026-12-25: sửa từng màn

Theo báo cáo `evaluation/game/review-2026-12-25.md`, sau khi sửa engine. Không đổi `sim.js` hay `js/`. Mỗi màn sửa xong đều được dò
thiết kế rẻ hơn (đổi cỡ, bớt/thêm instance, bỏ/thêm khối, đổi min–max, đổi cách mua, đổi đường nối, hai bước liền nhau).
Giá là giá đáp án ở trường hợp xấu nhất (cũ → mới).

**Màn sửa đáp án để đáp án là thiết kế rẻ nhất và cần đúng kiến thức của màn:**

| Màn | Thay đổi | Giá |
|---|---|---|
| clf-asg | thêm luật độ trễ ≤ 80 ms (max thấp hơn thì máy quá nóng); đáp án ASG min 1, max 5 | $277 → $253 |
| clf-elasticache | một c7g.xlarge + ElastiCache + RDS nhỏ; gợi ý 2 nói đúng cách lazy loading (ứng dụng đọc cache, trượt thì hỏi RDS rồi ghi lại vào cache) | $215 → $190 |
| clf-cache-flush | một c7g.xlarge thay hai khối EC2 | $275 → $250 |
| clf-read-replica | chỉ dùng m7g.large; ba m7g.large + ba replica nhỏ | $415 → $355 |
| clf-spot | bốn worker Spot (lời giải thích cũ nói năm) | $153 → $148 |
| clf-region | bỏ ElastiCache khỏi bảng khối; day 75 → 27 (DR cơ bản) | $220 → $200 |
| clf-final | ASG trải AZ 1a + 1b thay hai khối EC2; gợi ý 3 khớp số 495 việc/giây; day 82 → 12 (Well-Architected) | $510 → $470 |
| clf-route53 | hai c7g.xlarge không cần ALB; thêm geoproximity, IP-based, multivalue vào bài học | $405 → $355 |
| saa-warm-standby | viết lại: được mất 5%, Region dự phòng là ASG m7g min 1 max 2; bỏ luật chi phí; day 54 → 114 | $446 → $354 |
| saa-spot-mix | viết lại: 620 việc/giây, chỉ m7g.large, Spot bị thu hồi 20 giây, được mất 3%; hai On-Demand làm nền + một Spot | $289 → $236 |
| saa-black-friday | thêm luật đọc/ghi 99%, độ trễ đọc ≤ 75 ms, email trong 30 giây; worker chạy Spot (email chờ được trong SQS), ASG max 5 | $672 → $597 |
| saa-3tier-capstone | luật đọc/ghi 99% và độ trễ đọc ≤ 70 ms; ASG trải AZ + ElastiCache + hai replica nhỏ + RDS nhỏ Multi-AZ | $540 → $410 |
| soa-game-day | lượt đọc là báo cáo không cache được (bỏ ElastiCache và sự cố xoá cache); ASG trải AZ + hai replica + RDS nhỏ Multi-AZ + SES dự phòng | $575 → $425 |
| saa-asg-warmup | thêm luật độ trễ ≤ 80 ms; max 8 → 6 (đủ 460 việc/giây lúc đông) | $490 → $454 |
| saa-ecs-fast | thêm luật độ trễ ≤ 80 ms; max 8 → 5; sửa exam: Fargate cũng có Spot (Fargate Spot) | $192 → $167 |
| saa-aurora-serverless | thêm luật độ trễ ≤ 80 ms để max 3 không còn qua; đáp án giữ nguyên | $369 |
| saa-dax | hai c7g.xlarge thay bốn m7g.large; gợi ý nói khối ElastiCache đứng thay cho DAX | $353 → $333 |
| sap-replatform | bỏ ElastiCache khỏi bảng khối; ECS max 8 → 7; sửa "Aurora gián đoạn 1 giây" (cần reader trong cụm, ngoài đời thường dưới 30 giây) | $329 → $318 |
| sap-bottleneck | cache trúng 50% → 40% để RDS m7g không còn đủ; hai replica nhỏ; bỏ "không cần ALB" | $410 → $395 |
| sap-cost-cut | năm worker Spot; bỏ "không cần ALB"; day 45 → 40 | $248 → $244 |
| sap-capstone | luật đọc và ghi riêng (98,5% mỗi loại), email trong 20 giây, lượt đọc 400 → 330; một replica m7g; worker trộn On-Demand + Spot là bắt buộc | $800 → $725 |
| dva-capstone | email bằng Lambda đọc SQS thay ba worker EC2 | $432 → $381 |
| saa-lambda-vs-ec2 | giữ DynamoDB on-demand sau cache thay vì chuyển sang RDS m7g (bài học EC2 + Savings Plans giữ nguyên) | $261 → $236 |

**Màn chỉ sửa chữ (sai kiến thức AWS):** clf-multi-az (AZ là một hoặc nhiều trung tâm dữ liệu riêng biệt; chỉ dùng m7g.large),
clf-multi-az-rds (Multi-AZ là HA trong một Region, không phải DR; standby của DB cluster đọc được), clf-lambda-quota (200 lượt chạy
đồng thời; mặc định 1.000 mỗi Region; Trusted Advisor có 6 nhóm kiểm tra), clf-aurora (failover nhanh cần reader ở AZ khác; bỏ
ElastiCache khỏi bảng khối).

**Bỏ 5 màn trùng** và thay bằng 5 màn dạy kiến thức chưa có:

| Bỏ | Trùng với | Lý do |
|---|---|---|
| clf-budget | clf-elasticache | cùng bài "cache để dùng RDS nhỏ" |
| saa-cache-saves | clf-elasticache | như trên |
| saa-lambda-sqs | clf-sqs, dva-sqs-lambda | cùng bài "tách email khỏi request bằng SQS" |
| saa-asg-max | clf-asg | cùng bài "đặt max đủ cho lúc đông" |
| saa-dr | soa-game-day | là HA trong một Region, không phải DR; pilot light thật cần ASG min 0 mà engine chưa có |

| Màn mới | Khoá, day | Kiến thức | Đáp án (chữ ký) | Bẫy |
|---|---|---|---|---|
| saa-serverless-dr | SAA 115 | DR multi-site active/active cho serverless, DynamoDB global tables | Route 53 → 2 × (API Gateway + Lambda) → DynamoDB, $318 | đường dự phòng (failover): mất 1,5% > 1%, thua |
| saa-waf-api | SAA 97 | AWS WAF trên API Gateway chống "denial of wallet" | WAF → API Gateway → Lambda → DynamoDB, $210 | không WAF, thêm ElastiCache: $383 > $250, thua |
| dva-troubleshoot | DVA 67 | tìm tầng throttle (429): DynamoDB provisioned, concurrency Lambda, bộ nhớ = CPU | API Gateway → Lambda 2048 MB, concurrency 5.000 → DynamoDB on-demand, $319 | DynamoDB provisioned 1.000: throttle, thua; thiết kế ban đầu thua |
| soa-r53-failover | SOA 62 | sửa bản ghi Route 53 failover và ASG Region dự phòng | Route 53 (đường dự phòng) → ALB + 2 c7g.xlarge / ALB + ASG m7g 2–3 → DynamoDB, $630 | ASG dự phòng min 1: mất gần 7%, thua; thiết kế ban đầu thua |
| sap-refactor | SAP 57 | refactor (7 R) sang serverless hướng sự kiện, SNS fan-out | API Gateway → Lambda → DynamoDB, Lambda → SNS → 2 SQS → 2 Lambda → SES, $340 | một hàng đợi: mất một nửa email, thua; hệ thống cũ $635 thua |

saa-dax chuyển sang chương "Hiệu năng cao"; bỏ chương "Hiệu năng nâng cao" (chỉ còn một màn). Đổi chủ đề các chương
"Tiết kiệm trên đám mây", "Bền bỉ nâng cao", "Tối ưu chi phí", "Serverless cho lập trình viên", "Vận hành hằng ngày".
Bảng `STUDY` thêm `regionDown` cho SOA, `apigw` và `lambda` cho SAP. Sửa một chỗ định dạng `},    {` trong `levels.js`.

**Kết quả: 62 màn** (CLF 24, SAA 21, DVA 7, SOA 4, SAP 6), 62 chữ ký khác nhau. `check-levels.js` (vi và en), `check-duplicates.js`
và `play-browser.js` đều qua.

**Còn lại, cần sửa engine:**
- DynamoDB provisioned dùng được ở mọi màn: rẻ hơn đáp án ở khoảng 15 màn có DynamoDB (vd. saa-waf-api $170, saa-serverless-dr $239,
  soa-r53-failover $499). Đề xuất `allowOf()` chỉ mở `mode=prov` ở màn dạy nó (dva-ddb-provisioned) hoặc khi đáp án, bẫy, thiết kế ban đầu dùng.
- Bộ nhớ Lambda 2048 MB dùng được ở mọi màn: saa-provisioned-conc qua với 2048 MB không cần provisioned concurrency ($356 so với $376).
  Đề xuất `allowOf()` cũng giới hạn `mem`.
- ASG chọn Savings Plans được giảm giá cho mọi instance, kể cả phần tăng thêm: saa-baseline-ri toàn ASG Savings Plans rẻ hơn đáp án;
  sap-capstone có thiết kế ASG Savings Plans $667. Đề xuất chỉ giảm giá cho phần `min`.
- Khối Aurora nói có reader nhưng không tính tiền reader. Đề xuất tính thêm reader.
- Mô tả khối ElastiCache trong `sim.js` ("lượt trượt và lượt ghi đi xuống CSDL") nên nói: ứng dụng hỏi CSDL khi trượt và khi ghi.

### Bổ sung sau khi sửa từng màn

Agent còn tìm ra 3 lỗ hổng engine mà dữ liệu màn không chặn được; đã sửa trong `sim.js`:
- **DynamoDB provisioned và bộ nhớ Lambda** chỉ có ở màn mà đáp án, bẫy hoặc thiết kế ban đầu dùng (`allowOf()`), giống cách mua EC2.
- **Savings Plans trên Auto Scaling group / ECS** chỉ giảm giá phần `min` (phần cam kết); instance thêm lúc đông tính giá On-Demand, như Savings Plans thật (cam kết số tiền mỗi giờ).

Chỉnh thêm màn: saa-baseline-ri (viết lại: tải đông gấp 3,5, chỉ m7g.large, đáp án là một ASG min 3, max 6 mua Savings Plans, $358), saa-provisioned-conc (độ trễ ≤ 45 ms để cần 1.000 provisioned concurrency), saa-waf-api (bỏ ElastiCache khỏi bảng khối), sap-active-active (chỉ m7g.large, trả lời ≥ 96,5%), sap-capstone (worker nền Savings Plans + 3 Spot, $709).
Bộ tìm thiết kế rẻ hơn (đổi cỡ, số lượng, min/max, cách mua, bỏ từng khối, thêm khối, hai bước liền) không còn tìm được thiết kế nào rẻ hơn đáp án ở cả 62 màn.

## 2026-12-25: mỗi chứng chỉ 50 màn

Theo yêu cầu: mỗi khoá có ít nhất 50 màn, và **trong một chứng chỉ, không hai màn nào có đáp án cùng loại khối và cùng số khối** (cỡ, số instance và cài đặt không tính). `test/check-duplicates.js` kiểm luật này theo từng khoá.

- Màn của mỗi khoá được tách ra `levels/<khoá>.js` và `levels/<khoá>-en.js` (kèm bản đồ STUDY của khoá); `levels.js` và `levels-en.js` chỉ gom lại. Năm subagent `aws-solution-engineer` làm song song, mỗi agent một khoá.
- Trước khi thêm màn, đã thiết kế lại 7 nhóm màn trùng theo luật mới (CLF 3, SAA 3, DVA 1).
- Kết quả: **250 màn** (CLF 50, SAA 50, DVA 50, SOA 50, SAP 50), mỗi khoá 50 bộ khối khác nhau, không trùng chủ đề `learn`.
- Engine: Auto Scaling group / ECS chỉ một instance trải hai AZ giờ mất instance đó khi một AZ gián đoạn (trước đây `floor(1/2) = 0` nên không mất gì).
- Đã chạy: `check-levels.js` (vi, en) cho mọi màn, `check-duplicates.js`, `find-cheaper.js --depth2` cho từng khoá (không còn thiết kế rẻ hơn đáp án), `play-browser.js` cả 250 màn bằng tiếng Anh (sáng) và tiếng Việt (tối): đều 3★, không lỗi.
- Còn giới hạn: engine chỉ có 20 loại khối, nên một số kiến thức (VPC/NAT, Direct Connect, CloudFormation, SQS DLQ, định tuyến ALB theo đường dẫn, mixed instances) chưa có màn; các agent đã ghi đề xuất thêm khối. 5 màn thi thử của SOA chỉ có thiết kế ban đầu bị hỏng, chưa có bẫy riêng.


## 2026-12-25: review nội dung AWS của 250 màn

Năm agent `aws-solution-engineer` review từng màn (báo cáo trong `evaluation/game/review-new-<khoá>.md`), rồi áp dụng các bản sửa vào `levels/<khoá>.js` và `-en.js`.

- Sửa kiến thức AWS sai hoặc đã cũ, ví dụ: SQS tối đa 1 MiB, OAC chỉ dùng REST endpoint của S3, RDS Proxy chỉ vào được từ trong VPC, Shield Response Team (SRT), Timestream for InfluxDB, SnapStart cho Java/Python/.NET, Database Insights, Amazon Data Firehose. Các con số của game (Multi-AZ chuyển ~1 giây, instance khởi động 20 giây, health check 3 giây…) giờ ghi rõ là số của game.
- Màn qua được mà không cần kiến thức chính đã được chỉnh: clf-ecs-scaling (ngân sách $195), clf-capstone-web và clf-final (thêm sự cố database, cần Multi-AZ), saa-waf-alb (chỉ m7g.large), dva-review-w4 (DynamoDB provisioned, $715), soa-mock-serverless (ngân sách $312), soa-serverless-dr (bẫy RDS Proxy + RDS), sap-drill-imp2 (thêm sự cố database, cần Multi-AZ).
- Thêm bẫy cho 5 màn tổng kết của SOA; soa-game-day chuyển sang chương "Bộ luyện domain" (day 73).
- Đổi `learn` cho đúng thứ game kiểm tra ở các màn nhắc tính năng engine chưa có (X-Ray, Beanstalk, Firewall Manager, chia sẻ Savings Plans, Performance Insights…) và ở các màn drill của SAP.
- Xoá sap-api-stream (trùng kiến thức với sap-kinesis), thay bằng sap-steady-fargate: tải đều 24/7 chuyển từ Lambda sang ECS Fargate sau ALB ($309).
- Đã chạy lại: `check-levels.js` (vi, en), `check-duplicates.js`, `find-cheaper.js --depth2` cho cả 5 khoá, `play-browser.js` 250 màn (en sáng, vi tối): đều 3★, không lỗi.
- Còn cần sửa engine (chưa làm): sự cố AZ chưa làm hỏng RDS một AZ, ElastiCache, Read Replica và worker; Aurora quá rẻ so với RDS khi tải đều; chưa có khối DAX; cache miss chưa đi qua RDS Proxy; ECS chưa cho min=0 (pilot light thật); chưa có capacity provider cho Fargate Spot.
