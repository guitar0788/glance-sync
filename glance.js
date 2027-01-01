// Glance for Scriptable — Muse 情景数据，免梯子渲染
// 数据: jsDelivr CDN (国内直连) 拉 state.json；本文件由 loader 自动更新
const STATE_URL = "https://cdn.jsdelivr.net/gh/guitar0788/glance-sync@main/state.json";
const CACHE_KEY = "glance-state-cache";

const ICONS = {
  cloud: "cloud.fill", sun: "sun.max.fill", rain: "cloud.rain.fill",
  snow: "cloud.snow.fill", alert: "exclamationmark.triangle.fill",
  sparkle: "sparkles", flight: "airplane", train: "tram.fill",
  car: "car.fill", event: "calendar", check: "checkmark.circle.fill",
  bedtime: "bed.double.fill", heart: "heart.fill", water: "drop.fill",
  package: "shippingbox.fill", cake: "birthday.cake.fill",
  celebration: "party.popper.fill", timer: "timer", flashnote: "number.circle.fill",
  commute: "tram.fill", suggestion: "lightbulb.fill", briefing: "sparkles",
  daily: "cloud.fill", weather: "cloud.sun.fill"
};
const COLORS = {
  alert: "#FBBC04", briefing: "#8AB4F8", suggestion: "#81D4FA",
  health: "#F48FB1", flashnote: "#81C995", timer: "#CE93D8",
  commute: "#4DD0E1", birthday: "#F48FB1", celebration: "#FF8A65",
  trip: "#8AB4F8", package: "#FDD663", todo: "#FFAB91"
};

async function loadState() {
  try {
    const req = new Request(STATE_URL + "?t=" + Date.now());
    req.timeoutInterval = 8;
    const data = await req.loadJSON();
    Keychain.set(CACHE_KEY, JSON.stringify(data));
    return data;
  } catch (e) {
    if (Keychain.contains(CACHE_KEY)) {
      try { return JSON.parse(Keychain.get(CACHE_KEY)); } catch (_) {}
    }
    return null;
  }
}

function addRow(widget, icon, color, text, size, weight, opacity) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  if (icon) {
    const sym = SFSymbol.named(icon);
    sym.applyFont(Font.systemFont(size));
    const img = row.addImage(sym.image);
    img.imageSize = new Size(size + 4, size + 4);
    img.tintColor = new Color(color || "#E8EAED");
    row.addSpacer(6);
  }
  const t = row.addText(text);
  t.font = weight === "medium" ? Font.mediumSystemFont(size) : Font.systemFont(size);
  t.textColor = new Color("#F8F9FA");
  t.textOpacity = opacity == null ? 1 : opacity;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.7;
  return row;
}

async function build() {
  const state = await loadState();
  const w = new ListWidget();
  // 透明背景 (Scriptable 1.8+ / iOS 27.2+); 不支持时回退纯黑融合壁纸
  try { w.backgroundStyle = "transparent"; } catch (e) { w.backgroundColor = new Color("#000000", 0); }
  w.setPadding(16, 20, 16, 20);
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);

  const now = new Date();
  const week = ["周日","周一","周二","周三","周四","周五","周六"][now.getDay()];
  const dateText = (now.getMonth() + 1) + "月" + now.getDate() + "日" + week;

  if (!state) {
    addRow(w, "cloud.fill", "#E8EAED", dateText, 21, "medium");
    w.addSpacer(8);
    addRow(w, null, null, "等待同步", 16, "regular", 0.75);
    return w;
  }

  const scene = state.scene || {};
  const glance = state.glance || {};
  const isDaily = !scene.sceneId || scene.sceneId === "daily";
  const iconName = ICONS[scene.icon] || ICONS[scene.sceneId] || "cloud.fill";
  const iconColor = COLORS[scene.sceneId] || "#E8EAED";

  if (scene.bigText) {
    addRow(w, iconName, iconColor, scene.bigText, 30, "medium");
    w.addSpacer(6);
    addRow(w, null, null, scene.title || "", 17, "regular", 0.9);
    if (scene.subtitle) { w.addSpacer(6); addRow(w, null, null, scene.subtitle, 16, "regular", 0.75); }
  } else if (isDaily) {
    addRow(w, iconName, "#FDD663", (glance.dateText || dateText) + "  " + (glance.tempText || ""), 21, "medium");
    if (glance.tomorrowText) { w.addSpacer(8); addRow(w, null, null, glance.tomorrowText, 16, "regular", 0.9); }
    const cond = [glance.conditionText, glance.cityText].filter(Boolean).join(" · ");
    if (cond) { w.addSpacer(8); addRow(w, null, null, cond, 16, "regular", 0.75); }
  } else {
    addRow(w, iconName, iconColor, scene.title || "", 20, "medium");
    w.addSpacer(8);
    addRow(w, ICONS[glance.icon] || "cloud.fill", "#FDD663",
      (glance.dateText || dateText) + "  " + (glance.tempText || ""), 16, "regular", 0.9);
    if (scene.subtitle) { w.addSpacer(8); addRow(w, null, null, scene.subtitle, 16, "regular", 0.8); }
    if (scene.detail) { w.addSpacer(6); addRow(w, null, null, scene.detail, 15, "regular", 0.7); }
  }

  const rows = [state.secondary, state.secondaryAlt].filter(Boolean);
  for (const r of rows.slice(0, 2)) {
    w.addSpacer(8);
    const label = r.title + (r.detail ? " · " + r.detail : "");
    addRow(w, ICONS[r.icon] || ICONS[r.kind] || "info.circle.fill",
      COLORS[r.kind] || "#BDC1C6", label, 15, "regular", 0.85);
  }
  return w;
}

const widget = await build();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
