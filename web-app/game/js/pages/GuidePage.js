// Trang hướng dẫn
import { TYPES, TIERS, PORTS, KNAME, BUY, ASG, CONC, costLabel } from '../store.js';
import { NavBar, Tile, PortCard } from '../ui.js';

const capTxt = t => TIERS[t] ? Object.values(TIERS[t]).map(v => `${v.n} ${v.cap}/giây $${v.cost}`).join(' · ') : TYPES[t].cap && TYPES[t].cap < 1e6 ? `${TYPES[t].cap}/giây${TYPES[t].max ? ' mỗi instance' : ''}` : '';
const BLOCKS = Object.keys(TYPES).filter(t => t !== 'client').map(t => ({
  t, name: TYPES[t].full || TYPES[t].name, desc: TYPES[t].desc, cap: capTxt(t), cost: costLabel(t),
  to: (PORTS[t] || []).map(q => `${q.p} → ${q.to.map(x => TYPES[x].name).join(', ')}`).join(' · '),
}));
const WIRES = Object.keys(TYPES).map(t => ({t, name: TYPES[t].name,
  rows: (PORTS[t] || []).map(q => ({p: q.p, to: q.to.map(x => TYPES[x].name).join(', '), max: q.max}))}));
const KINDS = [
  [KNAME.static, 'CloudFront, hoặc EC2/Lambda tự trả', 'Để EC2 trả ảnh thì tốn sức và chậm.'],
  [KNAME.read, 'EC2/Lambda → ElastiCache → Read Replica, RDS hoặc DynamoDB', 'Cache trả phần lặp lại, phần trượt đi tiếp.'],
  [KNAME.write, 'EC2/Lambda → RDS hoặc DynamoDB (có thể đi qua ElastiCache)', 'Ghi tốn sức CSDL gấp đôi đọc. Read Replica không nhận ghi.'],
  [KNAME.job, 'EC2/Lambda → SQS → EC2 Worker → SES', 'Gửi thẳng tới SES cũng được nhưng khách phải chờ 300 ms.'],
];
const STEPS = [
  ['Đọc đề bài', 'Mỗi màn cho biết lưu lượng, mục tiêu, giờ xảy ra sự cố, kiến thức của màn và mẹo thi. Ô Đề bài luôn nổi trên bảng.'],
  ['Thêm dịch vụ', 'Bấm một dịch vụ trong ô Thêm khối để đặt lên bảng. Bấm vào khối để chọn instance type, AZ, cách mua, Auto Scaling, Multi-AZ.'],
  ['Nối dây', 'Mỗi khối có các cổng nhỏ ở cạnh dưới, như http, data, kv, job. Kéo từ một cổng, thả vào khối hợp với cổng đó. Bấm vào đường tới SES để đặt làm dự phòng.'],
  ['Chạy thử', 'Lưu lượng chảy qua hệ thống, số trên khối báo mức tải. Xem chỗ mất yêu cầu và hoá đơn theo dịch vụ rồi sửa lại. Chạy 3 lần chưa qua sẽ mở được đáp án kèm giải thích.'],
];
const RULES = [
  ['Auto Scaling', `Target tracking giữ CPU quanh ${ASG.target * 100}%. Instance mới cần ${ASG.warm} giây mới phục vụ; thấp tải ${ASG.cool} giây thì bớt về mức cần. Bắt đầu ở min, cần ALB phía trước. Chọn AZ 1a + 1b để ASG tự thay instance khi một AZ gián đoạn. Hoá đơn = số instance chạy trung bình.`],
  ['Cách mua EC2', Object.values(BUY).map(b => `${b.n}: ${b.f < 1 ? 'rẻ hơn ' + Math.round((1 - b.f) * 100) + '%' : 'giá gốc'}`).join(' · ') + '. Spot tắt hẳn trong lúc AWS thu hồi.'],
  ['Lambda', `Không chậm dần theo tải nhưng có trần concurrency (${CONC.join(', ')}); vượt trần thì request bị throttle. Phần việc vượt mức gần đây chạy trên môi trường mới, thêm độ trễ cold start. Không bị ảnh hưởng khi một AZ gián đoạn.`],
  ['Tính theo dùng', 'Lambda, API Gateway và DynamoDB on-demand không có giá cố định: hoá đơn tính theo lượng việc trung bình cả lần chạy. Lúc vắng gần như $0, lúc đông thì đắt.'],
  ['Chịu lỗi', 'AZ gián đoạn tắt mọi EC2 ở AZ đó. RDS Multi-AZ chuyển sang standby sau khoảng 1 giây. SES dự phòng ở Region khác nhận phần email đường chính không gửi được. DynamoDB và Lambda đã nằm sẵn trên nhiều AZ.'],
];

export default {
  components: {NavBar, Tile, PortCard},
  setup: () => ({BLOCKS, KINDS, STEPS, WIRES, RULES}),
  template: `<div class="view grid-bg">
  <NavBar active="guide"/>
  <section class="wrap sec">
    <span class="eyebrow">Hướng dẫn</span><h2 style="font-size:clamp(30px,5vw,48px);margin-bottom:28px">Cách <span class="hl">chơi</span></h2>
    <div class="gsteps"><div v-for="([h, p], i) in STEPS" :key="h" class="card"><b class="n">{{ i + 1 }}</b><h3>{{ h }}</h3><p>{{ p }}</p></div></div>
  </section>
  <section class="sec alt">
    <div class="wrap">
      <span class="eyebrow g">Các dịch vụ</span><h2 style="font-size:clamp(26px,4vw,36px);margin-bottom:24px">Bộ đồ nghề AWS</h2>
      <div class="blocks">
        <div v-for="b in BLOCKS" :key="b.t" class="card blk"><Tile :t="b.t" :size="46"/><div><h4>{{ b.name }}</h4><p>{{ b.desc }}</p>
          <div class="kv"><template v-if="b.cap">Sức chịu: {{ b.cap }} · </template>Giá: {{ b.cost }}</div>
          <p v-if="b.to" style="margin-top:4px;font-size:13px">Cổng ra: {{ b.to }}</p></div></div>
      </div>
      <p class="mute" style="margin-top:18px">Sức chịu và giá là số của game để so sánh các lựa chọn với nhau, không phải thông số hay bảng giá thật của AWS.</p>
    </div>
  </section>
  <section class="wrap sec">
    <span class="eyebrow c">Cơ chế AWS</span><h2 style="font-size:clamp(26px,4vw,36px);margin-bottom:14px">Game mô phỏng những gì</h2>
    <div class="card"><ul class="mini"><li v-for="[h, p] in RULES" :key="h"><b>{{ h }}:</b> {{ p }}</li></ul></div>
  </section>
  <section class="wrap sec">
    <span class="eyebrow c">Nối dây</span><h2 style="font-size:clamp(26px,4vw,36px);margin-bottom:14px">Cổng nào nối vào đâu</h2>
    <div class="card" style="margin-bottom:20px"><ol class="mini" style="padding-left:20px">
      <li>Mỗi khối có <b>cổng ra</b> ở <b>cạnh dưới</b> (chấm viền lam, có tên như <code>http</code>, <code>data</code>, <code>kv</code>) và một <b>cổng vào</b> ở giữa <b>cạnh trên</b> (chấm viền xanh lá).</li>
      <li>Nhấn giữ một cổng ra, kéo tới khối ở tầng dưới. Khối nào nhận được cổng đó sẽ có viền xanh lá.</li>
      <li>Thả chuột: dây đi từ cổng ra của khối trên, cắm vào cổng vào của khối dưới. Luồng yêu cầu luôn chảy từ trên xuống.</li>
      <li>Trên bảng có ô <b>Nối dây</b> và dòng nhắc <b>Nối tiếp</b>, chỉ ra dây nào còn thiếu trong thiết kế của bạn.</li>
    </ol></div>
    <div class="wires">
      <div v-for="w in WIRES" :key="w.t" class="card pc"><PortCard :t="w.t"/>
        <ul><li v-for="r in w.rows" :key="r.p"><code>{{ r.p }}</code> → {{ r.to }}<span v-if="r.max" class="mute"> · tối đa {{ r.max }}</span></li>
          <li v-if="!w.rows.length" class="mute">Chỉ nhận dây vào, không nối đi đâu.</li></ul></div>
    </div>
  </section>
  <section class="wrap sec">
    <div class="sechead"><div><span class="eyebrow c">Luật chơi</span><h2 style="font-size:clamp(26px,4vw,36px)">Yêu cầu đi đâu</h2></div></div>
    <div class="card scroll"><table class="tbl"><thead><tr><th>Loại yêu cầu</th><th>Đường đi</th><th>Ghi chú</th></tr></thead>
      <tbody><tr v-for="r in KINDS" :key="r[0]"><td v-for="c in r" :key="c">{{ c }}</td></tr></tbody></table></div>
    <h3 style="font-size:20px;margin:36px 0 14px">Chấm sao</h3>
    <div class="card"><ul class="mini">
      <li><b>1 sao:</b> đạt mọi mục tiêu của màn.</li>
      <li><b>2 sao:</b> đạt mục tiêu và hoá đơn trong ngân sách ★★.</li>
      <li><b>3 sao:</b> đạt mục tiêu và hoá đơn trong ngân sách ★★★, bằng cách giải tiết kiệm nhất mà game biết.</li>
    </ul></div>
    <h3 style="font-size:20px;margin:36px 0 14px">Thao tác trên bảng</h3>
    <div class="card"><ul class="mini">
      <li><b>Chuột phải</b> vào khối để nhân bản hoặc xoá. Trên điện thoại, giữ ngón tay lên khối.</li>
      <li>Nút <b>Sắp xếp</b> trên thanh trên xếp các khối thành từng tầng từ trên xuống dưới, theo đường đi của yêu cầu.</li><li><b>Nhân bản</b> chép cả các đường nối của khối. Đường vào bị bỏ qua nếu cổng phía trước đã đủ, ví dụ cổng http của Người dùng chỉ nối một khối.</li>
      <li><span class="kbd">Delete</span> xoá khối hoặc đường nối đang chọn. <span class="kbd">Ctrl</span> + <span class="kbd">D</span> nhân bản khối đang chọn.</li>
      <li><span class="kbd">Ctrl</span> + <span class="kbd">Z</span> hoàn tác.</li>
      <li>Lăn chuột để phóng to, thu nhỏ. Kéo nền trống để di chuyển bảng.</li>
    </ul></div>
    <div class="ctas" style="margin-top:34px"><a class="btn go" href="#levels">Chọn màn để chơi</a></div>
  </section>
</div>`,
};
