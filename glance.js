// Glance for Scriptable — Muse 版美术完整迁移，免梯子渲染
// 定版: 左对齐 padding 20/16、日期行 21pt Medium 图标在日期与温度之间、
// 信息行 16-17pt、行距 9、限 4 行只显最高优先级、深色 #F8F9FA/#BDC1C6、透明底
const GLANCE_VERSION = "2.0.0";
const STATE_SOURCES = [
  "https://gh-proxy.com/https://raw.githubusercontent.com/guitar0788/glance-sync/main/state.json",
  "https://fastly.jsdelivr.net/gh/guitar0788/glance-sync@main/state.json",
  "https://cdn.jsdelivr.net/gh/guitar0788/glance-sync@main/state.json",
  "https://raw.githubusercontent.com/guitar0788/glance-sync/main/state.json"
];
const CACHE_KEY = "glance-state-cache-v2";

const ICONS = {
  cloud: "cloud.fill", overcast: "cloud.fill", fog: "cloud.fog.fill",
  partly: "cloud.sun.fill", sun: "sun.max.fill", clear: "sun.max.fill",
  rain: "cloud.rain.fill", snow: "cloud.snow.fill",
  alert: "exclamationmark.triangle.fill",
  sparkle: "sparkles", flight: "airplane", train: "tram.fill",
  car: "car.fill", event: "calendar", check: "checkmark.circle.fill",
  bedtime: "bed.double.fill", heart: "heart.fill", water: "drop.fill",
  package: "shippingbox.fill", cake: "birthday.cake.fill",
  celebration: "party.popper.fill", festival: "party.popper.fill",
  timer: "timer", flashnote: "number.circle.fill",
  commute: "tram.fill", suggestion: "lightbulb.fill", briefing: "sparkles",
  daily: "cloud.sun.fill", weather: "cloud.sun.fill", health: "heart.fill",
  todo: "checkmark.circle.fill", schedule: "calendar", trip: "airplane",
  rest: "bed.double.fill", birthday: "birthday.cake.fill"
};
// 单一主色 (Google 能量视觉: 每情景一主色, AI 情景渐变近似)
const COLORS = {
  alert: "#FBBC04", briefing: "#8AB4F8", suggestion: "#4DD0E1",
  health: "#F48FB1", flashnote: "#81C995", timer: "#CE93D8",
  commute: "#4DD0E1", birthday: "#F48FB1", celebration: "#E040FB",
  festival: "#E040FB", trip: "#8AB4F8", package: "#FDD663",
  todo: "#FFAB91", schedule: "#8AB4F8", water: "#4FC3F7", rest: "#B39DDB"
};

function weatherSymbol(iconKey, conditionText) {
  const c = conditionText || "";
  if (c.indexOf("多云间晴") >= 0 || c.indexOf("晴间多云") >= 0) return "cloud.sun.fill";
  if (c.indexOf("雾") >= 0 || c.indexOf("霾") >= 0) return "cloud.fog.fill";
  if (c.indexOf("雪") >= 0) return "cloud.snow.fill";
  if (c.indexOf("雨") >= 0) return "cloud.rain.fill";
  if (c.indexOf("雷") >= 0) return "cloud.bolt.rain.fill";
  if (c === "晴") return "sun.max.fill";
  if (c.indexOf("多云") >= 0) return "cloud.sun.fill";
  if (c.indexOf("阴") >= 0) return "cloud.fill";
  return ICONS[iconKey] || "cloud.sun.fill";
}

async function loadState() {
  for (const url of STATE_SOURCES) {
    try {
      const req = new Request(url + "?t=" + Date.now());
      req.timeoutInterval = 6;
      const data = await req.loadJSON();
      if (data && data.scene) {
        Keychain.set(CACHE_KEY, JSON.stringify(data));
        return data;
      }
    } catch (e) {}
  }
  if (Keychain.contains(CACHE_KEY)) {
    try { return JSON.parse(Keychain.get(CACHE_KEY)); } catch (_) {}
  }
  return null;
}

function addIcon(row, symbolName, color, size, multicolor) {
  const sym = SFSymbol.named(symbolName);
  sym.applyFont(Font.systemFont(size));
  let usedMulti = false;
  if (multicolor) {
    try { sym.applyMulticolor(); usedMulti = true; } catch (e) {}
  }
  const img = row.addImage(sym.image);
  img.imageSize = new Size(size + 6, size + 6);
  if (!usedMulti) img.tintColor = new Color(color || "#E8EAED");
  img.resizable = false;
}

// AI 情景发光渐变近似: 图标后叠一层半透明渐变色圆点光晕 (Scriptable 无 blur, 用低透明大图标垫底)
function addGlowIcon(row, symbolName, size) {
  const stack = row.addStack();
  stack.layoutHorizontally();
  stack.centerAlignContent();
  const halo = SFSymbol.named("circle.fill");
  halo.applyFont(Font.systemFont(size + 14));
  const haloImg = stack.addImage(halo.image);
  haloImg.imageSize = new Size(size + 14, size + 14);
  haloImg.tintColor = new Color("#7C4DFF", 0.35);
  haloImg.resizable = false;
  const sym = SFSymbol.named(symbolName);
  sym.applyFont(Font.systemFont(size));
  try { sym.applyMulticolor(); } catch (e) {}
  const img = stack.addImage(sym.image);
  img.imageSize = new Size(size + 6, size + 6);
  img.resizable = false;
}

function addText(row, text, size, weight, color) {
  const t = row.addText(text);
  t.font = weight === "medium" ? Font.mediumSystemFont(size) : Font.systemFont(size);
  t.textColor = new Color(color || "#F8F9FA");
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.65;
  t.leftAlignText();
  return t;
}

function addRow(widget, icon, color, text, size, weight, textColor, multicolor, glow) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  row.setPadding(0, 0, 0, 0);
  if (icon) {
    if (glow) addGlowIcon(row, icon, size);
    else addIcon(row, icon, color, size, multicolor);
    row.addSpacer(7);
  }
  addText(row, text, size, weight, textColor);
  row.addSpacer();
  return row;
}

function addDateRow(widget, dateText, symbolName, tempText, size, weight, textColor) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  row.setPadding(0, 0, 0, 0);
  addText(row, dateText, size, weight, textColor);
  if (symbolName) {
    row.addSpacer(7);
    addIcon(row, symbolName, "#FDD663", size, true);
  }
  if (tempText) {
    row.addSpacer(7);
    addText(row, tempText, size, weight, textColor);
  }
  row.addSpacer();
  return row;
}

async function build() {
  const state = await loadState();
  const w = new ListWidget();
  try { w.backgroundStyle = "transparent"; } catch (e) { w.backgroundColor = new Color("#000000", 0); }
  w.setPadding(16, 20, 16, 20);
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);

  const now = new Date();
  const week = ["周日","周一","周二","周三","周四","周五","周六"][now.getDay()];
  const dateText = (now.getMonth() + 1) + "月" + now.getDate() + "日" + week;

  const rows = [];
  if (!state) {
    rows.push(() => addDateRow(w, dateText, "cloud.sun.fill", "", 21, "medium", "#F8F9FA"));
    rows.push(() => addRow(w, null, null, "等待同步", 16, "regular", "#BDC1C6"));
  } else {
    const scene = state.scene || {};
    const glance = state.glance || {};
    const isDaily = !scene.sceneId || scene.sceneId === "daily";
    const isAI = scene.sceneId === "briefing" || scene.sceneId === "suggestion";
    const iconName = ICONS[scene.icon] || ICONS[scene.sceneId] || "cloud.fill";
    const iconColor = COLORS[scene.sceneId] || "#E8EAED";
    const wSym = weatherSymbol(glance.icon || scene.icon, glance.conditionText);

    if (scene.bigText) {
      rows.push(() => addRow(w, iconName, iconColor, scene.bigText, 30, "medium", "#F8F9FA", false, isAI));
      if (scene.title) rows.push(() => addRow(w, null, null, scene.title, 17, "regular", "#F8F9FA"));
      if (scene.subtitle) rows.push(() => addRow(w, null, null, scene.subtitle, 16, "regular", "#BDC1C6"));
    } else if (isDaily) {
      rows.push(() => addDateRow(w, glance.dateText || dateText, wSym, glance.tempText || "", 21, "medium", "#F8F9FA"));
      if (glance.tomorrowText) rows.push(() => addRow(w, null, null, glance.tomorrowText, 17, "regular", "#F8F9FA"));
      const cond = [glance.conditionText, glance.cityText].filter(Boolean).join(" · ");
      if (cond) rows.push(() => addRow(w, wSym, "#FDD663", cond, 16, "regular", "#BDC1C6", true));
    } else {
      rows.push(() => addRow(w, iconName, iconColor, scene.title || "", 20, "medium", "#F8F9FA", false, isAI));
      rows.push(() => addDateRow(w, glance.dateText || dateText, wSym, glance.tempText || "", 16, "regular", "#BDC1C6"));
      if (scene.subtitle) rows.push(() => addRow(w, null, null, scene.subtitle, 16, "regular", "#BDC1C6"));
      else if (scene.detail) rows.push(() => addRow(w, null, null, scene.detail, 16, "regular", "#BDC1C6"));
    }

    const r = state.secondary;
    if (r && rows.length < 4) {
      const label = r.title + (r.detail ? " · " + r.detail : "");
      const rIcon = ICONS[r.icon] || ICONS[r.kind] || "info.circle.fill";
      const rColor = COLORS[r.kind] || COLORS[r.icon] || "#BDC1C6";
      rows.push(() => addRow(w, rIcon, rColor, label, 16, "regular", "#F8F9FA"));
    }
  }

  const finalRows = rows.slice(0, 4);
  w.addSpacer();
  finalRows.forEach((render, i) => {
    if (i > 0) w.addSpacer(9);
    render();
  });
  w.addSpacer();
  if (!config.runsInWidget) {
    const vRow = w.addStack();
    vRow.layoutHorizontally();
    const vt = vRow.addText("Glance v" + GLANCE_VERSION);
    vt.font = Font.systemFont(10);
    vt.textColor = new Color("#9AA0A6");
    vRow.addSpacer();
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
