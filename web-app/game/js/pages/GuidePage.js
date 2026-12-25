// Trang hướng dẫn
import { TV, TYPES, TIERS, PORTS, KNAME, BUY, ASG, CONC, costLabel, capText, tr } from '../store.js';
import { NavBar, Tile, PortCard } from '../ui.js';

const capTxt = capText;
const BLOCKS = Object.keys(TYPES).filter(t => t !== 'client').map(t => ({
  t, name: TYPES[t].full || TYPES[t].name, desc: TYPES[t].desc, cap: capTxt(t), cost: costLabel(t),
  to: (PORTS[t] || []).map(q => `${q.p} → ${q.to.map(x => TYPES[x].name).join(', ')}`).join(' · '),
}));
const WIRES = Object.keys(TYPES).map(t => ({t, name: TYPES[t].name,
  rows: (PORTS[t] || []).map(q => ({p: q.p, to: q.to.map(x => TYPES[x].name).join(', '), max: q.max}))}));
const KINDS = [
  [KNAME.static, tr('CloudFront, hoặc EC2/Lambda tự trả', 'CloudFront, or EC2/Lambda serve them'), tr('Để EC2 trả ảnh thì tốn sức và chậm.', 'Serving images from EC2 is costly and slow.')],
  [KNAME.read, tr('EC2/Lambda → ElastiCache → Read Replica, RDS hoặc DynamoDB', 'EC2/Lambda → ElastiCache → Read Replica, RDS or DynamoDB'), tr('Cache trả phần lặp lại, phần trượt đi tiếp.', 'The cache answers repeats, misses go further.')],
  [KNAME.write, tr('EC2/Lambda → RDS hoặc DynamoDB (có thể đi qua ElastiCache)', 'EC2/Lambda → RDS or DynamoDB (optionally through ElastiCache)'), tr('Ghi tốn sức CSDL gấp đôi đọc. Read Replica không nhận ghi.', 'A write costs the database twice a read. Read Replicas take no writes.')],
  [KNAME.job, 'EC2/Lambda → SQS → EC2 Worker → SES', tr('Gửi thẳng tới SES cũng được nhưng khách phải chờ 300 ms.', 'Sending straight to SES works, but customers wait 300 ms.')],
];
const STEPS = [
  [tr('Đọc đề bài', 'Read the brief'), tr('Mỗi màn cho biết lưu lượng, mục tiêu, giờ xảy ra sự cố, kiến thức của màn và mẹo thi. Ô Đề bài luôn nổi trên bảng.', 'Each level gives the traffic, the goals, when incidents happen, the concept it teaches and an exam tip. The Brief panel floats over the board.')],
  [tr('Thêm dịch vụ', 'Add services'), tr('Bấm một dịch vụ trong ô Thêm khối để đặt lên bảng. Bấm vào khối để chọn instance type, AZ, cách mua, Auto Scaling, Multi-AZ.', 'Click a service in the Add blocks panel to place it. Click a block to pick the instance type, AZ, purchase option, Auto Scaling, Multi-AZ.')],
  [tr('Nối dây', 'Wire it up'), tr('Mỗi khối có các cổng nhỏ ở cạnh dưới, như http, data, kv, job. Kéo từ một cổng, thả vào khối hợp với cổng đó. Bấm vào đường tới SES để đặt làm dự phòng.', 'Each block has small ports on its bottom edge, such as http, data, kv, job. Drag from a port and drop on a block that accepts it. Click a wire to SES to make it the fallback.')],
  [tr('Chạy thử', 'Run'), tr('Lưu lượng chảy qua hệ thống, số trên khối báo mức tải. Xem chỗ mất yêu cầu và hoá đơn theo dịch vụ rồi sửa lại. Chạy 3 lần chưa qua sẽ mở được đáp án kèm giải thích.', 'Traffic flows through the system and the numbers on the blocks show load. See where requests were lost and the bill by service, then fix it. After 3 failed runs the answer and explanation unlock.')],
];
const RULES = [
  ['Auto Scaling', tr(`Target tracking giữ CPU quanh ${ASG.target * 100}%. Instance mới cần ${ASG.warm} giây mới phục vụ; thấp tải ${ASG.cool} giây thì bớt về mức cần. Bắt đầu ở min, cần ALB phía trước. Chọn AZ 1a + 1b để ASG tự thay instance khi một AZ gián đoạn. Hoá đơn = số instance chạy trung bình.`, `Target tracking keeps CPU around ${ASG.target * 100}%. A new instance needs ${ASG.warm} seconds before it serves; after ${ASG.cool} seconds of low load it scales back to what is needed. It starts at min and needs an ALB in front. Choose AZ 1a + 1b so the ASG replaces instances when one AZ goes down. Bill = average number of running instances.`)],
  [tr('Cách mua EC2', 'EC2 purchase options'), Object.values(BUY).map(b => `${b.n}: ${b.f < 1 ? tr('rẻ hơn ', '') + Math.round((1 - b.f) * 100) + tr('%', '% cheaper') : tr('giá gốc', 'full price')}`).join(' · ') + tr('. Spot tắt hẳn trong lúc AWS thu hồi.', '. Spot is switched off while AWS reclaims it.')],
  ['Lambda', tr(`Không chậm dần theo tải nhưng có trần concurrency (${CONC.join(', ')}); vượt trần thì request bị throttle. Phần việc vượt mức gần đây chạy trên môi trường mới, thêm độ trễ cold start. Không bị ảnh hưởng khi một AZ gián đoạn.`, `Does not slow down with load, but has a concurrency ceiling (${CONC.join(', ')}); above it requests are throttled. Work above the recent level runs in new environments and adds cold-start latency. Not affected when an AZ goes down.`)],
  [tr('Tính theo dùng', 'Pay per use'), tr('Lambda, API Gateway và DynamoDB on-demand không có giá cố định: hoá đơn tính theo lượng việc trung bình cả lần chạy. Lúc vắng gần như $0, lúc đông thì đắt.', 'Lambda, API Gateway and DynamoDB on-demand have no fixed price: the bill follows the average work over the run. Almost $0 when quiet, expensive when busy.')],
  [tr('Chịu lỗi', 'Fault tolerance'), tr('AZ gián đoạn tắt mọi EC2 ở AZ đó. RDS Multi-AZ chuyển sang standby sau khoảng 1 giây. SES dự phòng ở Region khác nhận phần email đường chính không gửi được. DynamoDB và Lambda đã nằm sẵn trên nhiều AZ.', 'An AZ outage stops every EC2 instance in that AZ. RDS Multi-AZ fails over to the standby after about 1 second. A fallback SES in another Region takes the emails the primary cannot send. DynamoDB and Lambda already span several AZs.')],
  [tr('Sự cố ở AZ nào?', 'Which AZ fails?'), tr('Sự cố AZ, Region và SES có thể rơi vào bất kỳ AZ hay Region nào: game chạy mọi trường hợp (AZ 1a và 1b, cả hai Region, SES ở từng Region) và chấm theo trường hợp xấu nhất. Đặt hết vào AZ không bị nêu tên không giúp qua màn.', 'AZ, Region and SES outages can hit any AZ or Region: the game runs every case (AZ 1a and 1b, both Regions, SES in each Region) and scores the worst one. Putting everything in the AZ the story did not name does not help.')],
  [tr('Theo từng màn', 'Per level'), tr('Nhiều EC2 trong một khối cần ALB phía trước. Mỗi màn chỉ mở những cách mua EC2, cỡ bộ nhớ Lambda, chế độ capacity DynamoDB và cache API Gateway mà nó dạy; Spot chỉ có ở màn có sự cố thu hồi Spot. Savings Plans trên Auto Scaling group chỉ giảm giá phần min; instance thêm lúc đông tính giá On-Demand.', 'Several EC2 instances in one block need an ALB in front. Each level offers only the EC2 purchase options, Lambda memory sizes, DynamoDB capacity modes and API Gateway caching it teaches; Spot appears only in levels where Spot can be reclaimed. Savings Plans on an Auto Scaling group discount only the min; extra instances at the peak are billed On-Demand.')],
  [tr('Mất cả Region', 'Region outage'), tr('Mọi khối đi tới được từ đường Chính của Route 53 đều dừng. Khối dùng chung giữa hai Region chỉ sống nếu được nhân bản sẵn: DynamoDB (global table), Aurora (Global Database), SES, CloudFront. Health check của Route 53 cần 3 giây để phát hiện. Không có Route 53 thì cả hệ thống nằm trong một Region.', 'Every block reachable from the primary wire of Route 53 stops. A block shared by both Regions survives only if it is already replicated: DynamoDB (global table), Aurora (Global Database), SES, CloudFront. Route 53 health checks need 3 seconds to notice. Without Route 53 the whole system is in one Region.')],
  [tr('Bot và WAF', 'Bots and WAF'), tr('Lúc bot tấn công, lượt đọc tăng nhưng phần của bot không tính vào mục tiêu; nó chỉ làm hệ thống quá tải. AWS WAF đặt trước ALB hoặc API Gateway chặn hết phần của bot.', 'During a bot attack reads go up, but the bot part does not count toward the goals; it only overloads the system. AWS WAF in front of an ALB or API Gateway blocks all of it.')],
  [tr('Dịch vụ dữ liệu', 'Data services'), tr(`Lambda nối thẳng RDS hoặc Aurora thì CSDL chỉ còn ${TV.CONN * 100}% sức (quá nhiều kết nối); đặt RDS Proxy ở giữa để dùng được hết. Aurora Serverless v2 chịu tới ${TYPES.aurora.cap} việc/giây, tính $${TYPES.aurora.cost} cố định cộng phần theo dùng. DynamoDB provisioned rẻ hơn on-demand nhưng vượt capacity thì bị throttle. Mỗi shard Kinesis nhận 1.000 lượt ghi sự kiện mỗi giây.`, `Lambda connected straight to RDS or Aurora leaves the database ${TV.CONN * 100}% of its capacity (too many connections); put RDS Proxy in between to use all of it. Aurora Serverless v2 takes up to ${TYPES.aurora.cap} units/second, billed $${TYPES.aurora.cost} fixed plus usage. DynamoDB provisioned is cheaper than on-demand, but going over capacity is throttled. Each Kinesis shard takes 1,000 event writes per second.`)],
  [tr('Lambda nâng cao', 'Advanced Lambda'), tr(`Bộ nhớ: ${Object.entries(TV.MEM).map(([m, x]) => `${m} MB → ${x.base} ms`).join(', ')}; 2.048 MB đắt hơn ${Math.round((TV.MEM[2048].f - 1) * 100)}%. Provisioned concurrency giữ sẵn môi trường ấm (không cold start), $${TV.PC_COST} mỗi đơn vị mỗi giờ. Môi trường nguội sau 60 giây không dùng. Lambda nối từ SQS đọc hàng đợi thay worker: ${TV.ESM} email/giây cho mỗi đơn vị concurrency.`, `Memory: ${Object.entries(TV.MEM).map(([m, x]) => `${m} MB → ${x.base} ms`).join(', ')}; 2,048 MB costs ${Math.round((TV.MEM[2048].f - 1) * 100)}% more. Provisioned concurrency keeps warm environments ready (no cold start), $${TV.PC_COST} per unit per hour. Environments go cold after 60 seconds unused. A Lambda wired from SQS reads the queue instead of workers: ${TV.ESM} emails/second per unit of concurrency.`)],
];

export default {
  components: {NavBar, Tile, PortCard},
  setup: () => ({BLOCKS, KINDS, STEPS, WIRES, RULES}),
  template: `<div class="view grid-bg">
  <NavBar active="guide"/>
  <section class="wrap sec">
    <span class="eyebrow">{{ tr('Hướng dẫn', 'Guide') }}</span><h2 style="font-size:clamp(30px,5vw,48px);margin-bottom:28px">{{ tr('Cách', 'How to') }} <span class="hl">{{ tr('chơi', 'play') }}</span></h2>
    <div class="gsteps"><div v-for="([h, p], i) in STEPS" :key="h" class="card"><b class="n">{{ i + 1 }}</b><h3>{{ h }}</h3><p>{{ p }}</p></div></div>
  </section>
  <section class="sec alt">
    <div class="wrap">
      <span class="eyebrow g">{{ tr('Các dịch vụ', 'The services') }}</span><h2 style="font-size:clamp(26px,4vw,36px);margin-bottom:24px">{{ tr('Bộ đồ nghề AWS', 'Your AWS toolbox') }}</h2>
      <div class="blocks">
        <div v-for="b in BLOCKS" :key="b.t" class="card blk"><Tile :t="b.t" :size="46"/><div><h4>{{ b.name }}</h4><p>{{ b.desc }}</p>
          <div class="kv"><template v-if="b.cap">{{ tr('Sức chịu', 'Capacity') }}: {{ b.cap }} · </template>{{ tr('Giá', 'Price') }}: {{ b.cost }}</div>
          <p v-if="b.to" style="margin-top:4px;font-size:13px">{{ tr('Cổng ra', 'Output ports') }}: {{ b.to }}</p></div></div>
      </div>
      <p class="mute" style="margin-top:18px">{{ tr('Sức chịu và giá là số của game để so sánh các lựa chọn với nhau, không phải thông số hay bảng giá thật của AWS.', 'Capacities and prices are game numbers for comparing options, not real AWS specs or pricing.') }}</p>
    </div>
  </section>
  <section class="wrap sec">
    <span class="eyebrow c">{{ tr('Cơ chế AWS', 'AWS mechanics') }}</span><h2 style="font-size:clamp(26px,4vw,36px);margin-bottom:14px">{{ tr('Game mô phỏng những gì', 'What the game simulates') }}</h2>
    <div class="card"><ul class="mini"><li v-for="[h, p] in RULES" :key="h"><b>{{ h }}:</b> {{ p }}</li></ul></div>
  </section>
  <section class="wrap sec">
    <span class="eyebrow c">{{ tr('Nối dây', 'Wire it up') }}</span><h2 style="font-size:clamp(26px,4vw,36px);margin-bottom:14px">{{ tr('Cổng nào nối vào đâu', 'Which port connects where') }}</h2>
    <div class="card" style="margin-bottom:20px"><ol v-if="LANG === 'en'" class="mini" style="padding-left:20px">
      <li>Each block has <b>output ports</b> on its <b>bottom edge</b> (blue-ringed dots named like <code>http</code>, <code>data</code>, <code>kv</code>) and one <b>input port</b> in the middle of its <b>top edge</b> (a green-ringed dot).</li>
      <li>Press and hold an output port and drag to a block in the tier below. Blocks that accept that port get a green outline.</li>
      <li>Release: the wire runs from the output port of the upper block into the input port of the lower block. Requests always flow from top to bottom.</li>
      <li>The board has a <b>Wiring</b> panel and a <b>Next step</b> tip that show which wires your design is still missing.</li>
    </ol><ol v-else class="mini" style="padding-left:20px">
      <li>Mỗi khối có <b>cổng ra</b> ở <b>cạnh dưới</b> (chấm viền lam, có tên như <code>http</code>, <code>data</code>, <code>kv</code>) và một <b>cổng vào</b> ở giữa <b>cạnh trên</b> (chấm viền xanh lá).</li>
      <li>Nhấn giữ một cổng ra, kéo tới khối ở tầng dưới. Khối nào nhận được cổng đó sẽ có viền xanh lá.</li>
      <li>Thả chuột: dây đi từ cổng ra của khối trên, cắm vào cổng vào của khối dưới. Luồng yêu cầu luôn chảy từ trên xuống.</li>
      <li>Trên bảng có ô <b>{{ tr('Nối dây', 'Wire it up') }}</b> và dòng nhắc <b>Nối tiếp</b>, chỉ ra dây nào còn thiếu trong thiết kế của bạn.</li>
    </ol></div>
    <div class="wires">
      <div v-for="w in WIRES" :key="w.t" class="card pc"><PortCard :t="w.t"/>
        <ul><li v-for="r in w.rows" :key="r.p"><code>{{ r.p }}</code> → {{ r.to }}<span v-if="r.max" class="mute"> · {{ tr('tối đa', 'at most') }} {{ r.max }}</span></li>
          <li v-if="!w.rows.length" class="mute">{{ tr('Chỉ nhận dây vào, không nối đi đâu.', 'Only takes incoming wires, connects to nothing.') }}</li></ul></div>
    </div>
  </section>
  <section class="wrap sec">
    <div class="sechead"><div><span class="eyebrow c">{{ tr('Luật chơi', 'Rules') }}</span><h2 style="font-size:clamp(26px,4vw,36px)">{{ tr('Yêu cầu đi đâu', 'Where requests go') }}</h2></div></div>
    <div class="card scroll"><table class="tbl"><thead><tr><th>{{ tr('Loại yêu cầu', 'Request type') }}</th><th>{{ tr('Đường đi', 'Path') }}</th><th>{{ tr('Ghi chú', 'Notes') }}</th></tr></thead>
      <tbody><tr v-for="r in KINDS" :key="r[0]"><td v-for="c in r" :key="c">{{ c }}</td></tr></tbody></table></div>
    <h3 style="font-size:20px;margin:36px 0 14px">{{ tr('Chấm sao', 'Stars') }}</h3>
    <div v-if="LANG === 'en'" class="card"><ul class="mini">
      <li><b>1 star:</b> meet every goal of the level.</li>
      <li><b>2 stars:</b> meet the goals with a bill within the ★★ budget.</li>
      <li><b>3 stars:</b> meet the goals with a bill within the ★★★ budget, the cheapest solution the game knows.</li>
    </ul></div>
    <div v-else class="card"><ul class="mini">
      <li><b>1 sao:</b> đạt mọi mục tiêu của màn.</li>
      <li><b>2 sao:</b> đạt mục tiêu và hoá đơn trong ngân sách ★★.</li>
      <li><b>3 sao:</b> đạt mục tiêu và hoá đơn trong ngân sách ★★★, bằng cách giải tiết kiệm nhất mà game biết.</li>
    </ul></div>
    <h3 style="font-size:20px;margin:36px 0 14px">{{ tr('Thao tác trên bảng', 'Board controls') }}</h3>
    <div v-if="LANG === 'en'" class="card"><ul class="mini">
      <li><b>Right-click</b> a block to duplicate or delete it. On a phone, hold your finger on the block.</li>
      <li>The <b>Arrange</b> button in the top bar lines the blocks up in tiers from top to bottom, following the request path.</li><li><b>Duplicate</b> also copies the block's wires. An incoming wire is skipped if the port before it is already full, for example the http port of Users connects to only one block.</li>
      <li><span class="kbd">Delete</span> removes the selected block or wire. <span class="kbd">Ctrl</span> + <span class="kbd">D</span> duplicates the selected block.</li>
      <li><span class="kbd">Ctrl</span> + <span class="kbd">Z</span> undoes.</li>
      <li>Scroll to zoom in and out. Drag the empty background to move the board.</li>
    </ul></div>
    <div v-else class="card"><ul class="mini">
      <li><b>Chuột phải</b> vào khối để nhân bản hoặc xoá. Trên điện thoại, giữ ngón tay lên khối.</li>
      <li>Nút <b>Sắp xếp</b> trên thanh trên xếp các khối thành từng tầng từ trên xuống dưới, theo đường đi của yêu cầu.</li><li><b>Nhân bản</b> chép cả các đường nối của khối. Đường vào bị bỏ qua nếu cổng phía trước đã đủ, ví dụ cổng http của Người dùng chỉ nối một khối.</li>
      <li><span class="kbd">Delete</span> xoá khối hoặc đường nối đang chọn. <span class="kbd">Ctrl</span> + <span class="kbd">D</span> nhân bản khối đang chọn.</li>
      <li><span class="kbd">Ctrl</span> + <span class="kbd">Z</span> hoàn tác.</li>
      <li>Lăn chuột để phóng to, thu nhỏ. Kéo nền trống để di chuyển bảng.</li>
    </ul></div>
    <div class="ctas" style="margin-top:34px"><a class="btn go" href="#levels">{{ tr('Chọn màn để chơi', 'Choose a level') }}</a></div>
  </section>
</div>`,
};
