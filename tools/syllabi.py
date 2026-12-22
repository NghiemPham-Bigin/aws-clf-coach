#!/usr/bin/env python3
"""Build the syllabi of the AWS Coach courses that share lessons.

Every lesson topic has an id. A topic that appears in several courses is the SAME lesson
(same title, same lab, same document): the learner studies it once, in whichever course
reaches it first (see "Shared lessons" in .claude/skills/aws-clf-coach/SKILL.md).

- CLF-C02 (syllabus.json) is not touched: it is the beginner course and shares nothing.
- SAA-C03 (syllabus-saa.json) keeps its 180 days exactly; this script only adds "topic"
  and "part" to its days, so other courses can reuse them.
- DVA-C02, SOA-C03, DOP-C02, SAP-C02, SCS-C03, AIF-C01, MLA-C01, DEA-C01 and ANS-C01 are generated
  here from topic lists.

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
NEW.update({
 # --- AI Practitioner (AIF-C01): foundational, one day per own topic
 'aif-ml-basics': ("AI, ML and deep learning: what they are; supervised, unsupervised and reinforcement learning",
                   "AI, ML và deep learning là gì; học có giám sát, không giám sát và tăng cường",
                   "Sort 10 business problems into classification, regression, clustering or generation, and name an AWS service that could solve each",
                   "Xếp 10 bài toán kinh doanh vào phân loại, hồi quy, phân cụm hoặc sinh nội dung, và ghi một dịch vụ AWS giải được từng bài"),
 'aif-lifecycle': ("The ML lifecycle: data, training, evaluation, deployment, monitoring; overfitting and underfitting",
                   "Vòng đời ML: dữ liệu, huấn luyện, đánh giá, triển khai, giám sát; overfitting và underfitting",
                   "Draw the ML lifecycle for a spam filter and write the AWS service used at each step",
                   "Vẽ vòng đời ML cho bộ lọc thư rác và ghi dịch vụ AWS dùng ở từng bước"),
 'aif-metrics': ("Model metrics in plain words: accuracy, precision, recall, F1, AUC, RMSE, and business metrics",
                 "Các chỉ số của mô hình bằng lời dễ hiểu: accuracy, precision, recall, F1, AUC, RMSE, và chỉ số kinh doanh",
                 "Compute accuracy, precision and recall by hand from a small confusion matrix, then decide which matters most for fraud detection",
                 "Tự tính accuracy, precision và recall từ một confusion matrix nhỏ, rồi quyết định chỉ số nào quan trọng nhất cho phát hiện gian lận"),
 'aif-services': ("Ready-made AI services: Rekognition, Textract, Comprehend, Translate, Transcribe, Polly, Lex, Personalize, Kendra",
                  "Dịch vụ AI dựng sẵn: Rekognition, Textract, Comprehend, Translate, Transcribe, Polly, Lex, Personalize, Kendra",
                  "Try three services in the console: detect labels in a photo with Rekognition, extract a form with Textract, and find the sentiment of a review with Comprehend",
                  "Thử ba dịch vụ trong console: nhận diện nhãn trong ảnh bằng Rekognition, trích một biểu mẫu bằng Textract, và tìm cảm xúc của một bình luận bằng Comprehend"),
 'aif-sagemaker': ("Amazon SageMaker for beginners: Studio, Canvas (no code), JumpStart, built-in algorithms",
                   "Amazon SageMaker cho người mới: Studio, Canvas (không cần code), JumpStart, thuật toán dựng sẵn",
                   "Build a no-code prediction model in SageMaker Canvas from a sample dataset, read its accuracy, then delete the Canvas app so it stops billing",
                   "Dựng mô hình dự đoán không cần code trong SageMaker Canvas từ bộ dữ liệu mẫu, đọc độ chính xác, rồi xoá app Canvas để ngừng tính tiền"),
 'aif-usecases': ("Choosing AI for a business problem: when not to use ML, return on investment, picking a service by use case",
                  "Chọn AI cho bài toán kinh doanh: khi nào không nên dùng ML, lợi tức đầu tư, chọn dịch vụ theo tình huống",
                  "For five use cases, choose: rules, a ready-made AI service, SageMaker or Bedrock, and write one sentence why",
                  "Với năm tình huống, chọn: viết luật, dịch vụ AI dựng sẵn, SageMaker hay Bedrock, và viết một câu lý do"),
 'aif-genai-basics': ("Generative AI basics: tokens, embeddings, transformers, foundation models, LLMs, diffusion models",
                      "Generative AI cơ bản: token, embedding, transformer, foundation model, LLM, diffusion model",
                      "Count the tokens of one Vietnamese and one English sentence with a tokenizer tool, and explain why the counts differ",
                      "Đếm token của một câu tiếng Việt và một câu tiếng Anh bằng công cụ tokenizer, và giải thích vì sao số token khác nhau"),
 'aif-genai-risks': ("Generative AI risks and limits: hallucination, toxicity, intellectual property, data privacy, nondeterminism",
                     "Rủi ro và giới hạn của Generative AI: hallucination, nội dung độc hại, sở hữu trí tuệ, quyền riêng tư dữ liệu, kết quả không cố định",
                     "Make a model hallucinate with a question about a made-up product, then fix the answer by giving it a source document in the prompt",
                     "Làm một mô hình bịa ra câu trả lời về một sản phẩm không có thật, rồi sửa bằng cách đưa tài liệu nguồn vào prompt"),
 'aif-cost': ("Cost of AI solutions: token pricing, on-demand vs provisioned throughput, batch inference, choosing a smaller model",
              "Chi phí giải pháp AI: giá theo token, on-demand vs provisioned throughput, batch inference, chọn mô hình nhỏ hơn",
              "Estimate the monthly cost of a support chatbot (requests per day × tokens per request) for two Bedrock models from the pricing page",
              "Ước tính chi phí tháng của một chatbot hỗ trợ (số request mỗi ngày × số token mỗi request) cho hai mô hình Bedrock theo trang giá"),
 'aif-prompt': ("Prompt engineering: zero-shot, few-shot, chain-of-thought, prompt templates, prompt injection",
                "Prompt engineering: zero-shot, few-shot, chain-of-thought, prompt template, prompt injection",
                "Improve one prompt three times (role, examples, output format) in the Bedrock playground, and test it against a prompt-injection attempt",
                "Cải thiện một prompt ba lần (vai trò, ví dụ, định dạng đầu ra) trong Bedrock playground, và thử nó với một câu prompt injection"),
 'aif-rag': ("Retrieval Augmented Generation: embeddings, vector stores (OpenSearch Serverless, Aurora pgvector), Bedrock Knowledge Bases",
             "Retrieval Augmented Generation: embedding, vector store (OpenSearch Serverless, Aurora pgvector), Bedrock Knowledge Bases",
             "⚠ Create a Bedrock knowledge base from three PDFs in S3, ask it questions with sources, then delete the knowledge base and its vector store",
             "⚠ Tạo Bedrock knowledge base từ ba file PDF trong S3, hỏi và xem nguồn trích dẫn, rồi xoá knowledge base và vector store của nó"),
 'aif-agents': ("Agents and assistants: Bedrock Agents, Amazon Q Business, Amazon Q Developer, and when an agent beats a prompt",
                "Agent và trợ lý: Bedrock Agents, Amazon Q Business, Amazon Q Developer, và khi nào agent tốt hơn một prompt",
                "Ask Amazon Q Developer in the console to explain one of your resources, then list two tasks where an agent with tools would help your team",
                "Hỏi Amazon Q Developer trong console để giải thích một tài nguyên của bạn, rồi liệt kê hai việc mà agent có công cụ giúp được nhóm bạn"),
 'aif-customize': ("Customizing models: prompt engineering vs RAG vs fine-tuning vs continued pre-training, with cost and effort",
                   "Tuỳ chỉnh mô hình: prompt engineering vs RAG vs fine-tuning vs continued pre-training, theo chi phí và công sức",
                   "Fill a table with four customization methods: data needed, cost, time, and one use case each",
                   "Điền bảng bốn cách tuỳ chỉnh: dữ liệu cần có, chi phí, thời gian, và một tình huống dùng cho mỗi cách"),
 'aif-eval': ("Evaluating foundation models: human vs automatic evaluation, ROUGE, BLEU, BERTScore, Bedrock model evaluation",
              "Đánh giá foundation model: đánh giá bởi người vs tự động, ROUGE, BLEU, BERTScore, Bedrock model evaluation",
              "Compare two models on the same 5 prompts with a simple scoring sheet, and read what an automatic Bedrock evaluation job would measure",
              "So sánh hai mô hình trên cùng 5 prompt bằng một bảng chấm điểm đơn giản, và đọc xem một job đánh giá tự động của Bedrock đo những gì"),
 'aif-governance': ("AI governance and compliance: shared responsibility for AI, data lineage, AWS Audit Manager and Artifact, AI regulations in brief",
                    "Quản trị và tuân thủ AI: trách nhiệm chung với AI, dòng dữ liệu, AWS Audit Manager và Artifact, các quy định về AI tóm tắt",
                    "Write a one-page AI usage policy for a small team: allowed data, review steps, logging and who approves a new model",
                    "Viết chính sách sử dụng AI một trang cho một nhóm nhỏ: dữ liệu được dùng, bước kiểm duyệt, ghi log và ai phê duyệt mô hình mới"),
 # --- shared AI topics (AIF-C01, MLA-C01), two days each
 'genai-bedrock': ("Amazon Bedrock: foundation models, inference parameters, playgrounds, model access, on-demand vs provisioned throughput",
                   "Amazon Bedrock: foundation model, tham số suy luận, playground, quyền dùng mô hình, on-demand vs provisioned throughput",
                   "Enable model access in Bedrock, compare two models on the same prompt in the playground, then change temperature and max tokens and note the difference",
                   "Bật quyền dùng mô hình trong Bedrock, so sánh hai mô hình trên cùng một prompt trong playground, rồi đổi temperature và max tokens và ghi lại khác biệt"),
 'responsible-ai': ("Responsible AI: bias, fairness, explainability, transparency; SageMaker Clarify, Bedrock Guardrails, model cards",
                    "AI có trách nhiệm: thiên lệch, công bằng, khả năng giải thích, minh bạch; SageMaker Clarify, Bedrock Guardrails, model card",
                    "Create a Bedrock guardrail that blocks one topic and masks phone numbers, and test it in the playground",
                    "Tạo một Bedrock guardrail chặn một chủ đề và che số điện thoại, rồi thử trong playground"),
 'ai-security': ("Securing AI workloads: IAM for SageMaker and Bedrock, encryption, VPC endpoints, data residency, logging model invocations",
                 "Bảo mật workload AI: IAM cho SageMaker và Bedrock, mã hoá, VPC endpoint, nơi lưu dữ liệu, ghi log lời gọi mô hình",
                 "Turn on Bedrock model invocation logging to S3, write a least-privilege policy that allows one model only, and test it",
                 "Bật model invocation logging của Bedrock vào S3, viết policy quyền tối thiểu chỉ cho dùng một mô hình, và kiểm tra nó"),
 # --- ML Engineer Associate (MLA-C01)
 'mla-ingest': ("Data for ML: ingesting and storing training data (S3, EFS, FSx for Lustre, Kinesis), file formats, SageMaker Feature Store",
                "Dữ liệu cho ML: nạp và lưu dữ liệu huấn luyện (S3, EFS, FSx for Lustre, Kinesis), định dạng file, SageMaker Feature Store",
                "Load a dataset into S3 as Parquet and register two features in a SageMaker Feature Store feature group",
                "Đưa một bộ dữ liệu vào S3 dạng Parquet và đăng ký hai feature vào một feature group của SageMaker Feature Store"),
 'glue-etl': ("AWS Glue for ETL: crawlers, Data Catalog, Spark jobs, DynamicFrames, job bookmarks, Glue DataBrew",
              "AWS Glue cho ETL: crawler, Data Catalog, Spark job, DynamicFrame, job bookmark, Glue DataBrew",
              "Crawl a CSV in S3, write a Glue job that turns it into partitioned Parquet with a job bookmark, and query the result with Athena",
              "Crawl một file CSV trong S3, viết Glue job chuyển nó sang Parquet có phân vùng với job bookmark, rồi truy vấn kết quả bằng Athena"),
 'mla-prep': ("Feature engineering and data quality: cleaning, encoding, scaling, class imbalance, SageMaker Data Wrangler, Clarify bias reports",
              "Feature engineering và chất lượng dữ liệu: làm sạch, mã hoá, chuẩn hoá, mất cân bằng lớp, SageMaker Data Wrangler, báo cáo bias của Clarify",
              "Clean and encode a dataset in SageMaker Data Wrangler, export the flow, and run a Clarify pre-training bias report",
              "Làm sạch và mã hoá một bộ dữ liệu trong SageMaker Data Wrangler, xuất flow, và chạy báo cáo bias trước huấn luyện của Clarify"),
 'mla-algos': ("Choosing an algorithm: SageMaker built-in algorithms (XGBoost, Linear Learner, K-Means, BlazingText, image models), JumpStart, bring your own",
               "Chọn thuật toán: thuật toán dựng sẵn của SageMaker (XGBoost, Linear Learner, K-Means, BlazingText, mô hình ảnh), JumpStart, tự mang mô hình",
               "For eight problem statements pick the SageMaker algorithm or JumpStart model, and say which input format it needs",
               "Với tám đề bài, chọn thuật toán SageMaker hoặc mô hình JumpStart, và ghi định dạng dữ liệu đầu vào nó cần"),
 'mla-train': ("Training on SageMaker: training jobs, script mode, distributed training, managed Spot training with checkpoints, experiments",
               "Huấn luyện trên SageMaker: training job, script mode, huấn luyện phân tán, managed Spot training có checkpoint, experiment",
               "⚠ Run an XGBoost training job with managed Spot training and checkpoints, track it as an experiment, and compare its cost with On-Demand",
               "⚠ Chạy training job XGBoost với managed Spot training và checkpoint, theo dõi bằng experiment, và so chi phí với On-Demand"),
 'mla-tune': ("Tuning and evaluation: hyperparameter tuning jobs, cross-validation, evaluation metrics, overfitting, SageMaker Debugger",
              "Tinh chỉnh và đánh giá: hyperparameter tuning job, cross-validation, chỉ số đánh giá, overfitting, SageMaker Debugger",
              "⚠ Run a small hyperparameter tuning job (4 trials), read the best trial's metric, and explain one sign of overfitting in its curves",
              "⚠ Chạy một hyperparameter tuning job nhỏ (4 lượt), đọc chỉ số của lượt tốt nhất, và giải thích một dấu hiệu overfitting trên biểu đồ"),
 'mla-deploy': ("Deploying models: real-time, serverless, asynchronous and batch inference, multi-model endpoints, instance choice and auto scaling",
                "Triển khai mô hình: suy luận real-time, serverless, asynchronous và batch, multi-model endpoint, chọn instance và auto scaling",
                "⚠ Deploy your model to a serverless endpoint, call it from the CLI, run the same data as a batch transform job, then delete the endpoint",
                "⚠ Triển khai mô hình lên serverless endpoint, gọi nó từ CLI, chạy cùng dữ liệu bằng batch transform job, rồi xoá endpoint"),
 'mla-pipelines': ("MLOps: SageMaker Pipelines, Model Registry, CI/CD for models, deployment guardrails (blue/green, canary, shadow tests)",
                   "MLOps: SageMaker Pipelines, Model Registry, CI/CD cho mô hình, deployment guardrail (blue/green, canary, shadow test)",
                   "Build a SageMaker Pipeline with process, train, evaluate and a condition step that registers the model only if its metric passes",
                   "Dựng SageMaker Pipeline gồm process, train, evaluate và một condition step chỉ đăng ký mô hình khi chỉ số đạt"),
 'mla-monitor': ("Monitoring models: SageMaker Model Monitor (data quality, model quality, bias and explainability drift), CloudWatch, retraining triggers",
                 "Giám sát mô hình: SageMaker Model Monitor (chất lượng dữ liệu, chất lượng mô hình, drift về bias và giải thích), CloudWatch, kích hoạt huấn luyện lại",
                 "⚠ Turn on data capture for an endpoint, create a data quality monitoring schedule, send skewed data and find the violation report",
                 "⚠ Bật data capture cho một endpoint, tạo lịch giám sát chất lượng dữ liệu, gửi dữ liệu lệch và tìm báo cáo vi phạm"),
 'mla-cost': ("Cost and performance of ML: Inferentia and Trainium, SageMaker Savings Plans, right-sizing endpoints, Inference Recommender",
              "Chi phí và hiệu năng ML: Inferentia và Trainium, SageMaker Savings Plans, chọn cỡ endpoint, Inference Recommender",
              "Compare the price per 1,000 inferences of a CPU, GPU and Inferentia instance from the pricing page, and pick one for a given latency target",
              "So giá cho 1.000 lần suy luận của instance CPU, GPU và Inferentia theo trang giá, và chọn một loại cho mục tiêu độ trễ cho sẵn"),
 # --- Data Engineer Associate (DEA-C01)
 'dea-batch': ("Batch ingestion: S3 events, AWS Transfer Family, DataSync, Amazon AppFlow, DMS full load, scheduling with EventBridge Scheduler",
               "Nạp dữ liệu theo lô: S3 event, AWS Transfer Family, DataSync, Amazon AppFlow, DMS full load, lên lịch bằng EventBridge Scheduler",
               "Schedule a nightly ingestion: an EventBridge Scheduler rule starts a Lambda that copies new files into a raw S3 prefix by date",
               "Lên lịch nạp dữ liệu hằng đêm: một rule EventBridge Scheduler gọi Lambda chép file mới vào prefix raw trong S3 theo ngày"),
 'dea-emr': ("Big data processing: Amazon EMR (on EC2, Serverless, on EKS), Spark basics, choosing EMR, Glue or Lambda",
             "Xử lý dữ liệu lớn: Amazon EMR (trên EC2, Serverless, trên EKS), Spark cơ bản, chọn EMR, Glue hay Lambda",
             "⚠ Run one Spark job on EMR Serverless that aggregates a public dataset into S3, check the cost, then delete the application",
             "⚠ Chạy một Spark job trên EMR Serverless tổng hợp một bộ dữ liệu công khai vào S3, xem chi phí, rồi xoá application"),
 'dea-orchestrate': ("Orchestrating data pipelines: Step Functions, Glue workflows, Amazon MWAA (Airflow), EventBridge",
                     "Điều phối pipeline dữ liệu: Step Functions, Glue workflow, Amazon MWAA (Airflow), EventBridge",
                     "Chain a Glue crawler, a Glue job and an Athena query in a Step Functions state machine with a retry and a failure alert",
                     "Nối Glue crawler, Glue job và một truy vấn Athena trong state machine Step Functions có retry và cảnh báo khi lỗi"),
 'dea-lake': ("Data lake storage design: S3 layout and partitions, file formats (Parquet, ORC, Avro), Apache Iceberg tables, compaction, lifecycle",
              "Thiết kế lưu trữ data lake: bố cục S3 và phân vùng, định dạng file (Parquet, ORC, Avro), bảng Apache Iceberg, gộp file, lifecycle",
              "Create an Iceberg table with Athena, insert and update rows, query an older snapshot with time travel, and add a lifecycle rule for raw data",
              "Tạo bảng Iceberg bằng Athena, thêm và sửa dòng, truy vấn snapshot cũ bằng time travel, và thêm lifecycle rule cho dữ liệu raw"),
 'dea-redshift': ("Amazon Redshift for data engineers: distribution and sort keys, COPY and UNLOAD, Spectrum, Serverless, materialized views, data sharing",
                  "Amazon Redshift cho kỹ sư dữ liệu: distribution và sort key, COPY và UNLOAD, Spectrum, Serverless, materialized view, data sharing",
                  "⚠ Load a table into Redshift Serverless with COPY, choose its sort key, create a materialized view, then delete the workgroup",
                  "⚠ Nạp một bảng vào Redshift Serverless bằng COPY, chọn sort key, tạo materialized view, rồi xoá workgroup"),
 'dea-sql': ("SQL for data engineers on AWS: Athena CTAS, partition projection and workgroups, Redshift query tuning",
             "SQL cho kỹ sư dữ liệu trên AWS: CTAS của Athena, partition projection và workgroup, tối ưu truy vấn Redshift",
             "Rewrite a slow Athena query with CTAS into partitioned Parquet, compare data scanned before and after, and set a workgroup data limit",
             "Viết lại một truy vấn Athena chậm bằng CTAS sang Parquet có phân vùng, so lượng dữ liệu quét trước và sau, và đặt giới hạn cho workgroup"),
 'dea-quality': ("Data quality and operations: Glue Data Quality, monitoring pipelines with CloudWatch, retries and idempotent loads, fixing failed jobs",
                 "Chất lượng dữ liệu và vận hành: Glue Data Quality, giám sát pipeline bằng CloudWatch, retry và nạp idempotent, xử lý job lỗi",
                 "Add Glue Data Quality rules (completeness, uniqueness) to a job, make one fail with bad data, and alarm on it",
                 "Thêm rule Glue Data Quality (đầy đủ, không trùng) vào một job, cho một rule lỗi bằng dữ liệu xấu, và đặt alarm cho nó"),
 'dea-gov': ("Data governance: Lake Formation permissions (LF-Tags, row and column filters), Glue Data Catalog, Amazon DataZone, Macie for PII",
             "Quản trị dữ liệu: quyền Lake Formation (LF-Tag, lọc theo dòng và cột), Glue Data Catalog, Amazon DataZone, Macie cho dữ liệu cá nhân",
             "Grant a user one column of a table through an LF-Tag, prove the other columns are hidden in Athena, and run a Macie job on the raw bucket",
             "Cấp cho một người dùng một cột của bảng qua LF-Tag, chứng minh các cột khác bị ẩn trong Athena, và chạy một job Macie trên bucket raw"),
 # --- Advanced Networking Specialty (ANS-C01)
 'ans-ip': ("IP address design at scale: CIDR planning, VPC IPAM pools, overlapping CIDRs, private NAT gateway",
            "Thiết kế địa chỉ IP quy mô lớn: lập kế hoạch CIDR, pool của VPC IPAM, CIDR trùng nhau, private NAT gateway",
            "Plan CIDRs for 3 Regions × 4 environments without overlap, create an IPAM pool for one Region, and allocate a VPC from it",
            "Lập kế hoạch CIDR cho 3 Region × 4 môi trường không trùng nhau, tạo một pool IPAM cho một Region, và cấp một VPC từ pool đó"),
 'ans-ipv6': ("IPv6 on AWS: dual-stack VPCs, egress-only internet gateway, IPv6-only subnets, DNS64 and NAT64",
              "IPv6 trên AWS: VPC dual-stack, egress-only internet gateway, subnet chỉ IPv6, DNS64 và NAT64",
              "Add IPv6 to a VPC, route a private subnet through an egress-only internet gateway, and reach an IPv4-only site from an IPv6-only subnet with DNS64/NAT64",
              "Thêm IPv6 cho một VPC, cho subnet private đi ra qua egress-only internet gateway, và truy cập một trang chỉ có IPv4 từ subnet chỉ IPv6 bằng DNS64/NAT64"),
 'ans-bgp': ("BGP for AWS networks: ASNs, route propagation, AS_PATH prepending, local preference, BGP communities with Direct Connect and VPN",
             "BGP cho mạng AWS: ASN, lan truyền route, AS_PATH prepending, local preference, BGP community với Direct Connect và VPN",
             "On paper, make traffic prefer Direct Connect over VPN in both directions using local preference and AS_PATH prepending, and explain each choice",
             "Trên giấy, làm cho traffic ưu tiên Direct Connect hơn VPN theo cả hai chiều bằng local preference và AS_PATH prepending, và giải thích từng lựa chọn"),
 'ans-vpn': ("Site-to-Site VPN in depth: tunnels, static vs dynamic routing, accelerated VPN, Transit Gateway ECMP, Client VPN",
             "Site-to-Site VPN chuyên sâu: tunnel, định tuyến tĩnh vs động, accelerated VPN, ECMP với Transit Gateway, Client VPN",
             "⚠ Build a Site-to-Site VPN between two VPCs with a software router as the customer gateway, bring up both tunnels with BGP, then delete it",
             "⚠ Dựng Site-to-Site VPN giữa hai VPC với một router phần mềm làm customer gateway, bật cả hai tunnel bằng BGP, rồi xoá"),
 'ans-lb': ("Load balancing in depth: NLB and ALB internals, preserving the client IP, proxy protocol, Gateway Load Balancer for appliances",
            "Cân bằng tải chuyên sâu: bên trong NLB và ALB, giữ IP client, proxy protocol, Gateway Load Balancer cho thiết bị mạng",
            "⚠ Put an NLB with client IP preservation in front of two instances, check the source IP in their logs, then delete the NLB",
            "⚠ Đặt NLB có giữ IP client trước hai instance, kiểm tra IP nguồn trong log của chúng, rồi xoá NLB"),
 'ans-lattice': ("Service-to-service networking: VPC Lattice, PrivateLink at scale, AWS Cloud WAN",
                 "Kết nối giữa các service: VPC Lattice, PrivateLink quy mô lớn, AWS Cloud WAN",
                 "Connect two services in different VPCs with a VPC Lattice service network and an auth policy, then compare the design with PrivateLink",
                 "Nối hai service ở hai VPC bằng một service network của VPC Lattice có auth policy, rồi so thiết kế với PrivateLink"),
 'ans-ops': ("Network monitoring and operations: Flow Log fields, Traffic Mirroring, Network Access Analyzer, CloudWatch Network Monitor, Network Manager",
             "Giám sát và vận hành mạng: các trường Flow Log, Traffic Mirroring, Network Access Analyzer, CloudWatch Network Monitor, Network Manager",
             "Publish Flow Logs with custom fields, run Network Access Analyzer for paths from the internet to your databases, and read the findings",
             "Xuất Flow Logs với các trường tuỳ chọn, chạy Network Access Analyzer tìm đường từ internet tới database, và đọc kết quả"),
 'ans-automate': ("Automating networks: CloudFormation for network stacks, Transit Gateway route automation, reacting to Network Manager events",
                  "Tự động hoá mạng: CloudFormation cho stack mạng, tự động hoá route của Transit Gateway, phản ứng với sự kiện của Network Manager",
                  "Write one CloudFormation template for a VPC with subnets in 3 AZs, deploy it twice with parameters, and export its subnet IDs",
                  "Viết một template CloudFormation cho VPC có subnet ở 3 AZ, deploy hai lần với tham số khác nhau, và export ID của các subnet"),
})
SINGLE = {'governance'}   # SAA's one-day topic
# AIF-C01's own topics take one day each (it is a foundational course, like CLF-C02)
SINGLE_NEW = {k for k in NEW if k.startswith('aif-')}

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

COURSES['aif'] = dict(code='AIF-C01', name='AWS Certified AI Practitioner', q=65, mins=90, pass_=700,
  domains=OrderedDict([('aif-fund', ('Fundamentals of AI and ML', 'Nền tảng AI và ML', 20)),
                       ('aif-genai', ('Fundamentals of Generative AI', 'Nền tảng Generative AI', 24)),
                       ('aif-apps', ('Applications of Foundation Models', 'Ứng dụng của foundation model', 28)),
                       ('aif-resp', ('Guidelines for Responsible AI', 'Nguyên tắc AI có trách nhiệm', 14)),
                       ('aif-sec', ('Security, Compliance and Governance for AI', 'Bảo mật, tuân thủ và quản trị AI', 14))]),
  overview=("AIF-C01 exam guide, question style & how AI fits into AWS",
            "Đề cương AIF-C01, dạng câu hỏi & AI nằm ở đâu trong AWS",
            "Read the exam guide, then sort 15 AWS AI services into three layers: ready-made AI services, Bedrock, and SageMaker",
            "Đọc exam guide, rồi xếp 15 dịch vụ AI của AWS vào ba tầng: dịch vụ AI dựng sẵn, Bedrock và SageMaker"),
  plan=[('aif-ml-basics','aif-fund'),('aif-lifecycle','aif-fund'),('aif-metrics','aif-fund'),('aif-services','aif-fund'),('ai-ml','aif-fund'),
        ('aif-sagemaker','aif-fund'),('aif-usecases','aif-fund'),
        ('aif-genai-basics','aif-genai'),('genai-bedrock','aif-genai'),('aif-genai-risks','aif-genai'),('aif-cost','aif-genai'),
        ('aif-prompt','aif-apps'),('aif-rag','aif-apps'),('aif-agents','aif-apps'),('aif-customize','aif-apps'),('aif-eval','aif-apps'),
        ('responsible-ai','aif-resp'),
        ('ai-security','aif-sec'),('aif-governance','aif-sec')])
COURSES['mla'] = dict(code='MLA-C01', name='AWS Certified Machine Learning Engineer – Associate', q=65, mins=130, pass_=720,
  domains=OrderedDict([('mla-data', ('Data Preparation for Machine Learning', 'Chuẩn bị dữ liệu cho ML', 28)),
                       ('mla-dev', ('ML Model Development', 'Phát triển mô hình ML', 26)),
                       ('mla-deploy', ('Deployment and Orchestration of ML Workflows', 'Triển khai và điều phối quy trình ML', 22)),
                       ('mla-mon', ('ML Solution Monitoring, Maintenance and Security', 'Giám sát, bảo trì và bảo mật giải pháp ML', 24))]),
  overview=("MLA-C01 exam guide, question style & the SageMaker map",
            "Đề cương MLA-C01, dạng câu hỏi & bản đồ SageMaker",
            "Open SageMaker Studio, set up a domain with a least-privilege execution role, and find where training jobs, endpoints and pipelines live",
            "Mở SageMaker Studio, tạo domain với execution role quyền tối thiểu, và tìm nơi đặt training job, endpoint và pipeline"),
  plan=[('mla-ingest','mla-data'),('glue-etl','mla-data'),('streaming','mla-data'),('mla-prep','mla-data'),
        ('ai-ml','mla-dev'),('mla-algos','mla-dev'),('mla-train','mla-dev'),('mla-tune','mla-dev'),('genai-bedrock','mla-dev'),('responsible-ai','mla-dev'),
        ('mla-deploy','mla-deploy'),('mla-pipelines','mla-deploy'),('containers','mla-deploy'),
        ('mla-monitor','mla-mon'),('mla-cost','mla-mon'),('ai-security','mla-mon')])
COURSES['dea'] = dict(code='DEA-C01', name='AWS Certified Data Engineer – Associate', q=65, mins=130, pass_=720,
  domains=OrderedDict([('dea-ingest', ('Data Ingestion and Transformation', 'Nạp và biến đổi dữ liệu', 34)),
                       ('dea-store', ('Data Store Management', 'Quản lý kho dữ liệu', 26)),
                       ('dea-ops', ('Data Operations and Support', 'Vận hành và hỗ trợ dữ liệu', 22)),
                       ('dea-sec', ('Data Security and Governance', 'Bảo mật và quản trị dữ liệu', 18))]),
  overview=("DEA-C01 exam guide, question style & a data pipeline on AWS end to end",
            "Đề cương DEA-C01, dạng câu hỏi & một pipeline dữ liệu trên AWS từ đầu đến cuối",
            "Draw a pipeline from an app database to a dashboard (ingest, store, transform, serve) and name the AWS service for each box",
            "Vẽ pipeline từ database của ứng dụng đến dashboard (nạp, lưu, biến đổi, phục vụ) và ghi dịch vụ AWS cho từng ô"),
  plan=[('dea-batch','dea-ingest'),('data-transfer','dea-ingest'),('streaming','dea-ingest'),('glue-etl','dea-ingest'),('dea-emr','dea-ingest'),
        ('dea-orchestrate','dea-ingest'),('mig-data','dea-ingest'),
        ('dea-lake','dea-store'),('s3-classes','dea-store'),('dea-redshift','dea-store'),('dynamodb','dea-store'),('purpose-db','dea-store'),
        ('analytics','dea-ops'),('dea-sql','dea-ops'),('dea-quality','dea-ops'),
        ('dea-gov','dea-sec'),('kms','dea-sec')])
COURSES['ans'] = dict(code='ANS-C01', name='AWS Certified Advanced Networking – Specialty', q=65, mins=170, pass_=750,
  domains=OrderedDict([('ans-design', ('Network Design', 'Thiết kế mạng', 30)),
                       ('ans-impl', ('Network Implementation', 'Triển khai mạng', 26)),
                       ('ans-ops', ('Network Management and Operation', 'Quản lý và vận hành mạng', 20)),
                       ('ans-sec', ('Network Security, Compliance and Governance', 'Bảo mật, tuân thủ và quản trị mạng', 24))]),
  overview=("ANS-C01 exam guide, question style & a refresher on routing, DNS and TCP/IP",
            "Đề cương ANS-C01, dạng câu hỏi & ôn lại định tuyến, DNS và TCP/IP",
            "Trace one HTTPS request from a laptop to an app in a private subnet: every DNS lookup, route table, NAT and security check on the way",
            "Lần theo một request HTTPS từ laptop tới ứng dụng trong subnet private: mọi lần tra DNS, route table, NAT và kiểm tra bảo mật trên đường đi"),
  plan=[('vpc-design','ans-design'),('ans-ip','ans-design'),('ans-ipv6','ans-design'),('net-scale','ans-design'),('ans-lattice','ans-design'),
        ('route53','ans-design'),('cloudfront','ans-design'),
        ('hybrid-net','ans-impl'),('ans-bgp','ans-impl'),('dx-adv','ans-impl'),('ans-vpn','ans-impl'),('hybrid-dns','ans-impl'),('elb','ans-impl'),
        ('ans-lb','ans-impl'),('ans-automate','ans-impl'),
        ('ans-ops','ans-ops'),('net-trouble','ans-ops'),
        ('sg-nacl','ans-sec'),('vpc-endpoints','ans-sec'),('net-sec','ans-sec'),('waf-shield','ans-sec')])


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
                if tid in SINGLE_NEW:
                    seq.append(day(dom, te, tv, le, lv, tid, 1)); continue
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
