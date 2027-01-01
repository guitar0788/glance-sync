// Glance Widgy 通用情景行 row3（全部 Muse 场景）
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
      const text = (data.display && data.display.row3) || (data.glance && (data.glance.conditionText+" · "+data.glance.cityText));
      if (text) { sendToWidgy(String(text)); return; }
    } catch (e) { /* 换下一个源 */ }
  }
  sendToWidgy("天气同步中");
})();
