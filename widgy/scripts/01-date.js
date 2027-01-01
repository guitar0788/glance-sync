// Glance Widgy — 01 日期行（glance.dateText）
// 粘贴位置：日期文本层 → 数据源 JavaScript → 模板选「Async + No main()」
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
      const text = data && data.glance && data.glance.dateText;
      if (text) { sendToWidgy(String(text)); return; }
    } catch (e) { /* 换下一个源 */ }
  }
  // 三个源都失败：用本机日期兜底，格式与 state.json 一致（如 1月1日周五）
  const now = new Date();
  const week = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][now.getDay()];
  sendToWidgy((now.getMonth() + 1) + "月" + now.getDate() + "日" + week);
})();
