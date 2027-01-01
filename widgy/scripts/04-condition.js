// Glance Widgy — 04 状况行（glance.conditionText · glance.cityText）
// 粘贴位置：状况文本层 → 数据源 JavaScript → 模板选「Async + No main()」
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
      const g = data && data.glance;
      if (g && (g.conditionText || g.cityText)) {
        const text = [g.conditionText, g.cityText].filter(Boolean).join(" · ");
        sendToWidgy(text);
        return;
      }
    } catch (e) { /* 换下一个源 */ }
  }
  sendToWidgy("天气同步中");
})();
