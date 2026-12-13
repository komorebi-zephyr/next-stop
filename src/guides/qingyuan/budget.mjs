export const BUDGET = {
  title: '500 一个人够不够',
  desc: '3 人电车自驾清远元旦预算：地下河、瑶寨、金子山门票与索道可切换，住宿可拖，1000 公里电费路桥实算，人均 500 上限。',
  lead: '按 3 人、瑶寨住 1 晚算：门票 281、车费 630 按车摊、住宿 400、餐饮 480，人均 780 左右；加索道到 910。4 人拼车再砍金子山，也要 590 上下。',
  pax: { label: '人数', sub: '1.2 米以下免票', min: 1, max: 6, def: 3 },
  nights: 1,
  days: 2,
  roomPax: 2,
  cap: 500,
  totalCap: '两天 1 晚 · 合计',
  items: [
    {
      id: 'cave', kind: 'option', label: '地下河', unit: 'pax',
      items: [
        { label: '线上 · 108', value: 108, def: true },
        { label: '现场 · 120', value: 120 }
      ]
    },
    {
      id: 'yao', kind: 'option', label: '千年瑶寨', unit: 'pax',
      items: [
        { label: '线上 · 88', value: 88, def: true },
        { label: '现场 · 98', value: 98 }
      ]
    },
    {
      id: 'jinshan', kind: 'option', label: '金子山', unit: 'pax',
      items: [
        { label: '上山 · 85', value: 85, def: true },
        { label: '不去 · 0', value: 0 }
      ]
    },
    {
      id: 'cable', kind: 'option', label: '金子山索道', unit: 'pax',
      items: [
        { label: '不坐 · 0', value: 0, def: true },
        { label: '单程 · 80', value: 80 },
        { label: '往返 · 130', value: 130 }
      ]
    },
    {
      id: 'mode', kind: 'option', label: '电车补能',
      items: [
        { label: '满电出发 · 约 630/车', value: 630, unit: 'car', def: true },
        { label: '全程快充 · 约 700/车', value: 700, unit: 'car' }
      ]
    },
    { id: 'hotel', kind: 'slider', label: '住宿', sub: '每晚 1 间', aria: '住宿每晚价格', unit: 'room-night', min: 100, max: 500, step: 10, def: 200 },
    { id: 'meal', kind: 'fixed', unit: 'pax-day', amount: 80 }
  ],
  lines: [
    { label: '门票', sum: ['cave', 'yao', 'jinshan'] },
    { label: '索道', sum: ['cable'] },
    { label: '交通', sum: ['mode'] },
    { label: '住宿', sum: ['hotel'] },
    { label: '餐饮', sum: ['meal'] }
  ],
  hint: '地下河 108 + 瑶寨 88 + 金子山 85 = 281/人。车费 = 深圳往返约 1000 公里的路桥约 400、电费 150–220（按 17 度/100 公里、快充 1.2–1.8 元/度）、停车约 40，合计约 630/车，3 人每人 210。住宿按间：瑶寨民宿 200 左右，3 人开 2 间；餐饮 80/人/天 × 2 天。3 人默认合计约 780/人，加索道往返 130 到 910。人均 500 即使 4 人拼车、砍掉金子山也要约 590；想压到 500 只能再砍瑶寨，或换更近的目的地。都是估算，以实际为准；结果只存在你的手机里。'
};
