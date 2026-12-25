/* Trụ Vững AWS · màn chơi SOA-C03 (tiếng Việt là bản gốc; bản tiếng Anh ở levels/soa-en.js).
   Mỗi màn dạy một kiến thức AWS. Trong một khoá, không hai màn nào có cùng loại khối và số khối trong đáp án (test/check-duplicates.js).
   STUDY: ngày học trong khoá dạy từng loại khối, cài đặt, sự cố (xem levels.js). */
(function (root) {
  const R99 = { m: 'answered', k: 'all', min: 99 };
  const L = [];
  const ch = (course, name, topic, list) => list.forEach(l => L.push({ course, ch: name, topic, t: 120, hit: 0.85, events: [], hints: [], why: [], ...l }));

  ch('soa', 'Vận hành hằng ngày', 'RDS Proxy · CloudFront · game day · Route 53', [
    {
      id: 'soa-rds-proxy', name: 'Quá nhiều kết nối tới RDS', learn: 'RDS Proxy', day: 23,
      story: 'Sau khi chuyển API sang Lambda, CloudWatch báo DatabaseConnections của RDS chạm trần và ứng dụng gặp lỗi "too many connections". Ngân sách: $300 mỗi giờ.',
      traffic: { read: 200, write: 40 }, rules: [R99, { m: 'cost', max: 300 }], palette: ['apigw', 'lambda', 'proxy', 'db'], maxNodes: 4,
      lesson: 'Mỗi môi trường Lambda mở kết nối riêng tới CSDL; khi Lambda co giãn, số kết nối tăng vọt và CSDL tốn sức cho việc quản lý kết nối. RDS Proxy giữ một pool kết nối dùng chung, gom kết nối từ Lambda, và giữ kết nối khi failover nên thời gian failover ngắn hơn tới 66%.',
      exam: 'RDS Proxy: serverless, chạy trên nhiều AZ, chỉ truy cập được trong VPC, hỗ trợ xác thực IAM và lấy mật khẩu từ Secrets Manager. "Lambda + RDS bị quá nhiều kết nối" → RDS Proxy.',
      hints: ['RDS cần làm 200 + 40 × 2 = 280 việc/giây; db.m7g.large chịu 400.', 'Lambda nối thẳng tới RDS thì RDS chỉ còn 40% sức vì quá nhiều kết nối.', 'Đặt RDS Proxy giữa Lambda và RDS (cổng data).'],
      answer: [['g:apigw', 'f:lambda', 'x:proxy', 'd:db:tier=M'], ['c>g', 'g>f', 'f>x', 'x>d']],
      why: ['Qua RDS Proxy, RDS dùng được hết 400 việc/giây cho 280 việc/giây.', 'Nối thẳng thì phải lên db.r7g.xlarge ($220) mới đủ sức, đắt hơn RDS Proxy ($15) + db.m7g.large ($100).'],
      trap: { d: [['g:apigw', 'f:lambda', 'd:db:tier=M'], ['c>g', 'g>f', 'f>d']], expect: 'fail' },
    },
    {
      id: 'soa-cache-policy', name: 'Cache hit ratio về 0', learn: 'CloudFront cache policy', day: 67,
      story: 'Ai đó đổi cache policy của CloudFront sang CachingDisabled khi gỡ lỗi rồi quên đổi lại. Cache hit ratio về 0%, mọi ảnh đổ về EC2 và nhóm đã phải thêm máy. Ngân sách: $200 mỗi giờ.',
      traffic: { static: 2500, read: 150, write: 15 }, hit: 0.9, rules: [R99, { m: 'cost', max: 200 }], palette: ['cdn', 'lb', 'app', 'cache', 'db'], maxNodes: 6,
      start: [['f:cdn:policy=off', 'l:lb', 'a:app:tier=L,count=3', 'b:app:tier=L,count=1', 'h:cache', 'd:db'], ['c>f', 'f>l', 'l>a', 'l>b', 'a>h', 'b>h', 'h>d']],
      lesson: 'Cache policy quyết định CloudFront giữ gì và giữ bao lâu: TTL (min, default, max) và cache key (header, cookie, query string). Đưa quá nhiều thứ vào cache key, hoặc TTL bằng 0, làm hit ratio giảm và origin phải gánh. Theo dõi CacheHitRate trong CloudWatch và báo cáo của CloudFront.',
      exam: 'Hit ratio thấp → kiểm cache key (bỏ header, cookie, query string không cần), tăng TTL, dùng managed policy CachingOptimized. Cần cập nhật file ngay → invalidation (hoặc đặt version vào tên file).',
      hints: ['Bấm vào CloudFront: cache policy đang tắt cache, nên 2.500 ảnh mỗi giây đi về EC2.', 'Bật lại cache policy (CachingOptimized) để ảnh được trả ở edge.', 'Khi EC2 chỉ còn lượt đọc và ghi (150 + 22,5 việc/giây), một m7g.large là đủ. Bỏ ALB và các máy thừa.'],
      answer: [['f:cdn', 'a:app:tier=M', 'h:cache', 'd:db'], ['c>f', 'f>a', 'a>h', 'h>d']],
      why: ['CloudFront trả hết 2.500 ảnh mỗi giây ở edge.', 'EC2 chỉ còn 172,5 việc/giây: một m7g.large (220) là đủ.', 'Hoá đơn giảm từ $620 xuống $155.'],
    },
    {
      id: 'soa-game-day', name: 'Game day', learn: 'Chaos engineering', day: 25, t: 150,
      story: 'Đội vận hành tổ chức game day với AWS Fault Injection Service: mất một AZ, RDS primary hỏng, rồi SES ở một Region gián đoạn. Lượt đọc là báo cáo, mỗi lượt một khác, nên không cache được. Mục tiêu: không mất quá 1% yêu cầu.',
      traffic: { read: 300, write: 40, job: 40 },
      events: [{ e: 'zoneDown', zone: 'A', from: 40, to: 80 }, { e: 'dbDown', from: 60, to: 100 }, { e: 'provOut', flavor: 'us-east-1', from: 100, to: 130 }],
      rules: [R99, { m: 'delivered', within: 30, min: 99 }], palette: ['app', 'lb', 'db', 'replica', 'queue', 'worker', 'prov'], maxNodes: 9,
      lesson: 'AWS Fault Injection Service (FIS) chạy thí nghiệm có kiểm soát: dừng instance, làm lỗi AZ, failover RDS, với stop condition là CloudWatch alarm. Game day cho thấy chỗ yếu trước khi sự cố thật xảy ra.',
      exam: 'FIS: experiment template (action, target, stop condition). Dùng cùng CloudWatch alarm và runbook SSM. Resilience Hub đánh giá RTO/RPO của ứng dụng và gợi ý cải tiến.',
      hints: ['Mỗi sự cố cần một cách chống: EC2 trải hai AZ, Multi-AZ cho RDS, SES dự phòng ở Region khác.', 'EC2 cần 300 + 60 + 20 = 380 việc/giây: ALB + ASG m7g.large min 2 trải AZ 1a + 1b. Lượt đọc không cache được: chuyển sang Read Replica (hai db.t4g.medium = 300) để primary nhỏ chỉ lo 80 việc ghi.', 'Email: hai worker là đủ 40 email/giây, thêm SES dự phòng ở Region khác.'],
      answer: [['l:lb', 'a:app:tier=M,asg=true,min=2,max=4,zone=AB', 'r:replica:count=2', 'd:db:standby=true', 'q:queue', 'w:worker:count=2', 'p:prov', 'p2:prov:flavor=ap-southeast-1'],
        ['c>l', 'l>a', 'a>r', 'a>d', 'a>q', 'q>w', 'w>p', 'w>p2!']],
      why: ['ASG mất một nửa instance khi một AZ sập rồi khởi động bù ở AZ còn lại; trung bình chạy 3 instance.', 'Replica gánh 300 lượt đọc; RDS nhỏ Multi-AZ ($80) lên thay khi primary hỏng. RDS m7g Multi-AZ không có replica tốn $200.', 'SES dự phòng giữ email đúng hạn; chỉ một SES thì nhiều email trễ quá 30 giây. Tổng $425.'],
      trap: { d: [['l:lb', 'a:app:tier=M,asg=true,min=2,max=4,zone=AB', 'r:replica:count=2', 'd:db:standby=true', 'q:queue', 'w:worker:count=2', 'p:prov'],
        ['c>l', 'l>a', 'a>r', 'a>d', 'a>q', 'q>w', 'w>p']], expect: 'fail' },
    },
    {
      id: 'soa-r53-failover', name: 'Route 53 chia nhầm tải', learn: 'Failover routing', day: 62, t: 300,
      story: 'Ứng dụng đặt tour chạy ở Region chính (hai c7g.xlarge) và có một Region dự phòng nhỏ. Đội trước để cả hai bản ghi Route 53 là bản ghi chính, và ASG ở Region dự phòng có max 1. Khách phàn nàn web chậm và lỗi ngay cả khi không có sự cố. Giây 200, Region chính sẽ gián đoạn 60 giây. Được mất tối đa 5% yêu cầu.',
      traffic: { read: 600, write: 80 }, events: [{ e: 'regionDown', from: 200, to: 260 }],
      rules: [{ m: 'answered', k: 'all', min: 95 }], palette: ['dns', 'lb', 'app', 'ddb'], maxNodes: 6,
      start: [['r:dns', 'l1:lb', 'a1:app:tier=L,count=2', 'l2:lb', 'a2:app:tier=M,asg=true,min=1,max=1', 'y:ddb'], ['c>r', 'r>l1', 'r>l2', 'l1>a1', 'l2>a2', 'a1>y', 'a2>y']],
      lesson: 'Route 53 failover routing dùng hai bản ghi: primary và secondary, có health check cho bản ghi primary (với bản ghi alias trỏ tới ALB thì bật Evaluate Target Health). Khi primary không khoẻ, Route 53 trả về secondary. Nếu cả hai bản ghi đều nhận tải như nhau, Region dự phòng nhỏ phải gánh một nửa tải mỗi ngày. Region dự phòng cũng phải được phép co giãn đủ lớn để nhận toàn bộ tải khi chuyển sang.',
      exam: 'Failover routing → active-passive, cần health check cho bản ghi primary. Weighted, latency hoặc multivalue kèm health check → active-active. Bản ghi alias tới ALB/CloudFront: không tính phí truy vấn, dùng Evaluate Target Health. TTL thấp giúp client đổi sang Region mới nhanh hơn.',
      hints: ['Region dự phòng (một m7g.large) đang nhận một nửa trong 600 + 80 × 1,5 = 720 việc/giây: quá tải từ đầu. Đổi đường Route 53 tới Region dự phòng thành đường dự phòng (failover).', 'Khi Region chính gián đoạn, Region dự phòng phải gánh 720 việc/giây: max 1 không đủ. Max 3 m7g.large (660) là đủ để mất dưới 5%.', 'ASG min 1 phải chờ instance mới khởi động trong lúc quá tải: min 2 giữ sẵn một phần sức.'],
      answer: [['r:dns', 'l1:lb', 'a1:app:tier=L,count=2', 'l2:lb', 'a2:app:tier=M,asg=true,min=2,max=3', 'y:ddb'], ['c>r', 'r>l1', 'r>l2!', 'l1>a1', 'l2>a2', 'a1>y', 'a2>y']],
      why: ['Bản ghi failover: lúc thường toàn bộ tải vào hai c7g.xlarge (900) ở Region chính, Region dự phòng chỉ chạy ở mức min.', 'Khi Region chính gián đoạn, ASG dự phòng có sẵn 2 m7g.large và tăng lên 3: mất khoảng 4,6% yêu cầu. Min 1 thì mất gần 7%.', 'Để active-active thì Region dự phòng phải luôn chạy 3–4 instance: tốn $705 so với $630.'],
      trap: { d: [['r:dns', 'l1:lb', 'a1:app:tier=L,count=2', 'l2:lb', 'a2:app:tier=M,asg=true,min=1,max=3', 'y:ddb'], ['c>r', 'r>l1', 'r>l2!', 'l1>a1', 'l2>a2', 'a1>y', 'a2>y']], expect: 'fail' },
    },
  ]);

  const STUDY = { app: 16, tier: 13, lb: 18, asg: 20, db: 23, standby: 23, proxy: 23, cdn: 67, policy: 67, dns: 62, ecs: 39, zoneDown: 20, dbDown: 23, provOut: 25, regionDown: 25, cost: 13 };
  const out = { course: 'soa', levels: L, study: STUDY };
  if (typeof module !== 'undefined' && module.exports) module.exports = out; else (root.TV_COURSES = root.TV_COURSES || []).push(out);
})(this);
