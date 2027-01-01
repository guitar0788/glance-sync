// Glance 加载器 v2 — 只粘贴这一次，之后自动更新，永不再粘贴
const SOURCES = [
  "https://gh-proxy.com/https://raw.githubusercontent.com/guitar0788/glance-sync/main/glance.js",
  "https://fastly.jsdelivr.net/gh/guitar0788/glance-sync@main/glance.js",
  "https://cdn.jsdelivr.net/gh/guitar0788/glance-sync@main/glance.js",
  "https://raw.githubusercontent.com/guitar0788/glance-sync/main/glance.js"
];
const CACHE = "glance-script-cache-v2";
let code = null;
for (const url of SOURCES) {
  try {
    const req = new Request(url + "?t=" + Date.now());
    req.timeoutInterval = 6;
    const text = await req.loadString();
    if (text && text.length > 1000 && text.indexOf("GLANCE_VERSION") >= 0) {
      code = text;
      Keychain.set(CACHE, code);
      const m = code.match(/GLANCE_VERSION\s*=\s*"([^"]+)"/);
      if (m) Keychain.set("glance-version", m[1]);
      break;
    }
  } catch (e) {}
}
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
