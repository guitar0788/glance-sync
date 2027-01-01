// Glance 加载器 — 只粘贴这一个脚本到 Scriptable，之后自动更新
// 每次运行从 jsDelivr 拉最新 glance.js 并执行；拉取失败用本地缓存
const SCRIPT_URL = "https://cdn.jsdelivr.net/gh/guitar0788/glance-sync@main/glance.js";
const CACHE = "glance-script-cache";
let code = null;
try {
  const req = new Request(SCRIPT_URL + "?t=" + Date.now());
  req.timeoutInterval = 8;
  code = await req.loadString();
  if (code && code.length > 100) Keychain.set(CACHE, code);
  else code = null;
} catch (e) { code = null; }
if (!code && Keychain.contains(CACHE)) code = Keychain.get(CACHE);
if (code) {
  await eval("(async () => {\n" + code + "\n})()");
} else {
  const w = new ListWidget();
  try { w.backgroundStyle = "transparent"; } catch (e) {}
  w.setPadding(16, 20, 16, 20);
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
  const t = w.addText("Glance 等待首次同步");
  t.font = Font.mediumSystemFont(17);
  t.textColor = new Color("#F8F9FA");
  if (config.runsInWidget) Script.setWidget(w);
  else await w.presentMedium();
  Script.complete();
}
