# Next Stop

多篇移动端攻略的静态站。每篇攻略一个目录，一页回答一个问题，离线也能查。

- 目录页（需密码）：<https://komorebi-zephyr.github.io/next-stop/>
- 攻略链接发单篇随机地址（见 `src/publish-dirs.json`），例如庐山：<https://komorebi-zephyr.github.io/next-stop/tn3i225b/>

![庐山首页](screenshots/home.jpg)

![1/2 三档路线](screenshots/day-2.jpg)

## 目录结构

```
index.html              攻略目录（密码锁：解锁后才渲染卡片）
404.html                GitHub Pages 兜底（通用 404，不列攻略）
sw.js                   一次性清理：删旧缓存、注销站点根的旧 SW
apple-touch-icon.png
src/build.mjs           构建入口（HUB_PASSWORD 密码常量）
src/render.mjs          页面骨架与渲染器
src/shared/             app.css / app.js / 图标（构建时复制进每篇攻略的 assets/）
src/guides/<slug>/      每篇攻略的数据
  data.mjs              TRIP / MAP / DAYS / SPOTS / CHECKLIST
  budget.mjs            BUDGET（可选）
  backup.mjs            backupPage（可选）
src/publish-dirs.json   slug → 随机发布目录名（构建自动生成并保留）
<dir>/                  构建产物，随机目录名，整目录提交
  index.html            总览：顶部工具入口 + 每天卡片
  day-N.html            每天一页
  spots.html            景点索引
  spot-*.html           景点详情：为什么去、拍照取景点、怎么到、冬季状态、关闭替代
  backup.html           应急
  budget.html           预算
  checklist.html        行前清单
  sw.js                 本篇的离线缓存
  assets/               app.css / app.js / 图标 / photos/
```

庐山当前发布目录 `tn3i225b/`：15 个 HTML + `sw.js` + 19 张照片（8 张封面 + 11 张拍照点）。

## 多篇攻略怎么区分

GitHub Pages 只有一个发布源（`main` / `(root)`），只能靠**路径**区分：`/next-stop/<发布目录>/`。发布目录是随机名（见 `src/publish-dirs.json`），旧的 `/next-stop/heyuan/` 等 slug 路径不保留。

- 每篇攻略的 `sw.js` 用相对路径注册，作用域就是自己的目录，缓存互不影响。
- 缓存名是 `<slug>-<8 位内容哈希>`，内容一变缓存名就变，自动失效，**不用再手改版本号**。
- 根目录 `sw.js` 只做一次性清理：老访客手机里还装着作用域为站点根的旧 SW，它会删掉 `*-v数字` 旧缓存并注销自己。
- 根目录 `404.html` 是 GitHub Pages 唯一会返回的 404 页，是通用单页，不再列攻略。
- 攻略页顶部「全部攻略」→ 根目录目录页：未解锁先弹密码框，答对后 `localStorage` 记哈希（`nextstop.hub.unlock.v1`），以后直达；改密码后旧标记失效。目录页自己也会校验，直接输网址同样要密码。
- 旧的根目录链接（`day-1.html`、`budget.html` 等）不保留，直接 404。
- 目录页按 `TRIP.start` 倒序，新的在前。

## 新增一篇攻略

1. `mkdir src/guides/<slug>`，写 `data.mjs`：必须导出 `TRIP` 和 `DAYS`，`TRIP.slug` 必须等于目录名；`MAP` / `SPOTS` / `CHECKLIST` 可选。字段照 `src/guides/lushan/data.mjs` 抄。
2. 需要预算页就加 `budget.mjs`（导出 `BUDGET`），需要应急页就加 `backup.mjs`（导出 `backupPage(R)`）。没有就不生成对应页面，首页入口自动少一个。
3. 照片放 `<发布目录>/assets/photos/`（首次构建先自动生成随机目录，见 `src/publish-dirs.json`）：`cover-<景点slug>.jpg`、`shot-<景点slug>-<序号>.jpg`，缺图构建会报错。
4. 还没写完先设 `TRIP.draft = true`，构建会跳过它。
5. `npm run build`，把生成的 `<发布目录>/` 整目录提交。

**slug 必须全局唯一**：localStorage 按 `<slug>.trip.*` 存，但 `komorebi-zephyr.github.io` 下所有项目共用同一个 origin，slug 撞了会和别的项目串数据。

## 本地运行

```bash
npm run build          # 根目录 4 个文件（index / 404 / sw.js / 图标）+ 每篇攻略的 HTML / sw.js（零依赖，Node 18+）
npm run serve          # http://localhost:8000
```

也可以 `node src/build.mjs` 后 `python3 -m http.server 8000`。`file://` 打开时 Service Worker 不会注册，其余功能正常。

## 改内容

| 改什么 | 去哪 |
| --- | --- |
| 车次、日期、电话、标题 | `src/guides/lushan/data.mjs` 的 `TRIP` |
| 每天的行程 / 1/2 三条路线 | `src/guides/lushan/data.mjs` 的 `DAYS`（`routes`） |
| 整篇线路切换（如呼伦贝尔北线/阿尔山线） | `TRIP.lines` + 每天 `routes` 用同 id，景点带 `line`（见 `src/guides/hulunbuir/data.mjs`） |
| 景点文案、用时、拍照点、替代点 | `src/guides/lushan/data.mjs` 的 `SPOTS` |
| 地图搜索词与城市 | `src/guides/lushan/data.mjs` 的 `MAP` |
| 行前清单 | `src/guides/lushan/data.mjs` 的 `CHECKLIST` |
| 预算项、单价、滑块范围与默认值 | `src/guides/lushan/budget.mjs` |
| 应急页正文 | `src/guides/lushan/backup.mjs` |
| 页面骨架、首页顶部、目录页、404 | `src/render.mjs` |
| 构建流程、离线缓存、目录密码 | `src/build.mjs`（`HUB_PASSWORD`） |
| 配色、字号、间距 | `src/shared/app.css` |
| 路线切换、地图弹层、密码弹层、预算、换图 | `src/shared/app.js` |
| 正文里的地名链接 | 文案里写 `[[地名]]`（地名需在 `MAP` 中）；手写页用 `mlink()` |
| 景点默认照片 | `<发布目录>/assets/photos/`（如 `tn3i225b/assets/photos/`，换图保持文件名） |

`src/shared/` 是源文件，构建时复制进每篇攻略的 `assets/`；直接改 `<发布目录>/assets/app.css` 会被下次构建覆盖。

## 六个交互

- **1/2 路线切换**：五老峰 / 三叠泉 / 都去，点一下换时间轴，地址带 `#wulao`、`#sandie`、`#both`；关掉 JS 三档全部展开
- **地图弹层**：iOS（微信内除外）点地点名直接跳 Apple 地图；其他设备弹出高德 / 百度 / Apple 选择，微信里打不开时有提示；没 JS 直接走高德
- **换封面 / 换图**：首页封面、8 个景点详情封面、每个拍照取景点缩略图都能点开相册选图，本机压缩后存 localStorage，只存在访问者自己的手机里；景点与拍照点默认是实景照片，首页默认 SVG 山景，角标按钮「换封面 / 恢复默认」「换图 / 恢复」
- **预算**：人数步进；住宿、大交通去程/返程用滑块拖动（大交通按人乘）；山上交通、三叠泉缆车点选，实时出合计和人均；住宿按间 1 晚、餐费 2 天；选择保存在本机
- **时间轴手风琴**：每次只展开离当前时间最近的一个节点，其余折叠成单行（地名链接仍可点）；点开别的节点会切过去，再点当前节点全部收起；「现在」分隔线始终显示（非行程日带日期）；没 JS 全部展开
- **目录密码**：点「全部攻略」未解锁先弹密码框；答对后本机记住，目录页直接输网址也要同一密码；关 JS 目录页不显示攻略卡片

localStorage 键（`app.js` 读 `<html data-guide>` 拼前缀，庐山的键名和改版前一致，老访客的选择都还在）：

```
<slug>.trip.checklist.v1
<slug>.trip.line.v1
<slug>.trip.budget.v1
<slug>.trip.cover.v1
<slug>.trip.spotcover.v1.<景点slug>
<slug>.trip.shot.v1.<景点slug>-<序号>
nextstop.hub.unlock.v1      目录页解锁标记（值为密码哈希，改密码自动失效）
```

## 性能

| 指标 | 数值 |
| --- | --- |
| 攻略首屏请求 | 3（HTML + 共享 CSS + 共享 JS）≈ 18.3 KB gzip（3.0 + 7.0 + 8.3） |
| 后续翻页 | HTML ≈ 3–3.5 KB gzip，CSS / JS 复用缓存 |
| 目录页 | 单文件 ≈ 11.6 KB gzip，无外部请求 |
| 第三方脚本 / 字体 | 0 / 0 |
| 图片 | 19 张本地 JPG，合计 1.9 MB |
| 离线 | 15 页 + 19 张照片 + 静态资源全量预缓存 |

## 部署到 GitHub Pages

仓库 **Settings → Pages → Deploy from a branch → `main` / `(root)`**。所有路径都是相对的，项目页子路径也能用。

## 内容说明

庐山票价、索道、封山与天气会变，页面里的时间与价格以景区当天公告为准（咨询 400-900-6162）。返程 17:19 为已定班次，到站 22:03。

来源：庐山市人民政府《庐山 A 级旅游景区简介》、庐山风景区线上实名预约通告、九江市文旅局《庐山追雪行动指南》、庐山交通索道检修公告、12306。
