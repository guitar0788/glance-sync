// Glance for Scriptable — Muse 情景数据，免梯子渲染
// 数据: jsDelivr CDN (国内直连) 拉 state.json；本文件由 loader 自动更新
// 版式对齐 Muse Glance 定版: 左对齐贴 20pt 边距、日期行图标在日期与温度之间、
// 状况行图标在文字前、总行数 ≤4 (信息行只取最高优先级一条)、垂直居中
const STATE_URL = "https://cdn.jsdelivr.net/gh/guitar0788/glance-sync@main/state.json";
const CACHE_KEY = "glance-state-cache";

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
  daily: "cloud.sun.fill", weather: "cloud.sun.fill"
};
const COLORS = {
  alert: "#FBBC04", briefing: "#8AB4F8", suggestion: "#81D4FA",
  health: "#F48FB1", flashnote: "#81C995", timer: "#CE93D8",
  commute: "#4DD0E1", birthday: "#F48FB1", celebration: "#E040FB",
  festival: "#E040FB", trip: "#8AB4F8", package: "#FDD663", todo: "#FFAB91"
};
// 天气图标按状况文字映射 (优先于服务端 icon 字段的粗粒度值)
function weatherSymbol(iconKey, conditionText) {
  const c = conditionText || "";
  if (c.indexOf("多云间晴") >= 0 || c.indexOf("晴间多云") >= 0) return "cloud.sun.fill";
  if (c.indexOf("雾") >= 0) return "cloud.fog.fill";
  if (c.indexOf("雪") >= 0) return "cloud.snow.fill";
  if (c.indexOf("雨") >= 0) return "cloud.rain.fill";
  if (c === "晴") return "sun.max.fill";
  if (c.indexOf("多云") >= 0) return "cloud.sun.fill";
  return ICONS[iconKey] || "cloud.sun.fill";
}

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

function addIcon(row, symbolName, color, size, multicolor) {
  const sym = SFSymbol.named(symbolName);
  sym.applyFont(Font.systemFont(size));
  let usedMulti = false;
  if (multicolor) {
    try { sym.applyMulticolor(); usedMulti = true; } catch (e) {}
  }
  const img = row.addImage(sym.image);
  img.imageSize = new Size(size + 5, size + 5);
  if (!usedMulti) img.tintColor = new Color(color || "#E8EAED");
  img.resizable = false;
}

function addText(row, text, size, weight, opacity) {
  const t = row.addText(text);
  t.font = weight === "medium" ? Font.mediumSystemFont(size) : Font.systemFont(size);
  t.textColor = new Color("#F8F9FA");
  t.textOpacity = opacity == null ? 1 : opacity;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.7;
  t.leftAlignText();
  return t;
}

// 左对齐行: 图标(可选) + 文字, 末尾弹性 spacer 把内容推到左边贴边距
function addRow(widget, icon, color, text, size, weight, opacity, multicolor) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  row.setPadding(0, 0, 0, 0);
  if (icon) {
    addIcon(row, icon, color, size, multicolor);
    row.addSpacer(7);
  }
  addText(row, text, size, weight, opacity);
  row.addSpacer(); // 弹性占位, 内容左对齐
  return row;
}

// 日期行: 日期 [天气图标] 温度 —— 图标在日期与温度之间, 与 Muse 版一致
function addDateRow(widget, dateText, symbolName, tempText, size, weight, opacity) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  row.setPadding(0, 0, 0, 0);
  addText(row, dateText, size, weight, opacity);
  if (symbolName) {
    row.addSpacer(7);
    addIcon(row, symbolName, "#FDD663", size, true);
  }
  if (tempText) {
    row.addSpacer(7);
    addText(row, tempText, size, weight, opacity);
  }
  row.addSpacer();
  return row;
}

async function build() {
  const state = await loadState();
  const w = new ListWidget();
  // 透明背景 (Scriptable 1.8+ / iOS 27.2+); 不支持时回退透明黑
  try { w.backgroundStyle = "transparent"; } catch (e) { w.backgroundColor = new Color("#000000", 0); }
  w.setPadding(16, 20, 16, 20);
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);

  const now = new Date();
  const week = ["周日","周一","周二","周三","周四","周五","周六"][now.getDay()];
  const dateText = (now.getMonth() + 1) + "月" + now.getDate() + "日" + week;

  // 收集行渲染函数, 总行数封顶 4, 最后垂直居中排布
  const rows = [];
  if (!state) {
    rows.push(() => addDateRow(w, dateText, "cloud.sun.fill", "", 21, "medium", 1));
    rows.push(() => addRow(w, null, null, "等待同步", 16, "regular", 0.75));
  } else {
    const scene = state.scene || {};
    const glance = state.glance || {};
    const isDaily = !scene.sceneId || scene.sceneId === "daily";
    const iconName = ICONS[scene.icon] || ICONS[scene.sceneId] || "cloud.fill";
    const iconColor = COLORS[scene.sceneId] || "#E8EAED";
    const wSym = weatherSymbol(glance.icon || scene.icon, glance.conditionText);

    if (scene.bigText) {
      rows.push(() => addRow(w, iconName, iconColor, scene.bigText, 30, "medium", 1));
      if (scene.title) rows.push(() => addRow(w, null, null, scene.title, 17, "regular", 0.9));
      if (scene.subtitle) rows.push(() => addRow(w, null, null, scene.subtitle, 16, "regular", 0.75));
    } else if (isDaily) {
      rows.push(() => addDateRow(w, glance.dateText || dateText, wSym, glance.tempText || "", 21, "medium", 1));
      if (glance.tomorrowText) rows.push(() => addRow(w, null, null, glance.tomorrowText, 17, "regular", 0.9));
      const cond = [glance.conditionText, glance.cityText].filter(Boolean).join(" · ");
      if (cond) rows.push(() => addRow(w, wSym, "#FDD663", cond, 16, "regular", 0.8, true));
    } else {
      rows.push(() => addRow(w, iconName, iconColor, scene.title || "", 20, "medium", 1));
      rows.push(() => addDateRow(w, glance.dateText || dateText, wSym, glance.tempText || "", 16, "regular", 0.9));
      if (scene.subtitle) rows.push(() => addRow(w, null, null, scene.subtitle, 16, "regular", 0.8));
      else if (scene.detail) rows.push(() => addRow(w, null, null, scene.detail, 16, "regular", 0.75));
    }

    // 信息行只取最高优先级一条 (secondary), 不再叠 secondaryAlt
    const r = state.secondary;
    if (r && rows.length < 4) {
      const label = r.title + (r.detail ? " · " + r.detail : "");
      const rIcon = ICONS[r.icon] || ICONS[r.kind] || "info.circle.fill";
      const rColor = COLORS[r.kind] || COLORS[r.icon] || "#BDC1C6";
      rows.push(() => addRow(w, rIcon, rColor, label, 16, "regular", 0.9));
    }
  }

  const finalRows = rows.slice(0, 4);
  w.addSpacer(); // 顶部弹性, 内容垂直居中
  finalRows.forEach((render, i) => {
    if (i > 0) w.addSpacer(9);
    render();
  });
  w.addSpacer(); // 底部弹性
  return w;
}

const widget = await build();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
