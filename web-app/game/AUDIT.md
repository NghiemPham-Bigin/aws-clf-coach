# Kiểm tra trùng lặp màn chơi (73 màn)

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

## 3. Nếu bỏ hết các màn trùng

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
