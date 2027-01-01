// Glance Widgy — 05 信息行（secondary.title · secondary.detail）
// 粘贴位置：信息文本层 → 数据源 JavaScript → 模板选「Async + No main()」
// 整段粘贴，不要再套 main()。返回值经 sendToWidgy 交给 Widgy。
// secondary 缺失时返回空字符串，该行留空（图层位置仍保留，不塌行）。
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
      const r = data && data.secondary;
      if (r && (r.title || r.detail)) {
        const text = [r.title, r.detail].filter(Boolean).join(" · ");
        sendToWidgy(text);
        return;
      }
      // 源已通但没有 secondary：直接留空，不再试其他源（避免拿到更旧的缓存）
      if (data && data.glance) { sendToWidgy(""); return; }
    } catch (e) { /* 换下一个源 */ }
  }
  sendToWidgy("");
})();
