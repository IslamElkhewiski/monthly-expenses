"use strict";
/*! (c) 2026 Black Stone. All rights reserved. */
/* "How to use" guide. Built only on first open, so it costs nothing while the app is in use. */
(function () {
  var box = null, open = document.getElementById("hbtn");
  var G = [
    ["The simple idea", [
      ["#add", "Each month you get 13 $ (your daily amount) for every day. Spend takes money out. Deposit puts money in. Whatever is left, or short, moves to the next month by itself."],
      ["#bm", "Example: January = 31 × $13 = $403. Spend $50 and you have $353."]]],
    ["What is new", [
      ["#bc", "Carry-in: for an old amount with no details. Tap it, type the number, choose Debt or Surplus, then Add. A $100 debt turns $403 into $303 and shows as Previous debt inside Spent this month. Check From last month first, so the same debt is not counted twice."],
      ["#ypdf", "Yearly PDF: every month of the year, the totals by category, and previous debt."],
      ["#yxl", "The same yearly totals in Excel."],
      ["#add", "A note typed in Arabic is translated to English when you tap Add. This needs internet for words the app does not know."]]],
    ["Start here: every day", [
      ['#etab [data-m="d"]', "For anything you buy during the day."],
      ["#bm", "You paid for something: tap Spend, type the amount, pick a category."],
      ["#bp", "Extra money came in: tap Deposit."],
      ["#bc", "Debt or surplus from before. Debt counts with daily spending and shows as Previous debt. Surplus adds to your balance."],
      ["#add", "Last step: tap Add to save it."]]],
    ["Monthly payments", [
      ['#etab [data-m="p"]', "Rent, bills, barber. Tracked separately and not taken from the final total."]]],
    ["Check your records", [
      ["#prev", "Use the top arrows to move between months."],
      ["#ltog", "Opens this month’s records, with a search box."],
      ["Edit", "Pencil: fix a wrong daily record."],
      ["Del", "Trash: delete a record. It asks you first."]]],
    ["Reports", [
      ["#xpdf", "A monthly report to read or send. First choose All together, Daily or Monthly."],
      ["#xxl", "The same report as an Excel file."],
      ["#ypdf", "The whole year: every month, every category and the totals."],
      ["#yxl", "The yearly report in Excel."]]],
    ["Protect your data (important)", [
      ["#bk", "A text copy to keep in Notes. Do it every week."],
      ["#bjson", "A file copy. Keep it in iCloud or Drive."],
      ["#rs", "Bring your data back from the backup text."],
      ["#rjson", "Bring your data back from the backup file."],
      ["#ur", "Changed your mind after a Reset or Restore? This undoes it."]]],
    ["Settings", [
      ["#drsave", "Change the daily amount, from the open month onward."],
      ["#smsave", "Confirm the first month the calculation starts from."],
      ["#obsave", "Money you had, or owed, before the first month."],
      ["#rmonth", "Deletes the open month (daily and monthly) and zeros the carry-over."],
      ["#rcarry", "Zeros the carry-over. Your records stay."],
      ["#rall", "Deletes everything. Back up first."]]],
    ["Updates", [
      ["#bc", "Do not add a debt that is already carried over from last month, or it is counted twice."],
      ["#vbtn", "Gets the latest version from GitHub. It lights up when an update is ready."]]]
  ];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e }
  function copy(key) { /* a picture of the real button, so it always looks the same as in the app */
    var src = key.charAt(0) === "#" ? document.querySelector(key) : null, c;
    if (src) { c = src.cloneNode(true); c.removeAttribute("id"); c.removeAttribute("style"); c.classList.remove("spin", "new"); if (key === "#bm") c.className = "on m"; if (key === "#bp") c.className = "on p" }
    else { c = el("button", "lnk"); c.innerHTML = SVG[key] }
    c.tabIndex = -1; c.setAttribute("aria-hidden", "true");
    var w = el("div", src && src.parentNode.classList.contains("seg") ? "hpic seg" : "hpic"); w.appendChild(c); return w;
  }
  function build() {
    box = el("dialog"); box.id = "help"; box.dir = "ltr"; box.lang = "en";
    var head = el("div", "hhead"), x = el("button", "lnk", "✕ Close");
    head.appendChild(el("b", "", "How to use")); head.appendChild(x);
    x.onclick = function () { box.close() }; box.appendChild(head);
    G.forEach(function (g, i) {
      var d = el("details"); d.open = i === 0; d.appendChild(el("summary", "", g[0]));
      g[1].forEach(function (it) { var r = el("div", "hrow"); r.appendChild(copy(it[0])); r.appendChild(el("p", "", it[1])); d.appendChild(r) });
      box.appendChild(d);
    });
    document.body.appendChild(box);
  }
  open.onclick = function () { if (!box) build(); box.showModal(); box.scrollTop = 0 };
})();

/* Collapsible cards. If this code never runs, every section added here simply stays visible. */
(function () {
  [["ltog", "rbody", "rec", "Records"], ["ttog", "tsec", "tot", "Month totals"], ["ctog", "csec", "stat", "Statistics"],
   ["rptog", "rpsec", "rep", "Reports"], ["stog", "sbody", "set", "Settings"], ["htog", "hbody", "log", "History log"]].forEach(function (f) {
    var btn = document.getElementById(f[0]), body = document.getElementById(f[1]);
    if (!btn || !body) return;
    var card = btn.closest(".card"), head = btn.parentNode, own = !btn.onclick;
    function sync() { var open = body.style.display !== "none"; card.classList.toggle("open", open); btn.setAttribute("aria-expanded", open) }
    card.classList.add("fold", "f-" + f[2]); head.classList.add("fhead");
    btn.type = "button"; btn.setAttribute("aria-label", f[3]); btn.setAttribute("aria-controls", f[1]);
    if (own) { body.style.display = "none"; btn.onclick = function () { body.style.display = body.style.display === "none" ? "block" : "none" } }
    head.addEventListener("click", function (ev) { if (!btn.contains(ev.target)) btn.click() });
    /* app.js also opens sections by itself, so follow the real state */
    new MutationObserver(sync).observe(body, { attributes: true, attributeFilter: ["style"] });
    sync();
  });
  /* A save message must never stay hidden inside a closed card */
  var msg = document.getElementById("xmsg"), box = document.getElementById("rpsec");
  if (msg && box) new MutationObserver(function () { if (msg.style.display !== "none") box.style.display = "block" }).observe(msg, { attributes: true, childList: true });
})();
