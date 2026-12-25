/* Trụ Vững AWS · màn chơi DVA-C02 (tiếng Việt là bản gốc; bản tiếng Anh ở levels/dva-en.js).
   Mỗi màn dạy một kiến thức AWS. Trong một khoá, không hai màn nào có cùng loại khối và số khối trong đáp án (test/check-duplicates.js).
   STUDY: ngày học trong khoá dạy từng loại khối, cài đặt, sự cố (xem levels.js). */
(function (root) {
  const R99 = { m: 'answered', k: 'all', min: 99 };
  const L = [];
  const ch = (course, name, topic, list) => list.forEach(l => L.push({ course, ch: name, topic, t: 120, hit: 0.85, events: [], hints: [], why: [], ...l }));

  ch('dva', 'Serverless cho lập trình viên', 'Lambda · API Gateway · DynamoDB · SQS · throttling', [
    {
      id: 'dva-alb-lambda', name: 'ALB hay API Gateway?', learn: 'ALB target là Lambda', day: 20,
      story: 'API nội bộ của kho hàng nhận gần 1.000 request mỗi giây. Không cần xác thực, throttling hay cache phía API: chỉ cần chuyển request tới Lambda. Hạn mức: $770/giờ.',
      traffic: { read: 900, write: 50 }, rules: [R99, { m: 'cost', max: 770 }], palette: ['lb', 'apigw', 'lambda', 'ddb'], maxNodes: 3,
      lesson: 'Lambda có thể nằm sau API Gateway hoặc sau Application Load Balancer. API Gateway tính tiền theo từng request và có nhiều tính năng (authorizer, usage plan, throttling, cache, request validation). ALB tính theo giờ và LCU, nên rẻ hơn khi lưu lượng lớn mà không cần các tính năng đó.',
      exam: 'REST API (nhiều tính năng nhất), HTTP API (rẻ và nhanh hơn, có JWT authorizer), WebSocket API (kết nối hai chiều). ALB → Lambda: event có dạng của ALB, cần trả về statusCode và headers.',
      hints: ['Lambda làm 900 + 50 × 1,5 = 975 việc/giây: cần hạn mức 5.000.', 'API Gateway tính theo từng request: khoảng $48/giờ ở lưu lượng này.', 'Thay API Gateway bằng ALB ($15) và nối ALB → Lambda (http).'],
      answer: [['l:lb', 'f:lambda:conc=5000', 'y:ddb'], ['c>l', 'l>f', 'f>y']],
      why: ['ALB $15 thay cho khoảng $48 tiền API Gateway: tổng còn $753.', 'Lambda và DynamoDB giống nhau ở cả hai cách, nên khác biệt nằm ở cửa vào.'],
      trap: { d: [['g:apigw', 'f:lambda:conc=5000', 'y:ddb'], ['c>g', 'g>f', 'f>y']], expect: 'fail' },
    },
    {
      id: 'dva-apigw-cache', name: 'Cache ngay ở cửa API', learn: 'API Gateway caching', day: 22,
      story: 'API tra cứu tỷ giá: cùng vài chục cặp tiền được hỏi đi hỏi lại. Yêu cầu độ trễ đọc trung bình dưới 30 ms.',
      traffic: { read: 500, write: 20 }, rules: [R99, { m: 'latency', k: 'read', max: 30 }], palette: ['apigw', 'lambda', 'cache', 'ddb'], maxNodes: 4,
      lesson: 'API Gateway (REST API) có cache theo stage: response được giữ theo TTL (mặc định 300 giây, tối đa 3.600), lượt đọc trúng cache không gọi Lambda. Khoá cache gồm đường dẫn và các tham số bạn chọn; client gửi Cache-Control: max-age=0 để bỏ qua cache nếu được phép.',
      exam: 'Cache của API Gateway chỉ có ở REST API, tính tiền theo giờ theo dung lượng cache. Giảm số lần gọi backend và độ trễ → bật caching ở stage. HTTP API rẻ hơn nhưng không có cache.',
      hints: ['Đường đi hiện tại: API Gateway 10 ms + Lambda 25 ms + DynamoDB 8 ms = 43 ms.', 'ElastiCache vẫn phải đi qua Lambda: 10 + 25 + 2 ms, chưa đủ nhanh.', 'Bấm vào API Gateway và bật cache: lượt đọc trúng cache được trả lời ngay tại API Gateway.'],
      answer: [['g:apigw:cache=true', 'f:lambda', 'y:ddb'], ['c>g', 'g>f', 'f>y']],
      why: ['85% lượt đọc được trả lời ngay ở API Gateway (10 ms), độ trễ đọc trung bình khoảng 15 ms.', 'Lambda và DynamoDB chỉ nhận lượt trượt và lượt ghi, nên phần tính theo dùng giảm mạnh; cache chỉ tốn $15 mỗi giờ.'],
      trap: { d: [['g:apigw', 'f:lambda', 'h:cache', 'y:ddb'], ['c>g', 'g>f', 'f>h', 'h>y']], expect: 'fail' },
    },
    {
      id: 'dva-lambda-memory', name: 'Hàm chậm vì thiếu CPU', learn: 'Bộ nhớ Lambda', day: 18,
      story: 'API tạo ảnh thumbnail theo yêu cầu, code nặng về CPU. Ảnh đã tạo được xem lại 800 lần mỗi giây. Yêu cầu: độ trễ đọc trung bình dưới 35 ms, hoá đơn không quá $400 mỗi giờ.',
      traffic: { static: 800, read: 300, write: 30 }, rules: [R99, { m: 'latency', k: 'read', max: 35 }, { m: 'cost', max: 400 }], palette: ['cdn', 'apigw', 'lambda', 'cache', 'ddb'], maxNodes: 4,
      lesson: 'Lambda chỉ cho chỉnh bộ nhớ (128 MB tới 10.240 MB); CPU tăng theo tỷ lệ bộ nhớ (1.769 MB tương đương 1 vCPU). Code nặng CPU chạy nhanh hơn khi tăng bộ nhớ, và vì tính tiền theo GB-giây nên tổng tiền tăng ít hoặc thậm chí giảm. AWS Lambda Power Tuning giúp tìm mức bộ nhớ tốt nhất.',
      exam: '"Hàm Lambda chạy chậm vì CPU" → tăng bộ nhớ (không có tuỳ chọn chỉnh CPU riêng). Timeout tối đa 15 phút. Bộ nhớ tối đa 10 GB, /tmp tối đa 10 GB.',
      hints: ['Ảnh đã tạo nên đi qua CloudFront (cổng file); để Lambda trả ảnh thì vượt ngân sách.', 'Lượt đọc đi thẳng Người dùng → API Gateway (cổng http), vì đi vòng qua CloudFront thêm 15 ms. Đường thẳng vẫn mất 10 + 25 + 8 = 43 ms.', 'ElastiCache chỉ rút ngắn phần CSDL, không làm code chạy nhanh hơn. Bấm vào Lambda và tăng bộ nhớ lên 2.048 MB: thêm CPU nên hàm chỉ còn chạy 14 ms.'],
      answer: [['f:cdn', 'g:apigw', 'l:lambda:mem=2048', 'y:ddb'], ['c>f', 'c>g', 'g>l', 'l>y']],
      why: ['Với 2.048 MB, độ trễ đọc trung bình còn khoảng 34 ms.', 'CloudFront trả 800 ảnh mỗi giây, Lambda chỉ còn lượt đọc và ghi.', 'Phần tiền Lambda chỉ tăng khoảng 15% vì hàm chạy xong nhanh hơn.'],
      trap: { d: [['f:cdn', 'g:apigw', 'l:lambda', 'y:ddb'], ['c>f', 'c>g', 'g>l', 'l>y']], expect: 'fail' },
    },
    {
      id: 'dva-sqs-lambda', name: 'Lambda đọc hàng đợi', learn: 'Event source mapping', day: 16,
      story: 'Ứng dụng đặt lịch khám gửi email nhắc lịch. Bình thường 20 email mỗi giây, nhưng mỗi khi phòng khám mở lịch mới thì tăng gấp 5 trong 10 giây. Ngân sách: $190 mỗi giờ.',
      traffic: { read: 60, write: 20, job: 20 }, events: [{ e: 'spike', from: 30, to: 40, x: 5 }, { e: 'spike', from: 80, to: 90, x: 5 }], rules: [R99, { m: 'delivered', within: 15, min: 99 }, { m: 'cost', max: 190 }], palette: ['apigw', 'lambda', 'ddb', 'queue', 'worker', 'prov'], maxNodes: 6,
      lesson: 'Lambda đọc SQS qua event source mapping: Lambda tự poll hàng đợi, lấy theo lô (batch size tới 10.000), tăng số consumer khi hàng đợi dài ra và xoá tin khi hàm chạy xong. Không có worker nào chạy không lúc vắng. Tin lỗi nhiều lần chuyển sang dead-letter queue.',
      exam: 'Visibility timeout của hàng đợi nên ít nhất bằng 6 lần timeout của hàm. Báo lỗi từng tin trong lô bằng ReportBatchItemFailures. SQS FIFO + Lambda giữ thứ tự theo message group.',
      hints: ['Lúc đông có 100 email mỗi giây. Worker EC2 phải đủ cho lúc đông: 4 worker, $60, chạy cả lúc vắng.', 'SQS có thể kích hoạt Lambda: nối SQS → một khối Lambda thứ hai (cổng job).', 'Lambda đọc SQS cần cổng mail tới SES. Nó chỉ tính tiền theo số email thực gửi.'],
      answer: [['g:apigw', 'f:lambda', 'y:ddb', 'q:queue', 'k:lambda', 'p:prov'], ['c>g', 'g>f', 'f>y', 'f>q', 'q>k', 'k>p']],
      why: ['Lambda đọc hàng đợi tự tăng theo lúc đông, email đi trong vài giây.', 'Phần gửi email chỉ tốn khoảng $17, thay vì $60 cho 4 worker.', 'Khối Lambda nhận http và khối đọc SQS phải tách riêng.'],
      trap: { d: [['g:apigw', 'f:lambda', 'y:ddb', 'q:queue', 'w:worker:count=4', 'p:prov'], ['c>g', 'g>f', 'f>y', 'f>q', 'q>w', 'w>p']], expect: 'fail' },
    },
    {
      id: 'dva-ddb-provisioned', name: 'Tải đều thì đặt trước', learn: 'DynamoDB capacity modes', day: 25,
      story: 'API danh mục sản phẩm có lượt truy cập đều đặn cả ngày, gần như không đổi. Hoá đơn DynamoDB on-demand đang cao. Ngân sách: $560 mỗi giờ.',
      traffic: { read: 600, write: 150 }, rules: [R99, { m: 'cost', max: 560 }], palette: ['apigw', 'lambda', 'ddb'], maxNodes: 3,
      start: [['g:apigw', 'f:lambda', 'y:ddb'], ['c>g', 'g>f', 'f>y']],
      lesson: 'DynamoDB có hai chế độ capacity. On-demand: tính theo từng lượt đọc/ghi, hợp tải khó đoán. Provisioned: bạn đặt trước RCU/WCU (có thể kèm auto scaling), rẻ hơn nhiều khi tải ổn định, nhưng vượt mức thì bị throttle (ProvisionedThroughputExceededException).',
      exam: '1 RCU = 1 lượt đọc strongly consistent (hoặc 2 eventually consistent) mỗi giây cho mục tới 4 KB. 1 WCU = 1 lượt ghi mỗi giây cho mục tới 1 KB. Tải ổn định, đoán được → provisioned; tải mới, khó đoán → on-demand.',
      hints: ['DynamoDB phải làm 600 + 150 × 2 = 900 đơn vị mỗi giây, đều đặn suốt thời gian.', 'Bấm vào DynamoDB, đổi sang Provisioned và chọn capacity.', 'Chọn mức vừa đủ cho 900 đơn vị: thấp hơn thì bị throttle.'],
      answer: [['g:apigw', 'f:lambda', 'y:ddb:mode=prov,units=1000'], ['c>g', 'g>f', 'f>y']],
      why: ['Provisioned 1.000 đơn vị tốn $50, so với khoảng $225 khi on-demand.', 'Tải không tăng đột ngột nên 1.000 đơn vị luôn đủ.'],
    },
    {
      id: 'dva-troubleshoot', name: 'API chậm và lỗi 429', learn: 'Tìm nguyên nhân throttle', day: 67,
      story: 'API đặt vé dựng bằng API Gateway, Lambda (512 MB) và DynamoDB provisioned 500 đơn vị. Mỗi lần mở bán, lượt truy cập tăng gấp 6 trong 10 giây; client nhận lỗi 429 và màn hình quay rất lâu. Yêu cầu: mất dưới 1% yêu cầu, độ trễ trung bình dưới 40 ms.',
      traffic: { read: 150, write: 30 }, events: [{ e: 'spike', from: 40, to: 50, x: 6 }, { e: 'spike', from: 80, to: 90, x: 6 }],
      rules: [R99, { m: 'latency', k: 'all', max: 40 }], palette: ['apigw', 'lambda', 'ddb'], maxNodes: 3,
      start: [['g:apigw', 'f:lambda:mem=512', 'y:ddb:mode=prov,units=500'], ['c>g', 'g>f', 'f>y']],
      lesson: 'Lỗi throttle có thể đến từ nhiều tầng: API Gateway (giới hạn throttling của stage, trả 429), Lambda (hết concurrency, mặc định 1.000 mỗi Region cho cả tài khoản, trả TooManyRequestsException 429) hoặc DynamoDB (vượt capacity đã đặt, ProvisionedThroughputExceededException). Xem metric của từng dịch vụ (Throttles của Lambda, ThrottledRequests của DynamoDB) và trace X-Ray để biết tầng nào nghẽn rồi sửa đúng chỗ. Hàm chậm vì thiếu CPU thì tăng bộ nhớ: Lambda cấp CPU theo bộ nhớ.',
      exam: 'Lambda throttle → xin tăng concurrency quota (Service Quotas) hoặc chỉnh reserved concurrency. DynamoDB throttle khi tải đột biến → on-demand, hoặc auto scaling cho provisioned. Client nên retry với exponential backoff và jitter (AWS SDK đã làm sẵn). Hàm chậm vì CPU → tăng memory; cold start → provisioned concurrency.',
      hints: ['Lúc mở bán, DynamoDB nhận (150 + 30 × 2) × 6 = 1.260 đơn vị/giây, gấp đôi 500 đã đặt, còn lúc thường chỉ 210. Tải đột biến hợp với on-demand.', 'Lambda cần (150 + 30 × 1,5) × 6 = 1.170 việc/giây, vượt hạn mức concurrency 1.000 mặc định: xin tăng lên 5.000.', 'Ở 512 MB hàm chạy khoảng 50 ms vì thiếu CPU; 2048 MB chỉ còn khoảng 14 ms.'],
      answer: [['g:apigw', 'f:lambda:mem=2048,conc=5000', 'y:ddb'], ['c>g', 'g>f', 'f>y']],
      why: ['DynamoDB on-demand nhận được đỉnh 1.260 đơn vị/giây và tính theo lượt dùng (khoảng $96); provisioned 2.000 để đủ đỉnh tốn $100 cả giờ, còn 1.000 vẫn bị throttle.', 'Hạn mức concurrency 5.000 hết throttle ở Lambda lúc mở bán; 2048 MB đưa độ trễ trung bình xuống khoảng 39 ms.', 'Sửa một chỗ chưa đủ: chỉ đổi DynamoDB thì Lambda vẫn throttle, chỉ tăng bộ nhớ thì DynamoDB vẫn trả lỗi. Tổng $319.'],
      trap: { d: [['g:apigw', 'f:lambda:mem=2048,conc=5000', 'y:ddb:mode=prov,units=1000'], ['c>g', 'g>f', 'f>y']], expect: 'fail' },
    },
    {
      id: 'dva-capstone', name: 'Capstone: app serverless hoàn chỉnh', learn: 'Kiến trúc serverless của DVA', day: 46, t: 150,
      story: 'Một SPA trên S3 + CloudFront, API bằng Lambda, dữ liệu trong DynamoDB, email qua SQS. Lúc mở bán tải tăng gấp 4, sau đó SES ở một Region gián đoạn. Chỉ được mất 0,5% yêu cầu.',
      traffic: { static: 1200, read: 200, write: 40, job: 30 }, hit: 0.9, events: [{ e: 'spike', from: 40, to: 70, x: 4 }, { e: 'provOut', flavor: 'us-east-1', from: 85, to: 110 }],
      rules: [{ m: 'answered', k: 'all', min: 99.5 }, { m: 'latency', k: 'all', max: 40 }, { m: 'delivered', within: 30, min: 99 }], palette: ['cdn', 'apigw', 'lambda', 'cache', 'ddb', 'queue', 'worker', 'prov'], maxNodes: 10,
      lesson: 'Toàn bộ app có thể mô tả trong một template AWS SAM (hoặc CDK): function, API, bảng, hàng đợi và quyền IAM tối thiểu cho từng function. Dựng thử bằng sam local, deploy bằng sam deploy, và đổi phiên bản an toàn bằng alias cùng traffic shifting.',
      exam: 'SAM: Transform AWS::Serverless-2016-10-31, AWS::Serverless::Function/Api/SimpleTable, policy templates như DynamoDBCrudPolicy. sam build → sam deploy --guided. DeploymentPreference: Canary10Percent5Minutes, Linear, AllAtOnce.',
      hints: ['Ảnh qua CloudFront (file), API qua cổng miss tới API Gateway.', 'Lúc đông, Lambda phải làm (200 + 60 + 15) × 4 = 1.100 việc/giây: hạn mức 1.000 là chưa đủ.', 'Email cũng serverless: Lambda → SQS → một Lambda thứ hai đọc hàng đợi (event source mapping) → SES, thêm SES ap-southeast-1 làm dự phòng.'],
      answer: [['f:cdn', 'g:apigw', 'l1:lambda:conc=5000', 'h:cache', 'y:ddb', 'q:queue', 'l2:lambda', 'p:prov', 'p2:prov:flavor=ap-southeast-1'], ['c>f', 'f>g', 'g>l1', 'l1>h', 'h>y', 'l1>q', 'q>l2', 'l2>p', 'l2>p2!']],
      why: ['Hạn mức 5.000 cho Lambda đủ cho 1.100 việc/giây lúc đông; với 1.000 sẽ mất gần 1% yêu cầu.', 'Cache giữ độ trễ trung bình khoảng 23 ms.', 'Lambda đọc SQS tự tăng theo lượng email và chỉ tính tiền khi chạy (khoảng $24), rẻ hơn giữ ba worker EC2 ($45); SES dự phòng nhận email khi us-east-1 gián đoạn. Tổng $381.'],
      trap: { d: [['f:cdn', 'g:apigw', 'l1:lambda:conc=1000', 'h:cache', 'y:ddb', 'q:queue', 'l2:lambda', 'p:prov', 'p2:prov:flavor=ap-southeast-1'], ['c>f', 'f>g', 'g>l1', 'l1>h', 'h>y', 'l1>q', 'q>l2', 'l2>p', 'l2>p2!']], expect: 'fail' },
    },
  ]);

  const STUDY = { lb: 16, lambda: 16, conc: 67, pc: 18, mem: 67, apigw: 20, cache: 39, ddb: 23, mode: 25, queue: 30, worker: 30, sns: 32, ecs: 44, stream: 37 };
  const out = { course: 'dva', levels: L, study: STUDY };
  if (typeof module !== 'undefined' && module.exports) module.exports = out; else (root.TV_COURSES = root.TV_COURSES || []).push(out);
})(this);
