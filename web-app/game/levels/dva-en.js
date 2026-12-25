/* Trụ Vững AWS · English text for the DVA-C02 levels in levels/dva.js. Keys are level ids; hints and why keep the same order as the Vietnamese level.
   CH maps a Vietnamese chapter name to [English name, English topic]. test/check-levels.js checks that every level has a full translation. */
(function (root) {
  const CH = {
    'Serverless cho lập trình viên': ['Serverless for developers', 'Lambda · API Gateway · DynamoDB · SQS · throttling'],
  };
  const T = {
    'dva-alb-lambda': {
      name: 'ALB or API Gateway?', learn: 'Lambda as an ALB target',
      story: 'The warehouse internal API gets almost 1,000 requests per second. It needs no authentication, throttling or API caching: requests just have to reach Lambda. Limit: $770/hour.',
      lesson: 'Lambda can sit behind API Gateway or behind an Application Load Balancer. API Gateway bills per request and has many features (authorizers, usage plans, throttling, caching, request validation). ALB bills per hour and LCU, so it is cheaper at high traffic when you do not need those features.',
      exam: 'REST API (most features), HTTP API (cheaper and faster, JWT authorizers), WebSocket API (two-way connections). ALB → Lambda: the event has the ALB shape and you must return statusCode and headers.',
      hints: ['Lambda does 900 + 50 × 1.5 = 975 units/second: it needs the 5,000 quota.', 'API Gateway bills every request: about $48/hour at this traffic.', 'Replace API Gateway with an ALB ($15) and connect ALB → Lambda (http).'],
      why: ['The $15 ALB replaces about $48 of API Gateway: the total drops to $753.', 'Lambda and DynamoDB are the same in both designs, so the difference is the front door.'],
    },
    'dva-capstone': {
      name: 'Capstone: a complete serverless app', learn: 'DVA serverless architecture',
      story: 'A SPA on S3 + CloudFront, a Lambda API, data in DynamoDB, email through SQS. Load grows fourfold when sales open, then SES in one Region goes down. Only 0.5% of requests may be lost.',
      lesson: 'The whole app can be described in one AWS SAM (or CDK) template: functions, API, tables, queues and least-privilege IAM for each function. Test with sam local, deploy with sam deploy, and release new versions safely with aliases and traffic shifting.',
      exam: 'SAM: Transform AWS::Serverless-2016-10-31, AWS::Serverless::Function/Api/SimpleTable, policy templates such as DynamoDBCrudPolicy. sam build → sam deploy --guided. DeploymentPreference: Canary10Percent5Minutes, Linear, AllAtOnce.',
      hints: ['Images through CloudFront (file), the API through the miss port to API Gateway.', 'At the peak, Lambda must do (200 + 60 + 15) × 4 = 1,100 units/second: a 1,000 quota is not enough.', 'Email is serverless too: Lambda → SQS → a second Lambda that reads the queue (event source mapping) → SES, plus SES ap-southeast-1 as the fallback.'],
      why: ['A 5,000 Lambda quota covers 1,100 units/second at the peak; with 1,000 almost 1% of requests are lost.', 'The cache keeps average latency at about 23 ms.', 'A Lambda reading SQS scales with the number of emails and is billed only while it runs (about $24), cheaper than keeping three EC2 workers ($45); the fallback SES takes email while us-east-1 is down. $381 in total.'],
    },
    'dva-apigw-cache': {
      name: 'Cache right at the API door', learn: 'API Gateway caching',
      story: 'An exchange-rate API: the same few dozen currency pairs are asked for again and again. Requirement: average read latency under 30 ms.',
      lesson: 'API Gateway (REST API) has a per-stage cache: responses are kept for a TTL (300 seconds by default, up to 3,600), and reads that hit the cache do not call Lambda. The cache key is the path plus the parameters you choose; a client can send Cache-Control: max-age=0 to skip the cache if allowed.',
      exam: 'API Gateway caching exists only for REST APIs and is billed by the hour by cache size. Fewer backend calls and lower latency → turn on stage caching. HTTP APIs are cheaper but have no cache.',
      hints: ['Today the path is API Gateway 10 ms + Lambda 25 ms + DynamoDB 8 ms = 43 ms.', 'ElastiCache still goes through Lambda: 10 + 25 + 2 ms, not fast enough.', 'Click API Gateway and turn on the cache: reads that hit it are answered right at API Gateway.'],
      why: ['85% of reads are answered at API Gateway (10 ms), so average read latency is about 15 ms.', 'Lambda and DynamoDB only see misses and writes, so the pay-per-use part drops sharply; the cache costs only $15 an hour.'],
    },
    'dva-lambda-memory': {
      name: 'A function slowed by too little CPU', learn: 'Lambda memory',
      story: 'An API that makes thumbnails on demand, with CPU-heavy code. Finished thumbnails are viewed 800 times per second. Requirements: average read latency under 35 ms and a bill of at most $400 an hour.',
      lesson: 'Lambda only lets you set memory (128 MB to 10,240 MB); CPU grows in proportion (1,769 MB is about 1 vCPU). CPU-heavy code runs faster with more memory, and because billing is per GB-second the total cost rises only a little or even falls. AWS Lambda Power Tuning helps find the best memory size.',
      exam: '"A Lambda function is slow because of CPU" → raise its memory (there is no separate CPU setting). Maximum timeout 15 minutes. Maximum memory 10 GB, /tmp up to 10 GB.',
      hints: ['Finished thumbnails should go through CloudFront (file port); letting Lambda serve them goes over budget.', 'Send reads straight from Users → API Gateway (http port), since going through CloudFront adds 15 ms. The straight path still takes 10 + 25 + 8 = 43 ms.', 'ElastiCache only shortens the database part; it does not make the code faster. Click Lambda and raise memory to 2,048 MB: more CPU, so the function runs in only 14 ms.'],
      why: ['With 2,048 MB the average read latency is about 34 ms.', 'CloudFront serves the 800 thumbnails per second, so Lambda only handles reads and writes.', 'The Lambda bill rises only about 15% because the function finishes faster.'],
    },
    'dva-sqs-lambda': {
      name: 'Lambda reads the queue', learn: 'Event source mapping',
      story: 'A clinic booking app sends appointment reminder emails. Normally 20 emails per second, but whenever the clinic opens new slots it jumps 5× for 10 seconds. Budget: $190 an hour.',
      lesson: 'Lambda reads SQS through an event source mapping: Lambda polls the queue itself, takes messages in batches (batch size up to 10,000), adds consumers as the queue grows and deletes messages when the function succeeds. No workers sit idle when it is quiet. Messages that keep failing move to a dead-letter queue.',
      exam: 'The queue visibility timeout should be at least 6 times the function timeout. Report failures for single messages in a batch with ReportBatchItemFailures. SQS FIFO + Lambda keeps order per message group.',
      hints: ['At the peak there are 100 emails per second. EC2 workers have to be sized for the peak: 4 workers, $60, running even when it is quiet.', 'SQS can trigger Lambda: connect SQS → a second Lambda block (job port).', 'The Lambda that reads SQS needs a mail wire to SES. It is billed only for the emails it actually sends.'],
      why: ['The Lambda reading the queue grows with the peak, so emails go out within seconds.', 'Sending email costs only about $17 instead of $60 for 4 workers.', 'The Lambda that takes http requests and the one that reads SQS must be separate blocks.'],
    },
    'dva-ddb-provisioned': {
      name: 'Steady load, so reserve it', learn: 'DynamoDB capacity modes',
      story: 'A product catalog API gets steady traffic all day, almost unchanged. The DynamoDB on-demand bill is high. Budget: $560 an hour.',
      lesson: 'DynamoDB has two capacity modes. On-demand: billed per read and write, good for unpredictable load. Provisioned: you set RCUs/WCUs in advance (optionally with auto scaling); much cheaper for steady load, but going over is throttled (ProvisionedThroughputExceededException).',
      exam: '1 RCU = 1 strongly consistent read (or 2 eventually consistent reads) per second for items up to 4 KB. 1 WCU = 1 write per second for items up to 1 KB. Steady, predictable load → provisioned; new, unpredictable load → on-demand.',
      hints: ['DynamoDB has to do 600 + 150 × 2 = 900 units per second, steadily the whole time.', 'Click DynamoDB, switch to Provisioned and pick a capacity.', 'Pick just enough for 900 units: anything lower is throttled.'],
      why: ['Provisioned 1,000 units costs $50, against about $225 on-demand.', 'The load never jumps, so 1,000 units is always enough.'],
    },
    'dva-troubleshoot': {
      name: 'A slow API returning 429', learn: 'Finding the cause of throttling',
      story: 'A ticket booking API built on API Gateway, Lambda (512 MB) and DynamoDB provisioned at 500 units. Every time tickets go on sale, traffic grows 6× for 10 seconds; clients get 429 errors and the screen spins for a long time. Requirement: lose under 1% of requests, average latency under 40 ms.',
      lesson: 'Throttling can come from several tiers: API Gateway (the stage throttling limit, returns 429), Lambda (out of concurrency, by default 1,000 per Region for the whole account, returns TooManyRequestsException 429) or DynamoDB (over its provisioned capacity, ProvisionedThroughputExceededException). Check each service\'s metrics (Lambda Throttles, DynamoDB ThrottledRequests) and X-Ray traces to find the tier that chokes, then fix that one. A function slow from lack of CPU needs more memory: Lambda allocates CPU in proportion to memory.',
      exam: 'Lambda throttling → request a concurrency quota increase (Service Quotas) or adjust reserved concurrency. DynamoDB throttling under spiky load → on-demand, or auto scaling for provisioned. Clients should retry with exponential backoff and jitter (the AWS SDKs do this already). Slow because of CPU → more memory; cold starts → provisioned concurrency.',
      hints: ['During the sale DynamoDB gets (150 + 30 × 2) × 6 = 1,260 units/second, twice the 500 provisioned, while normally only 210. Spiky load suits on-demand.', 'Lambda needs (150 + 30 × 1.5) × 6 = 1,170 units/second, over the default 1,000 concurrency quota: raise it to 5,000.', 'At 512 MB the function takes about 50 ms because it lacks CPU; at 2048 MB only about 14 ms.'],
      why: ['DynamoDB on-demand takes the 1,260 units/second peak and bills by use (about $96); provisioning 2,000 to cover the peak costs $100 for the whole hour, and 1,000 still throttles.', 'A 5,000 concurrency quota ends the Lambda throttling during the sale; 2048 MB brings average latency down to about 39 ms.', 'Fixing one thing is not enough: changing only DynamoDB leaves Lambda throttled, adding only memory leaves DynamoDB returning errors. $319 in total.'],
    },
  };
  const out = { course: 'dva', CH, T };
  if (typeof module !== 'undefined' && module.exports) module.exports = out; else (root.TV_EN = root.TV_EN || []).push(out);
})(this);
