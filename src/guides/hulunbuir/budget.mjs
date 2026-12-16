export const BUDGET = {
  title: '包车还是拼车，一个人花多少',
  desc: '呼伦贝尔元旦 5 天 4 晚预算：包车按车、拼小团按人切换，机票和住宿可拖，北线/阿尔山线门票切换，合计实时变。',
  lead: '按 4 人、包车 1 辆车、海拉尔往返机票、住 4 晚算。人数、机票、住宿、包车/拼车和线路都能改，合计实时变；机票价格出发前以实际购买为准。',
  pax: { label: '人数', sub: '包车 4 人一车最划算', min: 1, max: 6, def: 4 },
  nights: 4,
  days: 5,
  roomPax: 2,
  totalCap: '5 天 4 晚 · 合计',
  items: [
    {
      id: 'flight', kind: 'slider', label: '往返机票', sub: '深圳↔海拉尔 · 每人', aria: '每人往返机票价格',
      unit: 'pax', min: 0, max: 4000, step: 100, def: 2000
    },
    {
      id: 'car', kind: 'option', label: '怎么走',
      items: [
        { label: '包车 5 天 · 约 4500/车', value: 4500, unit: 'car', def: true },
        { label: '拼车小团 · 约 1500/人', value: 1500, unit: 'pax' }
      ]
    },
    {
      id: 'ticket', kind: 'option', label: '走哪条线',
      items: [
        { label: '北线 · 门票约 218/人', value: 218, unit: 'pax', def: true },
        { label: '阿尔山线 · 门票约 245/人', value: 245, unit: 'pax' }
      ]
    },
    { id: 'hotel', kind: 'slider', label: '住宿', sub: '每晚 1 间 · 2 人 1 间', aria: '住宿每晚每间价格', unit: 'room-night', min: 50, max: 600, step: 10, def: 300 },
    { id: 'meal', kind: 'fixed', unit: 'pax-day', amount: 120 }
  ],
  lines: [
    { label: '机票', sum: ['flight'] },
    { label: '用车', sum: ['car'] },
    { label: '门票', sum: ['ticket'] },
    { label: '住宿', sum: ['hotel'] },
    { label: '餐饮', sum: ['meal'] }
  ],
  hint: '机票按人（深圳↔海拉尔直飞少，多经停或中转，现在按 {{flight}} 算，出发前查实际票价）；用车：包车按车、拼车小团按人，现在选的是 {{car}}（包车含司机，油费路费冬季胎和司机食宿提前谈清；2 人包车人均就翻倍，4 人最划算；拼车小团在携程、飞猪、马蜂窝、同程、美团结伴，选正规旅行社产品、平台下单签含保险电子合同，别私下转账给个人司机）；门票：北线 = 满洲里国门 60 + 套娃 50 + 额尔古纳湿地 20 + 白桦林 28 + 敖鲁古雅 60（莫日格勒河、冷极村入口免费，体验另计），阿尔山线 = 森林公园 140 + 观光车 105（雪村、不冻河按现场为准），现在选的是 {{ticket}}；住宿按 2 人 1 间、4 晚，现在按 {{hotel}} 算（满洲里跨年夜、元旦房价会上涨）；餐饮 120/人/天 × 5 天。现在按 {{pax}} 人算，合计 {{total}}、人均 {{per}}。都是估算，以实际购票和现场公示为准；结果只存在你的手机里。'
};
