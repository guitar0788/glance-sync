# Glance 免梯子组件（Scriptable 版）

Muse 情景数据 → GitHub 公开仓库 → jsDelivr CDN → Scriptable 组件渲染。
不开梯子、不打开 Muse，组件照常更新。数据每 10 分钟同步一次，
紧急事项（预警/取餐码/出行）由 Muse 发现时即时推送 state.json，
同时在聊天里直接通知；组件显示受 iOS 刷新预算影响，可能慢几分钟。

## 安装（只需一次）

1. 国区 App Store 安装 **Scriptable**（免费）。
2. 打开仓库里的 `loader.js`，复制全部内容。
3. Scriptable 里点 + 新建脚本，粘贴，命名 `Glance`，点运行预览一次。
4. 主屏幕长按 → 添加小组件 → Scriptable → 中号。
5. 长按组件 → 编辑小组件 → Script 选 `Glance`。

之后 Muse 改脚本会推到本仓库，加载器每次运行自动拉最新版，
不用再手动粘贴。

## 数据与隐私

`state.json` 只含脱敏情景：标题/副标题/图标/天气/更新时间。
不含邮件原文、精确位置、健康原始数据、任何密钥。
仓库公开，情景标题请勿放敏感信息。

## 文件

- `loader.js` — 粘贴到 Scriptable 的唯一脚本
- `glance.js` — 真正的组件脚本，自动更新
- `state.json` — Muse 同步的当前情景
