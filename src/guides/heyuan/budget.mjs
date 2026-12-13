export const BUDGET = {
  title: '500 一个人够不够',
  desc: '2 人河源元旦预算：自驾按车、高铁按人切换，住宿可拖，镜花缘、恐龙馆实时合计，人均 500 上限。',
  lead: '按 2 人、源城住 1 晚算。默认不坐游船只逛镜花缘；自驾 2 人刚好卡在 500 内，高铁要贵一截。',
  pax: { label: '人数', sub: '1.2 米以下免票', min: 1, max: 6, def: 2 },
  nights: 1,
  days: 2,
  roomPax: 2,
  cap: 500,
  totalCap: '两天 1 晚 · 合计',
  items: [
    {
      id: 'ticket', kind: 'option', label: '万绿湖', unit: 'pax',
      items: [
        { label: '镜花缘单票 · 约 35', value: 35, def: true },
        { label: '游船 1 号线套票 · 175', value: 175 }
      ]
    },
    {
      id: 'cart', kind: 'option', label: '镜花缘电瓶车', unit: 'pax',
      items: [
        { label: '走路 · 0', value: 0, def: true },
        { label: '坐车 · 10', value: 10 }
      ]
    },
    {
      id: 'mode', kind: 'option', label: '怎么去',
      items: [
        { label: '自驾 · 约 390/车', value: 390, unit: 'car', def: true },
        { label: '高铁 + 打车 · 约 225/人', value: 225, unit: 'pax' }
      ]
    },
    {
      id: 'dino', kind: 'option', label: '恐龙博物馆', unit: 'pax',
      items: [
        { label: '不进 · 0', value: 0, def: true },
        { label: '进馆 · 30', value: 30 }
      ]
    },
    { id: 'hotel', kind: 'slider', label: '住宿', sub: '每晚 1 间', aria: '住宿每晚价格', unit: 'room-night', min: 50, max: 500, step: 10, def: 180 },
    { id: 'meal', kind: 'fixed', unit: 'pax-day', amount: 80 }
  ],
  lines: [
    { label: '门票', sum: ['ticket'] },
    { label: '电瓶车', sum: ['cart'] },
    { label: '交通', sum: ['mode'] },
    { label: '恐龙馆', sum: ['dino'] },
    { label: '住宿', sum: ['hotel'] },
    { label: '餐饮', sum: ['meal'] }
  ],
  hint: '镜花缘单票 35（门市 40）。自驾 = 深圳往返约 380 的油费过路费，加停车 10，按车摊，人越多越省；高铁 = 往返车票 186 左右 + 万绿湖和市区打车约 40，合计约 225/人。恐龙馆 30（线上 27）。游船套票 175：2 人坐船人均到 620，500 预算只能玩镜花缘。住宿按间（1 晚），餐饮 80/人/天 × 2 天。都是估算，以实际购票为准；结果只存在你的手机里。'
};
