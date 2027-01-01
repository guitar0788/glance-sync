# Glance（Widgy 版）搭建包

Muse 情景数据 → GitHub 公开仓库 `guitar0788/glance-sync` 的 `state.json`
→ 国内可达的多源 CDN → Widgy 中号组件逐层渲染。
不开梯子、不打开 Muse，组件照常更新；紧急事项仍由 Muse 在聊天里直接通知，
组件显示受 iOS 刷新预算影响，可能慢几分钟。

## 为什么是手工搭建，不是导入文件

`.widgy` 格式未公开：文件本质是 Raw DEFLATE 压缩的 JSON，但字段是混淆过的
短键（如 `0`、`d0`），图层字段没有完整逆向，从零生成一个能被 Widgy 正确
导入的 `.widgy` 不可靠。所以主路线是：**在 Widgy 编辑器里手工建图层，
每个文本层粘一段 JS 脚本取数**。本包就是这条路线的全部材料，照下面
一步步做即可，预计 15–25 分钟（未验证，见文末清单）。

## 最终效果（4 行，左对齐，透明底）

```text
1月1日周五  ☀ -19°C
明天 -23° / -15° 多云间晴
☁ 晴 · 长春
⚠ 道路冰雪蓝色预警 · 至明日18:10
```

- 日期行 21pt Medium，天气图标在日期与温度之间；
- 明日行 17pt，状况行、信息行 16pt；
- 左边距 20、上下边距 16、行距 9；
- 深色文字：主 `#F8F9FA`，次 `#BDC1C6`（按深色壁纸定版）；
- 无底色卡片、无胶囊，透明背景（液态玻璃槽位承载）。

## 文件清单

| 文件 | 粘到哪一层 | 显示内容 |
| --- | --- | --- |
| `scripts/01-date.js` | 日期文本层 | `glance.dateText`，如「1月1日周五」 |
| `scripts/02-temp.js` | 温度文本层（日期行右侧） | `glance.tempText`，如「-19°C」 |
| `scripts/03-tomorrow.js` | 明日文本层 | `glance.tomorrowText` |
| `scripts/04-condition.js` | 状况文本层 | `glance.conditionText · glance.cityText`，如「晴 · 长春」 |
| `scripts/05-secondary.js` | 信息文本层 | `secondary.title · secondary.detail`，如预警/节日/待办 |

每段脚本自带多源 fallback，按顺序逐个尝试，任一成功即用：

1. `https://gh-proxy.com/https://raw.githubusercontent.com/guitar0788/glance-sync/main/state.json`
2. `https://fastly.jsdelivr.net/gh/guitar0788/glance-sync@main/state.json`
3. `https://cdn.jsdelivr.net/gh/guitar0788/glance-sync@main/state.json`

`state.json` 结构：

```json
{
  "glance":    { "cityText", "conditionText", "dateText", "icon", "tempText", "tomorrowText" },
  "scene":     { "bigText", "detail", "icon", "sceneId", "subtitle", "title", "tone" },
  "secondary": { "detail", "icon", "kind", "title", "tone" },
  "secondaryAlt": { "…同 secondary…" },
  "updatedAt": "ISO 时间"
}
```

Widgy 版只用 `glance` + `secondary` 两块（日常 4 行布局）；
`scene` 的大字情景（取餐码、出行倒计时等）暂不在 Widgy 版呈现，
仍靠 Muse 聊天通知 + Scriptable 版（如在用）。

数据与隐私：`state.json` 只含脱敏情景（标题/天气/更新时间），
不含邮件原文、精确位置、健康原始数据、任何密钥。仓库公开，
情景标题请勿放敏感信息。

---

## 第 0 步：准备 Roboto 字体（可选但推荐，约 3 分钟）

Glance 定版字体是 Roboto（数字和英文最像 Pixel 的 At a Glance；
中文没有 Roboto 字形，会自动回落系统苹方，这是预期效果）。

1. Safari 打开 Google Fonts 的 Roboto 页面
   （`fonts.google.com` 搜索 Roboto），点 **Download family / Download all**
   下载字体包 zip。
2. 在「文件」App 里点开 zip 解压，进 `static` 文件夹（新版字体包结构），
   找到 **`Roboto-Regular.ttf`** 和 **`Roboto-Medium.ttf`** 两个文件，
   记住它们的位置（建议移到「我的 iPhone」根目录方便找）。
   - 只需要这两个静态 TTF，不要用 `Roboto[wdth,wght].ttf` 可变字体文件，
     Widgy 对可变字体的字重识别未验证。
3. 导入在第 4 步建文本层时做：选中文本层 → **Font** 字体选择 →
   导入/添加自定义字体（Import / Add Font 之类入口）→
   在文件选择器里选 `Roboto-Medium.ttf`；再对另一个文本层重复导入
   `Roboto-Regular.ttf`。两个都导入后，字体列表里会出现 Roboto 的
   Regular / Medium 两个字重，之后每个文本层直接选即可。
   - 【未验证】Widgy 当前版本导入入口的准确菜单名和位置，以你手机上
     实际界面为准；找不到就先跳过字体、用系统字体把组件搭完，
     之后随时能回来换字体，不影响脚本和布局。

不想折腾字体可以整步跳过：系统字体 + Medium 字重效果接近，
只是数字字形不同。

## 第 1 步：安装 Widgy

1. App Store 搜索 **Widgy Widgets**（开发者 Woodsign）安装。
   免费下载，含内购。
2. 打开一次 Widgy，过完首次引导（通知/权限按需，组件本身不需要
   定位和健康权限，拒绝不影响本包）。
3. 【未验证】免费版可用的中号（Medium）槽位数量和国区内购价格
   以 App Store 页面为准；如果 Medium 槽位被锁、要求解锁，
   先确认价格再决定是否购买——本包不预设你必须付费，
   Scriptable 版是免费的同等数据替代。

## 第 2 步：新建中号组件

1. Widgy 底部切到 **Create**（创建）页，点新建（+ / Create New）。
2. 尺寸选 **Medium（中号）**，从空白画布开始（Blank），
   不要选社区模板。
3. 命名 `Glance`，作者名可留空或填自己的名字。
4. 如果画布自带默认图层（背景形状、示例文字），在图层列表里
   逐个删掉，只留空画布——本包的每一层都自己建。

## 第 3 步：透明背景（液态玻璃）

定版是透明底、无卡片。两件事都要做：

1. **画布内不放底色**：不要添加任何 Shape/矩形背景层；
   如果组件设置里有 Background（背景）选项，设为透明/无
   （不透明度 0）。不要选实色背景——选了实色会盖掉透明效果。
2. **槽位用液态玻璃变体**：第 7、8 步分配槽位和加主屏幕时，
   优先选 **Widgy — Liquid Glass**（液态玻璃）变体的中号组件；
   如果你的 iOS/Widgy 版本里只有普通 Widgy 组件和 Transparency
   （透明）设置流程，就走 Transparency 设置，把壁纸对齐到组件位置
   实现透明效果。
   - 【未验证】液态玻璃槽位的准确名称、是否随 iOS 版本变化、
     以及透明对齐流程的细节，以你手机上实际出现的选项为准。
     验收标准只有一个：主屏幕上组件没有实色底、文字直接浮在
     壁纸/玻璃上，和 Scriptable 版观感一致。

## 第 4 步：逐层建图层（共 8 层）

在编辑器里逐层添加。下表坐标以中号画布约 **338 × 158pt** 为参照
（不同机型画布尺寸略有差异；Widgy 编辑器若显示的是百分比或
其他单位，按「左 20、右 20、上 16、行距 9」的比例换算，
最后以预览对齐为准【未验证：编辑器坐标单位】）。

所有文本层通用设置：**左对齐、单行（Line Limit 1）、
允许缩小字号适配（Shrink / Autofit 开，防长文本截断）**。

| # | 图层名（建议改名） | 类型 | x | y | 宽 | 高 | 字体/字号 | 颜色 | 内容来源 |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| 1 | 日期 | Text | 20 | 22 | 145 | 26 | Roboto Medium 21pt | `#F8F9FA` | `01-date.js` |
| 2 | 天气图标（日期行） | Symbol | 172 | 22 | 28 | 26 | SF Symbol，多色 | 多色渲染 | 手动选，见第 6 步 |
| 3 | 温度 | Text | 207 | 22 | 95 | 26 | Roboto Medium 21pt | `#F8F9FA` | `02-temp.js` |
| 4 | 明日 | Text | 20 | 57 | 298 | 21 | Roboto Regular 17pt | `#F8F9FA` | `03-tomorrow.js` |
| 5 | 天气图标（状况行） | Symbol | 20 | 87 | 22 | 20 | SF Symbol，多色 | 多色渲染 | 手动选，见第 6 步 |
| 6 | 状况 | Text | 49 | 87 | 269 | 20 | Roboto Regular 16pt | `#BDC1C6` | `04-condition.js` |
| 7 | 信息图标 | Symbol | 20 | 116 | 22 | 20 | SF Symbol | `#FBBC04` 或多色 | 手动选，见第 6 步 |
| 8 | 信息 | Text | 49 | 116 | 269 | 20 | Roboto Regular 16pt | `#F8F9FA` | `05-secondary.js` |

说明：

- y 坐标：上边距 16 起、4 行高 26/21/20/20、行距 9，
  内容总高 114，在 158 高的画布里上下留白约 22，视觉居中。
  画布更高时把 4 行整体下移 `(画布高 − 114) / 2 − 22` 即可，
  行与行之间的 9 不要改。
- 日期行三件套（日期 + 图标 + 温度）间距各 7：
  日期层宽 145（「12月31日周三」21pt 约 130 宽，留余量），
  图标 x=172，温度 x=207。若日期显示被截断，先把日期层
  拉宽、图标和温度整体右移，保持间距 7。
- 状况行、信息行：图标宽 22，文字 x=49（20 + 22 + 7）。
- 【未验证】Widgy 文本层字号的设定方式：编辑器可能不是直接输 pt，
  而是用图层高度 + Line Mode（行模式）控制字号。目标是预览里
  日期行文字高度约 21pt、明日行 17pt、状况/信息行 16pt，
  按上表图层高度起步，微调到和 Scriptable 版并排看大小一致即可。
- 颜色输入：颜色选择器里找 Hex 输入，分别填 `F8F9FA` / `BDC1C6` /
  `FBBC04`。若有浅色/深色双色选项，两个都填同值（定版只按深色壁纸；
  换浅色壁纸时文字会看不清，届时改深色字或加底，属另行调整）。

建层顺序建议从上到下（日期→温度→明日→状况→信息），
图标层随对应行一起建，方便对照。图层改名不是必须，
但改了之后第 5 步粘脚本不容易粘错层。

## 第 5 步：每层粘对应脚本

对 5 个文本层逐个重复：

1. 在图层列表选中文本层（先核对图层名）。
2. 打开该层的数据源设置（Data Source / Text Source），
   类型选 **JavaScript**。
3. 模板选 **Async + No main()**（异步 + 无 main）。
   这个模板的约定是：脚本里可以用 `fetch` / `async` / `await`，
   最后用 `sendToWidgy(值)` 把要显示的文字交回 Widgy。
4. 打开本包 `scripts/` 里对应的 `.js` 文件，**全选复制、整段粘贴**
   覆盖模板自带内容。不要自己再套 `function main()`，
   不要删 `sendToWidgy(...)`。
5. 用编辑器的预览/运行（Preview / Test）确认该层显示出真实数据
   （如日期层显示今天日期、温度层显示当前温度），再做下一层。

对应关系：日期层 ← `01-date.js`，温度层 ← `02-temp.js`，
明日层 ← `03-tomorrow.js`，状况层 ← `04-condition.js`，
信息层 ← `05-secondary.js`。

- 【未验证】数据源入口的准确菜单名（Data Sources / JavaScript
  等字样可能随版本和语言变化），按「选中文本层 → 找数据源 →
  JavaScript → Async + No main() 模板」的路径找，找不到把
  界面截图发给 Muse 对照。
- 脚本取数失败时的兜底：日期层显示本机日期，温度 `--°C`，
  明日「明天 --」，状况「天气同步中」，信息行留空。
  看到兜底文案说明三个源当时都取不到（网络问题），不是脚本坏了。
- 以后 Muse 改脚本会更新仓库 `widgy/scripts/`，
  Widgy 里已粘贴的脚本**不会自动更新**，需要重新复制粘贴
  对应层（这是 Widgy 版相对 Scriptable 加载器的固有短板）。

## 第 6 步：图标层（Symbol 手动选）

3 个 Symbol 图层都是手动选 SF Symbol、开多色渲染
（Rendering Mode 选 Multicolor；没有多色选项时用单色，
天气图标填 `#FDD663`、信息图标填 `#FBBC04`）。

- **天气图标（日期行 + 状况行，两层选同一个）**：
  默认固定选 **`cloud.sun.fill`**（多云间晴）。
- **信息图标**：默认选 **`exclamationmark.triangle.fill`**（预警三角）；
  如果当前信息行是节日/待办类，可改 `party.popper.fill` /
  `checkmark.circle.fill`，见下表。

【未验证】动态换图标：`state.json` 里有 `glance.icon` /
`secondary.icon` 字段，理论上 Widgy 的 Smart Symbol / 变量
可能按数据源切换符号，但本包没有验证过这条路，
**默认按固定图标搭建**，不要为了动态图标卡住进度。
天气变化时图标不跟着变、只文字变，是当前已知取舍；
想手动跟随就按映射表改两层天气图标（1 分钟的事）。

天气图标映射（`glance.icon` / 状况文字 → SF Symbol）：

| icon 字段 / 状况 | SF Symbol |
| --- | --- |
| `sun` / `clear` / 晴 | `sun.max.fill` |
| `partly` / 多云 / 多云间晴 / 晴间多云 | `cloud.sun.fill`（默认） |
| `cloud` / `overcast` / 阴 | `cloud.fill` |
| `fog` / 雾 / 霾 | `cloud.fog.fill` |
| `rain` / 雨 | `cloud.rain.fill` |
| `snow` / 雪 | `cloud.snow.fill` |
| 雷阵雨 | `cloud.bolt.rain.fill` |

信息图标映射（`secondary.icon` / `secondary.kind` → SF Symbol，节选）：

| icon / kind | SF Symbol |
| --- | --- |
| `alert` | `exclamationmark.triangle.fill`（默认） |
| `celebration` / `festival` / `birthday` / `cake` | `party.popper.fill` / `birthday.cake.fill` |
| `flight` / `trip` | `airplane` |
| `train` / `commute` | `tram.fill` |
| `car` | `car.fill` |
| `event` / `schedule` | `calendar` |
| `check` / `todo` | `checkmark.circle.fill` |
| `bedtime` / `rest` | `bed.double.fill` |
| `heart` / `health` | `heart.fill` |
| `water` | `drop.fill` |
| `package` | `shippingbox.fill` |
| `timer` | `timer` |
| `suggestion` | `lightbulb.fill` |
| `briefing` / `sparkle` | `sparkles` |

在 Symbol 选择器里搜上表的英文名即可定位。

## 第 7 步：Manage 分配 Medium 槽位

1. 回 Widgy 首页，切到 **Manage**（管理）页。
2. 找到 **Medium（中号）槽位**（可能显示为 Medium Slot / 槽位列表），
   点进去把刚建的 `Glance` 分配给该槽位。
3. 如果有多个 Medium 槽位，记下用的是第几个，
   第 8 步编辑组件时选同一个。
4. 【未验证】槽位数量、命名和是否需要内购解锁，以实际界面为准；
   分配不上先截图，不要乱点购买。

## 第 8 步：加到主屏幕

1. 主屏幕长按空白处 → 左上角「+」→ 搜 **Widgy**。
2. 选**中号**尺寸；有变体时优先 **Widgy — Liquid Glass**
   （没有就选普通 Widgy，透明靠第 3 步的 Transparency 设置），
   点「添加小组件」。
3. 长按新组件 → **编辑小组件** → 槽位选第 7 步分配的
   Medium 槽位（显示 `Glance` 的那个）。
4. 回主屏幕等几秒，4 行数据应出现；没刷新就点一下组件
   （Widgy 点按通常会触发刷新）或等 iOS 下一轮刷新。

## 第 9 步：验收清单

逐项对照，全部通过才算搭完：

- [ ] 4 行齐全、左对齐，左边距约 20，无实色底卡、无胶囊。
- [ ] 日期行：日期 + 天气图标 + 温度，21pt Medium，
      图标在日期与温度之间。
- [ ] 明日行 17pt；状况行「状况 · 城市」16pt 次色 `#BDC1C6`
      带小图标；信息行 16pt 主色带小图标。
- [ ] 行距均匀约 9，文字单行不截断（长预警标题允许自动缩小）。
- [ ] 数据与仓库 `state.json` 当前内容一致
      （浏览器打开第 1 个源 URL 对照 `glance` / `secondary`）。
- [ ] 字体：数字是 Roboto 字形（装了字体的话），中文为苹方。
- [ ] 过 10–30 分钟再看，数据能自己更新（`state.json`
      每 10 分钟同步一次，组件刷新时机由 iOS 决定）。

验收不过把主屏幕截图发给 Muse，按图调坐标/字号，
不要自己大改结构。

## 故障排查

| 现象 | 先查什么 |
| --- | --- |
| 某层空白 | 该层脚本粘错层/没选 Async + No main() 模板；或信息行本就无 `secondary`（正常留空） |
| 显示 `--°C` /「天气同步中」 | 三个源都取不到：查网络（是否开了拦截 github/jsdelivr 的代理规则），浏览器直接打开源 URL 验证 |
| 数据是旧的 | CDN 缓存或 iOS 刷新预算：点组件触发刷新；对照源 URL 里的 `updatedAt` 判断是源旧还是组件没刷 |
| 文字被截断/换行 | 该层开单行 + 自动缩小；或按第 4 步说明拉宽图层 |
| 有实色底 | 删背景形状层、背景设透明；主屏幕组件换 Liquid Glass 变体或重做 Transparency 对齐 |
| 字体没生效 | 确认导入的是静态 `Roboto-Regular.ttf` / `Roboto-Medium.ttf`，且每个文本层都选了 Roboto；中文不变是正常的 |
| 图标是单色/灰色 | Symbol 层渲染模式改 Multicolor；无此选项时手动填色（天气 `#FDD663`、信息 `#FBBC04`） |
| Manage 里找不到 Medium 槽 | 可能被内购锁或版本差异：截图确认，不要直接付费 |

## 未验证清单（如实标注）

以下均为**未在真机验证**，搭建时以实际界面为准，遇到对不上
截图反馈，Muse 再修订本指南：

1. Widgy 当前版本各菜单的准确名称与位置（Create / Manage /
   Data Source / JavaScript / Async + No main() / Font 导入入口）。
2. 免费版 Medium 槽位是否可用、内购价格（国区）。
3. 液态玻璃槽位变体的名称与可用条件；Transparency 对齐流程细节。
4. 编辑器坐标单位与中号画布实际尺寸（本指南按 338×158pt 参照）。
5. 文本层字号设定方式（pt 直输 vs 图层高度 + Line Mode）。
6. Roboto 静态 TTF 在 Widgy 内的导入与字重识别；
   可变字体文件未验证，不要用。
7. JS 脚本在 Widgy 内的实际执行（`fetch` 多源 fallback、
   `sendToWidgy` 返回）——脚本按 Widgy 官方模板约定编写，
   但未在真机跑过；某一层预览不出数据时先把报错截图反馈。
8. 动态换图标（Smart Symbol / 变量按 `icon` 字段切换）——
   未验证，默认固定 `cloud.sun.fill` + `exclamationmark.triangle.fill`。
9. 组件实际刷新间隔（iOS 预算决定，可能慢于数据同步的 10 分钟）。
10. 全程搭建耗时（预计 15–25 分钟为估计值）。

已验证的只有：`state.json` 结构与当前内容、多源 URL 顺序、
Glance 定版布局参数（padding 20/16、21/17/16pt、行距 9、
`#F8F9FA`/`#BDC1C6`）、图标映射表与 Scriptable 版一致。
