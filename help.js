"use strict";
/*! (c) 2026 Black Stone. All rights reserved. */
/* "How to use" guide. Built only on first open, so it costs nothing while the app is in use. */
(function () {
  var box = null, open = document.getElementById("hbtn");
  var G = [
    ["Start here: every day", [
      ['#etab [data-m="d"]', "For anything you buy during the day."],
      ["#bm", "You paid for something: tap Spend, type the amount, pick a category."],
      ["#bp", "Extra money came in: tap Deposit."],
      ["#add", "Last step: tap Add to save it."]]],
    ["Monthly payments", [
      ['#etab [data-m="p"]', "Rent, bills, barber. Tracked separately and not taken from the final total."],
      ["Edit", "Edit a monthly payment: tap ✎ next to it, change it, then Save changes."]]],
    ["Check your records", [
      ["#prev", "Use the top arrows to move between months."],
      ["#ltog", "Opens this month’s records, with a search box."],
      ["Edit", "Pencil: fix a wrong daily record."],
      ["Del", "Trash: delete a record. It asks you first."]]],
    ["Category limits", [
      ["#ttog", "In Month totals, type a limit for each category. The bar turns red when you pass it. Limits are kept in Backup file only."]]],
    ["Reports", [
      ["#xpdf", "A monthly report to read or send. First choose All together, Daily or Monthly."],
      ["#xpdfimg", "The monthly report as one tall picture."],
      ["#xxl", "The same report as an Excel file."],
      ["#yrpdf", "A full 12-month Annual report as PDF (also available as Excel or Print)."],
      ["#yrpdfimg", "The Annual report as a picture."]]],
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
  var AR_T = {"Start here: every day": "ابدأ من هنا: كل يوم", "For anything you buy during the day.": "لأي حاجة بتشتريها خلال اليوم.", "You paid for something: tap Spend, type the amount, pick a category.": "دفعت في حاجة: دوس Spend واكتب المبلغ واختار التصنيف.", "Extra money came in: tap Deposit.": "جالك فلوس زيادة: دوس Deposit.", "Last step: tap Add to save it.": "آخر خطوة: دوس Add عشان تحفظ.", "Monthly payments": "المصروفات الشهرية", "Rent, bills, barber. Tracked separately and not taken from the final total.": "الإيجار والفواتير والحلاق. بتتحسب لوحدها ومش بتتخصم من الإجمالي النهائي.", "Edit a monthly payment: tap ✎ next to it, change it, then Save changes.": "تعديل مصروف شهري: دوس ✎ جنبه وعدّل وبعدين Save changes.", "Check your records": "مراجعة السجلات", "Use the top arrows to move between months.": "استخدم الأسهم اللي فوق للتنقل بين الشهور. التطبيق بيفتح على الشهر الحالي.", "Opens this month’s records, with a search box.": "بيفتح سجلات الشهر، وفيه خانة بحث.", "Pencil: fix a wrong daily record.": "القلم: تصليح سجل يومي غلط.", "Trash: delete a record. It asks you first.": "السلة: مسح سجل، وبيسألك الأول.", "Category limits": "حدود التصنيفات", "In Month totals, type a limit for each category. The bar turns red when you pass it. Limits are kept in Backup file only.": "في Month totals اكتب حد لكل تصنيف. الشريط بيبقى أحمر لما تعدّيه. الحدود بتتحفظ في Backup file بس.", "Reports": "التقارير", "A monthly report to read or send. First choose All together, Daily or Monthly.": "تقرير شهري للقراءة أو الإرسال. اختار الأول All together أو Daily أو Monthly.", "The monthly report as one tall picture.": "التقرير الشهري كصورة طويلة واحدة.", "The same report as an Excel file.": "نفس التقرير كملف Excel.", "A full 12-month Annual report as PDF (also available as Excel or Print).": "تقرير سنوي كامل PDF، ومتاح كمان Excel أو Print.", "The Annual report as a picture.": "التقرير السنوي كصورة.", "Protect your data (important)": "حماية بياناتك (مهم)", "A text copy to keep in Notes. Do it every week.": "نسخة نصية تحفظها في Notes. اعملها كل أسبوع.", "A file copy. Keep it in iCloud or Drive.": "نسخة ملف. احفظها في iCloud أو Drive.", "Bring your data back from the backup text.": "استرجاع البيانات من النسخة النصية.", "Bring your data back from the backup file.": "استرجاع البيانات من ملف النسخة.", "Changed your mind after a Reset or Restore? This undoes it.": "غيرت رأيك بعد Reset أو Restore؟ ده بيرجعها. بيختفي أول ما تعمل تغيير جديد.", "Settings": "الإعدادات", "Change the daily amount, from the open month onward.": "تغيير المبلغ اليومي من الشهر المفتوح وبعده.", "Confirm the first month the calculation starts from.": "تأكيد أول شهر يبدأ منه الحساب.", "Money you had, or owed, before the first month.": "فلوس كانت معاك أو عليك قبل أول شهر.", "Deletes the open month (daily and monthly) and zeros the carry-over.": "بيمسح الشهر المفتوح (يومي وشهري) ويصفّر المرحّل.", "Zeros the carry-over. Your records stay.": "بيصفّر المرحّل والسجلات بتفضل.", "Deletes everything. Back up first.": "بيمسح كل حاجة. اعمل نسخة الأول.", "Updates": "التحديثات", "Gets the latest version from GitHub. It lights up when an update is ready.": "بيجيب آخر إصدار من GitHub. بينوّر لما يكون فيه تحديث.", "How to use": "طريقة الاستخدام", "✕ Close": "✕ قفل"}, lang = "en";
  function tr(t) { return lang === "ar" ? AR_T[t] || t : t }
  /* the guide is drawn on canvas pages so Arabic letters join and read right to left */
  async function pdf() {
    var pages = [], g, y, rtl = lang === "ar", x = rtl ? 1124 : 100;
    function page() { var c = document.createElement("canvas"); c.width = 1224; c.height = 1584; g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 1224, 1584); g.direction = rtl ? "rtl" : "ltr"; g.textAlign = rtl ? "right" : "left"; pages.push(c); y = 110 }
    function text(t, size, bold, color) {
      g.font = (bold ? "bold " : "") + size + "px Helvetica, Arial, sans-serif"; g.fillStyle = color;
      var line = "", out = []; t.split(" ").forEach(function (w) { var n = line ? line + " " + w : w; if (line && g.measureText(n).width > 1024) { out.push(line); line = w } else line = n }); out.push(line);
      out.forEach(function (l) { g.fillText(l, x, y); y += size * 1.5 });
    }
    page(); text(tr("How to use") + " - Monthly Expenses", 44, true, "#1a1424"); y += 10;
    G.forEach(function (gr) {
      if (y > 1360) page(); y += 22; text(tr(gr[0]), 32, true, "#9f1239");
      gr[1].forEach(function (it) {
        if (y > 1420) page();
        var src = it[0].charAt(0) === "#" ? document.querySelector(it[0]) : null;
        var name = (src && src.textContent.replace(/[▼▲]/g, "").trim()) || { Edit: "✎", Del: "🗑", "#prev": "‹ ›", "#ltog": "Records", "#ttog": "Month totals", "#vbtn": "↻" }[it[0]] || "•";
        if (it[0] === "#ltog") name = "Records"; if (it[0] === "#ttog") name = "Month totals";
        text(name, 24, true, "#1a1424"); text(tr(it[1]), 24, false, "#44404f"); y += 12;
      });
    });
    await saveFile("How_to_use_" + lang.toUpperCase() + ".pdf", imagePdf(pages));
  }
  function build() {
    box = el("dialog"); box.id = "help"; box.dir = lang === "ar" ? "rtl" : "ltr"; box.lang = lang;
    var head = el("div", "hhead"), x = el("button", "lnk", tr("✕ Close"));
    head.appendChild(el("b", "", tr("How to use"))); head.appendChild(x);
    x.onclick = function () { box.close() }; box.appendChild(head);
    var bar = el("div"); bar.style.cssText = "display:flex;gap:8px;margin:10px 0";
    var l = el("button", "lnk", lang === "en" ? "العربية" : "English"), p = el("button", "lnk", lang === "en" ? "Save as PDF" : "حفظ PDF");
    l.style.cssText = p.style.cssText = "flex:1;padding:12px";
    l.onclick = function () { lang = lang === "en" ? "ar" : "en"; box.close(); box.remove(); build(); box.showModal() };
    p.onclick = function () { pdf(); box.close() };
    bar.appendChild(l); bar.appendChild(p); box.appendChild(bar);
    G.forEach(function (g, i) {
      var d = el("details"); d.open = i === 0; d.appendChild(el("summary", "", tr(g[0])));
      g[1].forEach(function (it) { var r = el("div", "hrow"); r.appendChild(copy(it[0])); r.appendChild(el("p", "", tr(it[1]))); d.appendChild(r) });
      box.appendChild(d);
    });
    document.body.appendChild(box);
  }
  open.onclick = function () { if (!box) build(); box.showModal(); box.scrollTop = 0 };
})();

/* Collapsible cards. If this code never runs, every section added here simply stays visible. */
(function () {
  [["ltog", "rbody", "rec", "Records"], ["ttog", "tsec", "tot", "Month totals"], ["ctog", "csec", "stat", "Statistics"],
   ["rptog", "rpsec", "rep", "Reports"], ["yrtog", "yrsec", "yr", "Annual report"], ["stog", "sbody", "set", "Settings"], ["htog", "hbody", "log", "History log"]].forEach(function (f) {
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
  var ymsg = document.getElementById("yrmsg"), ybox = document.getElementById("yrsec");
  if (ymsg && ybox) new MutationObserver(function () { if (ymsg.style.display !== "none") ybox.style.display = "block" }).observe(ymsg, { attributes: true, childList: true });
})();
