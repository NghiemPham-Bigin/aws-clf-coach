#!/usr/bin/env python3
"""Build the syllabi of the AWS Coach courses that share lessons.

Every lesson topic has an id. A topic that appears in several courses is the SAME lesson
(same title, same lab, same document): the learner studies it once, in whichever course
reaches it first (see "Shared lessons" in .claude/skills/aws-clf-coach/SKILL.md).

- CLF-C02 (syllabus.json) is not touched: it is the beginner course and shares nothing.
- SAA-C03 (syllabus-saa.json) keeps its 180 days exactly; this script only adds "topic"
  and "part" to its days, so other courses can reuse them.
- DVA-C02, SOA-C03, DOP-C02, SAP-C02 and SCS-C03 are generated here from topic lists.

Run from the repository root:  python3 tools/syllabi.py
It writes web-app/syllabus-<c>.json and .claude/skills/aws-clf-coach/references/syllabus-<c>.json/.txt,
then prints each course's length and its shared days.
"""
import json, re, sys, os
from collections import Counter, OrderedDict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, 'web-app')
REF = os.path.join(ROOT, '.claude', 'skills', 'aws-clf-coach', 'references')

P1_EN, P1_VI = ' — part 1: concepts & guided lab', ' — phần 1: khái niệm & lab có hướng dẫn'
P2_EN, P2_VI = ' — part 2: scenarios, troubleshooting & exam traps', ' — phần 2: tình huống, xử lý sự cố & bẫy đề'
P2_LAB = ("Extend yesterday's build for a new requirement or a failure you cause on purpose, fix it, then answer 10 scenario questions on this topic",
          "Mở rộng bài lab hôm qua cho một yêu cầu mới hoặc một sự cố bạn cố tình gây ra, sửa nó, rồi làm 10 câu tình huống về chủ đề này")

# ---------------------------------------------------------------- SAA-C03 topic ids
# base title (without " — part N: …") -> topic id. Days whose title is not listed here
# (overview, reviews, scenario mastery, mocks) belong to SAA only.
SAA_IDS = OrderedDict([
 ("IAM deep dive: policy evaluation logic", 'iam-policy'),
 ("IAM roles, STS AssumeRole", 'iam-roles'),
 ("Multi-account strategy", 'multi-account'),
 ("Amazon Cognito", 'cognito'),
 ("AWS KMS deep dive", 'kms'),
 ("VPC design", 'vpc-design'),
 ("Security groups vs NACLs", 'sg-nacl'),
 ("VPC endpoints", 'vpc-endpoints'),
 ("Hybrid connectivity", 'hybrid-net'),
 ("Route 53 deep dive", 'route53'),
 ("CloudFront deep dive", 'cloudfront'),
 ("EC2 for architects", 'ec2-arch'),
 ("EC2 purchasing", 'ec2-buy'),
 ("Elastic Load Balancing deep dive", 'elb'),
 ("Auto Scaling deep dive", 'asg'),
 ("Block storage", 'ebs'),
 ("File storage", 'efs-fsx'),
 ("S3 performance", 's3-perf'),
 ("S3 storage classes", 's3-classes'),
 ("S3 security", 's3-security'),
 ("S3 replication", 's3-replication'),
 ("Hybrid storage & data transfer", 'data-transfer'),
 ("AWS Backup, cross-Region copies", 'backup'),
 ("Amazon RDS:", 'rds'),
 ("Amazon Aurora:", 'aurora'),
 ("DynamoDB design", 'dynamodb'),
 ("Caching: ElastiCache", 'elasticache'),
 ("Purpose-built databases", 'purpose-db'),
 ("Database security", 'db-security'),
 ("Amazon SQS:", 'sqs'),
 ("SNS fan-out and Amazon EventBridge", 'sns-eventbridge'),
 ("AWS Lambda deep dive", 'lambda'),
 ("Amazon API Gateway:", 'apigw'),
 ("Orchestration: Step Functions", 'stepfn'),
 ("Streaming: Kinesis", 'streaming'),
 ("Containers: ECS on EC2 vs Fargate", 'containers'),
 ("Deployment strategies", 'deploy-strategies'),
 ("Infrastructure as Code for architects", 'iac'),
 ("Analytics architectures", 'analytics'),
 ("AI/ML services for architects", 'ai-ml'),
 ("Migration: 7 Rs", 'migration'),
 ("Edge and network protection", 'waf-shield'),
 ("Threat detection", 'threat-detect'),
 ("Secrets and certificates", 'secrets-certs'),
 ("Auditing: CloudTrail", 'cloudtrail-config'),
 ("Observability: CloudWatch", 'observability'),
 ("Data protection architectures", 'data-protection'),
 ("Designing for high availability", 'ha-design'),
 ("DR in depth", 'dr-depth'),
 ("Loose coupling patterns", 'loose-coupling'),
 ("Capstone A:", 'capstone-3tier'),
 ("Caching at every layer", 'caching-layers'),
 ("Edge and hybrid compute", 'edge-hybrid'),
 ("Cost-optimized compute", 'cost-compute'),
 ("Cost-optimized storage", 'cost-storage'),
 ("Network costs", 'cost-network'),
 ("Cost-optimized databases", 'cost-db'),
 ("Cost governance", 'cost-governance'),
 ("Capstone B:", 'capstone-serverless'),
 ("Governance at scale", 'governance'),
])

# ---------------------------------------------------------------- new topics
# id: (title_en, title_vi, lab_en, lab_vi). Two days each (part 1 + part 2) unless listed in SINGLE.
NEW = {
 # --- developer (DVA-C02), some shared with DOP-C02
 'dev-sdk': ("AWS SDKs & CLI for developers: credential provider chain, profiles, retries, pagination, SigV4",
             "AWS SDK & CLI cho lập trình viên: chuỗi credential provider, profile, retry, phân trang, SigV4",
             "Write a script with the AWS SDK (boto3 or JavaScript v3) that lists S3 objects page by page using a named profile, then run it with an IAM role instead of keys",
             "Viết script bằng AWS SDK (boto3 hoặc JavaScript v3) liệt kê object S3 theo từng trang với một profile có tên, rồi chạy lại bằng IAM role thay cho access key"),
 'dev-lambda': ("Lambda development: handlers, event sources, sync vs async invocation, destinations, DLQs, environment variables",
                "Lập trình Lambda: handler, event source, gọi đồng bộ vs bất đồng bộ, destination, DLQ, biến môi trường",
                "Build a Lambda function triggered by S3 uploads, with an on-failure destination to SQS and a configuration value in an environment variable",
                "Viết hàm Lambda chạy khi có file tải lên S3, có on-failure destination tới SQS và một giá trị cấu hình trong biến môi trường"),
 'dev-ddb': ("DynamoDB for developers: API calls, conditional writes, transactions, PartiQL, TTL, Query vs Scan",
             "DynamoDB cho lập trình viên: các API, ghi có điều kiện, transaction, PartiQL, TTL, Query vs Scan",
             "Write code that does a conditional PutItem, a TransactWriteItems across two tables and a paginated Query on a GSI",
             "Viết code thực hiện PutItem có điều kiện, TransactWriteItems trên hai bảng và Query có phân trang trên một GSI"),
 'dev-s3': ("S3 for developers: SDK uploads, presigned URLs, multipart upload, CORS, S3 Object Lambda",
            "S3 cho lập trình viên: tải lên bằng SDK, presigned URL, multipart upload, CORS, S3 Object Lambda",
            "Generate a presigned PUT URL from code, upload a file with curl, then configure CORS so a browser page can upload directly",
            "Tạo presigned PUT URL bằng code, tải file lên bằng curl, rồi cấu hình CORS để trang web tải thẳng lên S3"),
 'dev-appsync': ("AppSync GraphQL and Amplify for web and mobile developers",
                 "AppSync GraphQL và Amplify cho lập trình viên web và mobile",
                 "Create an AppSync API with a DynamoDB resolver and run a query, a mutation and a subscription in the console",
                 "Tạo AppSync API với resolver DynamoDB, chạy một query, một mutation và một subscription trong console"),
 'dev-xray': ("Instrumenting code: X-Ray and OpenTelemetry (ADOT), segments, annotations, sampling, CloudWatch embedded metrics",
              "Gắn đo lường vào code: X-Ray và OpenTelemetry (ADOT), segment, annotation, sampling, CloudWatch embedded metrics",
              "Turn on tracing for a Lambda function behind API Gateway, add an annotation, and find the slowest call in the X-Ray trace map",
              "Bật tracing cho hàm Lambda sau API Gateway, thêm một annotation, và tìm lời gọi chậm nhất trên X-Ray trace map"),
 'dev-trouble': ("Troubleshooting & optimization: throttling (429), retries with exponential backoff and jitter, Lambda timeout and memory tuning, Logs Insights",
                 "Xử lý sự cố & tối ưu: throttling (429), retry với exponential backoff và jitter, chỉnh timeout và bộ nhớ Lambda, Logs Insights",
                 "Cause a throttling error on purpose, add retries with backoff, tune a Lambda function's memory with the results, and write a Logs Insights query that counts errors per minute",
                 "Cố tình gây lỗi throttling, thêm retry với backoff, chỉnh bộ nhớ Lambda theo kết quả đo, và viết truy vấn Logs Insights đếm lỗi theo phút"),
 'dev-security': ("Application security for developers: encryption in code (GenerateDataKey, Encryption SDK), validating Cognito tokens, least-privilege execution roles",
                  "Bảo mật ứng dụng cho lập trình viên: mã hoá trong code (GenerateDataKey, Encryption SDK), kiểm tra token Cognito, execution role quyền tối thiểu",
                  "Encrypt and decrypt a file with a KMS data key from code, and protect an API Gateway route with a Cognito user pool authorizer",
                  "Mã hoá và giải mã một file bằng KMS data key trong code, rồi bảo vệ một route API Gateway bằng Cognito user pool authorizer"),
 'sam-cdk': ("AWS SAM and AWS CDK: serverless templates, sam local, cdk synth and deploy",
             "AWS SAM và AWS CDK: template serverless, sam local, cdk synth và deploy",
             "Create a SAM app with sam init, test it with sam local invoke, deploy it with sam deploy --guided, then rebuild the same stack in CDK and delete both",
             "Tạo app SAM bằng sam init, thử bằng sam local invoke, deploy bằng sam deploy --guided, rồi dựng lại stack đó bằng CDK và xoá cả hai"),
 'beanstalk': ("Elastic Beanstalk for developers: environments, platforms, .ebextensions, deployment policies",
               "Elastic Beanstalk cho lập trình viên: environment, platform, .ebextensions, deployment policy",
               "⚠ Deploy a sample app to Elastic Beanstalk, switch the deployment policy to immutable, redeploy, then terminate the environment",
               "⚠ Deploy app mẫu lên Elastic Beanstalk, đổi deployment policy sang immutable, deploy lại, rồi terminate environment"),
 'cicd-build': ("Continuous integration with CodeBuild: buildspec.yml, artifacts, caching, environment variables, test reports, Git sources",
                "Tích hợp liên tục với CodeBuild: buildspec.yml, artifact, cache, biến môi trường, báo cáo test, nguồn Git",
                "Create a CodeBuild project from a GitHub repository with a buildspec that runs unit tests and publishes a test report",
                "Tạo project CodeBuild từ một repo GitHub với buildspec chạy unit test và xuất báo cáo test"),
 'cicd-deploy': ("CodeDeploy: appspec, lifecycle hooks, EC2/on-premises, Lambda and ECS deployments, automatic rollback",
                 "CodeDeploy: appspec, lifecycle hook, triển khai cho EC2/on-premises, Lambda và ECS, tự động rollback",
                 "Deploy a new Lambda version with CodeDeploy using Canary10Percent5Minutes and a CloudWatch alarm that rolls back automatically",
                 "Triển khai phiên bản Lambda mới bằng CodeDeploy với Canary10Percent5Minutes và một CloudWatch alarm để tự rollback"),
 'cicd-pipeline': ("CodePipeline: stages, actions, manual approvals, artifacts, triggers",
                   "CodePipeline: stage, action, phê duyệt thủ công, artifact, trigger",
                   "Build a pipeline GitHub → CodeBuild → manual approval → deploy, push a commit and follow it through every stage",
                   "Dựng pipeline GitHub → CodeBuild → phê duyệt thủ công → deploy, đẩy một commit và theo dõi nó qua từng stage"),
 # --- CloudOps (SOA-C03), some shared with DOP-C02, SAP-C02, SCS-C03
 'ssm': ("AWS Systems Manager: Session Manager, Run Command, Patch Manager, State Manager, Automation runbooks",
         "AWS Systems Manager: Session Manager, Run Command, Patch Manager, State Manager, runbook Automation",
         "Connect to an instance with Session Manager (no SSH key, no open port), run a command on a tag group with Run Command, then patch it with a Patch Manager baseline",
         "Kết nối vào instance bằng Session Manager (không SSH key, không mở port), chạy lệnh trên một nhóm theo tag bằng Run Command, rồi vá bằng baseline của Patch Manager"),
 'cw-ops': ("CloudWatch for operations: the CloudWatch agent, custom metrics, dashboards, anomaly detection, metric filters, log subscriptions",
            "CloudWatch cho vận hành: CloudWatch agent, custom metric, dashboard, anomaly detection, metric filter, log subscription",
            "Install the CloudWatch agent to send memory and disk metrics, alarm when disk use passes 80%, and build a dashboard for the instance",
            "Cài CloudWatch agent để gửi metric bộ nhớ và ổ đĩa, đặt alarm khi ổ đĩa dùng quá 80%, và dựng dashboard cho instance"),
 'remediation': ("Automated remediation: EventBridge rules, AWS Config remediation with SSM Automation, AWS Health events",
                 "Tự động khắc phục: rule EventBridge, Config remediation bằng SSM Automation, sự kiện AWS Health",
                 "Create an AWS Config rule for security groups that allow SSH from anywhere and fix them automatically with an SSM Automation document",
                 "Tạo rule AWS Config cho security group mở SSH từ mọi nơi và tự sửa bằng một tài liệu SSM Automation"),
 'ec2-ops': ("EC2 operations: AMIs, EC2 Image Builder, launch templates, status checks, automatic recovery, boot and connectivity troubleshooting",
             "Vận hành EC2: AMI, EC2 Image Builder, launch template, status check, tự phục hồi, xử lý lỗi khởi động và kết nối",
             "Build a golden AMI with an EC2 Image Builder pipeline, use it in a launch template, and read the status checks of an instance you stop and start",
             "Tạo golden AMI bằng pipeline EC2 Image Builder, dùng nó trong launch template, và đọc status check của một instance bạn dừng rồi bật lại"),
 'perf-tune': ("Performance optimization: EBS performance and burst, RDS Performance Insights, Compute Optimizer, S3 request performance",
               "Tối ưu hiệu năng: hiệu năng và burst của EBS, RDS Performance Insights, Compute Optimizer, hiệu năng request S3",
               "⚠ Turn on RDS Performance Insights, run a slow query and find it there, then read the Compute Optimizer findings for your account",
               "⚠ Bật RDS Performance Insights, chạy một truy vấn chậm và tìm thấy nó, rồi đọc khuyến nghị của Compute Optimizer cho tài khoản"),
 'hybrid-dns': ("Route 53 Resolver: inbound and outbound endpoints, forwarding rules, private hosted zones, DNS Firewall",
                "Route 53 Resolver: inbound và outbound endpoint, forwarding rule, private hosted zone, DNS Firewall",
                "⚠ Create a private hosted zone and an outbound Resolver endpoint with a forwarding rule, test name resolution with dig, then delete the endpoint",
                "⚠ Tạo private hosted zone và một outbound Resolver endpoint có forwarding rule, kiểm tra phân giải tên bằng dig, rồi xoá endpoint"),
 'net-trouble': ("Network troubleshooting: VPC Reachability Analyzer, Flow Logs queries, NAT and route problems, CloudFront errors",
                 "Xử lý sự cố mạng: VPC Reachability Analyzer, truy vấn Flow Logs, lỗi NAT và route, lỗi CloudFront",
                 "Break a route on purpose, find the cause with Reachability Analyzer, then query VPC Flow Logs with Logs Insights for rejected traffic",
                 "Cố tình làm hỏng một route, tìm nguyên nhân bằng Reachability Analyzer, rồi truy vấn VPC Flow Logs bằng Logs Insights để tìm traffic bị chặn"),
 'cfn-ops': ("CloudFormation operations: change sets, stack policies, termination protection, cfn-init and cfn-signal, fixing failed stacks",
             "Vận hành CloudFormation: change set, stack policy, termination protection, cfn-init và cfn-signal, xử lý stack lỗi",
             "Update a stack through a change set, protect its database with a stack policy, and fix a stack stuck in UPDATE_ROLLBACK_FAILED",
             "Cập nhật stack qua change set, bảo vệ database bằng stack policy, và xử lý một stack bị kẹt ở UPDATE_ROLLBACK_FAILED"),
 'container-ops': ("Operating containers: ECS service auto scaling, Container Insights, EKS basics for operators, ECR lifecycle policies",
                   "Vận hành container: auto scaling cho ECS service, Container Insights, EKS cơ bản cho người vận hành, lifecycle policy của ECR",
                   "⚠ Run an ECS service on Fargate, add target-tracking scaling and Container Insights, add an ECR lifecycle policy, then delete the service",
                   "⚠ Chạy một ECS service trên Fargate, thêm target-tracking scaling và Container Insights, thêm lifecycle policy cho ECR, rồi xoá service"),
 'ops-gov': ("Operational governance: Trusted Advisor, AWS Health Dashboard, Service Quotas, tag policies, AWS Organizations for operators",
             "Quản trị vận hành: Trusted Advisor, AWS Health Dashboard, Service Quotas, tag policy, AWS Organizations cho người vận hành",
             "Read three Trusted Advisor checks for your account, set a Service Quotas alarm, and enforce a cost-center tag with a tag policy",
             "Đọc ba mục kiểm tra Trusted Advisor của tài khoản, đặt alarm cho Service Quotas, và bắt buộc tag cost-center bằng tag policy"),
 'ops-security': ("Security operations: IAM credential reports, IAM Access Analyzer, Amazon Inspector, Security Hub findings, encryption by default",
                  "Vận hành bảo mật: IAM credential report, IAM Access Analyzer, Amazon Inspector, finding của Security Hub, mã hoá mặc định",
                  "Generate an IAM credential report, run IAM Access Analyzer on your S3 buckets, and turn on EBS encryption by default in one Region",
                  "Tạo IAM credential report, chạy IAM Access Analyzer cho các bucket S3, và bật mã hoá EBS mặc định ở một Region"),
 # --- DevOps (DOP-C02)
 'pipeline-adv': ("Advanced pipelines: multi-account and multi-Region CodePipeline, cross-account roles, artifact encryption",
                  "Pipeline nâng cao: CodePipeline nhiều tài khoản và nhiều Region, role chéo tài khoản, mã hoá artifact",
                  "Extend a pipeline to deploy into a second account with a cross-account role and a customer managed KMS key for artifacts",
                  "Mở rộng pipeline để deploy sang tài khoản thứ hai bằng role chéo tài khoản và KMS key do bạn quản lý cho artifact"),
 'pipeline-test': ("Testing and quality gates: unit, integration and load tests in CodeBuild, test reports, image scanning, approval rules",
                   "Kiểm thử và cổng chất lượng: unit, integration và load test trong CodeBuild, báo cáo test, quét image, quy tắc phê duyệt",
                   "Add an integration-test stage and an Amazon Inspector container image scan gate to your pipeline, and make a failing test stop the release",
                   "Thêm stage integration test và cổng quét image bằng Amazon Inspector vào pipeline, và cho một test lỗi chặn bản phát hành"),
 'cfn-adv': ("Advanced CloudFormation: nested stacks, custom resources, macros, modules, cfn-lint and cfn-guard, Hooks",
             "CloudFormation nâng cao: nested stack, custom resource, macro, module, cfn-lint và cfn-guard, Hooks",
             "Write a Lambda-backed custom resource and a cfn-guard rule, and run cfn-lint and cfn-guard in a CodeBuild step",
             "Viết một custom resource chạy bằng Lambda và một rule cfn-guard, rồi chạy cfn-lint và cfn-guard trong một bước CodeBuild"),
 'cdk-pipelines': ("CDK at scale: constructs, CDK Pipelines, testing infrastructure code",
                   "CDK quy mô lớn: construct, CDK Pipelines, kiểm thử code hạ tầng",
                   "Build a CDK Pipeline that deploys one stack to two stages with a manual approval between them, plus one assertion test",
                   "Dựng CDK Pipeline deploy một stack qua hai stage có bước phê duyệt ở giữa, kèm một assertion test"),
 'appconfig': ("Configuration management: AppConfig feature flags, Parameter Store hierarchies, State Manager associations",
               "Quản lý cấu hình: feature flag với AppConfig, phân cấp Parameter Store, association của State Manager",
               "Ship a feature flag with AppConfig and roll it out gradually with a deployment strategy that rolls back on an alarm",
               "Phát hành một feature flag bằng AppConfig và bật dần theo deployment strategy có rollback khi alarm kêu"),
 'container-cicd': ("Container CI/CD: ECR, ECS blue/green with CodeDeploy, EKS deployments, image scanning",
                    "CI/CD cho container: ECR, ECS blue/green với CodeDeploy, triển khai EKS, quét image",
                    "⚠ Deploy an ECS service with CodeDeploy blue/green, test traffic shifting with a test listener, then delete everything",
                    "⚠ Triển khai ECS service bằng CodeDeploy blue/green, thử chuyển traffic qua test listener, rồi xoá hết"),
 'multi-region': ("Multi-Region resilience: Route 53 Application Recovery Controller, DynamoDB global tables, Aurora Global Database, failover runbooks",
                  "Khả năng chống chịu nhiều Region: Route 53 Application Recovery Controller, DynamoDB global table, Aurora Global Database, runbook failover",
                  "Set up Route 53 failover records between two Regions, then practise a failover and a failback with a written runbook",
                  "Cấu hình bản ghi failover Route 53 giữa hai Region, rồi tập failover và failback theo một runbook viết sẵn"),
 'mon-scale': ("Monitoring at scale: CloudWatch cross-account observability, Synthetics canaries, RUM, log aggregation with OpenSearch and Firehose",
               "Giám sát quy mô lớn: CloudWatch cross-account observability, Synthetics canary, RUM, gom log bằng OpenSearch và Firehose",
               "Create a Synthetics canary for your API and share its metrics and logs to a monitoring account",
               "Tạo Synthetics canary cho API và chia sẻ metric, log của nó sang một tài khoản giám sát"),
 'incident': ("Incident and event response: EventBridge + Lambda + SSM Automation, Incident Manager, AWS Health events, auto-rollback",
              "Ứng phó sự cố và sự kiện: EventBridge + Lambda + SSM Automation, Incident Manager, sự kiện AWS Health, tự rollback",
              "Wire a CloudWatch alarm to an SSM Automation runbook that restarts a service, trigger the alarm, and read the execution history",
              "Nối một CloudWatch alarm với runbook SSM Automation khởi động lại service, kích hoạt alarm, và đọc lịch sử chạy"),
 'compliance-auto': ("Compliance automation: Config conformance packs, Security Hub automation rules, Audit Manager, Control Tower controls",
                     "Tự động hoá tuân thủ: conformance pack của Config, automation rule của Security Hub, Audit Manager, control của Control Tower",
                     "Deploy a Config conformance pack and add a Security Hub automation rule that suppresses one accepted finding with a note",
                     "Triển khai một conformance pack của Config và thêm automation rule của Security Hub để bỏ qua một finding đã chấp nhận, có ghi chú"),
 'pipeline-sec': ("Security in the pipeline: least-privilege pipeline roles, secrets in builds, code signing with AWS Signer, SBOMs and scanning",
                  "Bảo mật trong pipeline: role pipeline quyền tối thiểu, secret trong build, ký code bằng AWS Signer, SBOM và quét lỗ hổng",
                  "Move a hard-coded secret out of a buildspec into Secrets Manager, and sign a Lambda package with AWS Signer before it deploys",
                  "Chuyển một secret viết cứng trong buildspec sang Secrets Manager, và ký gói Lambda bằng AWS Signer trước khi deploy"),
 # --- Solutions Architect Professional (SAP-C02)
 'net-scale': ("Multi-account networking: Transit Gateway hub-and-spoke, centralized egress and inspection, shared VPCs with RAM, VPC IPAM",
               "Mạng nhiều tài khoản: Transit Gateway hub-and-spoke, egress và kiểm tra tập trung, shared VPC qua RAM, VPC IPAM",
               "⚠ Connect two VPCs in two accounts through a Transit Gateway with a shared egress VPC, test the routes, then delete the attachments",
               "⚠ Nối hai VPC ở hai tài khoản qua Transit Gateway với một VPC egress dùng chung, kiểm tra route, rồi xoá các attachment"),
 'dx-adv': ("Direct Connect at scale: Direct Connect gateway, LAGs, resiliency models, MACsec, VPN as a backup",
            "Direct Connect quy mô lớn: Direct Connect gateway, LAG, các mô hình resiliency, MACsec, VPN làm dự phòng",
            "Design (no build) the maximum-resiliency Direct Connect setup for two Regions with a VPN backup, and estimate its monthly cost from the pricing page",
            "Thiết kế (không dựng) mô hình Direct Connect resiliency cao nhất cho hai Region kèm VPN dự phòng, và ước tính chi phí tháng từ trang giá"),
 'identity-scale': ("Identity at scale: IAM Identity Center with an external IdP, permission sets, ABAC with session tags, cross-account access patterns",
                    "Danh tính quy mô lớn: IAM Identity Center với IdP bên ngoài, permission set, ABAC với session tag, các mẫu truy cập chéo tài khoản",
                    "Create two permission sets in IAM Identity Center and an ABAC policy that only allows access to resources with the user's project tag",
                    "Tạo hai permission set trong IAM Identity Center và một policy ABAC chỉ cho truy cập tài nguyên có tag project của người dùng"),
 'org-cost': ("Organization cost strategy: consolidated billing, sharing Reserved Instances and Savings Plans, chargeback with cost categories and tags",
              "Chiến lược chi phí cho tổ chức: consolidated billing, chia sẻ Reserved Instance và Savings Plans, phân bổ chi phí bằng cost category và tag",
              "Create cost categories by team, a budget per account with an alert, and a Cost Explorer report grouped by cost category",
              "Tạo cost category theo nhóm, một budget cho mỗi tài khoản có cảnh báo, và báo cáo Cost Explorer nhóm theo cost category"),
 'new-events': ("New solutions at scale: event-driven architectures, service quotas, fan-out, idempotency and ordering",
                "Giải pháp mới quy mô lớn: kiến trúc hướng sự kiện, service quota, fan-out, idempotency và thứ tự",
                "Design an order system that handles 10× peak traffic with EventBridge, SQS and Lambda; list every quota it depends on and how you raise it",
                "Thiết kế hệ thống đặt hàng chịu được traffic gấp 10 lần đỉnh bằng EventBridge, SQS và Lambda; liệt kê mọi quota nó phụ thuộc và cách tăng"),
 'new-data': ("Data platforms for new solutions: S3 data lakes with Lake Formation, streaming ingestion, Redshift, OpenSearch",
              "Nền tảng dữ liệu cho giải pháp mới: data lake trên S3 với Lake Formation, nạp dữ liệu streaming, Redshift, OpenSearch",
              "Land a stream into S3 with Data Firehose, catalog it with a Glue crawler, grant one column to a user with Lake Formation, and query it with Athena",
              "Đưa một luồng dữ liệu vào S3 bằng Data Firehose, lập catalog bằng Glue crawler, cấp quyền một cột cho người dùng bằng Lake Formation, và truy vấn bằng Athena"),
 'new-security': ("Security for new solutions: account-level isolation, encryption strategy, secrets, network segmentation",
                  "Bảo mật cho giải pháp mới: tách biệt theo tài khoản, chiến lược mã hoá, secret, phân vùng mạng",
                  "Write the security design (accounts, keys, secrets, network zones) for a payments workload and check it against the Well-Architected Security pillar",
                  "Viết thiết kế bảo mật (tài khoản, key, secret, vùng mạng) cho một workload thanh toán và đối chiếu với trụ cột Security của Well-Architected"),
 'new-bc': ("Business continuity for new solutions: RTO/RPO-driven design, AWS Elastic Disaster Recovery, multi-Region data stores",
            "Liên tục kinh doanh cho giải pháp mới: thiết kế theo RTO/RPO, AWS Elastic Disaster Recovery, kho dữ liệu nhiều Region",
            "Pick a DR strategy for three workloads with different RTO/RPO targets and estimate the monthly standby cost of each",
            "Chọn chiến lược DR cho ba workload có RTO/RPO khác nhau và ước tính chi phí dự phòng hằng tháng của từng cái"),
 'improve-ops': ("Continuous improvement of operations: observability gaps, deployment safety, automating manual work",
                 "Cải tiến liên tục vận hành: lỗ hổng giám sát, triển khai an toàn, tự động hoá việc làm tay",
                 "Review an existing workload with the Well-Architected Tool, record three high-risk issues and turn one into an automated fix",
                 "Đánh giá một workload có sẵn bằng Well-Architected Tool, ghi ba vấn đề rủi ro cao và biến một vấn đề thành bản sửa tự động"),
 'improve-cost-perf': ("Improving existing solutions: performance bottlenecks, right-sizing, purchase options, storage tiering at scale",
                       "Cải tiến giải pháp có sẵn: điểm nghẽn hiệu năng, chọn cỡ hợp lý, phương án mua, phân tầng lưu trữ quy mô lớn",
                       "Use Compute Optimizer, Cost Explorer rightsizing and S3 Storage Lens to write a savings plan for an account, with numbers",
                       "Dùng Compute Optimizer, gợi ý rightsizing của Cost Explorer và S3 Storage Lens để viết kế hoạch tiết kiệm cho một tài khoản, có số liệu"),
 'improve-reliability': ("Improving reliability and security of existing workloads: removing single points of failure, patching at scale, fixing findings",
                         "Cải tiến độ tin cậy và bảo mật cho workload có sẵn: bỏ điểm lỗi đơn, vá quy mô lớn, xử lý finding",
                         "Find the single points of failure in a given architecture diagram and redesign it; run AWS Resilience Hub on one app if you can",
                         "Tìm các điểm lỗi đơn trong một sơ đồ kiến trúc cho sẵn và thiết kế lại; nếu được, chạy AWS Resilience Hub cho một ứng dụng"),
 'mig-assess': ("Migration assessment and planning: Migration Evaluator, Application Discovery Service, portfolio analysis, wave planning, landing zones",
                "Đánh giá và lập kế hoạch migration: Migration Evaluator, Application Discovery Service, phân tích danh mục, lập wave, landing zone",
                "Take a list of 12 applications, pick one of the 7 Rs for each with a reason, and group them into three migration waves",
                "Lấy danh sách 12 ứng dụng, chọn một trong 7 R cho từng cái kèm lý do, và chia thành ba wave migration"),
 'mig-data': ("Large-scale data migration: DMS with change data capture, Snowball Edge, DataSync, Transfer Family, cutover planning",
              "Migration dữ liệu quy mô lớn: DMS với change data capture, Snowball Edge, DataSync, Transfer Family, kế hoạch cutover",
              "⚠ Replicate a small MySQL database to Aurora with DMS full load + CDC, change a row on the source, check it arrives, then delete the replication instance",
              "⚠ Sao chép một database MySQL nhỏ sang Aurora bằng DMS full load + CDC, sửa một dòng ở nguồn, kiểm tra nó sang tới đích, rồi xoá replication instance"),
 'modernize': ("Modernization: re-platforming to containers, refactoring to serverless, the strangler fig pattern, purpose-built databases",
               "Hiện đại hoá: chuyển sang container, refactor sang serverless, mẫu strangler fig, database chuyên dụng",
               "Plan the strangler fig migration of a monolith: which route moves first behind an ALB or API Gateway, and how you roll back",
               "Lập kế hoạch strangler fig cho một ứng dụng monolith: route nào chuyển trước sau ALB hoặc API Gateway, và rollback thế nào"),
 # --- Security Specialty (SCS-C03)
 'ir-playbooks': ("Incident response playbooks: compromised EC2 instance, leaked access keys, exposed S3 data; isolation and forensics",
                  "Playbook ứng phó sự cố: EC2 bị chiếm quyền, access key bị lộ, dữ liệu S3 bị công khai; cô lập và điều tra",
                  "Practise isolating an instance: swap in a no-traffic security group, snapshot its EBS volume, tag it for forensics, and disable a test access key",
                  "Tập cô lập một instance: đổi sang security group chặn mọi traffic, snapshot ổ EBS, gắn tag điều tra, và vô hiệu hoá một access key thử"),
 'detect-scale': ("Detection at scale: GuardDuty across an organization, delegated administrator, Security Lake, Detective investigations",
                  "Phát hiện quy mô lớn: GuardDuty cho cả organization, delegated administrator, Security Lake, điều tra bằng Detective",
                  "Turn on GuardDuty with sample findings, make one account the delegated administrator, and trace a sample finding in Detective",
                  "Bật GuardDuty và tạo sample finding, đặt một tài khoản làm delegated administrator, và lần theo một finding mẫu trong Detective"),
 'log-arch': ("Security logging architecture: a log archive account, CloudTrail Lake, S3 Object Lock for logs, Athena queries",
              "Kiến trúc log bảo mật: tài khoản log archive, CloudTrail Lake, S3 Object Lock cho log, truy vấn bằng Athena",
              "Send CloudTrail to a bucket with Object Lock in another account, then find every ConsoleLogin without MFA with an Athena or CloudTrail Lake query",
              "Gửi CloudTrail vào bucket có Object Lock ở tài khoản khác, rồi tìm mọi ConsoleLogin không có MFA bằng truy vấn Athena hoặc CloudTrail Lake"),
 'net-sec': ("Network security deep dive: Network Firewall rules, Route 53 Resolver DNS Firewall, Verified Access, VPC Lattice auth policies",
             "Bảo mật mạng chuyên sâu: rule Network Firewall, Route 53 Resolver DNS Firewall, Verified Access, auth policy của VPC Lattice",
             "⚠ Block a test domain with DNS Firewall and an outbound domain with a Network Firewall rule, prove both from an instance, then delete the firewall",
             "⚠ Chặn một domain thử bằng DNS Firewall và một domain đi ra bằng rule Network Firewall, kiểm chứng từ một instance, rồi xoá firewall"),
 'compute-sec': ("Compute and container security: EC2 hardening, IMDSv2, Inspector, patching, GuardDuty Runtime Monitoring, ECR scanning",
                 "Bảo mật compute và container: gia cố EC2, IMDSv2, Inspector, vá lỗi, GuardDuty Runtime Monitoring, quét ECR",
                 "Require IMDSv2 on an instance, turn on Amazon Inspector for EC2 and ECR, and read the top finding with its fix",
                 "Bắt buộc IMDSv2 cho một instance, bật Amazon Inspector cho EC2 và ECR, và đọc finding nghiêm trọng nhất cùng cách sửa"),
 'iam-adv': ("IAM advanced: condition keys, ABAC, session policies, IAM Access Analyzer policy checks and unused access, Verified Permissions",
             "IAM nâng cao: condition key, ABAC, session policy, kiểm tra policy và quyền không dùng bằng IAM Access Analyzer, Verified Permissions",
             "Write a policy with aws:SourceIp, aws:PrincipalTag and aws:MultiFactorAuthPresent conditions, validate it with Access Analyzer, and test it with the policy simulator",
             "Viết policy có điều kiện aws:SourceIp, aws:PrincipalTag và aws:MultiFactorAuthPresent, kiểm tra bằng Access Analyzer, và thử bằng policy simulator"),
 'kms-adv': ("KMS and CloudHSM advanced: grants, cross-account keys, rotation, imported key material, external key stores, multi-Region keys",
             "KMS và CloudHSM nâng cao: grant, key chéo tài khoản, xoay vòng key, key material nhập từ ngoài, external key store, multi-Region key",
             "Share a KMS key with a second account through its key policy, use it there with a grant, and turn on automatic rotation",
             "Chia sẻ một KMS key cho tài khoản thứ hai qua key policy, dùng nó ở đó bằng grant, và bật xoay vòng tự động"),
 'gov-sec': ("Security governance: SCPs and resource control policies (RCPs), declarative policies, Control Tower controls, Audit Manager, AWS Artifact",
             "Quản trị bảo mật: SCP và resource control policy (RCP), declarative policy, control của Control Tower, Audit Manager, AWS Artifact",
             "Write an RCP that blocks access to your S3 buckets from outside the organization, test it, and download one compliance report from AWS Artifact",
             "Viết một RCP chặn truy cập bucket S3 từ ngoài organization, kiểm tra nó, và tải một báo cáo tuân thủ từ AWS Artifact"),
}
SINGLE = {'governance'}   # SAA's one-day topic

# ---------------------------------------------------------------- courses
COURSES = OrderedDict()
COURSES['dva'] = dict(code='DVA-C02', name='AWS Certified Developer – Associate', q=65, mins=130, pass_=720,
  domains=OrderedDict([('dva-dev', ('Development with AWS Services', 'Phát triển với dịch vụ AWS', 32)),
                       ('dva-sec', ('Security', 'Bảo mật', 26)),
                       ('dva-deploy', ('Deployment', 'Triển khai', 24)),
                       ('dva-trouble', ('Troubleshooting and Optimization', 'Xử lý sự cố và tối ưu', 18))]),
  overview=("DVA-C02 exam guide, question style & the developer's toolbox (CLI, SDKs, IAM Identity Center)",
            "Đề cương DVA-C02, dạng câu hỏi & bộ công cụ của lập trình viên (CLI, SDK, IAM Identity Center)",
            "Install AWS CLI v2, sign in with aws configure sso, and run aws sts get-caller-identity; no access keys on your laptop",
            "Cài AWS CLI v2, đăng nhập bằng aws configure sso, và chạy aws sts get-caller-identity; không để access key trên máy"),
  plan=[('dev-sdk','dva-dev'),('iam-roles','dva-sec'),('cognito','dva-sec'),('kms','dva-sec'),('dev-security','dva-sec'),('secrets-certs','dva-sec'),
        ('dev-lambda','dva-dev'),('lambda','dva-dev'),('apigw','dva-dev'),('dev-ddb','dva-dev'),('dynamodb','dva-dev'),('dev-s3','dva-dev'),
        ('sqs','dva-dev'),('sns-eventbridge','dva-dev'),('stepfn','dva-dev'),('streaming','dva-dev'),('elasticache','dva-dev'),('dev-appsync','dva-dev'),
        ('containers','dva-deploy'),('sam-cdk','dva-deploy'),('iac','dva-deploy'),('beanstalk','dva-deploy'),('cicd-build','dva-deploy'),
        ('cicd-deploy','dva-deploy'),('cicd-pipeline','dva-deploy'),('deploy-strategies','dva-deploy'),
        ('observability','dva-trouble'),('dev-xray','dva-trouble'),('dev-trouble','dva-trouble')])
COURSES['soa'] = dict(code='SOA-C03', name='AWS Certified CloudOps Engineer – Associate', q=65, mins=130, pass_=720,
  domains=OrderedDict([('soa-mon', ('Monitoring, Logging, Analysis, Remediation & Performance', 'Giám sát, log, phân tích, khắc phục & hiệu năng', 22)),
                       ('soa-rel', ('Reliability and Business Continuity', 'Độ tin cậy và liên tục kinh doanh', 22)),
                       ('soa-deploy', ('Deployment, Provisioning and Automation', 'Triển khai, cấp phát và tự động hoá', 22)),
                       ('soa-sec', ('Security and Compliance', 'Bảo mật và tuân thủ', 16)),
                       ('soa-net', ('Networking and Content Delivery', 'Mạng và phân phối nội dung', 18))]),
  overview=("SOA-C03 (CloudOps Engineer) exam guide, question style & an operator's daily checklist",
            "Đề cương SOA-C03 (CloudOps Engineer), dạng câu hỏi & checklist hằng ngày của người vận hành",
            "Write your own one-page operations checklist (alarms, backups, patching, costs) for a two-tier app, then set an AWS Budgets alert",
            "Tự viết checklist vận hành một trang (alarm, backup, vá lỗi, chi phí) cho ứng dụng hai tầng, rồi đặt cảnh báo AWS Budgets"),
  plan=[('cw-ops','soa-mon'),('observability','soa-mon'),('cloudtrail-config','soa-mon'),('remediation','soa-mon'),('ebs','soa-mon'),('perf-tune','soa-mon'),
        ('ec2-ops','soa-rel'),('elb','soa-rel'),('asg','soa-rel'),('rds','soa-rel'),('backup','soa-rel'),('s3-replication','soa-rel'),('efs-fsx','soa-rel'),
        ('ssm','soa-deploy'),('iac','soa-deploy'),('cfn-ops','soa-deploy'),('container-ops','soa-deploy'),('deploy-strategies','soa-deploy'),('ops-gov','soa-deploy'),
        ('ops-security','soa-sec'),('sg-nacl','soa-sec'),('kms','soa-sec'),('secrets-certs','soa-sec'),
        ('vpc-design','soa-net'),('vpc-endpoints','soa-net'),('hybrid-net','soa-net'),('route53','soa-net'),('hybrid-dns','soa-net'),('cloudfront','soa-net'),('net-trouble','soa-net')])
COURSES['dop'] = dict(code='DOP-C02', name='AWS Certified DevOps Engineer – Professional', q=75, mins=180, pass_=750,
  domains=OrderedDict([('dop-sdlc', ('SDLC Automation', 'Tự động hoá SDLC', 22)),
                       ('dop-iac', ('Configuration Management and IaC', 'Quản lý cấu hình và IaC', 17)),
                       ('dop-res', ('Resilient Cloud Solutions', 'Giải pháp cloud bền vững', 15)),
                       ('dop-mon', ('Monitoring and Logging', 'Giám sát và log', 15)),
                       ('dop-inc', ('Incident and Event Response', 'Ứng phó sự cố và sự kiện', 14)),
                       ('dop-sec', ('Security and Compliance', 'Bảo mật và tuân thủ', 17))]),
  overview=("DOP-C02 exam guide: long scenarios, eliminating options & time management (75 questions, 180 minutes)",
            "Đề cương DOP-C02: câu tình huống dài, loại trừ đáp án & chia thời gian (75 câu, 180 phút)",
            "Draw the release path of one of your own apps from commit to production and mark each manual step you will automate in this course",
            "Vẽ đường đi phát hành của một ứng dụng của bạn từ commit đến production và đánh dấu từng bước làm tay sẽ tự động hoá trong khoá này"),
  plan=[('cicd-build','dop-sdlc'),('cicd-deploy','dop-sdlc'),('cicd-pipeline','dop-sdlc'),('pipeline-adv','dop-sdlc'),('pipeline-test','dop-sdlc'),
        ('deploy-strategies','dop-sdlc'),('container-cicd','dop-sdlc'),
        ('iac','dop-iac'),('cfn-ops','dop-iac'),('cfn-adv','dop-iac'),('sam-cdk','dop-iac'),('cdk-pipelines','dop-iac'),('appconfig','dop-iac'),('ssm','dop-iac'),('multi-account','dop-iac'),
        ('ha-design','dop-res'),('asg','dop-res'),('dr-depth','dop-res'),('multi-region','dop-res'),
        ('observability','dop-mon'),('cw-ops','dop-mon'),('mon-scale','dop-mon'),
        ('sns-eventbridge','dop-inc'),('incident','dop-inc'),('remediation','dop-inc'),
        ('iam-roles','dop-sec'),('secrets-certs','dop-sec'),('cloudtrail-config','dop-sec'),('compliance-auto','dop-sec'),('pipeline-sec','dop-sec')])
COURSES['sap'] = dict(code='SAP-C02', name='AWS Certified Solutions Architect – Professional', q=75, mins=180, pass_=750,
  domains=OrderedDict([('sap-org', ('Design Solutions for Organizational Complexity', 'Thiết kế cho tổ chức phức tạp', 26)),
                       ('sap-new', ('Design for New Solutions', 'Thiết kế giải pháp mới', 29)),
                       ('sap-imp', ('Continuous Improvement for Existing Solutions', 'Cải tiến liên tục giải pháp có sẵn', 25)),
                       ('sap-mig', ('Accelerate Workload Migration and Modernization', 'Đẩy nhanh migration và hiện đại hoá', 20))]),
  overview=("SAP-C02 exam guide: long scenarios, eliminating options & time management (75 questions, 180 minutes)",
            "Đề cương SAP-C02: câu tình huống dài, loại trừ đáp án & chia thời gian (75 câu, 180 phút)",
            "Answer 5 long professional-level scenarios against the clock and write down, for each, the one requirement that decided it",
            "Làm 5 câu tình huống dài mức professional có bấm giờ và ghi lại, cho từng câu, yêu cầu quyết định đáp án"),
  plan=[('multi-account','sap-org'),('governance','sap-org'),('identity-scale','sap-org'),('net-scale','sap-org'),('hybrid-net','sap-org'),('dx-adv','sap-org'),
        ('hybrid-dns','sap-org'),('org-cost','sap-org'),
        ('new-events','sap-new'),('new-data','sap-new'),('new-security','sap-new'),('new-bc','sap-new'),('aurora','sap-new'),('dynamodb','sap-new'),('cloudfront','sap-new'),('dr-depth','sap-new'),
        ('improve-ops','sap-imp'),('improve-cost-perf','sap-imp'),('improve-reliability','sap-imp'),('cost-governance','sap-imp'),
        ('mig-assess','sap-mig'),('migration','sap-mig'),('mig-data','sap-mig'),('data-transfer','sap-mig'),('modernize','sap-mig')])
COURSES['scs'] = dict(code='SCS-C03', name='AWS Certified Security – Specialty', q=65, mins=170, pass_=750,
  domains=OrderedDict([('scs-det', ('Detection', 'Phát hiện', 16)),
                       ('scs-inc', ('Incident Response', 'Ứng phó sự cố', 14)),
                       ('scs-infra', ('Infrastructure Security', 'Bảo mật hạ tầng', 18)),
                       ('scs-iam', ('Identity and Access Management', 'Quản lý danh tính và truy cập', 20)),
                       ('scs-data', ('Data Protection', 'Bảo vệ dữ liệu', 18)),
                       ('scs-gov', ('Security Foundations and Governance', 'Nền tảng bảo mật và quản trị', 14))]),
  overview=("SCS-C03 exam guide, question style & a security engineer's threat model",
            "Đề cương SCS-C03, dạng câu hỏi & mô hình mối đe doạ của kỹ sư bảo mật",
            "Write a one-page threat model (STRIDE) for a web app on AWS and list the AWS service that answers each threat",
            "Viết mô hình mối đe doạ một trang (STRIDE) cho một web app trên AWS và ghi dịch vụ AWS xử lý từng mối đe doạ"),
  plan=[('threat-detect','scs-det'),('detect-scale','scs-det'),('log-arch','scs-det'),('cloudtrail-config','scs-det'),
        ('ir-playbooks','scs-inc'),('remediation','scs-inc'),
        ('sg-nacl','scs-infra'),('vpc-endpoints','scs-infra'),('net-sec','scs-infra'),('waf-shield','scs-infra'),('compute-sec','scs-infra'),
        ('iam-policy','scs-iam'),('iam-roles','scs-iam'),('iam-adv','scs-iam'),('cognito','scs-iam'),
        ('kms','scs-data'),('kms-adv','scs-data'),('s3-security','scs-data'),('db-security','scs-data'),('secrets-certs','scs-data'),('data-protection','scs-data'),
        ('multi-account','scs-gov'),('governance','scs-gov'),('gov-sec','scs-gov'),('compliance-auto','scs-gov')])


def week_review(w):
    return {"domain": "review", "title": {"en": f"Week {w} review + 15-question scenario quiz", "vi": f"Ôn tập tuần {w} + quiz 15 câu tình huống"},
            "lab": {"en": "Delete everything you built this week (check ⚠ resources first), then redo the hardest step from memory",
                    "vi": "Xoá mọi thứ đã dựng trong tuần (kiểm tra tài nguyên ⚠ trước), rồi làm lại bước khó nhất theo trí nhớ"}}


def day(dom, te, tv, le, lv, topic=None, part=None):
    d = {"domain": dom, "title": {"en": te, "vi": tv}, "lab": {"en": le, "vi": lv}}
    if topic: d["topic"], d["part"] = topic, part
    return d


def main():
    saa = json.load(open(os.path.join(WEB, 'syllabus-saa.json')))
    # 1. topic ids on SAA days (titles unchanged)
    saa_topic = {}   # topic id -> [(part, title, lab)]
    for d in saa:
        d.pop('topic', None); d.pop('part', None)
        en = d['title']['en']
        m = re.match(r'^(.*?)( — part ([12]):.*)?$', en)
        base, part = m.group(1), int(m.group(3)) if m.group(3) else 1
        tid = next((v for k, v in SAA_IDS.items() if base.startswith(k)), None)
        if tid:
            d['topic'], d['part'] = tid, part
            saa_topic.setdefault(tid, []).append(d)
    missing = [k for k, v in SAA_IDS.items() if v not in saa_topic]
    assert not missing, missing
    for tid, days in saa_topic.items():
        assert [x['part'] for x in days] == ([1] if tid in SINGLE else [1, 2]), (tid, [x['title']['en'] for x in days])
    write('saa', saa, 'S')

    # 2. new courses
    for c, o in COURSES.items():
        seq = [day('exam', *o['overview'])]
        for tid, dom in o['plan']:
            if tid in saa_topic:
                for x in saa_topic[tid]:
                    seq.append(day(dom, x['title']['en'], x['title']['vi'], x['lab']['en'], x['lab']['vi'], tid, x['part']))
            else:
                te, tv, le, lv = NEW[tid]
                seq.append(day(dom, te + P1_EN, tv + P1_VI, le, lv, tid, 1))
                seq.append(day(dom, te + P2_EN, tv + P2_VI, *P2_LAB, tid, 2))
        q, mins = o['q'], o['mins']
        if q == 75:   # Professional: long-scenario drills, two per domain
            for n in (1, 2):
                for dom, (en, vi, w) in o['domains'].items():
                    seq.append(day(dom, f"Long-scenario drill {n}: {en} (10 professional scenarios)", f"Luyện tình huống dài {n}: {vi} (10 tình huống mức professional)",
                                   "Read each scenario once, underline the requirements, eliminate two options, then decide; about 2.4 minutes each",
                                   "Đọc mỗi tình huống một lần, gạch chân các yêu cầu, loại hai phương án, rồi chọn; khoảng 2,4 phút mỗi câu"))
        for dom, (en, vi, w) in o['domains'].items():
            seq.append(day(dom, f"Domain practice set: {en} (30 questions)", f"Bộ luyện domain: {vi} (30 câu)",
                           "Answer under time pressure; write a one-line rule for every miss", "Làm bài có bấm giờ; viết một quy tắc một dòng cho mỗi câu sai"))
        for n in range(1, 5):
            seq.append(day('exam', f"Mock exam {n} ({q} questions, {mins} minutes)", f"Thi thử {n} ({q} câu, {mins} phút)",
                           "Take the mock under exam conditions; log every wrong answer with its domain" + ("; target ≥ 80%" if n > 2 else ""),
                           "Làm đề trong điều kiện thật; ghi lại mọi câu sai kèm domain" + ("; mục tiêu ≥ 80%" if n > 2 else "")))
            seq.append(day('exam', f"Mock {n} review: every wrong answer, by domain", f"Chữa thi thử {n}: mọi câu sai, theo domain",
                           "Rewrite notes for every missed question and redo them tomorrow morning", "Viết lại ghi chú cho mọi câu sai và làm lại vào sáng mai"))
            if n == 2:
                seq.append(day('exam', "Weak-area review: the services you still mix up", "Ôn phần yếu: các dịch vụ bạn vẫn còn nhầm",
                               "Make flashcards for every pair you confused in the last two mocks", "Làm flashcard cho mọi cặp đã nhầm trong hai đề gần nhất"))
        seq.append(day('exam', "Key numbers & limits summary sheet", "Bảng tóm tắt các con số & giới hạn quan trọng",
                       "One page: quotas, timeouts, sizes and retention periods this exam uses", "Một trang: quota, timeout, kích thước và thời gian lưu mà đề hay dùng"))
        seq.append(day('exam', "Exam-day strategy and booking", "Chiến lược ngày thi và đặt lịch",
                       f"Book the exam (Pearson VUE), check your ID and plan time: about {round(mins / q * 60 / 10) * 10} seconds per question",
                       f"Đặt lịch thi (Pearson VUE), kiểm tra giấy tờ và chia thời gian: khoảng {round(mins / q * 60 / 10) * 10} giây mỗi câu"))
        seq.append(day('exam', f"Exam day: light review & take {o['code']}", f"Ngày thi: ôn nhẹ & thi {o['code']}",
                       f"Read your summary sheet once, then pass the exam ({o['pass_']}/1000)", f"Đọc bảng tóm tắt một lần, rồi đi thi và đậu ({o['pass_']}/1000)"))
        out, it, n = [], iter(seq), 0
        while True:
            n += 1
            w = (n - 1) // 7 + 1
            if n % 7 == 0:
                out.append({"day": n, "week": w, **week_review(w)}); continue
            x = next(it, None)
            if x is None: break
            out.append({"day": n, "week": w, **x})
        # never end on a review day
        while out[-1]['domain'] == 'review': out.pop()
        assert out[-1]['title']['en'].startswith('Exam day'), out[-1]
        write(c, out, c.upper())

    # 3. report sharing
    allc = {'saa': saa, **{c: json.load(open(os.path.join(WEB, f'syllabus-{c}.json'))) for c in COURSES}}
    where = {}
    for c, s in allc.items():
        for d in s:
            if d.get('topic'): where.setdefault((d['topic'], d['part']), []).append(c)
    for c, s in allc.items():
        shared = [d for d in s if d.get('topic') and len(where[(d['topic'], d['part'])]) > 1]
        print(f"{c}: {len(s)} days, {len(shared)} shared with other courses", Counter(x for d in shared for x in where[(d['topic'], d['part'])] if x != c))


def write(c, out, prefix):
    js = json.dumps(out, ensure_ascii=False, indent=0) + "\n"
    for f in [os.path.join(WEB, f'syllabus-{c}.json'), os.path.join(REF, f'syllabus-{c}.json')]:
        open(f, 'w').write(js)
    lines = [f"{prefix}{x['day']}|W{x['week']}|{x['domain']}|{x['title']['en']}|LAB: {x['lab']['en']}" + (f"|TOPIC: {x['topic']}#{x['part']}" if x.get('topic') else '') for x in out]
    open(os.path.join(REF, f'syllabus-{c}.txt'), 'w').write("\n".join(lines) + "\n")


if __name__ == '__main__':
    main()
