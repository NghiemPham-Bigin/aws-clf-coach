/* Trụ Vững AWS · màn chơi SAP-C02 (tiếng Việt là bản gốc; bản tiếng Anh ở levels/sap-en.js).
   Mỗi màn dạy một kiến thức AWS. Trong một khoá, không hai màn nào có cùng loại khối và số khối trong đáp án (test/check-duplicates.js).
   STUDY: ngày học trong khoá dạy từng loại khối, cài đặt, sự cố (xem levels.js). */
(function (root) {
  const R99 = { m: 'answered', k: 'all', min: 99 };
  const L = [];
  const ch = (course, name, topic, list) => list.forEach(l => L.push({ course, ch: name, topic, t: 120, hit: 0.85, events: [], hints: [], why: [], ...l }));

  ch('sap', 'Cải tiến hệ thống có sẵn', 'Continuous improvement · migration & modernization', [
    {
      id: 'sap-bottleneck', name: 'Thêm máy không nhanh hơn', learn: 'Tìm nút thắt', day: 40,
      story: 'Hệ thống chậm và lỗi, đội cũ đã tăng lên sáu c7g.xlarge mà không đỡ. CloudWatch cho thấy EC2 rảnh nhưng RDS chạy 155% sức. Độ trễ phải dưới 80 ms.',
      traffic: { read: 500, write: 60 }, hit: 0.4, rules: [R99, { m: 'latency', k: 'all', max: 80 }], palette: ['app', 'lb', 'cache', 'db', 'replica'], maxNodes: 6,
      start: [['l:lb', 'a:app:tier=L,count=3', 'b:app:tier=L,count=3', 'd:db:tier=M'], ['c>l', 'l>a', 'l>b', 'a>d', 'b>d']],
      lesson: 'Trước khi cải tiến, đo xem nút thắt ở đâu (CloudWatch, RDS Performance Insights, X-Ray). Thêm năng lực ở tầng không phải nút thắt chỉ tốn tiền. Ở đây nút thắt là lượt đọc vào CSDL: cache và replica giải quyết, rồi bớt EC2 thừa.',
      exam: 'Performance Insights cho thấy truy vấn và wait event tốn tải nhất. RDS Proxy gom kết nối (nhiều Lambda). Aurora tự mở rộng đọc bằng replica và reader endpoint.',
      hints: ['RDS nhận 500 đọc + 60 ghi × 2 = 620 việc/giây, nhiều hơn sức 400.', 'Cache chỉ trúng 40%: vẫn còn 300 lượt đọc trượt, cộng 120 việc ghi là 420, vẫn quá sức một RDS m7g (400). Cho lượt trượt đi sang Read Replica.', 'EC2 chỉ cần 500 + 90 = 590 việc/giây: hai c7g.xlarge sau ALB là đủ.'],
      answer: [['l:lb', 'a:app:tier=L,count=2', 'h:cache', 'r:replica:count=2', 'd:db'], ['c>l', 'l>a', 'a>h', 'h>r', 'a>d']],
      why: ['Cache nhận 40% lượt đọc, hai replica db.t4g.medium (300) nhận 300 lượt trượt, primary nhỏ chỉ lo 120 việc ghi.', 'Bỏ bốn c7g.xlarge thừa: hoá đơn từ $895 còn $395, độ trễ khoảng 70 ms.', 'Chỉ cache + RDS m7g cũng tốn $395 nhưng primary quá tải, mất gần 5% lượt ghi.'],
      trap: { d: [['l:lb', 'a:app:tier=L,count=2', 'h:cache', 'd:db:tier=M'], ['c>l', 'l>a', 'a>h', 'h>d']], expect: 'fail' },
    },
    {
      id: 'sap-cost-cut', name: 'Giảm 60% chi phí', learn: 'Tối ưu chi phí hệ thống có sẵn', day: 40, t: 150,
      story: 'Ban giám đốc yêu cầu giảm hoá đơn từ $735 xuống dưới $330/giờ, không giảm chất lượng. Email được phép tới chậm tối đa một phút. Worker Spot sẽ bị thu hồi 20 giây.',
      traffic: { read: 400, write: 30, job: 80 }, hit: 0.9, events: [{ e: 'spotReclaim', from: 60, to: 80 }],
      rules: [R99, { m: 'delivered', within: 60, min: 99 }, { m: 'cost', max: 330 }], palette: ['app', 'lb', 'cache', 'db', 'queue', 'worker', 'prov'], maxNodes: 8,
      start: [['l:lb', 'a:app:tier=M,count=3', 'b:app:tier=M,count=3', 'd:db:tier=L', 'q:queue', 'w:worker:count=4', 'p:prov'], ['c>l', 'l>a', 'l>b', 'a>d', 'b>d', 'a>q', 'b>q', 'q>w', 'w>p']],
      lesson: 'Cắt chi phí theo từng tầng: cache để bỏ CSDL lớn, cam kết (Savings Plans) cho tầng chạy đều, Spot cho việc chạy nền chịu được gián đoạn, bỏ máy thừa. Mỗi thay đổi phải giữ đúng yêu cầu chất lượng.',
      exam: 'SAP hay hỏi "most cost-effective while meeting requirements": cam kết cho baseline, Spot cho batch/worker có hàng đợi, serverless cho tải thất thường, cache/CDN để thu nhỏ tầng sau, lifecycle cho lưu trữ.',
      hints: ['EC2 cần 400 + 45 + 40 = 485 việc/giây: ba m7g.large sau ALB là đủ.', 'ElastiCache trúng 90%: RDS cỡ nhỏ là đủ.', 'EC2 cố định chuyển sang Savings Plans; worker chuyển sang Spot và thêm vài worker để gửi bù sau khi bị thu hồi.'],
      answer: [['l:lb', 'a:app:tier=M,count=3,buy=ri', 'h:cache', 'd:db', 'q:queue', 'w:worker:count=5,buy=spot', 'p:prov'], ['c>l', 'l>a', 'a>h', 'h>d', 'a>q', 'q>w', 'w>p']],
      why: ['Ba m7g.large Savings Plans $126, cache $20, RDS nhỏ $40, năm worker Spot $23, cộng ALB, SQS và SES: tổng $244.', 'Sau 20 giây thu hồi, worker gửi bù với tốc độ tối đa của SES (120/giây) và kịp hạn một phút.'],
    },
    {
      id: 'sap-replatform', name: 'Đưa ứng dụng cũ lên container', learn: 'Replatform (7 R)', day: 50,
      story: 'Ứng dụng cũ chạy trên ba c7g.xlarge và một RDS Multi-AZ lớn, cấp cho lúc cao điểm. Ban lãnh đạo muốn giảm chi phí và việc vận hành mà không viết lại code. Ngân sách: $350 mỗi giờ.',
      traffic: { read: 250, write: 50 }, events: [{ e: 'ramp', from: 30, to: 55, x: 2, hold: 80 }, { e: 'dbDown', from: 90, to: 110 }], rules: [R99, { m: 'cost', max: 350 }], palette: ['lb', 'app', 'ecs', 'db', 'aurora'], maxNodes: 3,
      start: [['l:lb', 'a:app:tier=L,count=3', 'd:db:tier=L,standby=true'], ['c>l', 'l>a', 'a>d']],
      lesson: 'Trong 7 R của migration, replatform ("lift, tinker and shift") giữ nguyên code nhưng chuyển sang dịch vụ được quản lý: đóng gói vào container chạy trên Fargate, chuyển CSDL sang Aurora. Ít công hơn refactor nhưng có ngay co giãn tự động và bớt việc vận hành.',
      exam: '7 R: retire, retain, rehost (lift and shift, dùng Application Migration Service), relocate, repurchase (chuyển sang SaaS), replatform, refactor. "Ít thay đổi code nhưng giảm vận hành" → replatform.',
      hints: ['Lúc đông ứng dụng làm (250 + 50 × 1,5) × 2 = 650 việc/giây; lúc thường chỉ một nửa.', 'Đóng gói ứng dụng thành ECS Fargate: mỗi task 100 việc/giây, tự thêm task khi đông.', 'Chuyển CSDL sang Aurora: tự chuyển sang reader khi writer hỏng và tính theo lượng dùng.'],
      answer: [['l:lb', 'e:ecs:min=4,max=7', 'u:aurora'], ['c>l', 'l>e', 'e>u']],
      why: ['ECS min 4 đủ cho 325 việc/giây lúc thường, max 7 (700) đủ cho 650 lúc đông; max 6 thì mất hơn 3% yêu cầu.', 'Aurora có reader trong cụm nên tự chuyển sang reader khi writer hỏng (ngoài đời thường dưới 30 giây), thay cho RDS Multi-AZ lớn.', 'Hoá đơn giảm từ $845 xuống khoảng $318.'],
      trap: { d: [['l:lb', 'e:ecs:min=4,max=7', 'd:db:tier=M'], ['c>l', 'l>e', 'e>d']], expect: 'fail' },
    },
    {
      id: 'sap-refactor', name: 'Tái cấu trúc sang serverless', learn: 'Refactor (7 R)', day: 57, t: 150, fanout: 2,
      story: 'Ứng dụng đặt hàng cũ chạy trên ba c7g.xlarge và một RDS lớn, gửi email ngay trong request. Mỗi đơn cần hai email: một cho khách, một cho kho. Hai đợt khuyến mãi làm tải tăng gấp 5 trong 15 giây. Ban lãnh đạo chấp nhận viết lại để có kiến trúc hướng sự kiện, trả tiền theo lượng dùng. Email phải tới trong 20 giây. Ngân sách: $360 mỗi giờ.',
      traffic: { read: 100, write: 60, job: 10 }, events: [{ e: 'spike', from: 40, to: 55, x: 5 }, { e: 'spike', from: 100, to: 115, x: 5 }],
      rules: [R99, { m: 'delivered', within: 20, min: 99 }, { m: 'cost', max: 360 }], palette: ['lb', 'app', 'db', 'apigw', 'lambda', 'ddb', 'sns', 'queue', 'worker', 'prov'], maxNodes: 9,
      start: [['l:lb', 'a:app:tier=L,count=3', 'd:db:tier=L', 'p:prov'], ['c>l', 'l>a', 'a>d', 'a>p']],
      lesson: 'Refactor (re-architect) là R tốn công nhất trong 7 R: viết lại ứng dụng để dùng dịch vụ cloud-native. Ở đây API Gateway + Lambda thay EC2, DynamoDB thay RDS, và email tách khỏi request bằng SNS fan-out: mỗi đơn là một sự kiện gửi tới hai hàng đợi SQS, mỗi hàng đợi có một Lambda đọc riêng. Hệ thống tự co giãn theo tải và không trả tiền cho máy chạy không.',
      exam: '"Tải thất thường, muốn trả theo lượng dùng, chấp nhận sửa code" → refactor sang serverless. "Một sự kiện, nhiều bên xử lý độc lập" → SNS fan-out tới nhiều SQS (hoặc EventBridge). Strangler fig: thay dần từng phần của monolith phía sau API Gateway hoặc ALB.',
      hints: ['Lúc khuyến mãi DynamoDB nhận (100 + 60 × 2) × 5 = 1.100 đơn vị/giây, lúc thường chỉ 220: dùng on-demand.', 'Lambda xử lý request gửi sự kiện đơn hàng vào SNS (cổng job); SNS chia cho hai SQS, mỗi SQS có một Lambda đọc (event source mapping) rồi gửi qua SES.', 'Lúc đông có 5 × 10 × 2 = 100 email/giây, một SES (120) là đủ. Lambda đọc hàng đợi rẻ hơn giữ worker EC2 chạy cả giờ.'],
      answer: [['g:apigw', 'f:lambda', 'y:ddb', 'n:sns', 'q1:queue', 'q2:queue', 'k1:lambda', 'k2:lambda', 'p:prov'], ['c>g', 'g>f', 'f>y', 'f>n', 'n>q1', 'n>q2', 'q1>k1', 'q2>k2', 'k1>p', 'k2>p']],
      why: ['API Gateway + Lambda + DynamoDB on-demand chỉ tính theo lượng dùng: lúc vắng gần như không tốn.', 'SNS fan-out gửi mỗi đơn tới cả hai hàng đợi; kho xử lý chậm không làm email của khách phải chờ. Chỉ một hàng đợi thì một nửa số email không bao giờ được gửi.', 'Hai Lambda đọc hàng đợi chỉ tốn khoảng $18, so với $30 cho hai worker EC2. Tổng $340, so với $635 của hệ thống cũ.'],
      trap: { d: [['g:apigw', 'f:lambda', 'y:ddb', 'q1:queue', 'k1:lambda', 'p:prov'], ['c>g', 'g>f', 'f>y', 'f>q1', 'q1>k1', 'k1>p']], expect: 'fail' },
    },
    {
      id: 'sap-active-active', name: 'Hai Region cùng chạy', learn: 'Multi-site active-active', day: 37,
      story: 'Nền tảng thanh toán phục vụ hai thị trường, yêu cầu RTO gần bằng 0 kể cả khi mất cả Region. Giây 40, một Region gián đoạn 70 giây. Ngân sách: $560 mỗi giờ.',
      traffic: { read: 400, write: 60 }, events: [{ e: 'regionDown', from: 40, to: 110 }], rules: [{ m: 'answered', k: 'all', min: 96.5 }, { m: 'cost', max: 560 }], palette: ['dns', 'lb', 'app', 'db', 'ddb'], maxNodes: 7, tiers: { app: ['M'] },
      lesson: 'Multi-site active-active: cả hai Region cùng phục vụ (Route 53 latency hoặc weighted routing), dữ liệu nhân bản hai chiều bằng DynamoDB global tables. Khi một Region hỏng, health check loại nó và Region kia nhận hết; vì đã chạy sẵn và tự co giãn, gần như không mất yêu cầu.',
      exam: 'RTO và RPO gần 0 → multi-site active-active (đắt và phức tạp nhất). Ghi được ở nhiều Region → DynamoDB global tables (last writer wins). Aurora Global Database chỉ có một Region ghi (Region phụ dùng write forwarding).',
      hints: ['Hai đường Chính từ Route 53 chia đôi lưu lượng; đường Dự phòng chỉ dùng khi Region chính hỏng.', 'Mỗi Region bình thường làm 230 việc/giây, khi Region kia hỏng thì làm cả 460.', 'Mỗi Region: ALB + ASG m7g.large min 2, max 6, cùng nối một DynamoDB. Bấm vào đường thứ hai từ Route 53 và đặt là Chính.'],
      answer: [['r:dns', 'l1:lb', 'a1:app:tier=M,asg=true,min=2,max=6', 'l2:lb', 'a2:app:tier=M,asg=true,min=2,max=6', 'y:ddb'], ['c>r', 'r>l1', 'r>l2', 'l1>a1', 'l2>a2', 'a1>y', 'a2>y']],
      why: ['Cả hai Region đều đang chạy, nên khi một bên hỏng chỉ mất khoảng 3 giây chờ health check.', 'ASG của Region còn lại tăng từ 2 lên 4 instance để nhận gấp đôi tải.', 'Active-passive với cùng cấu hình tốn hơn ($664) và mất nhiều yêu cầu hơn, vì Region phụ phải tăng từ 2 instance khi failover.'],
      trap: { d: [['r:dns', 'l1:lb', 'a1:app:tier=M,asg=true,min=2,max=6', 'l2:lb', 'a2:app:tier=M,asg=true,min=2,max=6', 'y:ddb'], ['c>r', 'r>l1', 'r>l2!', 'l1>a1', 'l2>a2', 'a1>y', 'a2>y']], expect: 'fail' },
    },
    {
      id: 'sap-capstone', name: 'Capstone Professional', learn: 'Tổng hợp SAP', day: 65, t: 180,
      story: 'Nền tảng thương mại điện tử của một tập đoàn: tải tăng gấp đôi, Spot bị thu hồi, mất một AZ, RDS primary hỏng, SES ở một Region gián đoạn, cache bị xoá. Được mất tối đa 1,5% lượt đọc hay lượt ghi, email phải tới trong 20 giây, hạn mức $1.000/giờ.',
      traffic: { static: 3000, read: 330, write: 60, job: 60 }, hit: 0.9,
      events: [{ e: 'ramp', from: 30, to: 70, x: 2, hold: 150 }, { e: 'zoneDown', zone: 'A', from: 80, to: 120 }, { e: 'dbDown', from: 100, to: 140 }, { e: 'cacheFlush', at: 125 }, { e: 'spotReclaim', from: 60, to: 85 }, { e: 'provOut', flavor: 'us-east-1', from: 110, to: 140 }],
      rules: [{ m: 'answered', k: 'read', min: 98.5 }, { m: 'answered', k: 'write', min: 98.5 }, { m: 'delivered', within: 20, min: 99 }, { m: 'cost', max: 1000 }],
      palette: ['app', 'lb', 'cache', 'replica', 'db', 'cdn', 'queue', 'worker', 'prov'], maxNodes: 12,
      lesson: 'Câu hỏi Professional đòi cân bằng nhiều mục tiêu cùng lúc: chịu lỗi nhiều tầng, đủ hiệu năng lúc đông và chi phí hợp lý. Mỗi lựa chọn có đánh đổi; chọn phương án đáp ứng mọi yêu cầu với ít phức tạp nhất.',
      exam: 'Với đề dài: xác định yêu cầu bắt buộc (RTO/RPO, tuân thủ, ngân sách), loại phương án vi phạm, rồi so độ phức tạp vận hành. "Least operational overhead" thường thắng khi các phương án khác đều đáp ứng.',
      hints: ['CloudFront cho 3.000 lượt ảnh. Tầng web chạy đều cả ngày: mỗi AZ hai c7g.xlarge với Savings Plans.', 'Khi cache bị xoá, lượt đọc trượt đổ xuống CSDL: cho cache trượt sang một replica db.m7g.large. Lúc đông lượt ghi là 120 × 2 = 240 việc/giây: cần RDS db.m7g.large, và Multi-AZ để có standby khi primary hỏng.', 'Email phải tới trong 20 giây mà Spot bị thu hồi 25 giây: 2 worker Savings Plans làm nền + 3 worker Spot, cả hai nhóm có SES dự phòng ở ap-southeast-1.'],
      answer: [['f:cdn', 'l:lb', 'a:app:tier=L,count=2,zone=A,buy=ri', 'b:app:tier=L,count=2,zone=B,buy=ri', 'h:cache', 'r:replica:tier=M', 'd:db:tier=M,standby=true', 'q:queue', 'w:worker:count=2,buy=ri', 'v:worker:count=3,buy=spot', 'p:prov', 'p2:prov:flavor=ap-southeast-1'],
        ['c>f', 'f>l', 'l>a', 'l>b', 'a>h', 'b>h', 'h>r', 'h>d', 'a>q', 'b>q', 'q>w', 'q>v', 'w>p', 'w>p2!', 'v>p', 'v>p2!']],
      why: ['Tầng web Savings Plans ở hai AZ: rẻ và vẫn gánh phần lớn tải khi mất một AZ.', 'Replica nhận lượt đọc trượt khi cache bị xoá, Multi-AZ lo lúc primary hỏng. Bỏ replica hay dùng RDS nhỏ đều làm mất quá 1,5% lượt đọc hoặc ghi.', 'Worker trộn phần nền Savings Plans với Spot cùng SES dự phòng giữ email đúng hạn: toàn Spot thì email trễ trong lúc thu hồi, toàn Savings Plans tốn hơn ($722). Tổng $709.'],
      trap: { d: [['f:cdn', 'l:lb', 'a:app:tier=L,count=2,zone=A,buy=ri', 'b:app:tier=L,count=2,zone=B,buy=ri', 'h:cache', 'r:replica:tier=M', 'd:db:tier=M,standby=true', 'q:queue', 'w:worker:count=6,buy=spot', 'p:prov', 'p2:prov:flavor=ap-southeast-1'],
        ['c>f', 'f>l', 'l>a', 'l>b', 'a>h', 'b>h', 'h>r', 'h>d', 'a>q', 'b>q', 'q>w', 'w>p', 'w>p2!']], expect: 'fail' },
    },
  ]);

  const STUDY = { app: 40, tier: 40, asg: 40, buy: 40, db: 40, replica: 40, standby: 43, cache: 40, aurora: 29, ddb: 31, cdn: 33, dns: 36, ecs: 57, apigw: 57, lambda: 57, queue: 19, worker: 19, sns: 19, zoneDown: 43, regionDown: 36, dbDown: 43, provOut: 26, cost: 40 };
  const out = { course: 'sap', levels: L, study: STUDY };
  if (typeof module !== 'undefined' && module.exports) module.exports = out; else (root.TV_COURSES = root.TV_COURSES || []).push(out);
})(this);
