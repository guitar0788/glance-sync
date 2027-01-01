// Glance Widgy — 02 温度（glance.tempText，日期行右侧）
// 粘贴位置：温度文本层 → 数据源 JavaScript → 模板选「Async + No main()」
// 整段粘贴，不要再套 main()。返回值经 sendToWidgy 交给 Widgy。
(async () => {
  const SOURCES = [
    "https://gh-proxy.com/https://raw.githubusercontent.com/guitar0788/glance-sync/main/state.json",
    "https://fastly.jsdelivr.net/gh/guitar0788/glance-sync@main/state.json",
    "https://cdn.jsdelivr.net/gh/guitar0788/glance-sync@main/state.json"
  ];
  for (const url of SOURCES) {
    try {
      const res = await fetch(url + "?t=" + Date.now());
      if (!res.ok) continue;
      const data = await res.json();
      const text = data && data.glance && data.glance.tempText;
      if (text) { sendToWidgy(String(text)); return; }
    } catch (e) { /* 换下一个源 */ }
  }
  sendToWidgy("--°C");
})();
