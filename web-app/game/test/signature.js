// Chữ ký của một đáp án: số lượng từng loại khối, kèm cỡ, khoảng min–max của Auto Scaling và cài đặt.
// Hai màn có cùng chữ ký nghĩa là đáp án giống nhau về số lượng mỗi instance.
const TV = require('../sim.js');

module.exports = function signature(answer) {
  const [specs] = answer, c = {};
  const add = (k, n) => { c[k] = (c[k] || 0) + n; };
  for (const sp of specs) {
    const [, type, kv] = sp.split(':'), s = {};
    (kv || '').split(',').filter(Boolean).forEach(q => { const [k, v] = q.split('='); s[k] = v; });
    const tier = s.tier || 'S', buy = s.buy && s.buy !== 'od' ? ' ' + s.buy : '', zone = s.zone === 'AB' ? ' 2AZ' : '';
    if (type === 'client') continue;
    if (type === 'app') {
      if (s.asg) add(`ASG ${TV.TIERS.app[tier].n} ${s.min || 1}-${s.max || 4}${buy}${zone}`, 1);
      else add(`EC2 ${TV.TIERS.app[tier].n}${buy}`, +(s.count || 1));
    }
    else if (type === 'ecs') add(`ECS tasks ${s.min || 1}-${s.max || 4}${buy}`, 1);
    else if (type === 'worker') add('Worker' + buy, +(s.count || 1));
    else if (type === 'replica') add('Replica ' + TV.TIERS.replica[tier].n, +(s.count || 1));
    else if (type === 'stream') add('Kinesis shard', +(s.count || 1));
    else if (type === 'db') add('RDS ' + TV.TIERS.db[tier].n + (s.standby ? ' Multi-AZ' : ''), 1);
    else if (type === 'cache') add('ElastiCache ' + TV.TIERS.cache[tier].n, 1);
    else if (type === 'lambda') add('Lambda' + (s.conc && s.conc !== '1000' ? ` conc${s.conc}` : '') + (s.pc ? ` PC${s.pc}` : '') + (s.mem && s.mem !== '1024' ? ` ${s.mem}MB` : ''), 1);
    else if (type === 'apigw') add('API Gateway' + (s.cache ? ' +cache' : ''), 1);
    else if (type === 'ddb') add('DynamoDB' + (s.mode === 'prov' ? ` prov ${s.units || 1000}` : ''), 1);
    else if (type === 'cdn') add('CloudFront' + (s.policy === 'off' ? ' no-cache' : ''), 1);
    else if (type === 'prov') add('SES', 1);
    else add(TV.TYPES[type].name, 1);
  }
  return Object.keys(c).sort().map(k => `${k}×${c[k]}`).join(' + ');
};
