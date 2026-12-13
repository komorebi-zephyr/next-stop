export const BUDGET = {
  title: '500 一个人够不够',
  desc: '2 人肇庆元旦预算：自驾按车、高铁按人，联票、观光车、蝴蝶谷船可切换，住宿可拖，人均 500 上限。',
  lead: '按 2 人、端州住 1 晚算。两个收费景区加 460 的车费，2 人自驾人均 620；4 人拼车、再砍掉观光车才能压到 485。',
  pax: { label: '人数', sub: '1.2 米以下免票', min: 1, max: 6, def: 2 },
  nights: 1,
  days: 2,
  roomPax: 2,
  cap: 500,
  totalCap: '两天 1 晚 · 合计',
  items: [
    {
      id: 'ticket', kind: 'option', label: '门票', unit: 'pax',
      items: [
        { label: '两日联票 · 120', value: 120, def: true },
        { label: '星湖年卡 · 100', value: 100 },
        { label: '两个景区单买 · 140', value: 140 }
      ]
    },
    {
      id: 'shuttle', kind: 'option', label: '鼎湖山观光车', unit: 'pax',
      items: [
        { label: '往返 · 20', value: 20, def: true },
        { label: '全程徒步 · 0', value: 0 }
      ]
    },
    {
      id: 'boat', kind: 'option', label: '蝴蝶谷游船', unit: 'pax',
      items: [
        { label: '不坐 · 0', value: 0, def: true },
        { label: '坐船 · 35', value: 35 }
      ]
    },
    {
      id: 'mode', kind: 'option', label: '怎么去',
      items: [
        { label: '自驾 · 约 460/车', value: 460, unit: 'car', def: true },
        { label: '高铁 + 打车 · 约 280/人', value: 280, unit: 'pax' }
      ]
    },
    { id: 'hotel', kind: 'slider', label: '住宿', sub: '每晚 1 间', aria: '住宿每晚价格', unit: 'room-night', min: 50, max: 500, step: 10, def: 180 },
    { id: 'meal', kind: 'fixed', unit: 'pax-day', amount: 80 }
  ],
  lines: [
    { label: '门票', sum: ['ticket'] },
    { label: '观光车', sum: ['shuttle'] },
    { label: '蝴蝶谷', sum: ['boat'] },
    { label: '交通', sum: ['mode'] },
    { label: '住宿', sum: ['hotel'] },
    { label: '餐饮', sum: ['meal'] }
  ],
  hint: '联票 120 两天有效，比单买 140 省 20；星湖年卡 100 一年内不限次，要本人身份证办理。自驾 = 深圳往返 218 公里 × 2 的油费过路费，约 460/车，停车另算 15–20；高铁 = 往返车票约 220/人，加肇庆东、鼎湖山、端州之间打车约 60/人。观光车 20 往返，鼎湖山入口到山顶约 6 公里，徒步单程 2 小时。蝴蝶谷 35 要坐船才能进。住宿按间（1 晚，3 人算 2 间，人均反而比 2 人高），餐饮 80/人/天 × 2 天。都是估算，以实际购票为准；结果只存在你的手机里。'
};
