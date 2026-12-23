/* AWS Coach: Vue 3 app, seven AWS certification courses, each with a Dashboard and a Study page.
   Routes: CLF #dashboard #plan #day-N; other courses #<c> #<c>-plan #<c>-day-N (c = saa, dva, soa, dop, sap, scs);
   #coach opens the coach chat. Courses share lessons by topic: a topic learned in one course is credited in the others. */
{
const { createApp, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount, ref } = Vue;

const DOM = {
  concepts:{c:'#3d8fc4',en:'Cloud Concepts',vi:'Khái niệm Cloud',w:24},
  security:{c:'#c2502a',en:'Security & Compliance',vi:'Bảo mật & Tuân thủ',w:30},
  tech:{c:'#2f8f3a',en:'Technology & Services',vi:'Công nghệ & Dịch vụ',w:34},
  billing:{c:'#c98a00',en:'Billing, Pricing & Support',vi:'Billing, Giá & Hỗ trợ',w:12},
  secure:{c:'#c2502a',en:'Secure Architectures',vi:'Kiến trúc bảo mật',w:30},
  resilient:{c:'#3d8fc4',en:'Resilient Architectures',vi:'Kiến trúc resilient',w:26},
  performance:{c:'#2f8f3a',en:'High-Performing Architectures',vi:'Kiến trúc hiệu năng cao',w:24},
  cost:{c:'#c98a00',en:'Cost-Optimized Architectures',vi:'Kiến trúc tối ưu chi phí',w:20},
  'dva-dev':{c:'#2f8f3a',en:'Development with AWS Services',vi:'Phát triển với dịch vụ AWS',w:32},
  'dva-sec':{c:'#c2502a',en:'Security',vi:'Bảo mật',w:26},
  'dva-deploy':{c:'#3d8fc4',en:'Deployment',vi:'Triển khai',w:24},
  'dva-trouble':{c:'#c98a00',en:'Troubleshooting & Optimization',vi:'Xử lý sự cố & tối ưu',w:18},
  'soa-mon':{c:'#2f8f3a',en:'Monitoring, Logging & Remediation',vi:'Giám sát, log & khắc phục',w:22},
  'soa-rel':{c:'#3d8fc4',en:'Reliability & Business Continuity',vi:'Độ tin cậy & liên tục',w:22},
  'soa-deploy':{c:'#7b5ea7',en:'Deployment & Automation',vi:'Triển khai & tự động hoá',w:22},
  'soa-sec':{c:'#c2502a',en:'Security & Compliance',vi:'Bảo mật & tuân thủ',w:16},
  'soa-net':{c:'#c98a00',en:'Networking & Content Delivery',vi:'Mạng & phân phối nội dung',w:18},
  'dop-sdlc':{c:'#2f8f3a',en:'SDLC Automation',vi:'Tự động hoá SDLC',w:22},
  'dop-iac':{c:'#7b5ea7',en:'Configuration Management & IaC',vi:'Quản lý cấu hình & IaC',w:17},
  'dop-res':{c:'#3d8fc4',en:'Resilient Cloud Solutions',vi:'Giải pháp bền vững',w:15},
  'dop-mon':{c:'#0f8b8d',en:'Monitoring & Logging',vi:'Giám sát & log',w:15},
  'dop-inc':{c:'#c98a00',en:'Incident & Event Response',vi:'Ứng phó sự cố',w:14},
  'dop-sec':{c:'#c2502a',en:'Security & Compliance',vi:'Bảo mật & tuân thủ',w:17},
  'sap-org':{c:'#7b5ea7',en:'Organizational Complexity',vi:'Tổ chức phức tạp',w:26},
  'sap-new':{c:'#2f8f3a',en:'Design for New Solutions',vi:'Thiết kế giải pháp mới',w:29},
  'sap-imp':{c:'#3d8fc4',en:'Continuous Improvement',vi:'Cải tiến liên tục',w:25},
  'sap-mig':{c:'#c98a00',en:'Migration & Modernization',vi:'Migration & hiện đại hoá',w:20},
  'scs-det':{c:'#3d8fc4',en:'Detection',vi:'Phát hiện',w:16},
  'scs-inc':{c:'#c98a00',en:'Incident Response',vi:'Ứng phó sự cố',w:14},
  'scs-infra':{c:'#2f8f3a',en:'Infrastructure Security',vi:'Bảo mật hạ tầng',w:18},
  'scs-iam':{c:'#c2502a',en:'Identity & Access Management',vi:'Danh tính & truy cập',w:20},
  'scs-data':{c:'#7b5ea7',en:'Data Protection',vi:'Bảo vệ dữ liệu',w:18},
  'scs-gov':{c:'#0f8b8d',en:'Security Foundations & Governance',vi:'Nền tảng & quản trị bảo mật',w:14},
  'aif-fund':{c:'#3d8fc4',en:'Fundamentals of AI & ML',vi:'Nền tảng AI & ML',w:20},
  'aif-genai':{c:'#7b5ea7',en:'Fundamentals of Generative AI',vi:'Nền tảng Generative AI',w:24},
  'aif-apps':{c:'#2f8f3a',en:'Applications of Foundation Models',vi:'Ứng dụng foundation model',w:28},
  'aif-resp':{c:'#c98a00',en:'Responsible AI',vi:'AI có trách nhiệm',w:14},
  'aif-sec':{c:'#c2502a',en:'Security, Compliance & Governance',vi:'Bảo mật, tuân thủ & quản trị',w:14},
  'mla-data':{c:'#3d8fc4',en:'Data Preparation for ML',vi:'Chuẩn bị dữ liệu cho ML',w:28},
  'mla-dev':{c:'#2f8f3a',en:'ML Model Development',vi:'Phát triển mô hình ML',w:26},
  'mla-deploy':{c:'#7b5ea7',en:'Deployment & Orchestration',vi:'Triển khai & điều phối',w:22},
  'mla-mon':{c:'#c2502a',en:'Monitoring, Maintenance & Security',vi:'Giám sát, bảo trì & bảo mật',w:24},
  'dea-ingest':{c:'#2f8f3a',en:'Ingestion & Transformation',vi:'Nạp & biến đổi dữ liệu',w:34},
  'dea-store':{c:'#3d8fc4',en:'Data Store Management',vi:'Quản lý kho dữ liệu',w:26},
  'dea-ops':{c:'#c98a00',en:'Data Operations & Support',vi:'Vận hành & hỗ trợ dữ liệu',w:22},
  'dea-sec':{c:'#c2502a',en:'Data Security & Governance',vi:'Bảo mật & quản trị dữ liệu',w:18},
  'ans-design':{c:'#3d8fc4',en:'Network Design',vi:'Thiết kế mạng',w:30},
  'ans-impl':{c:'#2f8f3a',en:'Network Implementation',vi:'Triển khai mạng',w:26},
  'ans-ops':{c:'#c98a00',en:'Network Management & Operation',vi:'Quản lý & vận hành mạng',w:20},
  'ans-sec':{c:'#c2502a',en:'Network Security, Compliance & Governance',vi:'Bảo mật, tuân thủ & quản trị mạng',w:24},
  review:{c:'#7a8f84',en:'Review',vi:'Ôn tập'},
  exam:{c:'#1b4332',en:'Exam prep',vi:'Luyện thi'}
};
const LEVELS = {found:{en:'Foundational',vi:'Nền tảng'}, assoc:{en:'Associate',vi:'Associate'}, pro:{en:'Professional',vi:'Professional'}, spec:{en:'Specialty',vi:'Specialty'}};
/* each course starts when the learner chooses (enroll/<course> in the database); its daily digests are created then */
const COURSES = {
  clf:{days:90, syl:'syllabus.json', code:'CLF-C02', short:'CLF', level:'found', domains:['concepts','security','tech','billing'], hash:'',
    name:{en:'Cloud Practitioner',vi:'Cloud Practitioner'},
    txt:{vi:{badge:'AWS Certified Cloud Practitioner · CLF-C02',title:'Chinh phục <em>AWS Cloud</em> trong 90 ngày',
      lead:'Mỗi sáng một bài lý thuyết và bài thực hành, mỗi tối đáp án từng bước và những điều cần nhớ. Từ con số 0 đến tự tay dựng EC2, Auto Scaling, Lambda, và vượt qua kỳ thi.',
      checks:['Có bài thực hành mỗi ngày','Song ngữ Việt / Anh','3 bài thi thử 65 câu']},
     en:{badge:'AWS Certified Cloud Practitioner · CLF-C02',title:'Master <em>AWS Cloud</em> in 90 days',
      lead:'Every morning a theory lesson and a hands-on lab; every evening step-by-step answers and what to remember. From zero to building EC2, Auto Scaling and Lambda yourself, and passing the exam.',
      checks:['A hands-on lab every day','Vietnamese / English','3 full 65-question mocks']}}},
  saa:{days:180, syl:'syllabus-saa.json', code:'SAA-C03', short:'SAA', level:'assoc', domains:['secure','resilient','performance','cost'], hash:'saa-',
    name:{en:'Solutions Architect Associate',vi:'Solutions Architect Associate'},
    txt:{vi:{badge:'AWS Certified Solutions Architect – Associate · SAA-C03',title:'Thiết kế kiến trúc <em>AWS</em> trong 6 tháng',
      lead:'180 ngày, nên học sau CLF-C02. Mỗi chủ đề kiến trúc học trong hai ngày: hôm đầu khái niệm và lab có hướng dẫn, hôm sau tình huống thiết kế và bẫy đề. Bảo mật, resilient, hiệu năng, chi phí, rồi 12 bộ luyện theo domain, 6 đề thi thử 65 câu và kỳ thi SAA-C03 (đạt 720/1000).',
      checks:['Nên học sau CLF-C02','Lab dựng kiến trúc thật','6 bài thi thử 65 câu']},
     en:{badge:'AWS Certified Solutions Architect – Associate · SAA-C03',title:'Design <em>AWS</em> architectures in 6 months',
      lead:'180 days, best taken after CLF-C02. Each architecture topic gets two days: concepts and a guided lab first, then design scenarios and exam traps. Security, resilience, performance and cost, then 12 domain practice sets, six 65-question mocks and the SAA-C03 exam (pass 720/1000).',
      checks:['Best after CLF-C02','Labs that build real architectures','6 full 65-question mocks']}}},
  dva:{syl:'syllabus-dva.json', code:'DVA-C02', short:'DVA', level:'assoc', domains:['dva-dev','dva-sec','dva-deploy','dva-trouble'], hash:'dva-',
    name:{en:'Developer Associate',vi:'Developer Associate'},
    txt:{vi:{badge:'AWS Certified Developer – Associate · DVA-C02',title:'Viết ứng dụng trên <em>AWS</em> như một developer',
      lead:'{days} ngày, nên học sau CLF-C02. SDK và CLI, Lambda, API Gateway, DynamoDB, SQS, SNS, EventBridge, bảo mật trong code, CI/CD với CodeBuild, CodeDeploy, CodePipeline, SAM và CDK, rồi gỡ lỗi bằng X-Ray và CloudWatch. 4 đề thi thử 65 câu và kỳ thi DVA-C02 (đạt 720/1000).',
      checks:['Nên học sau CLF-C02','Lab viết code với SDK','4 bài thi thử 65 câu']},
     en:{badge:'AWS Certified Developer – Associate · DVA-C02',title:'Build on <em>AWS</em> as a developer',
      lead:'{days} days, best taken after CLF-C02. SDKs and the CLI, Lambda, API Gateway, DynamoDB, SQS, SNS, EventBridge, security in code, CI/CD with CodeBuild, CodeDeploy, CodePipeline, SAM and CDK, then debugging with X-Ray and CloudWatch. Four 65-question mocks and the DVA-C02 exam (pass 720/1000).',
      checks:['Best after CLF-C02','Labs that write code with the SDKs','4 full 65-question mocks']}}},
  soa:{syl:'syllabus-soa.json', code:'SOA-C03', short:'SOA', level:'assoc', domains:['soa-mon','soa-rel','soa-deploy','soa-sec','soa-net'], hash:'soa-',
    name:{en:'CloudOps Engineer Associate',vi:'CloudOps Engineer Associate'},
    txt:{vi:{badge:'AWS Certified CloudOps Engineer – Associate · SOA-C03',title:'Vận hành <em>AWS</em> ổn định mỗi ngày',
      lead:'{days} ngày, nên học sau CLF-C02. SOA-C03 là bản mới của kỳ thi SysOps Administrator. Giám sát và khắc phục tự động, sao lưu và phục hồi, Systems Manager, CloudFormation, vận hành container, mạng và DNS lai, bảo mật khi vận hành. 4 đề thi thử 65 câu và kỳ thi SOA-C03 (đạt 720/1000).',
      checks:['Nên học sau CLF-C02','Lab vận hành và xử lý sự cố','4 bài thi thử 65 câu']},
     en:{badge:'AWS Certified CloudOps Engineer – Associate · SOA-C03',title:'Run <em>AWS</em> reliably, every day',
      lead:'{days} days, best taken after CLF-C02. SOA-C03 is the new version of the SysOps Administrator exam. Monitoring and automated remediation, backup and recovery, Systems Manager, CloudFormation, operating containers, hybrid networking and DNS, and security operations. Four 65-question mocks and the SOA-C03 exam (pass 720/1000).',
      checks:['Best after CLF-C02','Operations and troubleshooting labs','4 full 65-question mocks']}}},
  sap:{syl:'syllabus-sap.json', code:'SAP-C02', short:'SAP', level:'pro', domains:['sap-org','sap-new','sap-imp','sap-mig'], hash:'sap-',
    name:{en:'Solutions Architect Professional',vi:'Solutions Architect Professional'},
    txt:{vi:{badge:'AWS Certified Solutions Architect – Professional · SAP-C02',title:'Kiến trúc <em>AWS</em> cho cả tổ chức',
      lead:'{days} ngày, nên học sau SAA-C03. Nhiều tài khoản và mạng quy mô lớn, danh tính, chi phí cho tổ chức, giải pháp mới, cải tiến hệ thống có sẵn, migration và hiện đại hoá. Bài trùng với SAA-C03 chỉ học một lần. Luyện tình huống dài, 4 đề thi thử 75 câu và kỳ thi SAP-C02 (đạt 750/1000).',
      checks:['Nên học sau SAA-C03','Luyện tình huống dài mức professional','4 bài thi thử 75 câu']},
     en:{badge:'AWS Certified Solutions Architect – Professional · SAP-C02',title:'Design <em>AWS</em> for a whole organization',
      lead:'{days} days, best taken after SAA-C03. Multi-account and large-scale networking, identity, organization costs, new solutions, improving existing systems, migration and modernization. Topics shared with SAA-C03 are learned once. Long-scenario drills, four 75-question mocks and the SAP-C02 exam (pass 750/1000).',
      checks:['Best after SAA-C03','Professional long-scenario drills','4 full 75-question mocks']}}},
  dop:{syl:'syllabus-dop.json', code:'DOP-C02', short:'DOP', level:'pro', domains:['dop-sdlc','dop-iac','dop-res','dop-mon','dop-inc','dop-sec'], hash:'dop-',
    name:{en:'DevOps Engineer Professional',vi:'DevOps Engineer Professional'},
    txt:{vi:{badge:'AWS Certified DevOps Engineer – Professional · DOP-C02',title:'Tự động hoá <em>AWS</em> từ commit đến production',
      lead:'{days} ngày, nên học sau DVA-C02 hoặc SOA-C03. Pipeline nhiều tài khoản, kiểm thử và cổng chất lượng, CloudFormation và CDK nâng cao, cấu hình, khả năng chống chịu nhiều Region, giám sát, ứng phó sự cố và tuân thủ tự động. Bài trùng với DVA, SOA hay SAA chỉ học một lần. 4 đề thi thử 75 câu và kỳ thi DOP-C02 (đạt 750/1000).',
      checks:['Nên học sau DVA-C02 hoặc SOA-C03','Lab pipeline và tự động hoá','4 bài thi thử 75 câu']},
     en:{badge:'AWS Certified DevOps Engineer – Professional · DOP-C02',title:'Automate <em>AWS</em> from commit to production',
      lead:'{days} days, best taken after DVA-C02 or SOA-C03. Multi-account pipelines, testing and quality gates, advanced CloudFormation and CDK, configuration, multi-Region resilience, monitoring, incident response and automated compliance. Topics shared with DVA, SOA or SAA are learned once. Four 75-question mocks and the DOP-C02 exam (pass 750/1000).',
      checks:['Best after DVA-C02 or SOA-C03','Pipeline and automation labs','4 full 75-question mocks']}}},
  scs:{syl:'syllabus-scs.json', code:'SCS-C03', short:'SCS', level:'spec', domains:['scs-det','scs-inc','scs-infra','scs-iam','scs-data','scs-gov'], hash:'scs-',
    name:{en:'Security Specialty',vi:'Security Specialty'},
    txt:{vi:{badge:'AWS Certified Security – Specialty · SCS-C03',title:'Bảo mật <em>AWS</em> chuyên sâu',
      lead:'{days} ngày, nên học sau một chứng chỉ Associate. Phát hiện và ứng phó sự cố, bảo mật mạng và compute, IAM nâng cao, KMS và bảo vệ dữ liệu, quản trị bảo mật cho cả organization. Bài trùng với SAA-C03 hay SOA-C03 chỉ học một lần. 4 đề thi thử 65 câu và kỳ thi SCS-C03 (đạt 750/1000).',
      checks:['Nên học sau một chứng chỉ Associate','Lab điều tra và ứng phó sự cố','4 bài thi thử 65 câu']},
     en:{badge:'AWS Certified Security – Specialty · SCS-C03',title:'Secure <em>AWS</em> in depth',
      lead:'{days} days, best taken after an Associate certification. Detection and incident response, network and compute security, advanced IAM, KMS and data protection, and security governance for a whole organization. Topics shared with SAA-C03 or SOA-C03 are learned once. Four 65-question mocks and the SCS-C03 exam (pass 750/1000).',
      checks:['Best after an Associate certification','Investigation and incident response labs','4 full 65-question mocks']}}},
  aif:{syl:'syllabus-aif.json', code:'AIF-C01', short:'AIF', level:'found', domains:['aif-fund','aif-genai','aif-apps','aif-resp','aif-sec'], hash:'aif-',
    name:{en:'AI Practitioner',vi:'AI Practitioner'},
    txt:{vi:{badge:'AWS Certified AI Practitioner · AIF-C01',title:'Hiểu và dùng <em>AI trên AWS</em>',
      lead:'{days} ngày, học được ngay từ đầu, không cần biết code. ML cơ bản, các dịch vụ AI dựng sẵn, SageMaker Canvas, Generative AI và Amazon Bedrock, prompt engineering, RAG, agent, AI có trách nhiệm và bảo mật cho AI. Bài trùng với MLA-C01 chỉ học một lần. 4 đề thi thử 65 câu và kỳ thi AIF-C01 (đạt 700/1000).',
      checks:['Không cần biết code','Lab với Bedrock và dịch vụ AI','4 bài thi thử 65 câu']},
     en:{badge:'AWS Certified AI Practitioner · AIF-C01',title:'Understand and use <em>AI on AWS</em>',
      lead:'{days} days, open to beginners, no coding needed. ML basics, ready-made AI services, SageMaker Canvas, generative AI and Amazon Bedrock, prompt engineering, RAG, agents, responsible AI and AI security. Topics shared with MLA-C01 are learned once. Four 65-question mocks and the AIF-C01 exam (pass 700/1000).',
      checks:['No coding needed','Labs with Bedrock and AI services','4 full 65-question mocks']}}},
  mla:{syl:'syllabus-mla.json', code:'MLA-C01', short:'MLA', level:'assoc', domains:['mla-data','mla-dev','mla-deploy','mla-mon'], hash:'mla-',
    name:{en:'Machine Learning Engineer Associate',vi:'Machine Learning Engineer Associate'},
    txt:{vi:{badge:'AWS Certified Machine Learning Engineer – Associate · MLA-C01',title:'Đưa mô hình <em>ML</em> lên production trên AWS',
      lead:'{days} ngày, nên học sau AIF-C01 hoặc một khoá Associate. Chuẩn bị dữ liệu với Glue và Data Wrangler, huấn luyện và tinh chỉnh trên SageMaker, triển khai endpoint, MLOps với SageMaker Pipelines, giám sát drift, chi phí và bảo mật. Bài trùng với AIF, DEA hay SAA chỉ học một lần. 4 đề thi thử 65 câu và kỳ thi MLA-C01 (đạt 720/1000).',
      checks:['Nên học sau AIF-C01','Lab huấn luyện và triển khai thật','4 bài thi thử 65 câu']},
     en:{badge:'AWS Certified Machine Learning Engineer – Associate · MLA-C01',title:'Take <em>ML</em> models to production on AWS',
      lead:'{days} days, best after AIF-C01 or an Associate course. Data preparation with Glue and Data Wrangler, training and tuning on SageMaker, deploying endpoints, MLOps with SageMaker Pipelines, drift monitoring, cost and security. Topics shared with AIF, DEA or SAA are learned once. Four 65-question mocks and the MLA-C01 exam (pass 720/1000).',
      checks:['Best after AIF-C01','Real training and deployment labs','4 full 65-question mocks']}}},
  dea:{syl:'syllabus-dea.json', code:'DEA-C01', short:'DEA', level:'assoc', domains:['dea-ingest','dea-store','dea-ops','dea-sec'], hash:'dea-',
    name:{en:'Data Engineer Associate',vi:'Data Engineer Associate'},
    txt:{vi:{badge:'AWS Certified Data Engineer – Associate · DEA-C01',title:'Xây pipeline <em>dữ liệu</em> trên AWS',
      lead:'{days} ngày, nên học sau CLF-C02. Nạp dữ liệu theo lô và streaming, ETL với Glue và EMR, điều phối bằng Step Functions và MWAA, data lake với Iceberg, Redshift, Athena, chất lượng dữ liệu và quản trị với Lake Formation. Bài trùng với SAA, SAP hay MLA chỉ học một lần. 4 đề thi thử 65 câu và kỳ thi DEA-C01 (đạt 720/1000).',
      checks:['Nên học sau CLF-C02','Lab dựng pipeline dữ liệu','4 bài thi thử 65 câu']},
     en:{badge:'AWS Certified Data Engineer – Associate · DEA-C01',title:'Build <em>data</em> pipelines on AWS',
      lead:'{days} days, best after CLF-C02. Batch and streaming ingestion, ETL with Glue and EMR, orchestration with Step Functions and MWAA, data lakes with Iceberg, Redshift, Athena, data quality and governance with Lake Formation. Topics shared with SAA, SAP or MLA are learned once. Four 65-question mocks and the DEA-C01 exam (pass 720/1000).',
      checks:['Best after CLF-C02','Labs that build data pipelines','4 full 65-question mocks']}}},
  ans:{syl:'syllabus-ans.json', code:'ANS-C01', short:'ANS', level:'spec', domains:['ans-design','ans-impl','ans-ops','ans-sec'], hash:'ans-',
    name:{en:'Advanced Networking Specialty',vi:'Advanced Networking Specialty'},
    txt:{vi:{badge:'AWS Certified Advanced Networking – Specialty · ANS-C01',title:'Mạng <em>AWS</em> chuyên sâu',
      lead:'{days} ngày, nên học sau SAA-C03 hoặc SOA-C03. Thiết kế IP và IPv6, Transit Gateway và Cloud WAN, BGP, Direct Connect và VPN, DNS lai, cân bằng tải chuyên sâu, VPC Lattice, giám sát và bảo mật mạng. Bài trùng với SAA, SOA, SAP hay SCS chỉ học một lần. 4 đề thi thử 65 câu và kỳ thi ANS-C01 (đạt 750/1000).',
      checks:['Nên học sau SAA-C03 hoặc SOA-C03','Lab mạng lai và định tuyến','4 bài thi thử 65 câu']},
     en:{badge:'AWS Certified Advanced Networking – Specialty · ANS-C01',title:'<em>AWS</em> networking in depth',
      lead:'{days} days, best after SAA-C03 or SOA-C03. IP and IPv6 design, Transit Gateway and Cloud WAN, BGP, Direct Connect and VPN, hybrid DNS, load balancing in depth, VPC Lattice, network monitoring and security. Topics shared with SAA, SOA, SAP or SCS are learned once. Four 65-question mocks and the ANS-C01 exam (pass 750/1000).',
      checks:['Best after SAA-C03 or SOA-C03','Hybrid networking and routing labs','4 full 65-question mocks']}}}
};
const ORDER = Object.keys(COURSES);
const COURSE_RE = new RegExp('^(' + ORDER.filter(c => c !== 'clf').join('|') + ')');
const TABS = ['theory','lab','answer','summary','review','quiz'];
const TAB_IC = {theory:'book',lab:'flask',answer:'key',summary:'bookmark',review:'repeat',quiz:'help'};
const T = {
  vi:{game:'Game',gameT:'Luyện bằng game',gameL:'Màn chơi Trụ Vững AWS cho bài hôm nay: dựng kiến trúc bằng dịch vụ AWS rồi chạy mô phỏng có sự cố.',gamePlay:'Chơi màn',
    coach:'Hỏi Coach',coachT:'Hỏi Coach về AWS',coachL:'Một người thầy cho mọi chứng chỉ AWS trong app. Coach chỉ trả lời về AWS và các chứng chỉ AWS, từ kiến thức của Claude và nội dung khoá học: không tìm web, không dùng dữ liệu nào khác.',
    coachPh:'Hỏi về dịch vụ, kiến trúc, bài lab hay cách ôn thi…',send:'Gửi',stop:'Dừng',clear:'Xoá hội thoại',thinking:'Coach đang suy nghĩ…',
    you:'Bạn',bot:'Coach',tryAsk:'Thử hỏi',askLesson:'Hỏi Coach về bài này',ctxL:'Đang hỏi về',ctxNone:'Câu hỏi chung',ctxClear:'Bỏ ngữ cảnh bài học',
    coachOff:'Coach chỉ chạy khi mở app trên claude.ai.',coachDenied:'Coach chưa được cấp quyền gọi Claude. Hãy cho phép khi trình duyệt hỏi, rồi thử lại.',
    coachBusy:'Coach đang quá tải, bạn đợi một chút rồi thử lại.',coachErr:'Coach gặp lỗi:',cut:'(câu trả lời bị cắt ngắn)',
    coachNote:'Coach có thể sai. Với giá, giới hạn và Free Tier, hãy kiểm tra trang AWS chính thức.',
    dash:'Tổng quan',study:'Học',today:'Học bài hôm nay',plan:'Xem lộ trình',
    courses:'Khoá học',startsOnL:'Bắt đầu',preview:'Xem trước Ngày 1',
    st:{none:'Chưa bắt đầu',requested:'Chờ bật lịch',active:'Đang học',paused:'Tạm dừng'},
    enK:'Bắt đầu khoá này',enT:'Chọn ngày bắt đầu',enL:'Khi bạn bắt đầu, Claude tạo lịch gửi bài cho khoá này: lý thuyết + lab lúc 06:47 và đáp án lúc 20:47 mỗi ngày.',
    enDate:'Ngày học đầu tiên',enGo:'Bắt đầu học',enCancel:'Huỷ',
    reqT:d=>`Đã chọn bắt đầu ngày ${d}`,reqL:'Bước cuối: gửi câu này cho Claude (Claude Code, trong repo aws-clf-coach) để bật lịch gửi bài hằng ngày.',
    actL:'Lịch gửi bài đang bật: 06:47 và 20:47 mỗi ngày.',pauseL:'Khoá đang tạm dừng: lịch gửi bài đã tắt. Chọn lại ngày để tiếp tục.',
    ask:(c,d)=>`Bắt đầu khoá ${c} từ ngày ${d}`,notStarted:'Khoá này chưa bắt đầu. Hãy chọn ngày bắt đầu ở trang tổng quan.',noDb:'Cần mở app trên claude.ai để lưu lựa chọn.',
    pTitle:'Tiến độ của bạn',live:(n,d)=>n<1?'Chưa bắt đầu':`Ngày ${Math.min(n,d)}/${d}`,doneL:d=>`/ ${d} ngày xong`,
    sub:r=>`${r} bài đã sẵn sàng để học`,quiz:'Quiz đúng',left:'Ngày đến kỳ thi',
    nextK:'Bài tiếp theo',nextGo:'Vào học',nextLab:'Thực hành',startsOn:'Bắt đầu',
    sBadge:'Lộ trình',sTitle:(d,n)=>`${d} ngày, ${n} domain của kỳ thi`,
    shK:'Bài học dùng chung',shT:(n,len)=>`${n} ngày đã học ở khoá khác, lộ trình của bạn còn ${len} ngày`,shT0:n=>`${n} ngày trùng với khoá khác`,
    shL:'Chủ đề giống nhau giữa các chứng chỉ là cùng một bài học: bạn chỉ học một lần. Ngày đó ở khoá này được tính theo bài gốc, kể cả tiến độ và quiz, và vẫn có trong phần ôn tập.',
    shL0:'Khoá nào bắt đầu trước sẽ dạy các chủ đề này; khoá kia được tính luôn và rút ngắn lịch.',shBy:(c,n)=>`${c}: ${n} ngày`,
    crK:'Đã học ở khoá khác',crT:(c,d)=>`Bài này là bài ${c} · Ngày ${d}`,crL:'Chủ đề này dùng chung giữa các chứng chỉ nên bạn chỉ học một lần. Tiến độ và quiz được tính theo bài gốc.',
    crL2:'Bài gốc chưa được gửi. Nó sẽ có theo lịch của khoá kia.',crGo:'Mở bài gốc',crCell:(c,d)=>`đã học ở ${c} ngày ${d}`,sLead:'Ô có viền màu là bài đã có, ô tô kín là bài bạn đã hoàn thành. Bấm vào một ô để mở bài.',
    stDone:'Đã xong',stReady:'Đã có bài',
    day:'Ngày',week:'Tuần',wk:'T',search:'Tìm bài học…',days:'Danh sách ngày',close:'Đóng',
    tabs:{theory:'Lý thuyết',lab:'Thực hành',answer:'Đáp án',summary:'Cần nhớ',review:'Ôn tập',quiz:'Quiz'},
    notYet:'Bài này sẽ được gửi vào buổi sáng',missed:'Bài của ngày này chưa được tạo (lần gửi buổi sáng bị lỡ). Lần chạy tiếp theo của coach sẽ tạo bù các ngày còn thiếu.',answered:(a,b)=>`Đã trả lời ${a}/${b} câu`,needAll:'Hãy trả lời hết các câu trước khi kiểm tra.',planned:'Bài thực hành dự kiến',answerLater:'Đáp án sẽ có vào buổi tối.',
    reveal:'Hiện đáp án',spoil:'Hãy tự làm bài thực hành trước khi xem đáp án.',mark:'Đánh dấu hoàn thành',unmark:'Bỏ đánh dấu',
    check:'Kiểm tra',score:'Đúng',retry:'Làm lại',right:'Đúng',wrong:'Sai',prev:'Ngày trước',next:'Ngày sau',loading:'Đang tải bài học…',
    offline:'Đang xem ngoài claude.ai: chỉ có các bài mẫu đi kèm, tiến độ chỉ lưu trên trình duyệt này.',
    copy:'Sao chép',copied:'Đã chép',noQuiz:'Chưa có câu hỏi cho ngày này.',noTab:'Chưa có nội dung.',choose:n=>`chọn ${n}`,
    toDark:'Chuyển sang giao diện tối',toLight:'Chuyển sang giao diện sáng',foot:'Video tham khảo:'},
  en:{game:'Game',gameT:'Practise with the game',gameL:'A Trụ Vững AWS level for this lesson: build the architecture from AWS services, then run a simulation with failures.',gamePlay:'Play level',
    coach:'Ask Coach',coachT:'Ask the AWS Coach',coachL:'A teacher for every AWS certification in this app. The coach only answers about AWS and its certifications, from Claude\'s own knowledge and the course content: no web search and no other data.',
    coachPh:'Ask about a service, an architecture, a lab or how to study…',send:'Send',stop:'Stop',clear:'Clear chat',thinking:'Coach is thinking…',
    you:'You',bot:'Coach',tryAsk:'Try asking',askLesson:'Ask Coach about this lesson',ctxL:'Asking about',ctxNone:'General question',ctxClear:'Remove lesson context',
    coachOff:'The coach runs only when the app is opened on claude.ai.',coachDenied:'The coach is not allowed to call Claude yet. Allow it when your browser asks, then try again.',
    coachBusy:'The coach is busy. Wait a moment and try again.',coachErr:'The coach hit an error:',cut:'(the answer was cut short)',
    coachNote:'The coach can be wrong. For prices, quotas and the Free Tier, check the official AWS page.',
    dash:'Dashboard',study:'Study',today:"Start today's lesson",plan:'View the plan',
    courses:'Courses',startsOnL:'Starts',preview:'Preview Day 1',
    st:{none:'Not started',requested:'Waiting for schedule',active:'In progress',paused:'Paused'},
    enK:'Start this course',enT:'Choose your start date',enL:'When you start, Claude creates this course\'s daily digests: theory + lab at 06:47 and answers at 20:47.',
    enDate:'First study day',enGo:'Start studying',enCancel:'Cancel',
    reqT:d=>`Start date chosen: ${d}`,reqL:'Last step: send this to Claude (Claude Code, in the aws-clf-coach repo) to turn on the daily digests.',
    actL:'Daily digests are on: 06:47 and 20:47.',pauseL:'This course is paused and its digests are off. Choose a date to resume.',
    ask:(c,d)=>`Bắt đầu khoá ${c} từ ngày ${d}`,notStarted:'This course has not started. Choose a start date on the dashboard.',noDb:'Open the app on claude.ai to save your choice.',
    pTitle:'Your progress',live:(n,d)=>n<1?'Not started':`Day ${Math.min(n,d)}/${d}`,doneL:d=>`/ ${d} days done`,
    sub:r=>`${r} lessons ready to study`,quiz:'Quiz accuracy',left:'Days to exam',
    nextK:'Up next',nextGo:'Start studying',nextLab:'Lab',startsOn:'Starts',
    sBadge:'Plan',sTitle:(d,n)=>`${d} days, the ${n} exam domains`,
    shK:'Shared lessons',shT:(n,len)=>`${n} days already learned in another course: your plan is ${len} days`,shT0:n=>`${n} days shared with other courses`,
    shL:'The same topic in different certifications is the same lesson, so you learn it once. That day counts here from the original lesson, progress and quiz included, and it still comes back in your reviews.',
    shL0:'Whichever course starts first teaches these topics; the other course counts them and its schedule gets shorter.',shBy:(c,n)=>`${c}: ${n} days`,
    crK:'Learned in another course',crT:(c,d)=>`This is the ${c} Day ${d} lesson`,crL:'This topic is shared between certifications, so you learn it once. Progress and quiz count on the original lesson.',
    crL2:'The original lesson has not been sent yet. It arrives on the other course\'s schedule.',crGo:'Open the original',crCell:(c,d)=>`learned in ${c} Day ${d}`,sLead:'Outlined cells have a lesson; filled cells are days you completed. Tap a cell to open it.',
    stDone:'Done',stReady:'Lesson ready',
    day:'Day',week:'Week',wk:'W',search:'Search lessons…',days:'All days',close:'Close',
    tabs:{theory:'Theory',lab:'Lab',answer:'Answers',summary:'Key points',review:'Review',quiz:'Quiz'},
    notYet:'This lesson will be sent on the morning of',missed:'This day\'s lesson has not been created yet (the morning run was missed). The coach\'s next run will backfill the missing days.',answered:(a,b)=>`${a} of ${b} answered`,needAll:'Answer every question before checking.',planned:'Planned lab',answerLater:'Answers arrive in the evening.',
    reveal:'Show answers',spoil:'Try the lab yourself before you look.',mark:'Mark as done',unmark:'Unmark',
    check:'Check',score:'Correct',retry:'Try again',right:'Right',wrong:'Wrong',prev:'Previous day',next:'Next day',loading:'Loading lessons…',
    offline:'Viewing outside claude.ai: only the bundled sample lessons are shown, and progress is kept in this browser only.',
    copy:'Copy',copied:'Copied',noQuiz:'No questions for this day yet.',noTab:'No content yet.',choose:n=>`choose ${n}`,
    toDark:'Switch to dark mode',toLight:'Switch to light mode',foot:'Reference video:'}
};

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const parseDay = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const startOf = c => store.enroll[c || store.course]?.start || null;
const daysOf = c => COURSES[c || store.course].days;

/* ---------- shared lessons ----------
   A syllabus day may carry {topic, part}. The same topic + part in two courses is ONE lesson.
   Owner of a shared day = the other course where the learner already marked it done, else the
   enrolled course with the earliest start (ties: course order). A course started earlier is never
   credited to a later one. When a course starts, its credits are stored in enroll/<c>.credit
   ({day: "<course>:<day>"}) and used from then on; the coach skill follows the same rule. */
const ENROLLED = ['active','requested','paused','done'];
let TOPIC_AT = {};   // "topic#part" -> [{c, day}]
const tkey = s => s && s.topic ? s.topic + '#' + (s.part || 1) : null;
function computeCredit(c, start){
  const out = {}, e = store.enroll[c], my = start || (e && ENROLLED.includes(e.status) ? e.start : null);
  const earlier = o => { const eo = store.enroll[o]; if (!eo || !eo.start || !ENROLLED.includes(eo.status)) return false;
    return !my || eo.start < my || (eo.start === my && ORDER.indexOf(o) < ORDER.indexOf(c)); };
  for (const s of store.all[c].syl){ const k = tkey(s); if (!k) continue;
    const others = (TOPIC_AT[k] || []).filter(x => x.c !== c);
    const done = others.find(x => store.progAll[x.c]?.done[x.day]);
    const en = others.filter(x => earlier(x.c)).sort((a,b)=> store.enroll[a.c].start.localeCompare(store.enroll[b.c].start) || ORDER.indexOf(a.c) - ORDER.indexOf(b.c))[0];
    const w = done || en; if (w) out[s.day] = w.c + ':' + w.day; }
  return out;
}
const creditOf = c => { c = c || store.course; const e = store.enroll[c];
  return e && e.credit && ENROLLED.includes(e.status) ? e.credit : computeCredit(c); };
const creditAt = (d, c) => { const v = creditOf(c)[d]; if (!v) return null; const [o, n] = v.split(':'); return COURSES[o] ? {c:o, day:+n} : null; };
const sharedWith = (d, c) => { c = c || store.course; const s = store.all[c].syl[d-1]; return ((s && TOPIC_AT[tkey(s)]) || []).filter(x => x.c !== c); };
/* days the learner studies in this course, in order (credited days are left out) */
const keptOf = c => { c = c || store.course; const cr = creditOf(c); return store.all[c].syl.filter(s => !cr[s.day]).map(s => s.day); };
const isDone = (d, c) => { c = c || store.course; const x = creditAt(d, c); return x ? !!store.progAll[x.c]?.done[x.day] : !!store.progAll[c].done[d]; };
const lessonAt = (d, c) => { c = c || store.course; const x = creditAt(d, c); return x ? store.all[x.c].lessons[x.day] : store.all[c].lessons[d]; };
/* study index: 1 on the start date */
const todayIdx = c => { const s = startOf(c); if (!s) return 0; const t = new Date(); t.setHours(0,0,0,0); return Math.round((t - parseDay(s))/864e5)+1; };
/* today's syllabus day (0 before the start, past the last day after the end) */
const todayN = c => { const k = todayIdx(c); if (k < 1) return 0; const kept = keptOf(c); return k <= kept.length ? kept[k-1] : daysOf(c) + 1; };
const dateOf = (n, c) => { const s = startOf(c); if (!s) return null; const i = keptOf(c).indexOf(n); if (i < 0) return null; const d = parseDay(s); d.setDate(d.getDate()+i); return d; };
const clampDay = n => Math.min(daysOf() || 1, Math.max(1, n));
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

/* minimal markdown: escaped first, then a few block and inline forms */
function md(src, copyLabel){
  const lines = String(src||'').replace(/\r/g,'').split('\n'); let out = '', i = 0;
  const inl = s => esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g,'$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
  while (i < lines.length){
    const l = lines[i];
    if (/^```/.test(l)){ const code=[]; i++; while(i<lines.length && !/^```/.test(lines[i])) code.push(lines[i++]); i++; out += `<pre><button class="copy" type="button">${esc(copyLabel)}</button><code>${esc(code.join('\n'))}</code></pre>`; continue; }
    if (/^#{1,4}\s/.test(l)){ const n = Math.min(4, Math.max(3, l.match(/^#+/)[0].length+1)); out += `<h${n}>${inl(l.replace(/^#+\s*/,''))}</h${n}>`; i++; continue; }
    if (/^>\s?/.test(l)){ const b=[]; while(i<lines.length && /^>\s?/.test(lines[i])) b.push(lines[i++].replace(/^>\s?/,'')); out += `<blockquote>${b.map(inl).join('<br>')}</blockquote>`; continue; }
    if (/^\|/.test(l)){ let rows=[]; while(i<lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]); rows = rows.filter(r=>!/^\|[\s:|-]+\|?$/.test(r)).map(r=>r.replace(/^\||\|$/g,'').split('|').map(c=>c.trim()));
      out += '<div class="scroll"><table>'+rows.map((r,k)=>'<tr>'+r.map(c=>k?`<td>${inl(c)}</td>`:`<th>${inl(c)}</th>`).join('')+'</tr>').join('')+'</table></div>'; continue; }
    if (/^\s*[-*]\s+/.test(l)){ const it=[]; while(i<lines.length && /^\s*[-*]\s+/.test(lines[i])) it.push(lines[i++].replace(/^\s*[-*]\s+/,'')); out += '<ul>'+it.map(x=>`<li>${inl(x)}</li>`).join('')+'</ul>'; continue; }
    if (/^\s*\d+[.)]\s+/.test(l)){ const it=[]; while(i<lines.length && (/^\s*\d+[.)]\s+/.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))){ const x=lines[i++]; if(/^\s*\d+[.)]\s+/.test(x)) it.push(x.replace(/^\s*\d+[.)]\s+/,'')); else it[it.length-1]+= ' '+x.trim(); } out += '<ol>'+it.map(x=>`<li>${inl(x)}</li>`).join('')+'</ol>'; continue; }
    if (!l.trim()){ i++; continue; }
    const p=[]; while(i<lines.length && lines[i].trim() && !/^(```|#{1,4}\s|>|\||\s*[-*]\s+|\s*\d+[.)]\s+)/.test(lines[i])) p.push(lines[i++]);
    if (!p.length) p.push(lines[i++]);
    out += `<p>${p.map(inl).join(' ')}</p>`;
  }
  return out;
}

/* ---------- store ---------- */
/* syl, lessons and prog always mean the current course */
const store = reactive({
  lang: 'vi', theme: window.__clfTheme === 'dark' ? 'dark' : 'light', course: 'clf',
  all: Object.fromEntries(Object.keys(COURSES).map(c=>[c, {syl:[], lessons:{}}])),
  progAll: Object.fromEntries(Object.keys(COURSES).map(c=>[c, {done:{}, quiz:{}}])), enroll: {}, dbState: 'loading',
  page: 'dashboard', day: 1, tab: 'theory', revealed: {}, drawer: false, query: '', coachOpen: false, coachNoCtx: false,
  get syl(){ return this.all[this.course].syl; },
  get lessons(){ return this.all[this.course].lessons; },
  get prog(){ return this.progAll[this.course]; }
});
try { store.lang = localStorage.getItem('clf-lang') || 'vi'; } catch(e) {}
for (const c of Object.keys(COURSES)){
  try { const p = JSON.parse(localStorage.getItem(c+'-prog')||'null'); if (p) store.progAll[c] = {done:p.done||{}, quiz:p.quiz||{}}; } catch(e) {}
}
try { store.enroll = JSON.parse(localStorage.getItem('clf-enroll')||'{}') || {}; } catch(e) {}
let progRef = null, dbRef = null;

/* enroll/<course>: {course, start, status: requested|active|paused}. The app writes "requested";
   Claude creates the scheduled digests and sets "active" (see the coach skill). */
async function setEnroll(c, data){
  const cur = store.enroll[c];
  store.enroll = {...store.enroll, [c]: data ? {...data} : undefined};
  if (!data) delete store.enroll[c];
  try { localStorage.setItem('clf-enroll', JSON.stringify(store.enroll)); } catch(e) {}
  if (!dbRef) return;
  try { const ref = dbRef.doc('enroll/'+c); data ? await ref.set(data) : await ref.delete(); }
  catch(e){ store.enroll = {...store.enroll, [c]: cur}; throw e; }
}

const t = () => { const x = COURSES[store.course].txt[store.lang]; return {...T[store.lang], ...x, lead: x.lead.replace('{days}', daysOf())}; };
const C = () => COURSES[store.course];
const H = c => COURSES[c || store.course].hash;
const dashHref = c => (c = c || store.course) === 'clf' ? '#dashboard' : '#' + c;
const pick = o => o == null ? '' : typeof o === 'string' ? o : (o[store.lang] || o.en || o.vi || '');
const fmt = d => !d ? '' : d.toLocaleDateString(store.lang==='vi'?'vi-VN':'en-GB',{weekday:'short',day:'numeric',month:'short'});

function saveProg(){
  try { for (const c of ORDER) localStorage.setItem(c+'-prog', JSON.stringify(store.progAll[c])); } catch(e) {}
  /* stored shape: CLF progress at the top level (as before), every other course under its key */
  const rest = Object.fromEntries(ORDER.filter(c=>c!=='clf').map(c=>[c, store.progAll[c]]));
  if (progRef) progRef.set(JSON.parse(JSON.stringify({...store.progAll.clf, ...rest}))).catch(()=>{});
}

/* theme: the learner's choice wins over the theme the claude.ai viewer sets */
const keepTheme = () => { if (document.documentElement.dataset.theme !== store.theme) document.documentElement.dataset.theme = store.theme; };
new MutationObserver(keepTheme).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

/* routing: plain hashes only. CLF: #dashboard #plan #day-N. Others: #<c> #<c>-plan #<c>-day-N */
const courseOfHash = h => { const m = h.slice(1).match(COURSE_RE); return m ? m[1] : 'clf'; };
function readHash(){
  const h = location.hash, m = h.match(/^#(?:([a-z]{3})-)?day-(\d+)$/);
  if (m && (!m[1] || COURSES[m[1]])){ const c = m[1] || 'clf', prev = store.course; store.course = c; const d = clampDay(+m[2]);
    if (store.page !== 'study' || store.day !== d || prev !== c){ store.page = 'study'; store.day = d; store.tab = 'theory'; store.query = ''; }
    store.drawer = false; nextTick(()=>scrollTo(0,0)); return; }
  store.drawer = false;
  if (h === '#coach'){ store.coachOpen = true; history.replaceState(null, '', store.page==='study' ? '#'+H()+'day-'+store.day : dashHref()); if (store.page !== 'study') store.page = 'dashboard'; return; }
  store.course = courseOfHash(h);
  store.page = 'dashboard';
  nextTick(()=>{ if (/plan$/.test(h)) document.getElementById('plan')?.scrollIntoView(); else scrollTo(0,0); });
}
const goDay = d => { location.hash = '#' + H() + 'day-' + clampDay(d); };
addEventListener('hashchange', readHash);

/* ---------- components ---------- */
const Ic = { props:{n:String, label:String}, template:`<svg class="i" :role="label?'img':null" :aria-label="label||null" :aria-hidden="label?null:'true'"><use :href="'#i-'+n"/></svg>` };

const AppHeader = {
  components:{Ic},
  setup(){
    const studyDay = computed(()=> store.page==='study' ? store.day : clampDay(todayN()));
    const studyHref = computed(()=> '#' + H() + 'day-' + studyDay.value);
    const themeLabel = computed(()=> store.theme==='dark' ? t().toLight : t().toDark);
    const toggleTheme = () => { store.theme = store.theme==='dark' ? 'light' : 'dark'; keepTheme(); try{localStorage.setItem('clf-theme',store.theme)}catch(e){} };
    const setLang = l => { store.lang = l; try{localStorage.setItem('clf-lang',l)}catch(e){} };
    return { store, t, studyHref, dashHref, themeLabel, toggleTheme, setLang };
  },
  template:`<header><div class="wrap">
    <a class="logo" :href="dashHref()" aria-label="AWS Coach"><span class="m"><Ic n="cloud"/></span>AWS Coach</a>
    <nav class="pnav" aria-label="Pages" style="display:flex">
      <a :href="dashHref()" :aria-current="store.page==='dashboard'?'page':null"><Ic n="grid"/><span>{{ t().dash }}</span></a>
      <a :href="studyHref" :aria-current="store.page==='study'?'page':null"><Ic n="book"/><span>{{ t().study }}</span></a>
      <a href="game/index.html" :title="t().gameT"><Ic n="game"/><span>{{ t().game }}</span></a>
      <a href="#coach" role="button" :aria-expanded="store.coachOpen" aria-controls="coach" @click.prevent="store.coachOpen=!store.coachOpen"><Ic n="chat"/><span>{{ t().coach }}</span></a>
    </nav>
    <button class="tbtn" type="button" @click="toggleTheme" :aria-label="themeLabel" :title="themeLabel" :aria-pressed="store.theme==='dark'">
      <Ic :n="store.theme==='dark' ? 'sun' : 'moon'"/></button>
    <div class="seg" role="group" aria-label="Language">
      <button type="button" :aria-pressed="store.lang==='vi'" @click="setLang('vi')" aria-label="Tiếng Việt"><span class="lg">Tiếng Việt</span><span class="sh">VI</span></button><button type="button" :aria-pressed="store.lang==='en'" @click="setLang('en')" aria-label="English"><span class="lg">English</span><span class="sh">EN</span></button>
    </div>
  </div></header>`
};

const DashboardPage = {
  components:{Ic},
  setup(){
    const n = computed(()=> todayN());
    const idx = computed(()=> todayIdx());
    const kept = computed(()=> keptOf());
    const credit = computed(()=> creditOf());
    const doneCount = computed(()=> store.syl.filter(s=>isDone(s.day)).length);
    const ready = computed(()=> store.syl.filter(s=>lessonAt(s.day)).length);
    const shared = computed(()=>{ const by = {}; let n = 0, cr = 0;
      for (const s of store.syl){ const w = sharedWith(s.day); if (!w.length) continue; n++;
        const x = creditAt(s.day); if (x){ cr++; by[x.c] = (by[x.c]||0)+1; } }
      return {n, cr, by: Object.entries(by).map(([c,k])=>t().shBy(COURSES[c].code, k)),
        with: [...new Set(store.syl.flatMap(s=>sharedWith(s.day).map(x=>x.c)))].map(c=>COURSES[c].code)}; });
    const bars = computed(()=> C().domains.map(k=>{
      const days = store.syl.filter(s=>s.domain===k), d = days.filter(s=>isDone(s.day)).length;
      return {k, c:DOM[k].c, label:DOM[k][store.lang]+' · '+DOM[k].w+'%', d, total:days.length, pct: days.length ? d/days.length*100 : 0}; }));
    const quizPct = computed(()=>{ let r=0,a=0; for (const s of store.syl){ const x = creditAt(s.day) || {c:store.course, day:s.day}, q = store.progAll[x.c].quiz[x.day], L = store.all[x.c].lessons[x.day]; if (q && L){ r+=q.right||0; a+=(L.quiz||[]).length; } } return a ? Math.round(r/a*100)+'%' : '–'; });
    const D = computed(()=> daysOf());
    const left = computed(()=> startOf() ? Math.max(0, kept.value.length - idx.value) : '–');
    const en = computed(()=> store.enroll[store.course] || null);
    const status = computed(()=> en.value?.status || 'none');
    const tomorrow = () => { const d = new Date(); d.setDate(d.getDate()+1); return iso(d); };
    const pickDate = ref(tomorrow());
    const askText = computed(()=> t().ask(C().code, en.value?.start || ''));
    const busy = ref(false), err = ref('');
    const startCourse = async () => { if (!pickDate.value) return; busy.value = true; err.value = '';
      try { const c = store.course; await setEnroll(c, {course: c, start: pickDate.value, status: 'requested', requestedAt: Date.now(), credit: computeCredit(c, pickDate.value)}); }
      catch(e){ err.value = String(e?.message || e); } busy.value = false; };
    const cancelCourse = async () => { busy.value = true; err.value = '';
      try { await setEnroll(store.course, null); } catch(e){ err.value = String(e?.message || e); } busy.value = false; };
    const copied = ref(false);
    const copyAsk = () => navigator.clipboard?.writeText(askText.value).then(()=>{ copied.value = true; setTimeout(()=>copied.value=false, 1500); }).catch(()=>{});
    /* next lesson: first lesson that exists and is not done, else today's day */
    const nextDay = computed(()=>{
      const ready = kept.value.find(d=>store.lessons[d] && !store.prog.done[d]);
      return ready || clampDay(n.value || kept.value[0] || 1);
    });
    const nextSyl = computed(()=> store.syl[nextDay.value-1]);
    const weeks = computed(()=>{ const w=[]; for (let i=1;i<=Math.ceil(D.value/7);i++) w.push({w:i, days: store.syl.filter(s=>s.week===i)}); return w; });
    const legend = computed(()=> [...C().domains, 'review', 'exam'].map(k=>({k, ...DOM[k]})));
    const courses = computed(()=> Object.entries(LEVELS).map(([lv, name])=>({lv, name: name[store.lang],
      items: Object.entries(COURSES).filter(([k,o])=>o.level===lv).map(([k,o])=>{ const e = store.enroll[k], st = e?.status || 'none', m = todayIdx(k);
        return {k, href: dashHref(k), code:o.code, name:o.name[store.lang],
          info: st==='active' && m>=1 ? t().live(m, keptOf(k).length) : st==='active' || st==='requested' ? t().startsOnL+' '+fmt(parseDay(e.start)) : t().st[st]}; })})).filter(g=>g.items.length));
    const crName = s => { const x = creditAt(s.day); return x ? t().crCell(COURSES[x.c].code, x.day) : ''; };
    const cellLabel = s => { const st = isDone(s.day) ? t().stDone : lessonAt(s.day) ? t().stReady : ''; return `${t().day} ${s.day}: ${pick(s.title)}${crName(s)?' · '+crName(s):''}${st?' ('+st+')':''}`; };
    return { store, t, C, pick, fmt, dateOf, parseDay, clampDay, DOM, legend, courses, H, D, en, status, idx, kept, credit, shared, isDone, lessonAt, crName, pickDate, askText, busy, err, startCourse, cancelCourse, copied, copyAsk, scrollEnroll: () => document.getElementById('enroll')?.scrollIntoView({behavior:'smooth'}), n, doneCount, ready, bars, quizPct, left, nextDay, nextSyl, weeks, cellLabel, goDay,
      ring: computed(()=> 314.16 * (1 - doneCount.value/D.value)) };
  },
  template:`<main>
  <nav class="wrap courses" :aria-label="t().courses">
    <div v-for="g in courses" :key="g.lv" class="cgrp" role="group" :aria-label="g.name"><span class="clv">{{ g.name }}</span>
      <a v-for="c in g.items" :key="c.k" :href="c.href" :aria-current="store.course===c.k?'page':null">
        <b>{{ c.code }}</b><span>{{ c.name }} · {{ c.info }}</span></a></div>
  </nav>
  <section class="wrap hero">
    <div>
      <span class="badge"><Ic n="award"/>{{ t().badge }}</span>
      <h1 v-html="t().title"></h1>
      <p class="lead">{{ t().lead }}</p>
      <div class="ctas">
        <button v-if="status==='active' || status==='requested'" class="btn" type="button" @click="goDay(store.lessons[clampDay(n)] ? clampDay(n) : nextDay)"><Ic n="book"/>{{ n < 1 ? t().preview : t().today }}</button>
        <a v-else class="btn" href="#enroll" @click.prevent="scrollEnroll"><Ic n="award"/>{{ t().enK }}</a>
        <a class="btn ghost" :href="'#'+H()+'plan'">{{ t().plan }}</a>
      </div>
      <ul class="checks"><li v-for="c in t().checks" :key="c"><Ic n="check-c"/>{{ c }}</li></ul>
    </div>
    <div class="viz">
      <div class="card pcard">
        <div class="top"><h2>{{ t().pTitle }}</h2><span class="live">{{ status==='active' || status==='requested' ? t().live(idx, kept.length) : t().st[status] }}</span></div>
        <div class="ringbox">
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--bg-alt)" stroke-width="11"/>
            <circle cx="60" cy="60" r="50" fill="none" stroke="url(#g)" stroke-width="11" stroke-linecap="round" stroke-dasharray="314.16" :stroke-dashoffset="ring" style="transition:stroke-dashoffset .8s ease"/>
            <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="var(--primary)"/><stop offset="1" stop-color="var(--primary-2)"/></linearGradient></defs></svg>
          <div class="c"><strong>{{ doneCount }}</strong><span>{{ t().doneL(D) }}</span></div>
        </div>
        <p class="sub">{{ t().sub(ready) }}</p>
        <div class="bars">
          <div class="bar" v-for="b in bars" :key="b.k" :style="{'--c':b.c}"><div class="l"><span>{{ b.label }}</span><b>{{ b.d }}/{{ b.total }}</b></div><div class="t"><i :style="{width:b.pct+'%'}"></i></div></div>
        </div>
      </div>
      <div class="float f1"><span class="ic"><Ic n="trend"/></span><div><strong>{{ quizPct }}</strong><span>{{ t().quiz }}</span></div></div>
      <div class="float f2"><span class="ic"><Ic n="cal"/></span><div><strong>{{ left }}</strong><span>{{ t().left }}</span></div></div>
    </div>
  </section>

  <section class="band alt" id="enroll" v-if="status!=='active'">
    <div class="wrap">
      <div class="card enroll" v-if="status==='requested'">
        <span class="kick"><Ic n="cal"/>{{ t().st.requested }}</span>
        <h3>{{ t().reqT(fmt(parseDay(en.start))) }}</h3>
        <p>{{ t().reqL }}</p>
        <div class="ask"><code>{{ askText }}</code><button class="btn sm" type="button" @click="copyAsk"><Ic n="check" v-if="copied"/>{{ copied ? t().copied : t().copy }}</button></div>
        <button class="btn ghost sm" type="button" :disabled="busy" @click="cancelCourse">{{ t().enCancel }}</button>
      </div>
      <form class="card enroll" v-else @submit.prevent="startCourse">
        <span class="kick"><Ic n="award"/>{{ t().enK }} · {{ C().code }}</span>
        <h3>{{ t().enT }}</h3>
        <p>{{ status==='paused' ? t().pauseL : t().enL }}</p>
        <div class="row"><label>{{ t().enDate }}<input type="date" v-model="pickDate" required></label>
          <button class="btn" type="submit" :disabled="busy"><Ic n="book"/>{{ t().enGo }}</button></div>
        <p v-if="store.dbState==='off'" class="note">{{ t().noDb }}</p>
      </form>
      <p v-if="err" class="note" role="alert">{{ err }}</p>
    </div>
  </section>
  <section class="band" v-if="shared.n">
    <div class="wrap">
      <div class="card shared">
        <span class="ic"><Ic n="repeat"/></span>
        <div><span class="kick">{{ t().shK }}</span>
          <h3>{{ shared.cr ? t().shT(shared.cr, kept.length) : t().shT0(shared.n) }}</h3>
          <p>{{ shared.cr ? t().shL : t().shL0 }} <b>{{ shared.cr ? shared.by.join(' · ') : shared.with.join(' · ') }}</b></p></div>
      </div>
    </div>
  </section>
  <section class="band alt" v-if="nextSyl && status==='active'">
    <div class="wrap">
      <div class="card next">
        <div>
          <span class="kick"><Ic n="trend"/>{{ t().nextK }} · {{ t().day }} {{ nextDay }}<template v-if="dateOf(nextDay)"> · {{ fmt(dateOf(nextDay)) }}</template></span>
          <h3>{{ pick(store.lessons[nextDay]?.title) || pick(nextSyl.title) }}</h3>
          <span class="pill" :style="{'--c':DOM[nextSyl.domain].c}">{{ DOM[nextSyl.domain][store.lang] }}</span>
          <p class="lab"><Ic n="flask"/><span><b>{{ t().nextLab }}:</b> {{ pick(nextSyl.lab) }}</span></p>
        </div>
        <button class="btn" type="button" @click="goDay(nextDay)">{{ t().nextGo }}<Ic n="right"/></button>
      </div>
    </div>
  </section>

  <section class="band" id="plan">
    <div class="wrap">
      <div class="head"><span class="badge">{{ t().sBadge }}</span><h2>{{ t().sTitle(D, C().domains.length) }}</h2><p>{{ t().sLead }}</p></div>
      <div class="legend"><span v-for="o in legend" :key="o.k" :style="{'--c':o.c}">{{ o[store.lang] }}{{ o.w ? ' '+o.w+'%' : '' }}</span><span v-if="shared.cr" class="lcr"><Ic n="repeat"/>{{ t().crK }}</span></div>
      <div class="grid" id="grid" :aria-label="t().sTitle(D, C().domains.length)">
        <template v-for="w in weeks" :key="w.w">
          <span class="wk">{{ t().wk }}{{ w.w }}</span>
          <button v-for="s in w.days" :key="s.day" type="button" class="cell"
            :class="{ready:lessonAt(s.day), done:isDone(s.day), today:s.day===n, cr:credit[s.day]}"
            :style="{'--c':DOM[s.domain].c}" :aria-label="cellLabel(s)" :title="t().day+' '+s.day+': '+pick(s.title)+(crName(s)?' · '+crName(s):'')" @click="goDay(s.day)">
            {{ s.day }}<Ic v-if="isDone(s.day)" n="check"/><Ic v-else-if="credit[s.day]" n="repeat"/></button>
          <span v-for="k in 7 - w.days.length" :key="'e'+k"></span>
        </template>
      </div>
    </div>
  </section>
  </main>`
};

const QuizPanel = {
  components:{Ic}, props:{lesson:Object, day:Number, course:String},
  setup(props){
    const sel = reactive({});
    const P = () => store.progAll[props.course || store.course];
    const saved = computed(()=> P().quiz[props.day] || null);
    const qs = computed(()=> props.lesson.quiz || []);
    const multi = q => (q.correct||[]).length > 1;
    const noteNeeded = q => multi(q) && !/\((choose|chọn)\s*\d/i.test(pick(q.q)||'');
    const answered = computed(()=> qs.value.filter((q,i)=> (sel[i]||[]).length).length);
    const complete = computed(()=> answered.value === qs.value.length);
    const toggle = (i, j, q) => { if (multi(q)){ const a = sel[i] ? [...sel[i]] : []; const k = a.indexOf(j); k<0 ? a.push(j) : a.splice(k,1); sel[i] = a; } else sel[i] = [j]; };
    const isSel = (i,j) => saved.value ? (saved.value.ans[i]||[]).includes(j) : (sel[i]||[]).includes(j);
    const state = (i,j,q) => { if (!saved.value) return ''; const ok = (q.correct||[]).includes(j); return ok ? 'ok' : isSel(i,j) ? 'bad' : ''; };
    const submit = () => { if (!complete.value) return; const ans = {}; let right = 0;
      qs.value.forEach((q,i)=>{ const v = (sel[i]||[]).slice(); ans[i] = v; if (v.slice().sort().join() === (q.correct||[]).slice().sort().join()) right++; });
      P().quiz[props.day] = {ans, right, at: Date.now()}; saveProg(); };
    const retry = () => { delete P().quiz[props.day]; for (const k in sel) delete sel[k]; saveProg(); };
    return { t, pick, md:(s)=>md(s,t().copy), qs, multi, noteNeeded, answered, complete, toggle, isSel, state, saved, submit, retry };
  },
  template:`<form @submit.prevent="submit">
    <p v-if="!qs.length" class="empty">{{ t().noQuiz }}</p>
    <fieldset class="q" v-for="(q,i) in qs" :key="i">
      <legend class="sr">{{ pick(q.q) }}</legend>
      <p>{{ i+1 }}. {{ pick(q.q) }} <span v-if="noteNeeded(q)" class="note">({{ t().choose(q.correct.length) }})</span></p>
      <label v-for="(o,j) in pick(q.options)" :key="j" :class="state(i,j,q)">
        <input :type="multi(q)?'checkbox':'radio'" :name="'q'+i" :value="j" :checked="isSel(i,j)" :disabled="!!saved" @change="toggle(i,j,q)">
        <span>{{ o }}</span>
        <span class="mk" v-if="state(i,j,q)==='ok'"><Ic n="check"/>{{ t().right }}</span>
        <span class="mk" v-else-if="state(i,j,q)==='bad'"><Ic n="x"/>{{ t().wrong }}</span>
      </label>
      <div class="ex" v-if="saved" v-html="md(pick(q.explain))"></div>
    </fieldset>
    <div v-if="qs.length && !saved" class="qsub"><button class="btn" type="submit" :aria-disabled="!complete" :class="{off:!complete}">{{ t().check }}</button><span class="note" aria-live="polite">{{ complete ? t().answered(answered, qs.length) : t().needAll+' '+t().answered(answered, qs.length) }}</span></div>
    <div v-if="saved" class="score"><strong>{{ t().score }}: {{ saved.right }}/{{ qs.length }}</strong><button class="btn ghost sm" type="button" @click="retry"><Ic n="repeat"/>{{ t().retry }}</button></div>
  </form>`
};

const DayDrawer = {
  components:{Ic},
  setup(){
    const panel = ref(null), input = ref(null);
    const list = computed(()=>{ const q = store.query.trim().toLowerCase();
      return store.syl.filter(s=>{ if(!q) return true; const L=store.lessons[s.day]; return [s.title.en,s.title.vi,pick(s.lab),s.lab?.en,L&&pick(L.theory)].join(' ').toLowerCase().includes(q); }); });
    const close = () => { store.drawer = false; nextTick(()=>document.getElementById('openDays')?.focus()); };
    const onKey = e => { if (e.key === 'Escape' && store.drawer) close(); };
    onMounted(()=>addEventListener('keydown', onKey)); onBeforeUnmount(()=>removeEventListener('keydown', onKey));
    watch(()=>store.drawer, v=>{ if (v) nextTick(()=>{ input.value?.focus(); panel.value?.querySelector('[aria-current=true]')?.scrollIntoView({block:'center'}); }); });
    return { store, t, pick, DOM, list, close, panel, input, goDay, isDone, lessonAt, creditAt, COURSES };
  },
  template:`<transition name="fade"><div class="scrim" v-if="store.drawer" @click="close"></div></transition>
  <transition name="slide"><div class="drawer" v-if="store.drawer" ref="panel" role="dialog" aria-modal="true" :aria-label="t().days">
    <div class="dh"><h2>{{ t().days }}</h2><button class="ibtn" type="button" @click="close" :aria-label="t().close"><Ic n="x"/></button></div>
    <label class="search"><Ic n="search"/><input ref="input" v-model="store.query" type="search" :placeholder="t().search" :aria-label="t().search"></label>
    <ol id="list">
      <li v-for="s in list" :key="s.day">
        <div v-if="!store.query && (s.day-1)%7===0" class="wkh">{{ t().week }} {{ s.week }}</div>
        <button type="button" :aria-current="s.day===store.day" :style="{'--c':DOM[s.domain].c}" @click="goDay(s.day)">
          <span class="n" :class="{d:isDone(s.day)}"><Ic v-if="isDone(s.day)" n="check" :label="t().stDone"/><template v-else>{{ s.day }}</template></span>
          <span class="s" :class="{locked:!lessonAt(s.day)}">{{ pick(s.title) }}<small v-if="creditAt(s.day)" class="crs"><Ic n="repeat"/>{{ t().crCell(COURSES[creditAt(s.day).c].code, creditAt(s.day).day) }}</small></span>
        </button>
      </li>
    </ol>
  </div></transition>`
};

const StudyPage = {
  components:{Ic, QuizPanel, DayDrawer},
  setup(){
    const s = computed(()=> store.syl[store.day-1]);
    /* a credited day shows the original lesson; progress and quiz belong to it */
    const cr = computed(()=> creditAt(store.day));
    const src = computed(()=> cr.value || {c: store.course, day: store.day});
    const L = computed(()=> store.all[src.value.c].lessons[src.value.day]);
    const done = computed(()=> !!store.progAll[src.value.c].done[src.value.day]);
    const has = k => { const l = L.value; return !!(l && (k==='quiz' ? (l.quiz||[]).length : pick(l[k]))); };
    const tab = computed(()=> has(store.tab) ? store.tab : (TABS.find(has) || 'theory'));
    const hidden = computed(()=> tab.value==='answer' && !store.revealed[H(src.value.c)+src.value.day] && !done.value);
    const html = computed(()=> L.value && has(tab.value) ? md(pick(L.value[tab.value]), t().copy) : '');
    const games = computed(()=> (window.GAME_LEVELS || []).filter(g => g.course === store.course && g.day === store.day));
    const toggleDone = () => { const {c, day: d} = src.value, P = store.progAll[c]; if (P.done[d]) delete P.done[d]; else P.done[d] = true; saveProg(); };
    const onBody = e => { const b = e.target.closest('button.copy'); if (!b) return;
      navigator.clipboard?.writeText(b.nextElementSibling.textContent).then(()=>{ b.textContent = t().copied; setTimeout(()=>b.textContent = t().copy, 1500); }).catch(()=>{}); };
    const onKey = e => { if (store.drawer || e.target.closest('input,textarea,select')) return;
      if (e.key==='ArrowLeft' && store.day>1) goDay(store.day-1); if (e.key==='ArrowRight' && store.day<daysOf()) goDay(store.day+1); };
    onMounted(()=>addEventListener('keydown', onKey)); onBeforeUnmount(()=>removeEventListener('keydown', onKey));
    return { store, t, C, H, pick, fmt, dateOf, todayN, daysOf, startOf, dashHref, DOM, TABS, TAB_IC, s, L, cr, src, done, COURSES, has, tab, hidden, html, toggleDone, onBody, goDay, games, GAME_EN: window.GAME_EN || {},
      setTab: k => { store.tab = k; }, reveal: () => { store.revealed[H(src.value.c)+src.value.day] = true; },
      askCoach: () => { store.coachNoCtx = false; store.coachOpen = true; } };
  },
  template:`<main class="wrap study" v-if="s">
    <div class="sbar">
      <a class="ibtn" :href="dashHref()"><Ic n="left"/><span class="lbl">{{ t().dash }}</span></a>
      <button class="ibtn" id="openDays" type="button" @click="store.drawer=true" aria-haspopup="dialog"><Ic n="list"/><span class="lbl">{{ t().days }}</span></button>
      <span class="grow"></span>
      <span class="pos">{{ t().day }} {{ store.day }}/{{ daysOf() }}</span>
      <button class="ibtn" type="button" :disabled="store.day<=1" @click="goDay(store.day-1)" :aria-label="t().prev"><Ic n="left"/></button>
      <button class="ibtn" type="button" :disabled="store.day>=daysOf()" @click="goDay(store.day+1)" :aria-label="t().next"><Ic n="right"/></button>
    </div>
    <article class="card focus" aria-live="polite" @click="onBody">
      <div class="meta"><span class="pill" :style="{'--c':DOM[s.domain].c}">{{ DOM[s.domain][store.lang] }}</span><span>{{ C().short }} · {{ t().day }} {{ store.day }} · {{ t().week }} {{ s.week }}<template v-if="dateOf(store.day)"> · {{ fmt(dateOf(store.day)) }}</template></span></div>
      <h2 class="t">{{ pick(L?.title) || pick(s.title) }}</h2>
      <div v-if="cr" class="crbox"><span class="ic"><Ic n="repeat"/></span><div><span class="kick">{{ t().crK }}</span><b>{{ t().crT(COURSES[cr.c].code, cr.day) }}</b><p>{{ L ? t().crL : t().crL2 }}</p></div>
        <a class="btn ghost sm" :href="'#' + H(cr.c) + 'day-' + cr.day">{{ t().crGo }}<Ic n="right"/></a></div>
      <template v-if="!L && cr"></template>
      <template v-else-if="!L">
        <p class="empty" v-if="store.dbState==='loading'">{{ t().loading }}</p>
        <div class="empty" v-else><p v-if="!startOf()">{{ t().notStarted }}</p><p v-else-if="store.day < todayN()">{{ t().missed }}</p><p v-else>{{ t().notYet }} <strong>{{ fmt(dateOf(store.day)) }}</strong>.</p><p>{{ t().planned }}: <strong>{{ pick(s.lab) }}</strong></p></div>
      </template>
      <template v-else>
        <div class="tabs" role="tablist">
          <button v-for="k in TABS" :key="k" type="button" role="tab" :aria-selected="k===tab" :disabled="!has(k)" @click="setTab(k)"><Ic :n="TAB_IC[k]"/>{{ t().tabs[k] }}</button>
        </div>
        <div v-if="hidden" class="spoil"><span class="ic"><Ic n="key"/></span><p>{{ t().spoil }}</p><button class="btn sm" type="button" @click="reveal"><Ic n="eye"/>{{ t().reveal }}</button></div>
        <QuizPanel v-else-if="tab==='quiz'" :lesson="L" :day="src.day" :course="src.c" :key="'q'+src.c+src.day"/>
        <div v-else class="md" v-html="html || '<p class=empty>'+(tab==='answer'?t().answerLater:t().noTab)+'</p>'"></div>
      </template>
      <div v-if="games.length" class="gamecta"><span class="ic"><Ic n="game"/></span><div><b>{{ t().gameT }}</b><p>{{ t().gameL }}</p>
        <a v-for="g in games" :key="g.id" class="btn sm" :href="'game/index.html#play-' + g.id"><Ic n="game"/>{{ t().gamePlay }}: {{ store.lang === 'en' && GAME_EN[g.id] ? GAME_EN[g.id].name : g.name }}</a></div></div>
      <div class="foot">
        <div><button class="btn ghost sm" type="button" :disabled="store.day<=1" @click="goDay(store.day-1)"><Ic n="left"/>{{ t().prev }}</button><button class="btn ghost sm" type="button" :disabled="store.day>=daysOf()" @click="goDay(store.day+1)">{{ t().next }}<Ic n="right"/></button></div>
        <button class="btn ghost sm" type="button" @click="askCoach"><Ic n="chat"/>{{ t().askLesson }}</button>
        <button v-if="L" class="btn sm" type="button" @click="toggleDone"><Ic n="check"/>{{ done ? t().unmark : t().mark }}</button>
      </div>
      <p v-if="store.dbState==='off'" class="note">{{ t().offline }}</p>
    </article>
    <DayDrawer/>
  </main>`
};

/* ---------- coach chatbot ---------- */
const CP = window.CoachPrompts;
const chat = reactive({ msgs: [], busy: false, status: '' });
try { const x = JSON.parse(localStorage.getItem('clf-coach-chat')||'[]'); if (Array.isArray(x)) chat.msgs = x.filter(m=>m && (m.role==='user'||m.role==='assistant') && typeof m.text==='string').slice(-40); } catch(e) {}
const saveChat = () => { try { localStorage.setItem('clf-coach-chat', JSON.stringify(chat.msgs.filter(m=>!m.local).slice(-40))); } catch(e) {} };
let samplePromise = null;
const getSample = () => samplePromise || (samplePromise = (window.claude?.use ? claude.use('sample') : Promise.resolve(null)).catch(()=>null));

/* lesson context: the study page the learner has open, unless they removed it */
const coachCtx = () => store.page === 'study' && !store.coachNoCtx ? {course: store.course, day: store.day} : null;
watch(()=>[store.page, store.course, store.day], ()=>{ store.coachNoCtx = false; });
/* lesson context: course + day title + the day's key points (course content only) */
/* game levels for the coach: a short catalogue, plus the full text of the levels that use the open lesson */
function gameContext(c){
  const G = window.GAME_LEVELS || [], EN = window.GAME_EN || {}, en = store.lang === 'en';
  if (!G.length) return '';
  const T = g => (en && EN[g.id]) || g;
  const syl = (co, d) => { const s = store.all[co] && store.all[co].syl[d-1]; return s ? (s.title[store.lang] || s.title.en) : ''; };
  const study = g => (g.study || []).map(x => `${COURSES[g.course].code} Day ${x.day} "${syl(g.course, x.day)}"`).join('; ');
  const cat = G.map(g => `- ${g.id}: ${COURSES[g.course].code}, "${T(g).name}", teaches ${T(g).learn || g.learn}; lessons: ${study(g)}`).join('\n');
  const rel = c ? G.filter(g => g.course === c.course && (g.study || []).some(x => x.day === c.day)) : [];
  const full = rel.slice(0, 4).map(g => { const t = T(g);
    return `Level ${g.id} "${t.name}": ${t.story}\nWhat it teaches: ${t.lesson}\nExam tip: ${t.exam}\nHints: ${(t.hints || []).map((h, i) => (i+1) + '. ' + h).join(' ')}`; }).join('\n\n');
  return `\n\nThe app's game "Trụ Vững AWS" has these levels (id, course, name, concept, lessons to study for it):\n${cat}` +
    (full ? `\n\nGame levels that use the open lesson, in detail:\n${full}` : '');
}
function coachContext(){
  const c = coachCtx();
  if (!c) return 'The learner is asking a general question; this app has courses for ' + ORDER.map(k=>COURSES[k].code).join(', ') + '.' + gameContext(null);
  const o = COURSES[c.course], syl = store.all[c.course].syl[c.day-1], L = store.all[c.course].lessons[c.day];
  const title = syl ? syl.title.en : '';
  const key = L ? String((L.summary && (L.summary.en || L.summary.vi)) || '').slice(0, 1500) : '';
  return `The learner is studying ${o.code}, Day ${c.day}: "${title}". Lab: "${syl ? (syl.lab.en || '') : ''}".` + (key ? `\nThe lesson's key points:\n${key}` : '') + gameContext(c);
}

const CoachPanel = {
  components:{Ic},
  setup(){
    const input = ref(''), box = ref(null), field = ref(null);
    let ctrl = null;
    const avail = ref(null);
    getSample().then(s=>{ avail.value = !!s; });
    const ctxLabel = computed(()=>{ const c = coachCtx(); if (!c) return ''; const s = store.all[c.course].syl[c.day-1];
      return `${COURSES[c.course].code} · ${t().day} ${c.day}${s ? ': '+pick(s.title) : ''}`; });
    const starters = computed(()=> (CP.starters[store.course] || CP.starters.clf)[store.lang]);
    const scroll = () => nextTick(()=>{ const el = box.value; if (el) el.scrollTop = chat.msgs.length ? el.scrollHeight : 0; });
    const html = m => md(m.text, t().copy);
    const refuse = () => CP.refusal[store.lang];
    const fail = e => { const code = e?.code;
      return code === 'not_granted' ? t().coachDenied : code === 'rate_limited' ? t().coachBusy : t().coachErr + ' ' + String(e?.message || e || ''); };
    async function ask(text){
      text = String(text || '').trim(); if (!text || chat.busy) return;
      const sample = await getSample();
      chat.msgs.push({role:'user', text}); input.value = ''; saveChat(); scroll();
      if (!sample){ chat.msgs.push({role:'assistant', text:t().coachOff, local:true}); scroll(); return; }
      chat.busy = true; chat.status = t().thinking; ctrl = new AbortController();
      const history = chat.msgs.filter(m=>!m.local);
      const bot = reactive({role:'assistant', text:'', pending:true});
      try {
        /* 1. quick scope check; when it fails or is unsure, the coach's own rules still apply */
        let inScope = true;
        try { const v = await sample.json(CP.scopeCheck(history), {modelTier:'quick', cache:false, signal: ctrl.signal}); if (v && v.inScope === false) inScope = false; }
        catch(e){ if (e?.name === 'AbortError') throw e; if (e?.code === 'not_granted' || e?.code === 'rate_limited') throw e; }
        chat.msgs.push(bot); scroll();
        if (!inScope){ bot.text = refuse(); bot.refused = true; return; }
        /* 2. the coach: no web search, no tools */
        const r = await sample(CP.messages(history, coachContext()), {cache:false, signal: ctrl.signal,
          onText: ({text}) => { bot.text = String(text||'').trim().startsWith(CP.OUT) ? '' : text; scroll(); }});
        const out = String(r?.text || '').trim();
        if (!out || out.startsWith(CP.OUT)){ bot.text = refuse(); bot.refused = true; }
        else { bot.text = out + (r.truncated ? '\n\n' + t().cut : ''); }
      } catch(e){
        if (e?.name === 'AbortError'){ if (!bot.text) bot.text = '…'; if (!chat.msgs.includes(bot)) chat.msgs.push(bot); }
        else { const msg = {role:'assistant', text: fail(e), local:true}; if (chat.msgs.includes(bot)) chat.msgs.splice(chat.msgs.indexOf(bot), 1, msg); else chat.msgs.push(msg); }
      } finally {
        bot.pending = false; chat.busy = false; chat.status = ''; ctrl = null; saveChat(); scroll();
        nextTick(()=>field.value?.focus());
      }
    }
    const stop = () => ctrl?.abort();
    const clear = () => { stop(); chat.msgs = []; saveChat(); };
    const onKey = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); ask(input.value); } };
    const panel = ref(null);
    let opener = null;
    const close = () => { store.coachOpen = false; };
    watch(()=>store.coachOpen, v=>{ if (v){ opener = document.activeElement; nextTick(()=>{ scroll(); field.value?.focus(); }); }
      else nextTick(()=>{ (opener && document.contains(opener) ? opener : document.getElementById('coachFab'))?.focus?.(); }); });
    onMounted(()=>{ if (store.coachOpen) nextTick(()=>{ scroll(); field.value?.focus(); }); });
    return { store, t, C, chat, input, box, field, avail, ctxLabel, starters, html, ask, stop, clear, onKey,
      dropCtx: () => { store.coachNoCtx = true; }, close, panel };
  },
  template:`<button v-show="!store.coachOpen" id="coachFab" class="fab" type="button" @click="store.coachOpen=true" :aria-label="t().coach" aria-controls="coach" :aria-expanded="store.coachOpen">
    <Ic n="chat"/><span>{{ t().coach }}</span><i v-if="chat.busy" class="dot" aria-hidden="true"></i></button>
  <transition name="pop"><section v-show="store.coachOpen" id="coach" ref="panel" class="coachpop" role="dialog" aria-modal="false" aria-labelledby="coachTitle" @keydown.esc.stop="close">
    <div class="chd">
      <span class="av"><Ic n="chat"/></span>
      <div class="tt"><h2 id="coachTitle">{{ t().coachT }}</h2><span>AWS · {{ C().code }}</span></div>
      <button v-if="chat.msgs.length" class="ibtn" type="button" @click="clear" :aria-label="t().clear" :title="t().clear"><Ic n="trash"/></button>
      <button class="ibtn" type="button" @click="close" :aria-label="t().close" :title="t().close"><Ic n="x"/></button>
    </div>
    <div class="ctx" v-if="ctxLabel"><span><Ic n="book"/>{{ t().ctxL }}: <b>{{ ctxLabel }}</b></span><button class="ibtn" type="button" @click="dropCtx" :aria-label="t().ctxClear" :title="t().ctxClear"><Ic n="x"/></button></div>
    <div class="msgs" ref="box" aria-live="polite">
      <div v-if="!chat.msgs.length" class="starters">
        <p class="note">{{ t().coachL }}</p>
        <p class="note"><b>{{ t().tryAsk }}</b></p>
        <button v-for="q in starters" :key="q" type="button" class="chip" @click="ask(q)" :disabled="chat.busy || avail===false">{{ q }}</button>
      </div>
      <div v-for="(m,i) in chat.msgs" :key="i" class="msg" :class="[m.role, {refused:m.refused, local:m.local}]">
        <span class="who">{{ m.role==='user' ? t().you : t().bot }}</span>
        <div v-if="m.role==='user'" class="bubble"><p>{{ m.text }}</p></div>
        <div v-else class="bubble md" v-html="m.text ? html(m) : '<p class=note>'+t().thinking+'</p>'"></div>
      </div>
    </div>
    <form class="ask" @submit.prevent="ask(input)">
      <textarea ref="field" v-model="input" rows="1" maxlength="2000" :placeholder="t().coachPh" :aria-label="t().coachPh" @keydown="onKey" :disabled="avail===false"></textarea>
      <button v-if="chat.busy" class="btn sm" type="button" @click="stop" :aria-label="t().stop"><Ic n="x"/></button>
      <button v-else class="btn sm" type="submit" :disabled="!input.trim() || avail===false" :aria-label="t().send"><Ic n="send"/></button>
    </form>
    <p class="note foot">{{ avail===false ? t().coachOff : t().coachNote }}</p>
  </section></transition>`
};

const App = {
  components:{AppHeader, DashboardPage, StudyPage, CoachPanel},
  setup(){
    watch(()=>store.lang, l=>{ document.documentElement.lang = l; }, {immediate:true});
    watch(()=>store.coachOpen, v=>{ document.body.classList.toggle('coach-open', v); }, {immediate:true});
    watch(()=>[store.page, store.day, store.lang, store.course], ()=>{
      const s = store.syl[store.day-1];
      document.title = store.page==='study' && s ? `${C().short} ${t().day} ${store.day} · ${pick(s.title)}` : `AWS Coach · ${C().code}`;
    }, {immediate:true});
    return { store, t };
  },
  template:`<AppHeader/>
    <DashboardPage v-if="store.page==='dashboard'"/>
    <StudyPage v-else/>
    <footer><div class="wrap"><span>AWS Coach · 11 AWS certifications</span><span>{{ t().foot }} <a href="https://www.youtube.com/watch?v=NhDYbskXRgc" target="_blank" rel="noopener">freeCodeCamp CLF-C02</a></span></div></footer>
    <CoachPanel/>`
};

/* ---------- data ---------- */
async function loadSeed(){
  try {
    const list = await (await fetch('seed/index.json')).json();
    for (const f of list){ const x = await (await fetch('seed/'+f)).json(); const c = COURSES[x?.course] ? x.course : 'clf'; if (x && x.day) store.all[c].lessons[x.day] = x; }
  } catch(e) {}
}

async function connect(){
  let settled = false;
  const fallback = async () => { if (settled) return; settled = true; store.dbState = 'off'; await loadSeed(); };
  const timer = setTimeout(fallback, 10000);
  try {
    if (!window.claude?.use) throw 0;
    const db = await claude.use('db'); if (!db) throw 0; dbRef = db;
    db.collection('enroll').onSnapshot(snap=>{ const e = {}; snap.docs.forEach(d=>{ const x = d.data(); if (x && x.start) e[d.id] = x; }); store.enroll = e;
      try { localStorage.setItem('clf-enroll', JSON.stringify(e)); } catch(_) {} }, ()=>{});
    db.collection('lessons').onSnapshot(snap=>{
      clearTimeout(timer); settled = true;
      /* lessons/dNN = CLF day N; lessons/<c>-dNNN (course "<c>") = that course's day N */
      const next = Object.fromEntries(ORDER.map(c=>[c, {}]));
      snap.docs.forEach(d=>{ const x = d.data(); const p = d.id.match(/^([a-z]{3})-d\d+$/); const c = COURSES[x?.course] ? x.course : p && COURSES[p[1]] ? p[1] : 'clf'; if (x && x.day) next[c][x.day] = x; });
      for (const c of ORDER) store.all[c].lessons = next[c]; store.dbState = 'on';
    }, ()=>{ clearTimeout(timer); fallback(); });
    const user = await claude.use('user'); const id = user && await user.id();
    if (id){
      progRef = db.doc('data/users/'+id+'/progress');
      const s = await progRef.get();
      const merge = (x, l) => ({done:{...(x?.done||{}), ...l.done}, quiz:{...(x?.quiz||{}), ...l.quiz}});
      const local = c => Object.keys(store.progAll[c].done).length || Object.keys(store.progAll[c].quiz).length;
      if (s.exists){ const x = s.data(); for (const c of ORDER) store.progAll[c] = merge(c === 'clf' ? x : x[c], store.progAll[c]); }
      else if (!s.metadata?.fromCache && ORDER.some(local)) saveProg();
    }
  } catch(e){ clearTimeout(timer); fallback(); }
}

/* Markdown export of the page: both plans with status */
addEventListener('claude:export', e=>e.detail.setRows('#app', ORDER.flatMap(c=>store.all[c].syl.map(s=>({
  Course:COURSES[c].code, Day:s.day, Date: dateOf(s.day, c) ? iso(dateOf(s.day, c)) : '', Week:s.week, Domain:DOM[s.domain].en, Title:pick(s.title), Lab:pick(s.lab),
  Shared: creditAt(s.day, c) ? COURSES[creditAt(s.day, c).c].code + ' day ' + creditAt(s.day, c).day : '',
  Ready: lessonAt(s.day, c) ? 'yes' : 'no', Done: isDone(s.day, c) ? 'yes' : 'no' })))));

/* keep the open tab and revealed answers across a republish */
const hot = window.claude?.hot;
hot?.snapshot?.(()=>({tab: store.tab, revealed: {...store.revealed}}));
const start = d => { if (d?.tab) store.tab = d.tab; if (d?.revealed) store.revealed = d.revealed; };
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});

Promise.all(ORDER.map(c=>fetch(COURSES[c].syl).then(r=>r.json()))).then(list=>{
  ORDER.forEach((c, i)=>{ store.all[c].syl = list[i]; COURSES[c].days = list[i].length; });
  TOPIC_AT = {}; for (const c of ORDER) for (const s of store.all[c].syl){ const k = tkey(s); if (k) (TOPIC_AT[k] = TOPIC_AT[k] || []).push({c, day: s.day}); }
  if (!location.hash) history.replaceState(null, '', '#dashboard');
  readHash();
  createApp(App).mount('#app');
  connect();
}).catch(()=>{ document.getElementById('app').textContent = 'syllabus failed to load'; });
}
