"use strict";
/*! (c) 2026 Black Stone. All rights reserved. */
window.addEventListener("error", function (ev) {
  var b = document.getElementById("errBanner");
  if (!b) return;
  b.style.display = "block";
  b.textContent = "Error: " + (ev.message || "Unknown") + (ev.lineno ? " (line " + ev.lineno + ")" : "");
});

var KEY = window.STORE_KEY || "budget_tracker_v1";
var DRE = /^\d{4}-\d\d-\d\d$/, MRE = /^\d{4}-\d\d$/;
var S = {}, sign = -1, view = new Date(), EDIT = null, CAT = "";
var OK = true, CLOUD = null, CL = "connecting", DIRTY = false, AR = /[\u0600-\u06FF]/;
var CATS = ["Grocery", "Cleaning", "Coffee/Cafe", "Clothes", "Other"];
var PCATS = ["Rent", "Bills", "Laundry", "Barber", "Other"];

var SVG = {
  "Grocery": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>',
  "Cleaning": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8h6.1l-4.9 3.6 1.9 5.8-5-3.6-5 3.6 1.9-5.8-4.9-3.6h6.1z"/></svg>',
  "Coffee/Cafe": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/></svg>',
  "Clothes": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z"/></svg>',
  "Other": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg>',
  "No category": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>',
  "Rent": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  "Bills": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h4"/></svg>',
  "Laundry": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="20" x="3" y="2" rx="2"/><circle cx="12" cy="13" r="5"/><path d="M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5"/><path d="M7 6h.01"/><path d="M10 6h.01"/></svg>',
  "Barber": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" x2="8.12" y1="4" y2="15.88"/><line x1="14.47" x2="20" y1="14.48" y2="20"/><line x1="8.12" x2="12" y1="8.12" y2="12"/></svg>',
  "Deficit": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>',
  "Surplus": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',
  "Edit": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
  "Del": '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>'
};
var ICONP = { "Rent": SVG["Rent"], "Bills": SVG["Bills"], "Laundry": SVG["Laundry"], "Barber": SVG["Barber"], "Other": SVG["Other"] }, PCAT = "", TAB = "a";
var COLS = { "Grocery": "#2b8a3e", "Cleaning": "#1c7ed6", "Coffee/Cafe": "#d9822b", "Clothes": "#f1c40f", "Other": "#868e96", "No category": "#adb5bd" };
var ICON = { "Grocery": SVG["Grocery"], "Cleaning": SVG["Cleaning"], "Coffee/Cafe": SVG["Coffee/Cafe"], "Clothes": SVG["Clothes"], "Other": SVG["Other"], "No category": SVG["No category"], "Deficit": SVG["Deficit"], "Surplus": SVG["Surplus"] };
var PCOL = { "Rent": "#1c7ed6", "Bills": "#f59f00", "Laundry": "#12b886", "Barber": "#e0708c", "Other": "#868e96" };
var LAST = null, DET = false, OBS = "d", TR = {}, TRF = "", saveTimer = null, QRY = "";
var smEditing = false;
var LOG_MAX = 500;

function r2(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100 }
function uid() { return Date.now() + "-" + Math.random().toString(36).slice(2, 7) }
function validDate(s) {
  if (!DRE.test(String(s || ""))) return false;
  var y = parseInt(s.slice(0, 4), 10), m = parseInt(s.slice(5, 7), 10), d = parseInt(s.slice(8, 10), 10);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  var dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}
function defaultStart() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") }

function cleanRec(x, isPay) {
  if (!x || typeof x !== "object") return null;
  var a = Number(x.amount);
  if (!isFinite(a) || Math.abs(a) > 1e9 || !validDate(x.date)) return null;
  var o = { id: String(x.id || uid()), date: x.date, amount: r2(a), note: String(x.note || "").slice(0, 200), at: String(x.at || "").slice(0, 40) };
  if (isPay) { o.cat = String(x.cat || "Other").slice(0, 40); }
  else {
    o.cat = String(x.cat || "").slice(0, 40); o.carry = !!x.carry;
    if (x.origNote) o.origNote = String(x.origNote).slice(0, 200);
  }
  return o;
}
function normalizeState(p) {
  p = (p && typeof p === "object") ? p : {};
  var bg = {}; Object.keys(p.budgets || {}).forEach(function (k) { var v = Number(p.budgets[k]); if (v > 0 && v <= 1e9) bg[k] = v });
  var baseRate = (typeof p.rate === "number" && p.rate >= 0 && isFinite(p.rate)) ? p.rate : 13;
  var rates = {};
  if (p.rates && typeof p.rates === "object") Object.keys(p.rates).forEach(function (k) { var v = Number(p.rates[k]); if (MRE.test(k) && isFinite(v) && v >= 0) rates[k] = v });
  var rc = {};
  if (p.resetCarry && typeof p.resetCarry === "object") Object.keys(p.resetCarry).forEach(function (k) { if (MRE.test(k) && p.resetCarry[k]) rc[k] = true });
  return {
    rate: baseRate, rates: rates,
    start: MRE.test(p.start || "") ? p.start : defaultStart(),
    openBal: Number(p.openBal) || 0,
    entries: (Array.isArray(p.entries) ? p.entries : []).map(function (x) { return cleanRec(x, false) }).filter(Boolean),
    pays: (Array.isArray(p.pays) ? p.pays : []).map(function (x) { return cleanRec(x, true) }).filter(Boolean),
    log: (Array.isArray(p.log) ? p.log : []).filter(function (x) { return x && typeof x === "object" && x.m }).slice(0, LOG_MAX).map(function (x) { return { id: String(x.id || uid()), t: String(x.t || ""), m: String(x.m).slice(0, 300) } }),
    resetCarry: rc, budgets: bg,
    lastBackup: Number(p.lastBackup) || null, last: String(p.last || ""), view: MRE.test(p.view || "") ? p.view : "", ver: Number(p.ver) || 0
  };
}

S = normalizeState({});
try {
  var r0 = localStorage.getItem(KEY);
  if (r0) { var p0 = JSON.parse(r0); if (p0 && Array.isArray(p0.entries)) S = normalizeState(p0); }
} catch (e) { }
view.setDate(1);
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist() } catch (e) { }

function $(i) { return document.getElementById(i) }
function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") }
function money(n) { return (n < 0 ? "−" : "") + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }
function pm(n) { return (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }
function shortNum(n) {
  var a = Math.abs(Number(n) || 0), sg = n < 0 ? "-" : "";
  if (a >= 1e6) return sg + (a / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M";
  if (a >= 1e3) return sg + (a / 1e3).toFixed(a >= 1e4 ? 0 : 1).replace(/\.0$/, "") + "k";
  return sg + Math.round(a);
}
function stamp() { var d = new Date(); return d.toLocaleDateString("en-US") + " " + d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) }
function mime(name) { return /\.pdf$/i.test(name) ? "application/pdf" : /\.png$/i.test(name) ? "image/png" : /\.xlsx$/i.test(name) ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : /\.json$/i.test(name) ? "application/json" : /\.csv$/i.test(name) ? "text/csv" : "application/octet-stream" }
function dl(name, data) { var b = data instanceof Blob ? data : new Blob([data], { type: mime(name) }), u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove() }, 60000) }
function RT(ym) { var r = (typeof S.rate === "number" ? S.rate : 13), ks = Object.keys(S.rates || {}).sort(); ks.forEach(function (k) { if (k <= ym) r = S.rates[k] }); return r }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] }) }
function COL(k) { return COLS[k] || "#adb5bd" }
function lat(t) { return String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u00a0\u202f]/g, " ").normalize("NFC").replace(/[^\x20-\x7E\u0600-\u06FF]/g, "") }
function esp(t) { return String(t).replace(/([\\()])/g, "\\$1") }
function rgbf(h) { return [1, 3, 5].map(function (i) { return (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3) }).join(" ") }

var toastTimer = null;
function showToast(msg) {
  var t = $("toast"); if (!t) return;
  t.textContent = msg; t.style.display = "block";
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.style.display = "none" }, 3200);
}

var hT = null, pT = null, aT = null, lastY = 0;
function sayA(m, ms) { var t = $("amsg"); t.textContent = m; t.style.display = "block"; clearTimeout(aT); aT = setTimeout(function () { t.style.display = "none" }, ms || 5000) }
function sayP(m) { var t = $("pmsg"); t.textContent = m; t.style.display = "block"; clearTimeout(pT); pT = setTimeout(function () { t.style.display = "none" }, 7000) }
function sayH(m) { var t = $("hmsg"); t.textContent = m; t.style.display = "block"; clearTimeout(hT); hT = setTimeout(function () { t.style.display = "none" }, 9000) }

var pendingYes = null;
/* Keep a reference: render() rebuilds the lists and would otherwise destroy the box placed inside them. */
var IC = $("inlineConfirm");
function hideConfirmations() { IC.style.display = "none"; document.body.appendChild(IC); $("modal").style.display = "none"; pendingYes = null }
function ask(msg, cb, anchorEl) {
  hideConfirmations(); pendingYes = cb;
  if (anchorEl && anchorEl.parentNode) {
    $("icmsg").textContent = msg;
    anchorEl.insertAdjacentElement("afterend", $("inlineConfirm"));
    $("inlineConfirm").style.display = "block";
    try { $("inlineConfirm").scrollIntoView({ behavior: "smooth", block: "nearest" }) } catch (e) { }
    return;
  }
  lastY = window.pageYOffset || 0;
  $("mmsg").textContent = msg; $("modal").style.display = "block";
  try { $("modal").scrollIntoView({ behavior: "smooth", block: "center" }) } catch (e) { }
}
function back() { setTimeout(function () { try { window.scrollTo(0, lastY) } catch (e) { } }, 60) }
function confirmYes(useBack) { var f = pendingYes; hideConfirmations(); if (f) f(); if (useBack) back() }
function confirmNo(useBack) { smEditing = false; hideConfirmations(); render(); if (useBack) back() }
$("icyes").onclick = function () { confirmYes(false) };
$("icno").onclick = function () { confirmNo(false) };
$("myes").onclick = function () { confirmYes(true) };
$("mno").onclick = function () { confirmNo(true) };
document.addEventListener("keydown", function (ev) { if (!pendingYes) return; if (ev.key === "Escape") { ev.preventDefault(); confirmNo(false) } });

function initStartSelects() {
  var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  $("sm_month").innerHTML = months.map(function (name, idx) { return '<option value="' + String(idx + 1).padStart(2, "0") + '">' + name + '</option>' }).join("");
  var curY = new Date().getFullYear(), yrs = [];
  for (var y = Math.min(2024, curY - 2); y <= Math.max(2032, curY + 5); y++) yrs.push(y);
  $("sm_year").innerHTML = yrs.map(function (y) { return '<option value="' + y + '">' + y + '</option>' }).join("");
}
function syncStartSelects(ym) {
  var m = /^(\d{4})-(\d{2})$/.exec(String(ym || "")); if (!m) return;
  var ysel = $("sm_year");
  if (!Array.prototype.some.call(ysel.options, function (o) { return o.value === m[1] })) {
    var opt = document.createElement("option"); opt.value = m[1]; opt.textContent = m[1]; ysel.appendChild(opt);
    var vals = Array.prototype.map.call(ysel.options, function (o) { return parseInt(o.value, 10) }).sort(function (a, b) { return a - b });
    ysel.innerHTML = vals.map(function (v) { return '<option value="' + v + '">' + v + '</option>' }).join("");
  }
  ysel.value = m[1]; $("sm_month").value = m[2]; $("sm").value = ym; $("sm_cur").textContent = "Current: " + ym;
}
initStartSelects();

function sv() {
  var bad = (CL === "error" || CL === "signed out" || CL === "not available");
  var lb = S.lastBackup ? Math.floor((Date.now() - S.lastBackup) / 86400000) : null;
  $("bw").textContent = bad ? "Cloud copy is not working. Use Backup to Notes often." : lb === null ? "No backup yet. Open History log, then Backup to Notes." : (lb >= 30 ? "Last backup was " + lb + " days ago. Time for a new backup." : "");
  $("sv").textContent = (OK ? ("Saved on this phone: " + S.entries.length + " entries" + ((S.pays || []).length ? " + " + S.pays.length + " monthly" : "") + (S.last ? " · last change " + S.last : "")) : "WARNING: this browser is not saving data. Use Backup to Notes.") + " · Cloud: " + CL + (lb === null ? " · Backup: never" : " · Backup: " + (lb === 0 ? "today" : lb + " days ago"));
}
function push() { if (!CLOUD) return; CLOUD.set({ json: JSON.stringify(S) }).then(function () { CL = "saved"; sv() }).catch(function () { CL = "error"; sv() }) }
function newerOnDisk() {
  try { var p = JSON.parse(localStorage.getItem(KEY)); if (p && Array.isArray(p.entries) && (p.ver || 0) > (S.ver || 0)) return p } catch (e) { }
  return null;
}
function syncDisk() { var p = newerOnDisk(); if (p) { var v = S.view; S = normalizeState(p); S.view = v || S.view; render() } }
window.addEventListener("pageshow", syncDisk);
window.addEventListener("focus", syncDisk);
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") syncDisk() });
function flushSave(q) {
  if (q && newerOnDisk()) return; /* an old window must never overwrite newer records */
  if (!q) { S.ver = Date.now(); DIRTY = true }
  try { localStorage.setItem(KEY, JSON.stringify(S)); OK = true } catch (e) { OK = false }
  if (!q) push();
}
function save(q) {
  if (q) { clearTimeout(saveTimer); saveTimer = setTimeout(function () { flushSave(true) }, 250); return }
  clearTimeout(saveTimer); flushSave(false);
}
function log(m) { if (!/^(Reset |Restored |Zeroed )/.test(m)) { try { localStorage.removeItem(KEY + "_prev") } catch (e) { } if ($("ur")) $("ur").style.display = "none" } S.log.unshift({ id: uid(), t: stamp(), m: m }); if (S.log.length > LOG_MAX) S.log.length = LOG_MAX; S.last = stamp(); save() }

function gotoMonthOf(dateStr) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || "")); if (!m) return;
  view = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, 1);
}

function computeCarryOver(y, m, pre, cin) {
  var rc = S.resetCarry || {};
  if (rc[pre]) return r2(cin);
  var op = 0, st = S.start || defaultStart(), cy = parseInt(st.slice(0, 4), 10), cm = parseInt(st.slice(5), 10) - 1;
  if (y * 12 + m >= cy * 12 + cm) op = Number(S.openBal) || 0;
  while (cy < y || (cy === y && cm < m)) {
    var pp = cy + "-" + String(cm + 1).padStart(2, "0");
    if (rc[pp]) { op = 0 }
    var dd = new Date(cy, cm + 1, 0).getDate(), net = 0;
    S.entries.forEach(function (e) { if (String(e.date || "").indexOf(pp) === 0) net += e.amount });
    op += (pp <= defaultStart() ? RT(pp) * dd : 0) + net;
    cm++; if (cm > 11) { cm = 0; cy++ }
    var nextKey = cy + "-" + String(cm + 1).padStart(2, "0");
    if (rc[nextKey]) op = 0;
  }
  return r2(op + cin);
}

function matchQ(x) {
  if (!QRY) return true;
  var hay = (String(x.note || "") + " " + String(x.origNote || "") + " " + String(x.cat || "") + " " + x.date + " " + Math.abs(x.amount).toFixed(2)).toLowerCase();
  return hay.indexOf(QRY) >= 0;
}

function render() {
  try {
    S.view = view.getFullYear() + "-" + String(view.getMonth() + 1).padStart(2, "0");
    var curRate = RT(S.view);
    save(true);
    var y = view.getFullYear(), m = view.getMonth(), days = new Date(y, m + 1, 0).getDate();
    $("mlabel").textContent = view.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    var pre = S.view, bud = r2(curRate * days), sp = 0, dp = 0, cin = 0, h = "";
    var es = S.entries.filter(function (e) { return String(e.date || "").indexOf(pre) === 0 }).sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return String(b.id).localeCompare(String(a.id));
    });
    es.forEach(function (e) {
      if (e.carry) cin += e.amount; else if (e.amount < 0) sp += e.amount; else dp += e.amount;
      if (!matchQ(e)) return;
      var noteDisp = e.note ? (e.origNote && e.origNote !== e.note ? esc(e.note) + " (" + esc(e.origNote) + ")" : esc(e.note)) : "";
      h += '<div class="it"><div><span class="a ' + (e.amount < 0 ? 'n' : 'p') + '">' + (e.amount > 0 ? "+" : "") + money(e.amount) + '</span><small>' + esc(e.date) + (e.cat ? " · " + esc(e.cat) : "") + (noteDisp ? " · " + noteDisp : "") + '</small>' + (e.at ? '<small>Recorded ' + esc(e.at) + '</small>' : '') + '</div><span style="display:flex;gap:2px"><button data-e="' + esc(e.id) + '" aria-label="Edit entry">' + SVG["Edit"] + '</button><button data-d="' + esc(e.id) + '" aria-label="Delete entry">' + SVG["Del"] + '</button></span></div>';
    });
    sp = r2(sp); dp = r2(dp); cin = r2(cin);
    var op = computeCarryOver(y, m, pre, cin);
    var rem = r2(op + bud + sp + dp), now = new Date(), defl = op < 0;
    $("rlab").textContent = rem < 0 ? "Final total (deficit)" : "Final total balance";
    $("lft").textContent = money(r2(bud + sp + dp));
    $("lftl").textContent = (bud + sp + dp) < 0 ? "Deficit" : "Left";
    $("dfl").textContent = op === 0 ? "From last month" : (defl ? "Deficit from last month" : "Surplus from last month");
    $("lcap").textContent = op === 0 ? "nothing carried" : (defl ? "deducted from this month" : "added to this month");
    $("tform").textContent = money(op) + " + " + money(bud) + " − " + money(-sp) + (dp ? " + " + money(dp) : "") + " = " + money(rem);
    if (now.getFullYear() === y && now.getMonth() === m) {
      var left = days - now.getDate() + 1;
      $("pdrow").style.display = "flex";
      $("pdl").textContent = "Can spend today (" + left + " days left)";
      $("perday").textContent = rem > 0 ? money(rem / left) + "/day" : "Over limit";
    } else { $("pdrow").style.display = "none" }
    var ct = {}, ck = [];
    es.forEach(function (e) { if (e.amount < 0 && !e.carry) { var k = e.cat || "No category"; if (ct[k] === undefined) { ct[k] = 0; ck.push(k) } ct[k] += e.amount } });
    ck.forEach(function (k) { ct[k] = r2(ct[k]) });
    ck.sort(function (a, b) { return ct[a] - ct[b] });
    $("list").innerHTML = h || '<div style="color:var(--mut);font-size:14px">' + (QRY ? "No matches." : "No entries yet.") + '</div>';
    $("bform").textContent = "Balance " + curRate + "×" + days;
    $("open").textContent = money(op);
    if (!smEditing) syncStartSelects(S.start || defaultStart());
    else $("sm_cur").textContent = "Current: " + (S.start || defaultStart());
    $("ob").value = Math.abs(Number(S.openBal) || 0);
    if ((Number(S.openBal) || 0) !== 0) OBS = Number(S.openBal) > 0 ? "s" : "d"; obDraw();
    $("deprow").style.display = dp ? "" : "none"; $("bud").textContent = money(bud); $("spent").textContent = money(sp); $("dep").textContent = "+" + money(dp);
    $("rem").textContent = money(rem); $("rem").className = "big " + (rem < 0 ? "bad" : "ok");
    $("status").textContent = rem < 0 ? "Over limit" : "Within limit"; $("status").className = "pill " + (rem < 0 ? "bad" : "ok");
    var pool = op + bud + dp; $("barf").style.width = (pool > 0 ? Math.min(100, Math.max(0, Math.round(-sp / pool * 100))) : (sp < 0 ? 100 : 0)) + "%";
    $("bar").className = "bar" + (rem < 0 ? " over" : ""); $("hero").className = "card hero" + (rem < 0 ? " over" : "");
    $("dr").value = curRate; $("drnote").textContent = "Applies from " + $("mlabel").textContent + " on. Earlier months keep their own amount.";
    var l = ""; S.log.forEach(function (x, i) { l += '<div class="lg"><div>' + esc(x.m) + '<small>' + esc(x.t) + '</small></div><button class="lnk" data-l="' + i + '" style="padding:6px 10px" aria-label="Delete log line">' + SVG["Del"] + '</button></div>' });
    $("logl").innerHTML = l || '<div style="color:var(--mut);font-size:14px">Nothing yet.</div>';
    var psAll = (S.pays || []).filter(function (x) { return String(x.date || "").indexOf(pre) === 0 }).sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return String(b.id).localeCompare(String(a.id));
    }), pt = 0, pc = {};
    psAll.forEach(function (x) { pt += x.amount; pc[x.cat] = (pc[x.cat] || 0) + x.amount });
    pt = r2(pt); Object.keys(pc).forEach(function (k) { pc[k] = r2(pc[k]) });
    var ps = psAll;
    $("plist").innerHTML = psAll.filter(matchQ).map(function (x) { return '<div class="it"><div><span class="a n">' + pm(x.amount) + '</span><small class="cat-pill">' + esc(x.date) + ' · ' + (ICONP[x.cat] || "") + " " + esc(x.cat) + (x.note ? " · " + esc(x.note) : "") + '</small></div><div style="display:flex;flex:none"><button data-pe="' + esc(x.id) + '" aria-label="Edit payment">' + SVG["Edit"] + '</button><button data-pd="' + esc(x.id) + '" aria-label="Delete payment">' + SVG["Del"] + '</button></div></div>' }).join("") || '<div style="color:var(--mut);font-size:14px">' + (QRY ? "No matches." : "No monthly items this month.") + '</div>';
    LAST = { label: $("mlabel").textContent, es: es, op: op, bud: bud, sp: sp, dp: dp, rem: rem, ct: ct, ck: ck, days: days, ps: ps, pt: pt, pc: pc, rate: curRate };
    drawStats(); drawTotals(); drawAnnual(); sv();
  } catch (e) {
    var b = $("errBanner");
    if (b) { b.style.display = "block"; b.textContent = "Render error: " + (e && e.message ? e.message : e); }
  }
}

function dayArr(L) { var d = [], i; for (i = 0; i < L.days; i++)d.push(0); L.es.forEach(function (e) { if (e.amount < 0 && !e.carry) { var k = parseInt(String(e.date).slice(8, 10), 10) - 1; if (k >= 0 && k < L.days) d[k] -= e.amount } }); return d }
function drawStats() {
  var L = LAST, tot = 0; L.ck.forEach(function (k) { tot -= L.ct[k] });
  tot = r2(tot);
  var names = CATS.slice(); L.ck.forEach(function (k) { if (names.indexOf(k) < 0) names.push(k) });
  var rows = names.map(function (k) { var v = L.ct[k] ? -L.ct[k] : 0; return { k: k, v: v, p: tot ? v / tot * 100 : 0 } });
  rows.sort(function (a, b) { return b.v - a.v });
  $("donut").innerHTML = tot ? '<div style="display:flex;height:16px;border-radius:8px;overflow:hidden;margin:4px 0 8px;gap:2px">' + rows.filter(function (r) { return r.v > 0 }).map(function (r) { return '<i style="width:' + r.p + '%;background:' + COL(r.k) + ';transition:width .35s ease"></i>' }).join("") + '</div><div style="font-size:13px;color:var(--mut)">Total spent: <b style="color:var(--tx)">' + pm(tot) + '</b></div>' : '<div style="color:var(--mut);font-size:14px">No spending yet this month.</div>';
  $("catsum").innerHTML = rows.map(function (r) { return '<div style="margin:14px 0"><div class="cat-head"><span><span style="color:' + COL(r.k) + ';display:inline-flex;flex-shrink:0">' + (ICON[r.k] || SVG["No category"]) + '</span> ' + esc(r.k) + '</span><b>' + Math.round(r.p) + '%<span style="color:var(--mut);font-weight:500"> · ' + pm(r.v) + '</span></b></div><div style="height:12px;border-radius:6px;background:var(--ln);overflow:hidden"><i style="display:block;height:100%;width:' + r.p + '%;background:' + COL(r.k) + ';border-radius:6px;transition:width .4s cubic-bezier(.34,1.56,.64,1)"></i></div></div>' }).join("");
  if (!tot) { $("bars").innerHTML = '<div style="color:var(--mut);font-size:14px">No spending yet.</div>'; return }
  $("dtog").textContent = DET ? "Shrink ⤡" : "Enlarge ⤢";
  var dsp = dayArr(L), mx = L.rate; dsp.forEach(function (v) { if (v > mx) mx = v });
  if (!(mx > 0)) mx = 1;
  var H = DET ? 230 : 100, base = H - (DET ? 30 : 20), plot = base - (DET ? 22 : 10), w = 300 / L.days, b = "", lab = "";
  dsp.forEach(function (v, j) {
    var h = v / mx * plot, x = j * w; b += '<rect x="' + (x + 1) + '" y="' + (base - h) + '" width="' + Math.max(1, w - 2) + '" height="' + h + '" rx="2" fill="' + (v > L.rate ? "var(--bad)" : "var(--ac)") + '"/>';
    if (DET) { if (v > 0) lab += '<text x="' + (x + w / 2) + '" y="' + (base - h - 3) + '" font-size="' + (v >= 1000 ? "5.2" : "6.2") + '" text-anchor="middle" fill="var(--tx)">' + shortNum(v) + '</text>'; lab += '<text x="' + (x + w / 2) + '" y="' + (base + 9) + '" font-size="6" text-anchor="middle" fill="var(--mut)">' + (j + 1) + '</text>' }
  });
  if (!DET) lab = '<text x="0" y="96" font-size="8" fill="var(--mut)">1</text><text x="300" y="96" font-size="8" text-anchor="end" fill="var(--mut)">' + L.days + '</text>';
  var ly = base - L.rate / mx * plot, det = "";
  if (DET) { var mn = L.label.split(" ")[0]; det = '<div style="margin-top:10px">' + dsp.map(function (v, j) { return { d: j + 1, v: v } }).filter(function (r) { return r.v > 0 }).map(function (r) { var df = r2(r.v - L.rate); return '<div class="it"><span>' + esc(mn) + ' ' + r.d + '</span><b>' + pm(r.v) + '<span style="font-weight:600;margin-left:8px;color:' + (df > 0 ? "var(--bad)" : "var(--ok)") + '">' + (df > 0 ? "+" + pm(df) + " over" : pm(-df) + " under") + '</span></b></div>' }).join("") + '</div>' }
  $("bars").innerHTML = '<svg viewBox="0 0 300 ' + H + '" style="width:100%;height:auto" role="img" aria-label="Daily spending"><line x1="0" x2="300" y1="' + ly + '" y2="' + ly + '" stroke="var(--mut)" stroke-dasharray="3 3"/>' + b + lab + '</svg><div style="font-size:12px;color:var(--mut)">Dashed line = your $' + L.rate + ' daily amount. Red = a day above it. ' + (DET ? "Tap Shrink to close." : "Tap the chart to enlarge.") + '</div>' + det;
}

function drawCats() {
  var CL2 = sign === 0 ? ["Deficit", "Surplus"] : CATS;
  if (sign === 0 && !CAT) CAT = "Deficit";
  $("cats").innerHTML = CL2.map(function (c) { return '<button class="chip' + (c === CAT ? ' on' : '') + '" data-c="' + esc(c) + '">' + (ICON[c] || "") + " " + esc(c) + '</button>' }).join("");
  $("cats").style.display = sign <= 0 ? "flex" : "none";
  $("note").placeholder = (CAT === "Other" && sign < 0) ? "What did you buy? Arabic is OK, it will be translated" : "Note (optional)";
}
function setSign(s) { sign = s; $("bm").className = s < 0 ? "on m" : ""; $("bp").className = s > 0 ? "on p" : "p"; $("bc").className = s === 0 ? "on c" : "c"; drawCats() }
function resetForm() { if (EDIT !== null) $("date").value = autoDate; if (sign === 0) setSign(-1); EDIT = null; $("fh").textContent = "New entry"; $("amt").value = ""; $("note").value = ""; CAT = ""; $("add").textContent = "Add"; $("add").disabled = false; $("cx").style.display = "none"; drawCats() }

$("prev").onclick = function () { view.setMonth(view.getMonth() - 1); render() };
$("next").onclick = function () { view.setMonth(view.getMonth() + 1); render() };
$("bm").onclick = function () { CAT = ""; setSign(-1) };
$("bp").onclick = function () { CAT = ""; setSign(1) };
$("bc").onclick = function () { CAT = ""; setSign(0) };
$("cats").onclick = function (ev) { var btn = ev.target.closest("[data-c]"); if (!btn) return; var c = btn.getAttribute("data-c"); CAT = (CAT === c ? "" : c); drawCats() };
$("cx").onclick = function () { resetForm() };
var autoDate = iso(new Date()); $("date").value = autoDate;
["amt", "note"].forEach(function (i) { $(i).addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); $("add").click() } }) });
var sT = null;
$("rsearch").addEventListener("input", function () { var el = this; clearTimeout(sT); sT = setTimeout(function () { QRY = el.value.trim().toLowerCase(); render() }, 150) });

function withTimeout(p, ms, tag) { return Promise.race([p, new Promise(function (res) { setTimeout(function () { res({ __timeout: tag }) }, ms) })]) }
var AR_DICT = {
  "شاحن": "Phone charger", "شاحن موبايل": "Phone charger", "شاحن تلفون": "Phone charger",
  "شاحن سيارة": "Car charger", "شاحن عربية": "Car charger",
  "حامل": "Phone mount", "حامل موبايل": "Phone mount", "حامل عربية": "Car phone mount",
  "سماعة": "Earbuds", "سماعات": "Earbuds", "إيربودز": "Earbuds", "هاندفري": "Earbuds",
  "كابل": "Charging cable", "سلك": "Cable", "وصلة": "Cable", "بطارية": "Battery", "باور بانك": "Power bank",
  "مية": "Water", "مياه": "Water", "ماء": "Water", "ازازة مية": "Water bottle", "قزازة مية": "Water bottle",
  "قهوة": "Coffee", "نسكافيه": "Instant coffee", "شاي": "Tea", "لبن": "Milk", "حليب": "Milk",
  "خبز": "Bread", "عيش": "Bread", "عيش بلدي": "Pita bread", "عيش فينو": "Sandwich rolls",
  "رز": "Rice", "أرز": "Rice", "مكرونة": "Pasta", "شعرية": "Vermicelli",
  "فراخ": "Chicken", "دجاج": "Chicken", "بانيه": "Chicken cutlets", "صدور فراخ": "Chicken breasts",
  "لحمة": "Beef", "لحم": "Beef", "كبدة": "Beef liver", "سجق": "Sausage",
  "بيض": "Eggs", "جبنة": "Cheese", "جبن": "Cheese", "زبدة": "Butter", "سمنة": "Ghee", "زيت": "Cooking oil",
  "صابون": "Soap", "شامبو": "Shampoo", "بلسم": "Conditioner", "معجون": "Toothpaste", "معجون اسنان": "Toothpaste",
  "فرشة اسنان": "Toothbrush", "مزيل عرق": "Deodorant", "غسول": "Face wash", "عطر": "Perfume", "برفان": "Perfume",
  "مناديل": "Tissues", "فاين": "Facial tissues", "مناديل ورق": "Paper towels", "ورق تواليت": "Toilet paper",
  "زبالة": "Trash bags", "أكياس زبالة": "Trash bags", "أكياس": "Bags", "مقص": "Scissors",
  "قلم": "Pen", "دفتر": "Notebook", "كراسة": "Notebook",
  "شراب": "Socks", "شرابات": "Socks", "تيشيرت": "T-shirt", "بنطلون": "Pants", "بنطال": "Pants",
  "جاكيت": "Jacket", "حذاء": "Shoes", "جزمة": "Shoes", "كوتشي": "Sneakers", "شبشب": "Flip-flops",
  "حلاقة": "Haircut", "غسيل": "Laundry", "مغسلة": "Laundromat",
  "إيجار": "Rent", "ايجار": "Rent", "فاتورة": "Bill", "فواتير": "Bills", "كهربا": "Electricity bill", "نت": "Internet bill",
  "بنزين": "Gas", "وقود": "Gas", "غسيل عربية": "Car wash", "تلميع": "Car detailing",
  "دواء": "Medicine", "فيتامين": "Vitamins", "بندول": "Pain reliever",
  "موز": "Bananas", "تفاح": "Apples", "برتقال": "Oranges", "ليمون": "Lemons",
  "طماطم": "Tomatoes", "خيار": "Cucumbers", "بطاطس": "Potatoes", "بصل": "Onions", "ثوم": "Garlic",
  "فول": "Fava beans", "طعمية": "Falafel", "حمص": "Hummus", "طحينة": "Tahini", "تمر": "Dates", "عسل": "Honey"
};
var US_NORM = [
  [/\b(mobile|cellphone)\b/gi, "phone"], [/\b(petrol)\b/gi, "gas"], [/\b(trousers)\b/gi, "pants"],
  [/\b(trainers|plimsolls)\b/gi, "sneakers"], [/\b(biscuit|biscuits)\b/gi, "cookies"], [/\b(chips)\b/gi, "fries"],
  [/\b(crisps)\b/gi, "chips"], [/\b(bin bags|rubbish bags)\b/gi, "trash bags"], [/\b(washing-up liquid)\b/gi, "dish soap"],
  [/\b(torch)\b/gi, "flashlight"], [/\b(chemist)\b/gi, "pharmacy"], [/\b(nappies)\b/gi, "diapers"],
  [/\b(aubergine)\b/gi, "eggplant"], [/\b(courgette)\b/gi, "zucchini"]
];
function normalizeUsEn(s) {
  var out = String(s || "").trim().replace(/^["'\s]+|["'\s.]+$/g, "");
  for (var i = 0; i < US_NORM.length; i++) out = out.replace(US_NORM[i][0], US_NORM[i][1]);
  if (out) out = out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}
function cleanArQuery(t) {
  return String(t || "").replace(/[\u064B-\u065F\u0670]/g, "").replace(/[إأآا]/g, "ا").replace(/ى(?=$|\s)/g, "ي").replace(/ة(?=$|\s)/g, "ه").replace(/\s+/g, " ").trim();
}
var AR_NORM = null;
function arNormDict() { if (AR_NORM) return AR_NORM; AR_NORM = {}; Object.keys(AR_DICT).forEach(function (k) { AR_NORM[cleanArQuery(k)] = AR_DICT[k] }); return AR_NORM }
function localArToEn(t) {
  var raw = String(t || "").trim(), norm = cleanArQuery(raw), nd = arNormDict();
  if (AR_DICT[raw]) return normalizeUsEn(AR_DICT[raw]);
  if (AR_DICT[norm] || nd[norm]) return normalizeUsEn(AR_DICT[norm] || nd[norm]);
  var mapped = norm.split(/\s+/).map(function (w) {
    if (AR_DICT[w] || nd[w]) return AR_DICT[w] || nd[w];
    if (w.indexOf("ال") === 0 && w.length > 3) { var noAl = w.slice(2); if (AR_DICT[noAl] || nd[noAl]) return AR_DICT[noAl] || nd[noAl] }
    return w;
  });
  var out = mapped.join(" ");
  if (AR.test(out)) return "";
  return normalizeUsEn(out);
}
function isBadTranslation(orig, tr) {
  if (!tr) return true;
  if (AR.test(tr)) return true;
  if (/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR/i.test(tr)) return true;
  if (tr.trim().split(/\s+/).length > 8) return true;
  return false;
}
async function webTranslateAr(t) {
  var q = String(t || "").replace(/[\u064B-\u065F\u0670]/g, "").trim(); /* send real spelling */
  try {
    var url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(q) + "&langpair=ar|en";
    var resp = await withTimeout(fetch(url), 7000, "web");
    if (!resp || resp.__timeout || !resp.ok) return "";
    var data = await resp.json();
    var tr = normalizeUsEn((data && data.responseData && data.responseData.translatedText) || "");
    if (isBadTranslation(q, tr)) return "";
    return tr;
  } catch (e) { return ""; }
}
async function translateAr(t) {
  var raw = String(t || "").trim();
  if (!raw) return { err: "empty" };
  var loc = localArToEn(raw);
  try {
    if (typeof claude !== "undefined") {
      var sm = await withTimeout(claude.use("sample"), 12000, "load");
      if (sm && !sm.__timeout) {
        var r = await withTimeout(sm("Translate this Arabic text (Modern Standard Arabic or Egyptian Arabic, an item or expense) into concise, accurate everyday American English as used in US stores. Never use British terms. Do not guess or add extra commentary. Reply with ONLY 1 to 6 English words.\n\nText: " + raw, { modelTier: "quick", cache: false }), 45000, "ask");
        if (r && !r.__timeout) { var o = normalizeUsEn((r && r.text) || ""); if (!isBadTranslation(raw, o)) return { text: o } }
      }
    }
  } catch (e) { }
  if (loc) return { text: loc };
  var webTr = await webTranslateAr(raw);
  if (webTr) return { text: webTr };
  return { err: "no verified translation" };
}

$("add").onclick = async function () {
  var a = Math.round(parseFloat($("amt").value) * 100) / 100;
  if (!(a > 0) || a > 1e9) { sayA(a > 1e9 ? "That amount is too large." : "Type an amount first."); return }
  var s0 = sign, c0 = CAT, d0 = $("date").value, ed0 = EDIT, origNote = $("note").value.trim(), nt = origNote, b = $("add"), lbl = b.textContent;
  var old = S.entries.find(function (x) { return String(x.id) === String(ed0) });
  if (old && old.origNote === origNote && old.note) nt = old.note;
  if (sign < 0 && CAT === "Other" && AR.test(nt)) {
    b.disabled = true; b.textContent = "Translating...";
    var tr = await translateAr(nt);
    b.disabled = false; b.textContent = lbl;
    if (tr.text) { nt = tr.text; $("note").value = nt; sayA("Translated: " + nt + " (" + origNote + ")") } else { sayA("Could not translate (" + tr.err + "). Saved as typed.", 6000) }
  }
  var dateV = d0; if (!validDate(dateV)) dateV = iso(new Date());
  if (EDIT !== ed0) return; /* the form changed while translating */
  var isC = s0 === 0, e = { id: uid(), date: dateV, amount: isC ? (c0 === "Surplus" ? a : -a) : s0 * a, note: nt, origNote: origNote, at: stamp(), cat: isC ? "Carry-in" : (s0 < 0 ? c0 : ""), carry: isC };
  if (EDIT !== null) {
    var o = S.entries.find(function (x) { return String(x.id) === String(EDIT) });
    if (!o) { resetForm(); return }
    ask("Save this change?\nBefore: " + money(o.amount) + (o.cat ? " [" + o.cat + "]" : "") + " (" + o.date + ")\nAfter: " + money(e.amount) + (e.cat ? " [" + e.cat + "]" : "") + " (" + e.date + ")", function () {
      o = S.entries.find(function (x) { return String(x.id) === String(o.id) }); if (!o) { resetForm(); render(); return }
      var ov = money(o.amount) + " (" + o.date + ")";
      o.amount = e.amount; o.date = e.date; o.note = e.note; o.origNote = e.origNote; o.cat = e.cat; o.carry = e.carry;
      log("Edited " + ov + " to " + money(e.amount) + (e.cat ? " [" + e.cat + "]" : "") + " (" + e.date + ")");
      gotoMonthOf(e.date); resetForm(); render(); sayA("Saved.");
    }, $("add"));
    return;
  }
  S.entries.push(e);
  log("Added " + money(e.amount) + (e.cat ? " [" + e.cat + "]" : "") + (e.note ? " " + e.note : "") + " on " + e.date);
  gotoMonthOf(e.date); resetForm(); render();
  if (e.date.slice(0, 7) < S.start) sayA("Saved. This date is before your start month (" + S.start + "), so it is not carried into later months.", 9000);
};

$("list").onclick = function (ev) {
  var delBtn = ev.target.closest("[data-d]"), edBtn = ev.target.closest("[data-e]");
  if (delBtn) {
    var d = delBtn.getAttribute("data-d");
    var o = S.entries.find(function (e) { return String(e.id) === String(d) }); if (!o) return;
    ask("Delete this entry?\n" + money(o.amount) + " (" + o.date + ")" + (o.note ? " " + o.note : ""), function () {
      var i = S.entries.findIndex(function (e) { return String(e.id) === String(d) }); if (i < 0) return;
      var x = S.entries.splice(i, 1)[0]; log("Deleted " + money(x.amount) + " from " + x.date); render();
    }, delBtn.closest(".it") || delBtn);
  }
  if (edBtn) {
    var ed = edBtn.getAttribute("data-e");
    var e2 = S.entries.find(function (e) { return String(e.id) === String(ed) });
    if (e2) {
      EDIT = e2.id; sign = e2.carry ? 0 : (e2.amount < 0 ? -1 : 1);
      $("amt").value = Math.abs(e2.amount); $("date").value = e2.date; $("note").value = e2.origNote || e2.note || "";
      CAT = e2.carry ? (e2.amount < 0 ? "Deficit" : "Surplus") : (e2.cat || "");
      setSign(sign); $("add").textContent = "Save changes"; $("cx").style.display = "block"; $("fh").textContent = "Edit entry";
      $("amt").scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
};

function snapPrev() { try { localStorage.setItem(KEY + "_prev", JSON.stringify(S)) } catch (e) { } $("ur").style.display = "inline-block" }
$("rmonth").onclick = function () {
  var lab = $("mlabel").textContent, pre = S.view, inM = function (x) { return String(x.date || "").indexOf(pre) === 0 };
  var n = S.entries.filter(inM).length, m = (S.pays || []).filter(inM).length;
  ask("Reset " + lab + "?\nThis deletes " + n + " daily records and " + m + " monthly items of this month, and zeros carry-over from previous months.\nYou can undo right after.", function () {
    snapPrev();
    S.entries = S.entries.filter(function (x) { return !inM(x) });
    S.pays = (S.pays || []).filter(function (x) { return !inM(x) });
    if (!S.resetCarry) S.resetCarry = {};
    S.resetCarry[pre] = true;
    log("Reset " + lab + " (carry-over zeroed)"); render(); showToast("Month reset");
  }, $("rmonth").parentNode);
};
$("rcarry").onclick = function () {
  var lab = $("mlabel").textContent, pre = S.view;
  ask("Zero carry-over from previous months for " + lab + "?\nYour records in " + lab + " stay untouched.", function () {
    snapPrev();
    if (!S.resetCarry) S.resetCarry = {};
    S.resetCarry[pre] = true;
    log("Zeroed carry-over for " + lab); render(); showToast("Carry-over zeroed");
  }, $("rcarry").parentNode);
};
$("rall").onclick = function () {
  ask("Reset EVERYTHING?\nAll records, monthly items, history and settings are deleted and you start from zero.\nTip: do Backup to Notes first.", function () {
    ask("Are you sure? This is the last confirmation.", function () {
      snapPrev(); var lbk = S.lastBackup;
      S = normalizeState({ rate: 13, rates: {}, start: S.view || defaultStart(), openBal: 0, entries: [], pays: [], log: [], resetCarry: {}, lastBackup: lbk, view: S.view });
      log("Reset everything"); render(); showToast("Everything reset");
    }, $("rall").parentNode);
  }, $("rall").parentNode);
};
$("drsave").onclick = function () {
  var v = Math.round(parseFloat($("dr").value) * 100) / 100; if (!(v >= 0) || v > 1e6) { render(); return }
  var mon = S.view;
  ask("Set the daily amount to $" + v + " starting from " + $("mlabel").textContent + "?\nEarlier months keep their old amount.", function () {
    if (!S.rates) S.rates = {}; S.rates[mon] = v; log("Daily amount set to $" + v + " from " + mon); render(); showToast("Daily amount updated");
  }, $("drsave").parentNode);
};
$("stog").onclick = function () { var b = $("sbody"), open = b.style.display === "none"; b.style.display = open ? "block" : "none"; $("stog").textContent = open ? "Hide ▲" : "Show ▼" };
function obDraw() { Array.prototype.forEach.call($("obs").children, function (b) { b.className = "chip" + (b.getAttribute("data-s") === OBS ? " on" : ""); b.style.flex = "1" }) }
$("obs").onclick = function (ev) { var btn = ev.target.closest("[data-s]"); if (!btn) return; OBS = btn.getAttribute("data-s"); obDraw() };
$("obsave").onclick = function () {
  var a = Math.round(Math.abs(parseFloat($("ob").value)) * 100) / 100; if (isNaN(a)) a = 0; if (a > 1e9) a = 0; var v = OBS === "d" ? -a : a;
  ask("Set the balance before the start month to " + money(v) + (v < 0 ? " (deficit)" : (v > 0 ? " (surplus)" : "")) + "?", function () { S.openBal = v; log("Balance before start month set to " + money(v)); render(); showToast("Opening balance saved"); }, $("obsave").parentNode);
};

$("sm_month").onchange = function () { smEditing = true; $("sm").value = $("sm_year").value + "-" + $("sm_month").value };
$("sm_year").onchange = function () { smEditing = true; $("sm").value = $("sm_year").value + "-" + $("sm_month").value };
$("smsave").onclick = function () {
  var v = $("sm_year").value + "-" + $("sm_month").value;
  if (!MRE.test(v)) { smEditing = false; render(); return }
  ask("Change the start month to " + v + "?\nThis changes the carried over balance and jumps to " + v + ".", function () {
    smEditing = false; S.start = v; S.view = v;
    view = new Date(parseInt(v.slice(0, 4), 10), parseInt(v.slice(5), 10) - 1, 1);
    log("Start month changed to " + v); save(); render(); showToast("Start month updated to " + v);
  }, $("smBox"));
};

$("ltog").onclick = function () { var b = $("rbody"), open = b.style.display === "none"; b.style.display = open ? "block" : "none"; $("ltog").textContent = open ? "Hide ▲" : "Show ▼" };
$("htog").onclick = function () { var b = $("hbody"), open = b.style.display === "none"; b.style.display = open ? "block" : "none"; $("htog").textContent = open ? "Hide ▲" : "Show ▼" };
$("logl").onclick = function (ev) {
  var btn = ev.target.closest("[data-l]"); if (!btn) return;
  var i = parseInt(btn.getAttribute("data-l"), 10); var x = S.log[i]; if (!x) return;
  ask("Delete this history line?\n" + x.m, function () {
    var j = S.log.findIndex(function (y) { return y.id === x.id }); if (j < 0) return;
    S.log.splice(j, 1); S.last = stamp(); save(); render();
  }, btn.closest(".lg") || btn);
};
$("lc").onclick = function () { ask("Delete the whole history log?\nYour totals and entries are not changed.", function () { S.log = []; S.last = stamp(); save(); render(); sayH("History log cleared. Your totals are not changed.") }, $("lc").parentNode) };

function markBackup() { S.lastBackup = Date.now(); save(); sv() }
function mk() {
  var rcKeys = Object.keys(S.resetCarry || {}).filter(function (k) { return S.resetCarry[k] }).sort();
  var t = "MONTHLY BUDGET BACKUP\nSaved: " + stamp() + "\nDaily amount: " + S.rate + "\nStart month: " + (S.start || defaultStart()) + "\nOpening balance: " + (S.openBal || 0) + "\nReset carry months: " + rcKeys.join(",") + "\nDaily rates: " + Object.keys(S.rates || {}).sort().map(function (k) { return k + "=" + S.rates[k] }).join(";") + "\n\nENTRIES (date | amount | note | recorded at | category)\n";
  S.entries.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1 }).forEach(function (e) { var nOut = (e.note || "") + (e.origNote && e.origNote !== e.note ? " (" + e.origNote + ")" : ""); t += e.date + " | " + Number(e.amount).toFixed(2) + " | " + nOut.replace(/\|/g, "/").replace(/[\r\n]+/g, " ") + " | " + (e.at || "") + " | " + (e.cat || "") + "\n" });
  t += "\nMONTHLY (date | amount | category | note | recorded at)\n"; (S.pays || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1 }).forEach(function (x) { t += x.date + " | " + Number(x.amount).toFixed(2) + " | " + x.cat + " | " + (x.note || "").replace(/\|/g, "/").replace(/[\r\n]+/g, " ") + " | " + (x.at || "") + "\n" });
  t += "\nHISTORY LOG (time || action)\n"; S.log.forEach(function (x) { t += x.t + " || " + x.m + "\n" }); return t;
}
function showText(t) { var bt = $("bt"); $("bgo").style.display = "none"; bt.style.display = "block"; bt.value = t; bt.focus(); bt.select(); try { bt.setSelectionRange(0, t.length) } catch (e) { } }
$("bk").onclick = function () {
  var t = mk();
  try {
    if (navigator.share) { navigator.share({ text: t }).then(markBackup).catch(function (err) { if (!err || err.name !== "AbortError") { showText(t); sayH("Select all, copy, and paste into Notes.") } }) }
    else { showText(t); markBackup(); sayH("Select all, copy, and paste into Notes.") }
  } catch (e) { showText(t); sayH("Select all, copy, and paste into Notes.") }
};
$("bjson").onclick = async function () {
  var ok = await saveFile("Monthly_Expenses_backup_" + iso(new Date()) + ".json", new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }));
  if (ok) { markBackup(); sayH("Backup file saved. Keep it somewhere safe (iCloud, Drive, email).") }
};
$("rs").onclick = function () { var bt = $("bt"); bt.style.display = "block"; bt.value = ""; bt.placeholder = "Paste your backup text from Notes here, then tap Restore now"; $("bgo").style.display = "inline-block"; bt.focus() };

function doRestoreState(obj, label, count) {
  ask("Replace your current " + S.entries.length + " entries with " + count + " entries from the " + label + "?\nYou can undo this with Undo restore.", function () {
    snapPrev();
    var lbk = S.lastBackup;
    obj.lastBackup = lbk;
    S = normalizeState(obj);
    log("Restored from " + label + " (" + S.entries.length + " entries)");
    $("bt").style.display = "none"; $("bgo").style.display = "none"; $("ur").style.display = "inline-block";
    if (S.view) view = new Date(parseInt(S.view.slice(0, 4), 10), parseInt(S.view.slice(5), 10) - 1, 1);
    render();
  }, $("bgo").style.display !== "none" ? $("bgo") : $("rjson"));
}
$("bgo").onclick = function () {
  var L = $("bt").value.split(/\r?\n/);
  if (L.join("\n").indexOf("MONTHLY BUDGET BACKUP") < 0) { sayH("This is not a backup text."); return }
  var rts = Object.assign({}, S.rates || {}), ob2 = S.openBal || 0, rc2 = {}, hasPay = false, en = [], lg = [], pa = [], rate = S.rate, stt = S.start || defaultStart(), mode = 0, i = 0;
  L.forEach(function (l) {
    var m;
    if (l.indexOf("PAYMENTS") === 0 || l.indexOf("MONTHLY (") === 0) { mode = 2; hasPay = true; return }
    if (l.indexOf("HISTORY LOG") === 0) { mode = 1; return }
    if ((m = l.match(/^Reset carry months:\s*(.*)$/))) { m[1].split(",").forEach(function (k) { k = k.trim(); if (MRE.test(k)) rc2[k] = true }); return }
    if ((m = l.match(/^Daily rates:\s*(.*)$/))) { rts = {}; m[1].split(";").forEach(function (q) { var z = q.split("="); if (MRE.test(z[0]) && !isNaN(parseFloat(z[1]))) rts[z[0]] = parseFloat(z[1]) }); return }
    if ((m = l.match(/^Opening balance:\s*(-?[\d.]+)/))) { ob2 = parseFloat(m[1]); return }
    if ((m = l.match(/^Start month:\s*(\d{4}-\d\d)/))) { stt = m[1]; return }
    if ((m = l.match(/^Daily amount:\s*([\d.]+)/))) { rate = parseFloat(m[1]); return }
    if (mode === 0 && (m = l.match(/^(\d{4}-\d\d-\d\d)\s*\|\s*(-?[\d.]+)\s*\|([^|]*)\|?(.*)$/))) {
      var parts = m[4].split("|"), at = (parts[0] || "").trim(), cat = (parts[1] || "").trim();
      var nm = m[3].trim(), om = nm.match(/^(.*) \(([^()]*[\u0600-\u06FF][^()]*)\)$/);
      en.push({ id: Date.now() + "-" + (i++), date: m[1], amount: parseFloat(m[2]), note: om ? om[1] : nm, origNote: om ? om[2] : nm, at: at, cat: cat, carry: cat === "Carry-in" });
    } else if (mode === 2 && (m = l.match(/^(\d{4}-\d\d-\d\d)\s*\|\s*([\d.]+)\s*\|([^|]*)\|([^|]*)\|?(.*)$/))) {
      pa.push({ id: Date.now() + "-" + (i++), date: m[1], amount: parseFloat(m[2]), cat: m[3].trim(), note: m[4].trim(), at: m[5].trim() });
    } else if (mode === 1 && l.indexOf(" || ") > -1) {
      var p = l.split(" || "); lg.push({ id: Date.now() + "-r" + (i++), t: p[0], m: p.slice(1).join(" || ") });
    }
  });
  doRestoreState({ rate: rate, rates: rts, start: stt, openBal: ob2, entries: en, pays: (hasPay ? pa : (S.pays || [])), log: lg, resetCarry: rc2 }, "backup text", en.length);
};
$("rjson").onclick = function () { $("jfile").value = ""; $("jfile").click() };
$("jfile").onchange = function () {
  var f = this.files && this.files[0]; if (!f) return;
  if (f.size > 20 * 1024 * 1024) { sayH("That file is too large."); return }
  var rd = new FileReader();
  rd.onload = function () {
    var txt = String(rd.result || "");
    if (txt.indexOf("MONTHLY BUDGET BACKUP") >= 0) { var bt = $("bt"); bt.style.display = "block"; bt.value = txt; $("bgo").style.display = "inline-block"; sayH("Text backup loaded. Tap Restore now."); return }
    var obj = null; try { obj = JSON.parse(txt) } catch (e) { }
    if (!obj || !Array.isArray(obj.entries)) { sayH("This is not a valid backup file."); return }
    doRestoreState(obj, "backup file", normalizeState(obj).entries.length);
  };
  rd.onerror = function () { sayH("Could not read the file.") };
  rd.readAsText(f);
};
$("ur").onclick = function () {
  var pv = null; try { pv = JSON.parse(localStorage.getItem(KEY + "_prev")) } catch (e) { }
  if (!pv || !Array.isArray(pv.entries)) { sayH("Nothing to undo."); $("ur").style.display = "none"; return }
  ask("Undo the last reset or restore and bring back " + pv.entries.length + " entries?", function () {
    S = normalizeState(pv); log("Restore undone");
    try { localStorage.removeItem(KEY + "_prev") } catch (e) { }
    if (S.view) view = new Date(parseInt(S.view.slice(0, 4), 10), parseInt(S.view.slice(5), 10) - 1, 1);
    $("ur").style.display = "none"; render();
  }, $("ur"));
};
try { if (localStorage.getItem(KEY + "_prev")) $("ur").style.display = "inline-block" } catch (e) { }

$("bars").onclick = function () { if (LAST && !DET) { DET = true; drawStats() } };
$("dtog").onclick = function () { if (LAST) { DET = !DET; drawStats() } };
function xm(t) { var m = $("xmsg"); m.textContent = t; m.style.display = "block" }

async function saveFile(name, data) {
  if (typeof claude !== "undefined") {
    var d = null;
    try { d = await claude.use("downloads") } catch (e) { }
    if (!d) { xm("Saving files is not available in this view. Use Backup to Notes and send me the text."); return }
    try { await d.save({ filename: name, data: data }); xm(TRF + "Ready. Pick where to save it, or tap Print / Share."); return true }
    catch (e) { if (e && e.code === "declined") return; xm("Could not save (" + ((e && e.code) || "error") + "). Use Backup to Notes and send me the text."); return }
  }
  var blob = data instanceof Blob ? data : new Blob([data], { type: mime(name) });
  try {
    if (window.matchMedia && matchMedia("(pointer:coarse)").matches && navigator.canShare && typeof File === "function") {
      var f = new File([blob], name, { type: mime(name) });
      if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); xm(TRF + "Ready: " + name); return true }
    }
  } catch (e) { if (e && e.name === "AbortError") return; }
  dl(name, blob); xm(TRF + "Downloaded " + name); return true;
}

function en(t) { return TR[t] || t }
/* draws the PDF page commands on canvases, so images match the PDF exactly */
function paint(pdf, sc) {
  return (pdf.match(/stream\n[\s\S]*?\nendstream/g) || []).map(function (raw) {
    var cv = document.createElement("canvas"); cv.width = Math.round(612 * sc); cv.height = Math.round(792 * sc);
    var g = cv.getContext("2d"), a = [], x = 0, y = 0, fs = 10, bold = false, fill = "#000";
    g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.scale(sc, sc); g.beginPath();
    function col() { return "rgb(" + a.splice(-3).map(function (v) { return Math.round(v * 255) }).join(",") + ")" }
    (raw.slice(7, -10).match(/\((?:\\.|[^\\)])*\)|\[[^\]]*\]|\/\w+|[^\s()\[\]\/]+/g) || []).forEach(function (t) {
      if (t === "rg") fill = col(); else if (t === "RG") g.strokeStyle = col(); else if (t === "w") g.lineWidth = +a.pop();
      else if (t === "re") { var r = a.splice(-4).map(Number); g.rect(r[0], 792 - r[1] - r[3], r[2], r[3]) }
      else if (t === "m" || t === "l") { var p = a.splice(-2).map(Number); g[t === "m" ? "moveTo" : "lineTo"](p[0], 792 - p[1]) }
      else if (t === "f" || t === "S" || t === "B") { g.fillStyle = fill; if (t !== "S") g.fill(); if (t !== "f") g.stroke(); g.beginPath() }
      else if (t === "d") { a.pop(); g.setLineDash(a.pop().match(/\d+/g) || []) }
      else if (t === "BT") { x = y = 0 } else if (t === "Tf") { fs = +a.pop(); bold = a.pop() === "/F2" }
      else if (t === "Td") { y += +a.pop(); x += +a.pop() }
      else if (t === "Tj") { var s = a.pop().slice(1, -1).replace(/\\(.)/g, "$1"); g.fillStyle = fill; g.font = (bold ? "bold " : "") + fs + "px Helvetica, Arial, sans-serif"; g.fillText(s, x, 792 - y, tw(s, fs, bold) * 1.08) }
      else if (t !== "ET") a.push(t);
    });
    return cv;
  });
}
function imagePdf(pages) {
  var o = [], n = pages.length, out = "%PDF-1.4\n", off = [], k;
  o[1] = "<< /Type /Catalog /Pages 2 0 R >>"; o[2] = "<< /Type /Pages /Kids [" + pages.map(function (_, i) { return (3 + i * 3) + " 0 R" }).join(" ") + "] /Count " + n + " >>";
  pages.forEach(function (cv, i) { var b = 3 + i * 3, jpg = atob(cv.toDataURL("image/jpeg", .92).split(",")[1]), c = "q 612 0 0 792 0 0 cm /I Do Q";
    o[b] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /I " + (b + 2) + " 0 R >> >> /Contents " + (b + 1) + " 0 R >>";
    o[b + 1] = "<< /Length " + c.length + " >>\nstream\n" + c + "\nendstream";
    o[b + 2] = "<< /Type /XObject /Subtype /Image /Width " + cv.width + " /Height " + cv.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n" + jpg + "\nendstream" });
  for (k = 1; k < o.length; k++) { off[k] = out.length; out += k + " 0 obj\n" + o[k] + "\nendobj\n" }
  var xr = out.length; out += "xref\n0 " + o.length + "\n0000000000 65535 f \n";
  for (k = 1; k < o.length; k++) out += String(off[k]).padStart(10, "0") + " 00000 n \n";
  out += "trailer\n<< /Size " + o.length + " /Root 1 0 R >>\nstartxref\n" + xr + "\n%%EOF";
  return new Blob([Uint8Array.from(out, function (ch) { return ch.charCodeAt(0) })], { type: "application/pdf" });
}
var IMG = false;
async function saveReport(name, pdf) {
  var img = IMG; IMG = false;
  if (!img) return saveFile(name, /[\u0600-\u06FF]/.test(pdf) ? imagePdf(paint(pdf, 2)) : new Blob([pdf], { type: "application/pdf" }));
  var n = (pdf.match(/endstream/g) || []).length, pages = paint(pdf, Math.min(2, Math.sqrt(15e6 / (612 * 792 * n))));
  var all = document.createElement("canvas"); all.width = pages[0].width; all.height = pages[0].height * n;
  pages.forEach(function (c, i) { all.getContext("2d").drawImage(c, 0, i * pages[0].height) });
  var blob = await new Promise(function (res) { all.toBlob(res, "image/png") });
  return saveFile(name.replace(/\.pdf$/, ".png"), blob);
}
async function prep(L) {
  var ar = []; L.es.concat(L.ps).forEach(function (e) { if (e.note && AR.test(e.note) && ar.indexOf(e.note) < 0 && !TR[e.note]) ar.push(e.note) });
  TRF = ""; if (!ar.length) return;
  xm("Translating Arabic notes to English...");
  try {
    if (typeof claude === "undefined") {
      var missing = 0;
      for (var i = 0; i < ar.length; i++) {
        var l = localArToEn(ar[i]);
        if (l) { TR[ar[i]] = l; continue }
        var w = await webTranslateAr(ar[i]);
        if (w) TR[ar[i]] = w; else missing++;
      }
      if (missing) { TRF = "Some Arabic notes could not be verified in English and were left out of the PDF. "; xm(TRF) } else xm("Translated.");
      return;
    }
    var sm = await withTimeout(claude.use("sample"), 12000, "load"); if (!sm || sm.__timeout) throw 0;
    var r = await withTimeout(sm("Translate each Arabic item below (things someone bought) into plain everyday American English, as people say it in US stores. Reply with ONLY a JSON array of strings, same order and same length, no explanation.\n\n" + JSON.stringify(ar), { modelTier: "quick", cache: false }), 60000, "ask");
    if (r && r.__timeout) throw 0;
    var a = JSON.parse(String(r.text || "").replace(/```json|```/g, "").trim());
    if (!Array.isArray(a) || a.length !== ar.length) throw 0;
    ar.forEach(function (t, i) { TR[t] = String(a[i]).trim() }); xm("Translated.");
  } catch (e) { TRF = "Could not translate some Arabic notes. They stay in Arabic in Excel and are left out of the PDF. "; xm(TRF) }
}

/* Helvetica width estimate, used to center and fit PDF text */
function tw(s, fs, b) { var w = 0; String(s).split("").forEach(function (c) { w += /[0-9$]/.test(c) ? .556 : /[ .,:;!\/\[\]]/.test(c) ? .278 : /[ijl|']/.test(c) ? .23 : /[-()ftr]/.test(c) ? .34 : /[MWm]/.test(c) ? .87 : /[A-Z%+=]/.test(c) ? .68 : .54 }); return w * fs * (b ? 1.06 : 1) }
function tx(s, x, y, fs, b) { return "BT /" + (b ? "F2" : "F1") + " " + fs.toFixed(1) + " Tf " + x.toFixed(1) + " " + y.toFixed(1) + " Td (" + esp(s) + ") Tj ET " }
function mid(s, x, w, y, fs, b) { s = String(s); while (fs > 5.5 && tw(s, fs, b) > w - 8) fs -= .3; return tx(s, x + (w - tw(s, fs, b)) / 2, y, fs, b) }
function wrap(s, w, fs) { var out = [], cur = ""; String(s).split(/\s+/).forEach(function (word) { while (tw(word, fs) > w) { var n = word.length; while (n > 1 && tw(word.slice(0, n), fs) > w) n--; if (cur) { out.push(cur); cur = "" } out.push(word.slice(0, n)); word = word.slice(n) } var t = cur ? cur + " " + word : word; if (tw(t, fs) > w) { out.push(cur); cur = word } else cur = t }); out.push(cur); return out }

function makePdf(T, title, sub) {
  var pgs = [[]], y = 682, head = null;
  function put(l, h) { pgs[pgs.length - 1].push({ l: l, y: y }); y -= h }
  T.forEach(function (l) {
    var cells = l.row || l.st, h = l.h || ((l.s || 10) + 5 + (l.gap || 0));
    if (cells) {
      l.cells = cells; l.w = l.st ? [190, 190, 124] : (cells[0] === "Date" || /^\d{4}-\d\d-/.test(cells[0])) ? [76, 84, 230, 114] : [126, 126, 126, 126];
      l.lines = l.w[1] === 84 ? wrap(cells[2], 218, 9) : null;
      if (l.lines && l.lines.length > 1) h += (l.lines.length - 1) * 11;
    }
    /* keep a title together with what follows it */
    var need = h + (l.sec ? 110 : (l.b && l.t) ? 70 : l.hdr ? 38 : 0);
    if (y - need < 54) { pgs.push([]); y = 736; if (cells && !l.hdr && head) put(head, 22) }
    if (l.hdr) head = l;
    l.hh = h; put(l, h);
  });
  var o = [];
  o[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  o[2] = "<< /Type /Pages /Kids [" + pgs.map(function (_, i) { return (6 + i * 2) + " 0 R" }).join(" ") + "] /Count " + pgs.length + " >>";
  o[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  o[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";
  o[5] = "<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>";
  pgs.forEach(function (pg, i) {
    var st = "";
    if (i === 0) {
      st += "0.10 0.08 0.14 rg 0 704 612 88 re f ";
      st += "0.624 0.071 0.224 rg 0 700 612 4 re f ";
      st += "1 1 1 rg BT /F2 22 Tf 54 750 Td (" + esp(lat(title)) + ") Tj ET ";
      st += "0.88 0.85 0.92 rg BT /F1 11 Tf 54 726 Td (" + esp(lat(sub)) + ") Tj ET ";
      st += "0.65 0.60 0.72 rg BT /F1 9 Tf 450 750 Td (Generated: " + esp(lat(stamp())) + ") Tj ET 0 0 0 rg\n";
    } else {
      st += "0.95 0.94 0.97 rg 0 762 612 30 re f 0.624 0.071 0.224 rg 0 761 612 1.5 re f ";
      st += "0.35 0.32 0.40 rg BT /F2 9 Tf 54 772 Td (" + esp(lat(title)) + ") Tj ET BT /F1 9 Tf 420 772 Td (" + esp(lat(sub)) + ") Tj ET 0 0 0 rg\n";
    }
    pg.forEach(function (r) {
      var l = r.l, y0 = r.y;
      if (l.stack) { var x = 54; l.stack.forEach(function (sg) { var w = 504 * sg.p; st += rgbf(sg.col) + " rg " + x.toFixed(1) + " " + (y0 - 8) + " " + w.toFixed(1) + " 12 re f "; x += w }); st += "0 0 0 rg\n" }
      else if (l.bar) {
        var rt = lat(l.right), rfs = rt.length > 20 ? 7.8 : (rt.length > 15 ? 8.6 : 9.5);
        var rw = rt.length * rfs * 0.56, barW = Math.min(230, Math.max(110, 380 - rw));
        st += "0.18 0.16 0.22 rg BT /F2 9.2 Tf 54 " + y0 + " Td (" + esp(lat(l.label).slice(0, 18)) + ") Tj ET ";
        st += "0.92 0.92 0.95 rg 170 " + (y0 - 2) + " " + barW.toFixed(1) + " 9 re f ";
        st += rgbf(l.col) + " rg 170 " + (y0 - 2) + " " + Math.max(l.pct > 0 ? 2 : 0, barW * l.pct / 100).toFixed(1) + " 9 re f ";
        st += "0.18 0.16 0.22 rg BT /F1 " + rfs + " Tf " + (558 - tw(rt, rfs)).toFixed(1) + " " + y0 + " Td (" + esp(rt) + ") Tj ET 0 0 0 rg\n";
      }
      else if (l.boxes) {
        var nb = l.boxes.length, bw = (504 - (nb - 1) * 12) / nb;
        l.boxes.forEach(function (bx, bi) {
          var x = 54 + bi * (bw + 12), yb = y0 - 54, cc = rgbf(bx.col || "#9f1239");
          st += "0.97 0.97 0.99 rg 0.86 0.86 0.90 RG 0.6 w " + x.toFixed(1) + " " + yb + " " + bw.toFixed(1) + " 60 re B ";
          st += cc + " rg " + x.toFixed(1) + " " + (yb + 56) + " " + bw.toFixed(1) + " 4 re f ";
          st += "0.40 0.40 0.48 rg " + mid(lat(bx.l), x, bw, yb + 37, 8.5) + cc + " rg " + mid(lat(bx.v), x, bw, yb + 15, 14.5, true);
        });
        st += "0 0 0 rg\n";
      }
      else if (l.days) {
        var dd = l.days, nn = dd.length, ww = 504 / nn, mx = l.budget; dd.forEach(function (v) { if (v > mx) mx = v });
        if (!(mx > 0)) mx = 1;
        st += "0.97 0.97 0.99 rg 54 " + (y0 - 88) + " 504 82 re f 0.88 0.88 0.92 RG 0.5 w 54 " + (y0 - 88) + " 504 82 re S ";
        dd.forEach(function (v, j) {
          var bh = Math.max(0, v / mx * 64);
          st += rgbf(v > l.budget ? "#e5484d" : "#9f1239") + " rg " + (56 + j * ww + 1).toFixed(1) + " " + (y0 - 84) + " " + Math.max(1.5, ww - 2.2).toFixed(1) + " " + bh.toFixed(1) + " re f ";
        });
        var ly = y0 - 84 + l.budget / mx * 64;
        st += "0.45 0.45 0.52 RG [3 3] 0 d 0.7 w 54 " + ly.toFixed(1) + " m 558 " + ly.toFixed(1) + " l S [] 0 d 0.4 0.4 0.48 rg BT /F1 8 Tf 56 " + (y0 - 98) + " Td (Day 1) Tj ET BT /F1 8 Tf " + (556 - 28).toFixed(1) + " " + (y0 - 98) + " Td (Day " + nn + ") Tj ET 0 0 0 rg\n";
      }
      else if (l.cells) {
        var top = y0 + 13, hh = l.hh, x = 54;
        if (l.hdr) st += "0.14 0.12 0.19 rg ";
        else st += l.b ? "0.97 0.91 0.93 rg " : l.zebra ? "0.96 0.96 0.98 rg " : "1 1 1 rg ";
        st += "54 " + (top - hh) + " 504 " + hh + " re f 0.86 0.86 0.90 RG 0.5 w 54 " + (top - hh) + " m 558 " + (top - hh) + " l S ";
        st += l.hdr ? "1 1 1 rg " : "0.14 0.12 0.19 rg ";
        l.cells.forEach(function (c, j) {
          var w = l.w[j], f = !!(l.hdr || l.b);
          if (j === 2 && l.lines) l.lines.forEach(function (s, k) { st += mid(s, x, w, y0 - k * 11, 9, f) });
          else st += mid(c, x, w, y0 - (hh - (l.hdr ? 22 : 19)) / 2, 9.2, f);
          x += w;
        });
        st += "0 0 0 rg\n";
      }
      else {
        var sz = l.s || 10, f = l.b ? "F2" : "F1";
        if (l.sec) {
          st += "0.624 0.071 0.224 rg 54 " + (y0 - 5) + " 4 18 re f ";
          st += "0.96 0.94 0.96 rg 58 " + (y0 - 5) + " 500 18 re f ";
          st += "0.14 0.12 0.19 rg BT /F2 11 Tf 66 " + (y0) + " Td (" + esp(l.t) + ") Tj ET 0 0 0 rg\n";
        }
        else if (l.zebra) { st += "0.97 0.97 0.99 rg 54 " + (y0 - 4) + " 504 15 re f 0 0 0 rg BT /F1 " + sz + " Tf 60 " + y0 + " Td (" + esp(l.t) + ") Tj ET\n" }
        else { st += "0.20 0.18 0.25 rg BT /" + f + " " + sz + " Tf 54 " + y0 + " Td (" + esp(l.t) + ") Tj ET 0 0 0 rg\n" }
      }
    });
    st += "0.86 0.86 0.90 RG 0.6 w 54 38 m 558 38 l S ";
    st += "0.48 0.46 0.54 rg " + mid("Monthly Expenses Report  |  Black Stone  |  Page " + (i + 1) + " of " + pgs.length, 54, 504, 26, 8) + "0 0 0 rg\n";
    o[6 + i * 2] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents " + (7 + i * 2) + " 0 R >>";
    o[7 + i * 2] = "<< /Length " + st.length + " >>\nstream\n" + st + "\nendstream"
  });
  var out = "%PDF-1.4\n", off = [], k;
  for (k = 1; k < o.length; k++) { off[k] = out.length; out += k + " 0 obj\n" + o[k] + "\nendobj\n" }
  var xr = out.length; out += "xref\n0 " + o.length + "\n0000000000 65535 f \n";
  for (k = 1; k < o.length; k++)out += String(off[k]).padStart(10, "0") + " 00000 n \n";
  return out + "trailer\n<< /Size " + o.length + " /Root 1 0 R >>\nstartxref\n" + xr + "\n%%EOF";
}

function catBars(T, rows, colf) {
  var tot = 0; rows.forEach(function (r) { tot += r.v });
  if (!tot) { T.push({ t: "No spending" }); return }
  T.push({ stack: rows.filter(function (r) { return r.v > 0 }).map(function (r) { return { p: r.v / tot, col: colf(r.k) } }), h: 24 });
  rows.forEach(function (r) { T.push({ bar: 1, pct: r.v / tot * 100, col: colf(r.k), label: r.k, right: Math.round(r.v / tot * 100) + "%  " + pm(r.v), h: 20 }) })
}
function HDR() { return { row: ["Date", "Category", "Note", "Amount"], hdr: 1, h: 22 } }
function ROW(d, c, n, a, z) { var nn = lat(n).trim(); if (!nn && n) nn = t; return { row: [d, lat(c), nn, a], zebra: z, h: 19 } }
function secDaily(T, L) {
  var carry = L.op, defl = carry < 0, left = r2(L.bud + L.sp + L.dp), rate = L.rate;
  function ST(a, b, c, z, bd) { return { st: [lat(a), lat(b), c], zebra: z, b: bd, h: 19 } }
  T.push({ t: "DAILY EXPENSES ($" + rate + " per day)", sec: 1, h: 28 }, { boxes: [{ l: "Spent this month", v: pm(L.sp), col: "#e5484d" }, { l: carry === 0 ? "From last month" : (defl ? "Deficit from last month" : "Surplus from last month"), v: pm(carry), col: defl ? "#e8590c" : "#12a36b" }, { l: L.rem < 0 ? "FINAL TOTAL (deficit)" : "FINAL TOTAL", v: pm(L.rem), col: L.rem < 0 ? "#e5484d" : "#12a36b" }], h: 72 }, { t: "", h: 6 }, { st: ["Item", "How", "Amount"], hdr: 1, h: 22 },
    ST("Last month (" + (carry === 0 ? "none" : (defl ? "deficit" : "surplus")) + ")", "carried into this month", pm(carry), false),
    ST("This month balance", rate + " x " + L.days + " days", pm(L.bud), true),
    ST("Spent this month", "daily spending only", pm(L.sp), false));
  if (L.dp) T.push(ST("Deposits", "added this month", pm(L.dp), true));
  T.push(ST("Left for this month", "balance - spent", pm(left), false, true), ST("FINAL TOTAL", "last month + left", pm(L.rem), false, true), { t: "", h: 8 }, { t: "Daily spending (dashed line = $" + rate + " per day)", b: 1, gap: 4 }, { days: dayArr(L), budget: rate, h: 114 });
  var names = CATS.slice(); L.ck.forEach(function (k) { if (names.indexOf(k) < 0) names.push(k) });
  T.push({ t: "Spending by category", b: 1, gap: 4 }); catBars(T, names.map(function (k) { return { k: k, v: L.ct[k] ? -L.ct[k] : 0 } }).sort(function (a, b) { return b.v - a.v }), COL);
  T.push({ t: "", h: 8 }, { t: "Records", b: 1, gap: 4 }, HDR());
  L.es.slice().reverse().forEach(function (e, i) { T.push(ROW(e.date, e.carry ? "Carry-in" : (e.amount > 0 ? "Deposit" : (e.cat || "-")), en(e.note || e.origNote || ""), pm(e.amount), i % 2 === 1)) });
  if (!L.es.length) T.push({ t: "No records" }); T.push({ t: "", h: 14 });
}
function secPay(T, L) {
  var big = Object.keys(L.pc).sort(function (a, b) { return L.pc[b] - L.pc[a] })[0];
  T.push({ t: "MONTHLY (rent, bills, laundry)", sec: 1, h: 28 }, { boxes: [{ l: "Total monthly", v: pm(L.pt), col: "#f59f00" }, { l: "Items this month", v: String(L.ps.length), col: "#9f1239" }, { l: big ? "Biggest: " + big : "Biggest", v: big ? pm(L.pc[big]) : "$0.00", col: "#0b7a8f" }], h: 72 }, { t: "", h: 6 });
  var names = PCATS.slice(); Object.keys(L.pc).forEach(function (k) { if (names.indexOf(k) < 0) names.push(k) });
  T.push({ t: "By category", b: 1, gap: 4 }); catBars(T, names.map(function (k) { return { k: k, v: L.pc[k] || 0 } }).sort(function (a, b) { return b.v - a.v }), function (k) { return PCOL[k] || "#868e96" });
  T.push({ t: "", h: 8 }, { t: "Records", b: 1, gap: 4 }, HDR());
  L.ps.slice().reverse().forEach(function (x, i) { T.push(ROW(x.date, x.cat, en(x.note || ""), pm(x.amount), i % 2 === 1)) });
  if (!L.ps.length) T.push({ t: "No records" }); T.push({ t: "", h: 14 });
}
function secAll(T, L) {
  var ds = -L.sp, tot = r2(ds + L.pt);
  T.push({ t: "EVERYTHING THIS MONTH", sec: 1, h: 28 }, { boxes: [{ l: "Daily expenses", v: pm(ds), col: "#9f1239" }, { l: "Monthly", v: pm(L.pt), col: "#f59f00" }, { l: "Everything", v: pm(tot), col: "#12a36b" }], h: 72 }, { t: "", h: 6 });
  if (tot > 0) { T.push({ stack: [{ p: ds / tot, col: "#d4647f" }, { p: L.pt / tot, col: "#f59f00" }], h: 24 }, { bar: 1, pct: ds / tot * 100, col: "#d4647f", label: "Daily", right: Math.round(ds / tot * 100) + "%  " + pm(ds), h: 20 }, { bar: 1, pct: L.pt / tot * 100, col: "#f59f00", label: "Monthly", right: Math.round(L.pt / tot * 100) + "%  " + pm(L.pt), h: 20 }, { t: "", h: 14 }) }
}

$("bpdf").onclick = async function () {
  await prep({ es: S.entries, ps: S.pays || [] });
  var T = [], ms = {};
  S.entries.forEach(function (e) { var k = e.date.slice(0, 7); ms[k] = ms[k] || { d: 0, m: 0 }; if (e.amount < 0 && !e.carry) ms[k].d -= e.amount });
  (S.pays || []).forEach(function (x) { var k = x.date.slice(0, 7); ms[k] = ms[k] || { d: 0, m: 0 }; ms[k].m += x.amount });
  T.push({ t: "SUMMARY BY MONTH", sec: 1, h: 28 }, { row: ["Month", "Daily", "Monthly", "Total"], hdr: 1, h: 22 });
  Object.keys(ms).sort().forEach(function (k, i) { T.push({ row: [k, pm(r2(ms[k].d)), pm(r2(ms[k].m)), pm(r2(ms[k].d + ms[k].m))], zebra: i % 2 === 1, h: 19 }) });
  if (!Object.keys(ms).length) T.push({ t: "No records" });
  T.push({ t: "", h: 12 }, { t: "ALL DAILY RECORDS", sec: 1, h: 28 }, HDR());
  S.entries.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1 }).forEach(function (e, i) { T.push(ROW(e.date, e.carry ? "Carry-in" : (e.amount > 0 ? "Deposit" : (e.cat || "-")), en(e.note || e.origNote || ""), pm(e.amount), i % 2 === 1)) });
  T.push({ t: "", h: 12 }, { t: "ALL MONTHLY RECORDS", sec: 1, h: 28 }, HDR());
  (S.pays || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1 }).forEach(function (x, i) { T.push(ROW(x.date, x.cat, en(x.note || ""), pm(x.amount), i % 2 === 1)) });
  await saveReport("Monthly_Expenses_backup_" + iso(new Date()) + ".pdf", makePdf(T, "Monthly Expenses", "Full backup - " + lat(stamp())));
  sayH("This PDF is for reading. To restore your data later, use Backup to Notes or Backup file.");
};

var RNAME = { a: "All together", d: "Daily expenses", p: "Monthly" }, RFILE = { a: "all", d: "daily", p: "monthly" };
$("xpdf").onclick = async function () {
  var L = LAST; await prep(L); var T = [];
  if (TAB === "a") secAll(T, L); if (TAB !== "p") secDaily(T, L); if (TAB !== "d") secPay(T, L);
  saveReport("Monthly_Expenses_" + S.view + "_" + RFILE[TAB] + ".pdf", makePdf(T, "Monthly Expenses", lat(L.label) + "  -  " + RNAME[TAB]));
};
var XL_P = null;
function loadXlsx() {
  if (typeof XLSX !== "undefined") return Promise.resolve(true);
  if (XL_P) return XL_P;
  XL_P = new Promise(function (res) {
    var s = document.createElement("script"); s.src = "vendor/xlsx.full.min.js";
    s.onload = function () { res(typeof XLSX !== "undefined") };
    s.onerror = function () { XL_P = null; res(false) };
    document.head.appendChild(s);
  });
  return XL_P;
}
$("xxl").onclick = async function () {
  var L = LAST, rows = L.es.slice().reverse(), fn = "Monthly_Expenses_" + S.view + "_" + RFILE[TAB];
  await prep(L);
  await loadXlsx();
  if (typeof XLSX === "undefined") {
    var pr = L.ps.slice().reverse().map(function (x) { return [x.date, "Monthly", x.amount, x.cat, x.note || ""] });
    var src = TAB === "p" ? pr : rows.map(function (e) { return [e.date, e.amount < 0 ? "Spend" : "Deposit", e.amount, e.cat || "", e.note || ""] }).concat(TAB === "a" ? pr : []);
    saveFile(fn + ".csv", "\ufeffDate,Type,Amount,Category,Note\n" + src.map(function (r) { return r.slice(0, 4).map(function (v) { return /^[=+\-@]/.test(String(v)) && isNaN(v) ? "'" + v : v }).concat('"' + String(en(r[4])).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"').join(",") }).join("\n"));
    return;
  }
  var A = function (a) { return XLSX.utils.aoa_to_sheet(a) };
  var w = XLSX.utils.book_new(), W = function (n, a) { XLSX.utils.book_append_sheet(w, A(a), n) };
  if (TAB === "a") W("Totals", [["Daily expenses", -L.sp], ["Monthly", L.pt], ["Everything this month", r2(-L.sp + L.pt)]]);
  if (TAB !== "p") {
    W("Daily summary", [["Month", L.label, ""], ["Item", "How", "Amount"], ["Last month (" + (L.op === 0 ? "none" : (L.op < 0 ? "deficit" : "surplus")) + ")", "carried into this month", L.op], ["This month balance", L.rate + " x " + L.days + " days", L.bud], ["Spent this month", "daily spending only", L.sp], ["Deposits", "added this month", L.dp], ["Left for this month", "balance - spent + deposits", r2(L.bud + L.sp + L.dp)], ["FINAL TOTAL", "last month + left", L.rem]]);
    W("Daily by category", [["Category", "Spent"]].concat(L.ck.map(function (k) { return [k, -L.ct[k]] })));
    W("Daily entries", [["Date", "Type", "Amount", "Category", "Note"]].concat(rows.map(function (e) { return [e.date, e.carry ? "Carry-in" : (e.amount < 0 ? "Spend" : "Deposit"), e.amount, e.cat || "", en(e.note || "")] })));
  }
  if (TAB !== "d") {
    W("Monthly by category", [["Category", "Paid"]].concat(Object.keys(L.pc).map(function (k) { return [k, L.pc[k]] })));
    W("Monthly", [["Date", "Category", "Amount", "Note"]].concat(L.ps.slice().reverse().map(function (x) { return [x.date, x.cat, x.amount, en(x.note || "")] })));
  }
  saveFile(fn + ".xlsx", XLSX.write(w, { bookType: "xlsx", type: "array" }));
};

function drawP() { $("pcats").innerHTML = PCATS.map(function (c) { return '<button class="chip' + (c === PCAT ? ' on' : '') + '" data-c="' + esc(c) + '">' + ICONP[c] + " " + esc(c) + '</button>' }).join("") }
function drawBudgets() {
  var box = $("budgets"); if (!box) { box = document.createElement("div"); box.id = "budgets"; $("tbody").after(box); box.onchange = function (ev) { var c = ev.target.getAttribute("data-bg"); if (!c) return; var v = Math.round(parseFloat(ev.target.value) * 100) / 100; if (!S.budgets) S.budgets = {}; if (v > 0 && v <= 1e9) S.budgets[c] = v; else delete S.budgets[c]; log("Budget " + c + ": " + (S.budgets[c] ? money(v) : "removed")); render() } }
  if (box.contains(document.activeElement)) document.activeElement.blur();
  var pre = view.getFullYear() + "-" + String(view.getMonth() + 1).padStart(2, "0");
  box.innerHTML = '<div class="bg-title">Category limits (this month)</div>' + CATS.map(function (c) {
    var sp = r2(S.entries.reduce(function (t, e) { return t + (e.amount < 0 && e.cat === c && e.date.slice(0, 7) === pre ? -e.amount : 0) }, 0)), lim = (S.budgets || {})[c] || 0, over = lim && sp > lim;
    return '<div class="bg-row' + (over ? ' over' : '') + '"><span>' + esc(c) + '</span><input data-bg="' + esc(c) + '" type="number" inputmode="decimal" min="0" placeholder="No limit" aria-label="Limit for ' + esc(c) + '" value="' + (lim || "") + '"><small>' + money(sp) + (lim ? (over ? " · over by " + money(r2(sp - lim)) : " · " + money(r2(lim - sp)) + " left") : " spent") + '</small><i><b style="width:' + (lim ? Math.min(100, sp / lim * 100) : 0) + '%"></b></i></div>' }).join("");
}
function drawTotals() {
  drawBudgets();
  var L = LAST, ds = -L.sp, h = "";
  function row(a, b, t) { return '<div class="it"><span class="cat-pill">' + a + '</span><b' + (t ? ' class="tot-val"' : '') + '>' + b + '</b></div>' }
  if (TAB === "d") h = ($("pdrow").style.display === "flex" ? row("Can spend today", $("perday").textContent) : "") + row(L.op < 0 ? "Deficit from last month" : (L.op > 0 ? "Surplus from last month" : "From last month"), pm(L.op)) + row("This month balance (" + L.rate + " x " + L.days + ")", pm(L.bud)) + row("Spent this month", pm(L.sp)) + (L.dp ? row("Deposits", pm(L.dp)) : "") + row("Left for this month", pm(r2(L.bud + L.sp + L.dp))) + row("Final total", pm(L.rem), 1);
  else if (TAB === "p") { PCATS.forEach(function (c) { h += row('<span style="color:' + (PCOL[c] || "#868e96") + ';display:inline-flex">' + ICONP[c] + '</span> ' + esc(c), pm(L.pc[c] || 0)) }); h += row("Total monthly", pm(L.pt), 1) }
  else h = row("Daily expenses", pm(ds)) + row("Monthly", pm(L.pt)) + row("Everything this month", pm(r2(ds + L.pt)), 1);
  $("tbody").innerHTML = h;
  ["tseg", "xseg"].forEach(function (id) { Array.prototype.forEach.call($(id).children, function (b) { b.className = "chip" + (b.getAttribute("data-t") === TAB ? " on" : ""); b.style.flex = "1" }) });
}
$("xseg").onclick = function (ev) { var btn = ev.target.closest("[data-t]"); if (!btn) return; TAB = btn.getAttribute("data-t"); drawTotals() };
$("tseg").onclick = function (ev) { var btn = ev.target.closest("[data-t]"); if (!btn) return; TAB = btn.getAttribute("data-t"); drawTotals() };
$("pcats").onclick = function (ev) { var btn = ev.target.closest("[data-c]"); if (!btn) return; var c = btn.getAttribute("data-c"); PCAT = (PCAT === c ? "" : c); drawP() };
$("pdate").value = autoDate;
["pamt", "pnote"].forEach(function (i) { $(i).addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); $("padd").click() } }) });
var PEDIT = null;
function pReset() { PEDIT = null; PCAT = ""; $("pamt").value = ""; $("pnote").value = ""; $("pdate").value = autoDate; $("padd").textContent = "Add monthly"; $("pcx").style.display = "none"; drawP() }
(function () { var c = document.createElement("button"); c.type = "button"; c.id = "pcx"; c.className = "lnk"; c.textContent = "Cancel edit"; c.style.cssText = "display:none;width:100%;margin-top:8px;padding:10px"; c.onclick = pReset; $("padd").after(c) })();
$("padd").onclick = async function () {
  var a = Math.round(parseFloat($("pamt").value) * 100) / 100; if (!(a > 0) || a > 1e9) { sayP(a > 1e9 ? "That amount is too large." : "Type an amount first."); return }
  var nt = $("pnote").value.trim(), c0 = PCAT, d0 = $("pdate").value;
  if (AR.test(nt)) { var bb = $("padd"); bb.disabled = true; bb.textContent = "Translating..."; var tr = await translateAr(nt); bb.disabled = false; bb.textContent = "Add monthly"; if (tr.text) { nt = tr.text } else { sayP("Could not translate (" + tr.err + "). Saved as typed.") } }
  var dateV = d0; if (!validDate(dateV)) dateV = iso(new Date());
  var x = { id: uid(), date: dateV, amount: a, cat: c0 || "Other", note: nt, at: stamp() };
  if (!S.pays) S.pays = [];
  var old = PEDIT && S.pays.find(function (y) { return String(y.id) === String(PEDIT) });
  if (old) { ask("Save changes to this monthly item?\n" + pm(old.amount) + " → " + pm(a), function () { Object.assign(old, { date: x.date, amount: a, cat: x.cat, note: x.note }); log("Edited monthly " + pm(a) + " [" + x.cat + "] on " + x.date); pReset(); gotoMonthOf(x.date); render() }, $("padd")); return }
  S.pays.push(x); log("Monthly " + pm(a) + " [" + x.cat + "]" + (x.note ? " " + x.note : "") + " on " + x.date);
  $("pamt").value = ""; $("pnote").value = ""; PCAT = ""; drawP(); gotoMonthOf(x.date); openRec("p"); render();
};
$("plist").onclick = function (ev) {
  var pe = ev.target.closest("[data-pe]");
  if (pe) { var o = (S.pays || []).find(function (y) { return String(y.id) === pe.getAttribute("data-pe") }); if (!o) return; PEDIT = o.id; PCAT = o.cat; $("etab").querySelector('[data-m="p"]').click(); $("pamt").value = o.amount; $("pdate").value = o.date; $("pnote").value = o.note || ""; drawP(); $("padd").textContent = "Save changes"; $("pcx").style.display = ""; $("pform").scrollIntoView({ block: "center" }); return }
  var btn = ev.target.closest("[data-pd]"); if (!btn) return; var id = btn.getAttribute("data-pd");
  var x = (S.pays || []).find(function (y) { return String(y.id) === String(id) }); if (!x) return;
  ask("Delete this monthly item?\n" + pm(x.amount) + " " + x.cat + " (" + x.date + ")", function () {
    var i = S.pays.findIndex(function (y) { return String(y.id) === String(id) }); if (i < 0) return;
    S.pays.splice(i, 1); log("Deleted monthly " + pm(x.amount) + " [" + x.cat + "] from " + x.date); render();
  }, btn.closest(".it") || btn);
};
function recTab(m) { $("list").style.display = m === "d" ? "block" : "none"; $("plist").style.display = m === "p" ? "block" : "none"; Array.prototype.forEach.call($("rtab").children, function (b) { b.className = "chip" + (b.getAttribute("data-m") === m ? " on" : ""); b.style.flex = "1"; b.style.padding = "11px" }) }
function openRec(m) { $("rbody").style.display = "block"; $("ltog").textContent = "Hide ▲"; recTab(m) }
$("rtab").onclick = function (ev) { var btn = ev.target.closest("[data-m]"); if (btn) recTab(btn.getAttribute("data-m")) };
$("etab").onclick = function (ev) {
  var btn = ev.target.closest("[data-m]"); if (!btn) return; var m = btn.getAttribute("data-m"); recTab(m);
  if (m === "p" && EDIT) resetForm();
  $("dform").style.display = m === "d" ? "block" : "none"; $("pform").style.display = m === "p" ? "block" : "none";
  Array.prototype.forEach.call($("etab").children, function (b) { b.className = "chip" + (b.getAttribute("data-m") === m ? " on" : ""); b.style.flex = "1"; b.style.padding = "11px" });
};

/* === Annual Report === */
var YR = view.getFullYear(), YTAB = "a";
var MN_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var MN_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function yrMsg(t) { var m = $("yrmsg"); if (!m) return; m.textContent = t; m.style.display = "block" }
function availableYears() {
  var set = {}, curY = new Date().getFullYear();
  set[curY] = 1; set[view.getFullYear()] = 1; set[YR] = 1;
  if (S.start && MRE.test(S.start)) set[parseInt(S.start.slice(0, 4), 10)] = 1;
  S.entries.forEach(function (e) { if (DRE.test(e.date)) set[parseInt(e.date.slice(0, 4), 10)] = 1 });
  (S.pays || []).forEach(function (x) { if (DRE.test(x.date)) set[parseInt(x.date.slice(0, 4), 10)] = 1 });
  return Object.keys(set).map(Number).filter(isFinite).sort(function (a, b) { return a - b });
}
function computeYear(yr) {
  yr = parseInt(yr, 10) || new Date().getFullYear();
  var months = [], totBud = 0, totDaily = 0, totPay = 0, totDep = 0, totCarryIn = 0, totCount = 0, net = 0;
  var dCats = {}, pCats = {}, activeAll = [], activeD = [], activeP = [];
  for (var m = 0; m < 12; m++) {
    var pre = yr + "-" + String(m + 1).padStart(2, "0");
    var days = new Date(yr, m + 1, 0).getDate(), rate = RT(pre), live = pre >= S.start && pre <= defaultStart(), bud = live ? r2(rate * days) : 0;
    var dSp = 0, dDp = 0, dCin = 0, dCnt = 0, pTot = 0, pCnt = 0;
    S.entries.forEach(function (e) {
      if (String(e.date || "").indexOf(pre) !== 0) return;
      dCnt++;
      if (e.carry) dCin += e.amount;
      else if (e.amount < 0) {
        dSp -= e.amount;
        var ck = e.cat || "No category";
        dCats[ck] = (dCats[ck] || 0) - e.amount;
      } else dDp += e.amount;
    });
    (S.pays || []).forEach(function (x) {
      if (String(x.date || "").indexOf(pre) !== 0) return;
      pCnt++; pTot += x.amount;
      var pk = x.cat || "Other";
      pCats[pk] = (pCats[pk] || 0) + x.amount;
    });
    dSp = r2(dSp); dDp = r2(dDp); dCin = r2(dCin); pTot = r2(pTot);
    var comb = r2(dSp + pTot), cnt = dCnt + pCnt;
    var row = { m: m, pre: pre, name: MN_LONG[m], short: MN_SHORT[m], days: days, rate: rate, bud: bud, daily: dSp, dep: dDp, cin: dCin, pay: pTot, total: comb, dCnt: dCnt, pCnt: pCnt, cnt: cnt };
    months.push(row);
    if (pre === S.start) net += Number(S.openBal) || 0;
    if ((S.resetCarry || {})[pre]) net = 0;
    if (live) net += bud + dDp + dCin - dSp;
    totBud += bud; totDaily += dSp; totPay += pTot; totDep += dDp; totCarryIn += dCin; totCount += cnt;
    if (cnt > 0 || comb > 0) activeAll.push(row);
    if (dCnt > 0 || dSp > 0 || dDp > 0) activeD.push(row);
    if (pCnt > 0 || pTot > 0) activeP.push(row);
  }
  Object.keys(dCats).forEach(function (k) { dCats[k] = r2(dCats[k]) });
  Object.keys(pCats).forEach(function (k) { pCats[k] = r2(pCats[k]) });
  return {
    year: yr, months: months,
    totBud: r2(totBud), totDaily: r2(totDaily), totPay: r2(totPay),
    totAll: r2(totDaily + totPay), totDep: r2(totDep), totCarryIn: r2(totCarryIn),
    netDaily: r2(net),
    totCount: totCount, dCats: dCats, pCats: pCats,
    activeAll: activeAll, activeD: activeD, activeP: activeP
  };
}
function yrMetric(row) { return YTAB === "d" ? row.daily : (YTAB === "p" ? row.pay : row.total) }
function yrExtreme(rows) {
  var nonEmpty = rows.filter(function (r) { return (YTAB === "d" ? r.dCnt : YTAB === "p" ? r.pCnt : r.cnt) > 0 });
  if (!nonEmpty.length) return { hi: null, lo: null, count: 0 };
  var hi = nonEmpty[0], lo = nonEmpty[0];
  nonEmpty.forEach(function (r) {
    if (yrMetric(r) > yrMetric(hi)) hi = r;
    if (yrMetric(r) < yrMetric(lo)) lo = r;
  });
  return { hi: hi, lo: nonEmpty.length > 1 ? lo : null, count: nonEmpty.length };
}
function drawAnnual() {
  var sel = $("yrselect"); if (!sel) return;
  var yrs = availableYears();
  sel.innerHTML = yrs.map(function (y) { return '<option value="' + y + '">' + y + '</option>' }).join("");
  sel.value = String(YR);
  Array.prototype.forEach.call($("yrseg").children, function (b) {
    b.className = "chip" + (b.getAttribute("data-yt") === YTAB ? " on" : "");
  });
  var Y = computeYear(YR);
  var tot = YTAB === "d" ? Y.totDaily : (YTAB === "p" ? Y.totPay : Y.totAll);
  var ext = yrExtreme(Y.months);
  var avgActive = ext.count ? r2(tot / ext.count) : 0;
  var avg12 = r2(tot / 12);
  var recCount = YTAB === "d" ? Y.months.reduce(function (s, r) { return s + r.dCnt }, 0) : (YTAB === "p" ? Y.months.reduce(function (s, r) { return s + r.pCnt }, 0) : Y.totCount);
  $("yrbadge").textContent = recCount + (recCount === 1 ? " record" : " records");

  function kpi(label, val, sub, cls) {
    return '<div class="yr-kpi' + (cls ? " " + cls : "") + '"><span class="yr-kl">' + esc(label) + '</span><b class="yr-kv" title="' + esc(val) + '">' + esc(val) + '</b>' + (sub ? '<span class="yr-ks">' + esc(sub) + '</span>' : '') + '</div>';
  }
  var kh = kpi(YTAB === "d" ? "Daily spent" : (YTAB === "p" ? "Monthly paid" : "Total spent"), pm(tot), ext.count + " of 12 mo active", "");
  kh += kpi("Monthly avg", pm(avgActive), ext.count ? "÷ 12 mo: " + pm(avg12) : "No records yet", "info");
  kh += kpi("Highest month", ext.hi ? pm(yrMetric(ext.hi)) : "$0.00", ext.hi ? ext.hi.name : "—", ext.hi && yrMetric(ext.hi) > 0 ? "bad" : "");
  kh += kpi("Lowest active", ext.lo ? pm(yrMetric(ext.lo)) : (ext.hi ? pm(yrMetric(ext.hi)) : "$0.00"), ext.lo ? ext.lo.name : (ext.hi ? ext.hi.name : "—"), ext.lo ? "ok" : "");
  if (YTAB !== "p") {
    kh += kpi("Year daily budget", pm(Y.totBud), Y.totDep ? "Deposits: +" + pm(Y.totDep) : "Based on daily rate", "warn");
    kh += kpi(Y.netDaily < 0 ? "Year deficit" : "Year net result", pm(Y.netDaily), "Since start month", Y.netDaily < 0 ? "bad" : "ok");
  } else {
    kh += kpi("Daily spent (ref)", pm(Y.totDaily), "Not in monthly total", "warn");
    kh += kpi("All combined", pm(Y.totAll), "Daily + monthly", "info");
  }
  $("yrkpis").innerHTML = kh;

  /* 12-month SVG bar chart */
  var mx = 0; Y.months.forEach(function (r) { var v = yrMetric(r); if (v > mx) mx = v });
  var W = 360, H = 165, padL = 8, padR = 8, padT = 22, base = 140, plot = base - padT, cw = (W - padL - padR) / 12;
  var bars = "";
  if (mx <= 0) {
    bars = '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + base + '" y2="' + base + '" stroke="var(--ln)" stroke-width="1"/>';
    Y.months.forEach(function (r, idx) {
      var cx = padL + idx * cw + cw / 2;
      bars += '<text x="' + cx.toFixed(1) + '" y="' + (base + 14) + '" font-size="8" text-anchor="middle" fill="var(--mut)">' + r.short + '</text>';
    });
    $("yrchart").innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto" role="img" aria-label="Annual spending chart">' + bars + '<text x="' + (W / 2) + '" y="86" font-size="11" text-anchor="middle" fill="var(--mut)">No spending recorded in ' + YR + '</text></svg>';
  } else {
    bars = '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + base + '" y2="' + base + '" stroke="var(--ln)" stroke-width="1"/>';
    Y.months.forEach(function (r, idx) {
      var bx = padL + idx * cw + cw * 0.16, bw = cw * 0.68, cx = padL + idx * cw + cw / 2;
      var v = yrMetric(r);
      if (YTAB === "a" && v > 0) {
        var hD = r.daily / mx * plot, hP = r.pay / mx * plot;
        if (hD > 0) bars += '<rect x="' + bx.toFixed(1) + '" y="' + (base - hD).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hD.toFixed(1) + '" rx="2" fill="var(--ac)"/>';
        if (hP > 0) bars += '<rect x="' + bx.toFixed(1) + '" y="' + (base - hD - hP).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hP.toFixed(1) + '" rx="2" fill="#f59f00"/>';
      } else if (v > 0) {
        var hv = v / mx * plot, col = YTAB === "p" ? "#f59f00" : "var(--ac)";
        bars += '<rect x="' + bx.toFixed(1) + '" y="' + (base - hv).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hv.toFixed(1) + '" rx="2" fill="' + col + '"/>';
      } else {
        bars += '<rect x="' + bx.toFixed(1) + '" y="' + (base - 2) + '" width="' + bw.toFixed(1) + '" height="2" rx="1" fill="rgba(255,255,255,.15)"/>';
      }
      if (v > 0) {
        var ty = Math.max(10, base - (v / mx * plot) - 4);
        bars += '<text x="' + cx.toFixed(1) + '" y="' + ty.toFixed(1) + '" font-size="' + (v >= 10000 ? "6.2" : "7") + '" text-anchor="middle" fill="var(--tx)">' + shortNum(v) + '</text>';
      }
      bars += '<text x="' + cx.toFixed(1) + '" y="' + (base + 14) + '" font-size="8" text-anchor="middle" fill="' + (v > 0 ? "var(--tx)" : "var(--mut)") + '">' + r.short + '</text>';
    });
    var leg = YTAB === "a" ? '<div class="yr-legend"><span><i style="background:var(--ac)"></i>Daily</span><span><i style="background:#f59f00"></i>Monthly</span></div>' : '';
    $("yrchart").innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto" role="img" aria-label="Annual spending chart">' + bars + '</svg>' + leg;
  }

  /* 12-month list */
  var mh = Y.months.map(function (r) {
    var v = yrMetric(r), empty = r.cnt === 0 && v === 0;
    var tags = "";
    if (ext.hi && r.m === ext.hi.m && yrMetric(ext.hi) > 0) tags += '<span class="yr-tag hi">High</span>';
    else if (ext.lo && r.m === ext.lo.m) tags += '<span class="yr-tag lo">Low</span>';
    if (r.cnt > 0) tags += '<span class="yr-tag cnt">' + r.cnt + '</span>';
    var sub = empty ? "No records" : (YTAB === "a" ? ("D: " + pm(r.daily) + " · M: " + pm(r.pay)) : (YTAB === "d" ? ("Bud: " + pm(r.bud) + (r.dep ? " · +" + pm(r.dep) : "")) : (r.pCnt + " item" + (r.pCnt === 1 ? "" : "s"))));
    return '<button type="button" class="yr-mrow' + (empty ? " empty" : "") + '" data-ym="' + r.m + '"><span class="yr-mleft"><span class="yr-mname">' + r.name + '</span>' + tags + '</span><span class="yr-mright"><span class="yr-mtot">' + pm(v) + '</span><span class="yr-msub">' + sub + '</span></span></button>';
  }).join("");
  $("yrmonths").innerHTML = mh;

  /* Category breakdown */
  function catBlock(title, map, colFn, iconFn, total) {
    var keys = Object.keys(map).filter(function (k) { return map[k] > 0 }).sort(function (a, b) { return map[b] - map[a] });
    if (!keys.length) return '<div style="color:var(--mut);font-size:13px;margin:4px 0 8px">No ' + esc(title.toLowerCase()) + ' spending in ' + YR + '.</div>';
    return '<div style="font-size:11.5px;color:var(--mut);font-weight:600;margin:8px 0 6px">' + esc(title) + ' · ' + pm(total) + '</div>' + keys.map(function (k) {
      var val = map[k], pct = total ? val / total * 100 : 0;
      return '<div style="margin:10px 0"><div class="cat-head"><span><span style="color:' + colFn(k) + ';display:inline-flex;flex-shrink:0">' + (iconFn(k) || SVG["No category"]) + '</span> ' + esc(k) + '</span><b>' + Math.round(pct) + '%<span style="color:var(--mut);font-weight:500"> · ' + pm(val) + '</span></b></div><div style="height:10px;border-radius:5px;background:var(--ln);overflow:hidden"><i style="display:block;height:100%;width:' + pct + '%;background:' + colFn(k) + ';border-radius:5px"></i></div></div>';
    }).join("");
  }
  var ch = "";
  if (YTAB !== "p") ch += catBlock("Daily categories", Y.dCats, COL, function (k) { return ICON[k] || SVG["No category"] }, Y.totDaily);
  if (YTAB !== "d") ch += catBlock("Monthly categories", Y.pCats, function (k) { return PCOL[k] || "#868e96" }, function (k) { return ICONP[k] || SVG["Other"] }, Y.totPay);
  $("yrcats").innerHTML = ch;
}
if ($("yrprev")) {
  $("yrprev").onclick = function () { YR--; drawAnnual() };
  $("yrnext").onclick = function () { YR++; drawAnnual() };
  $("yrselect").onchange = function () { YR = parseInt(this.value, 10) || YR; drawAnnual() };
  $("yrseg").onclick = function (ev) { var btn = ev.target.closest("[data-yt]"); if (!btn) return; YTAB = btn.getAttribute("data-yt"); drawAnnual() };
  $("yrmonths").onclick = function (ev) {
    var row = ev.target.closest("[data-ym]"); if (!row) return;
    var mIdx = parseInt(row.getAttribute("data-ym"), 10);
    view = new Date(YR, mIdx, 1); render();
    try { $("mlabel").scrollIntoView({ behavior: "smooth", block: "center" }) } catch (e) { }
  };
  $("yrprint").onclick = function () {
    $("yrsec").style.display = "block"; drawAnnual();
    try { window.print() } catch (e) { yrMsg("Print is not available in this browser.") }
  };
  $("yrpdf").onclick = async function () {
    var Y = computeYear(YR), T = [], ext = yrExtreme(Y.months);
    var tot = YTAB === "d" ? Y.totDaily : (YTAB === "p" ? Y.totPay : Y.totAll);
    var avgA = ext.count ? r2(tot / ext.count) : 0;
    T.push({ t: "ANNUAL SUMMARY (" + YR + " - " + RNAME[YTAB] + ")", sec: 1, h: 28 });
    T.push({ boxes: [
      { l: "Total spent", v: pm(tot), col: "#9f1239" },
      { l: "Avg / active mo (" + ext.count + ")", v: pm(avgA), col: "#0b7a8f" },
      { l: ext.hi ? "Highest: " + ext.hi.short : "Highest month", v: ext.hi ? pm(yrMetric(ext.hi)) : "$0.00", col: "#e5484d" }
    ], h: 72 });
    if (YTAB !== "p") {
      T.push({ boxes: [
        { l: "Year daily budget", v: pm(Y.totBud), col: "#f59f00" },
        { l: "Deposits", v: pm(Y.totDep), col: "#12a36b" },
        { l: Y.netDaily < 0 ? "Year deficit" : "Year net result", v: pm(Y.netDaily), col: Y.netDaily < 0 ? "#e5484d" : "#12a36b" }
      ], h: 72 });
    }
    T.push({ t: "", h: 6 }, { t: "MONTHLY BREAKDOWN (12 MONTHS)", sec: 1, h: 28 }, { row: ["Month", "Daily", "Monthly", "Total"], hdr: 1, h: 22 });
    Y.months.forEach(function (r, i) { T.push({ row: [r.name, pm(r.daily), pm(r.pay), pm(r.total)], zebra: i % 2 === 1, h: 19 }) });
    T.push({ t: "", h: 8 });
    if (YTAB !== "p") {
      var dk = Object.keys(Y.dCats).sort(function (a, b) { return Y.dCats[b] - Y.dCats[a] });
      T.push({ t: "DAILY CATEGORIES", sec: 1, h: 28 });
      catBars(T, dk.map(function (k) { return { k: k, v: Y.dCats[k] } }), COL);
      T.push({ t: "", h: 8 });
    }
    if (YTAB !== "d") {
      var pk = Object.keys(Y.pCats).sort(function (a, b) { return Y.pCats[b] - Y.pCats[a] });
      T.push({ t: "MONTHLY CATEGORIES", sec: 1, h: 28 });
      catBars(T, pk.map(function (k) { return { k: k, v: Y.pCats[k] } }), function (k) { return PCOL[k] || "#868e96" });
    }
    var ok = await saveReport("Monthly_Expenses_Annual_" + YR + "_" + RFILE[YTAB] + ".pdf", makePdf(T, "Annual Report " + YR, RNAME[YTAB] + "  -  12 months summary"));
    if (ok) yrMsg("Annual PDF saved (" + YR + ").");
  };
  $("yrxl").onclick = async function () {
    var Y = computeYear(YR), fn = "Monthly_Expenses_Annual_" + YR + "_" + RFILE[YTAB];
    await loadXlsx();
    if (typeof XLSX === "undefined") {
      var csv = "\ufeffMonth,Daily Budget,Daily Spent,Deposits,Monthly Paid,Total Spent,Records\n" + Y.months.map(function (r) {
        return [r.name, r.bud, r.daily, r.dep, r.pay, r.total, r.cnt].join(",");
      }).join("\n");
      var okCsv = await saveFile(fn + ".csv", csv);
      if (okCsv) yrMsg("Annual CSV saved (" + YR + ").");
      return;
    }
    var A = function (a) { return XLSX.utils.aoa_to_sheet(a) };
    var w = XLSX.utils.book_new(), W = function (n, a) { XLSX.utils.book_append_sheet(w, A(a), n) };
    var ext = yrExtreme(Y.months);
    W("Year summary", [
      ["Year", YR], ["View", RNAME[YTAB]], ["Active months", ext.count],
      ["Total daily budget", Y.totBud], ["Total daily spent", Y.totDaily],
      ["Total deposits", Y.totDep], ["Total monthly paid", Y.totPay],
      ["All combined spent", Y.totAll], ["Year net (since start month)", Y.netDaily],
      ["Highest month", ext.hi ? ext.hi.name + " (" + pm(yrMetric(ext.hi)) + ")" : "—"],
      ["Lowest active month", ext.lo ? ext.lo.name + " (" + pm(yrMetric(ext.lo)) + ")" : "—"]
    ]);
    W("Monthly breakdown", [["Month", "Rate", "Days", "Daily Budget", "Daily Spent", "Deposits", "Monthly Paid", "Total Spent", "Records"]].concat(
      Y.months.map(function (r) { return [r.name, r.rate, r.days, r.bud, r.daily, r.dep, r.pay, r.total, r.cnt] })
    ));
    W("Daily categories", [["Category", "Spent"]].concat(Object.keys(Y.dCats).sort(function (a, b) { return Y.dCats[b] - Y.dCats[a] }).map(function (k) { return [k, Y.dCats[k]] })));
    W("Monthly categories", [["Category", "Paid"]].concat(Object.keys(Y.pCats).sort(function (a, b) { return Y.pCats[b] - Y.pCats[a] }).map(function (k) { return [k, Y.pCats[k]] })));
    var okXl = await saveFile(fn + ".xlsx", XLSX.write(w, { bookType: "xlsx", type: "array" }));
    if (okXl) yrMsg("Annual Excel saved (" + YR + ").");
  };
}
function fitNums() { Array.prototype.forEach.call(document.querySelectorAll(".yr-kv,.big,.tot-val,.sl b"), function (e) { e.style.fontSize = ""; var box = e.classList.contains("tot-val") ? e.parentNode.clientWidth * .55 : e.parentNode.clientWidth - 16; if (box <= 0) return; var fs = parseFloat(getComputedStyle(e).fontSize); while (fs > 8 && e.scrollWidth > Math.min(box, e.clientWidth || box)) e.style.fontSize = (fs -= .5) + "px" }) }
if (window.ResizeObserver) { var ro = new ResizeObserver(function () { requestAnimationFrame(fitNums) }); ["hero", "tbody", "yrkpis"].forEach(function (i) { ro.observe($(i)) }); new MutationObserver(function () { requestAnimationFrame(fitNums) }).observe(document.body, { subtree: true, childList: true, characterData: true }) }
drawP(); drawCats(); render();

/* Optional cloud sync: only active inside the Claude runtime; harmless elsewhere. */
(async function () {
  try {
    if (typeof claude === "undefined") { CL = "this device only"; sv(); return }
    var u = await claude.use("user"), d = await claude.use("db"); if (!u || !d) { CL = "not available"; sv(); return }
    var id = await u.id(); if (!id) { CL = "signed out"; sv(); return }
    CLOUD = d.collection("data/users/" + id).doc("budget"); var s = await CLOUD.get();
    if (s.exists && !DIRTY) {
      var r = JSON.parse(s.data().json);
      if (r && r.entries && (r.ver || 0) > (S.ver || 0)) { S = normalizeState(r); if (S.view) { view = new Date(parseInt(S.view.slice(0, 4), 10), parseInt(S.view.slice(5), 10) - 1, 1) } flushSave(true); render(); CL = "saved"; sv(); return }
    }
    CL = "connected"; sv(); push();
  } catch (e) { CL = "error"; sv() }
})();

document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "hidden") { clearTimeout(saveTimer); flushSave(true); if (DIRTY) push() }
  if (document.visibilityState === "visible" && !EDIT && $("date").value === autoDate) {
    var nd = iso(new Date()); if (nd.slice(0, 7) !== autoDate.slice(0, 7)) { view = new Date(); view.setDate(1); YR = view.getFullYear() } if ($("pdate").value === autoDate) $("pdate").value = nd; autoDate = nd; $("date").value = nd; render();
  }
});
window.addEventListener("pagehide", function () { clearTimeout(saveTimer); flushSave(true) });

/* Keep two open tabs/windows (desktop) in sync */
window.addEventListener("storage", function (ev) {
  if (ev.key !== KEY || !ev.newValue) return;
  try {
    var p = JSON.parse(ev.newValue);
    if (p && Array.isArray(p.entries) && (p.ver || 0) > (S.ver || 0)) { var v = S.view; S = normalizeState(p); S.view = v || S.view; render() }
  } catch (e) { }
});

/* Install button (Chrome/Edge/Android) */
var DEFERRED = null;
window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); DEFERRED = e; $("inst").style.display = "inline-flex" });
$("inst").onclick = function () { if (!DEFERRED) return; DEFERRED.prompt(); DEFERRED.userChoice.then(function () { DEFERRED = null; $("inst").style.display = "none" }) };
window.addEventListener("appinstalled", function () { $("inst").style.display = "none"; showToast("App installed") });

/* Offline support */
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () { }) });
}
window.APP_OK = true; /* read by guard.js */

["xpdf", "yrpdf"].forEach(function (id) { var b = document.createElement("button"); b.type = "button"; b.id = id + "img"; b.className = "lnk"; b.innerHTML = '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 16l-5-5L5 21"/></svg> Save as image'; b.style.cssText = "flex:1 1 130px;padding:12px"; b.onclick = function () { IMG = true; $(id).click() }; $(id).after(b) });

if ($("bk")) $("bk").parentNode.classList.add("bk-grid");
