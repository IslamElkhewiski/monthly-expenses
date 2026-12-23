"use strict";
/* "How to use" guide. Built only on first open, so it costs nothing while the app is in use. */
(function () {
  var box = null, open = document.getElementById("hbtn");
  var G = [
    ["البداية: كل يوم", [
      ['#etab [data-m="d"]', "المصاريف اليومية. اختارها لأي حاجة بتشتريها في يومك."],
      ["#bm", "صرفت فلوس؟ اختار Spend، اكتب المبلغ، واختار القسم."],
      ["#bp", "دخلت لك فلوس إضافية؟ اختار Deposit."],
      ["#add", "آخر خطوة: دوس Add عشان المبلغ يتحفظ."]]],
    ["المصاريف الشهرية", [
      ['#etab [data-m="p"]', "الإيجار والفواتير والحلاق. حسابها منفصل ومش بتتخصم من الرصيد النهائي."]]],
    ["مراجعة السجلات", [
      ["#prev", "تنقّل بين الشهور بالأسهم اللي فوق."],
      ["#ltog", "يفتح سجلات الشهر، وفيه خانة بحث."],
      ["Edit", "القلم: تعديل سجل يومي غلط."],
      ["Del", "السلة: مسح سجل. هيسألك قبل ما يمسح."]]],
    ["التقارير", [
      ["#xpdf", "تقرير للشهر تقراه أو تبعته. اختار الأول Daily أو Monthly أو الكل."],
      ["#xxl", "نفس التقرير كملف Excel."]]],
    ["حماية بياناتك (مهم)", [
      ["#bk", "نسخة نصية تحفظها في Notes. اعملها كل أسبوع."],
      ["#bjson", "نسخة كملف، احفظها في iCloud أو Drive."],
      ["#rs", "ترجّع البيانات من نص الـbackup."],
      ["#rjson", "ترجّع البيانات من ملف الـbackup."],
      ["#ur", "رجعت في كلامك بعد Reset أو Restore؟ ده بيرجّع اللي كان قبله."]]],
    ["الإعدادات", [
      ["#drsave", "تغيّر المبلغ اليومي، من الشهر المفتوح وطالع."],
      ["#smsave", "تأكيد أول شهر يبدأ منه الحساب."],
      ["#obsave", "رصيد أو عجز كان معاك قبل أول شهر."],
      ["#rmonth", "يمسح سجلات الشهر المفتوح (يومي وشهري) ويصفّر المترحّل."],
      ["#rcarry", "يصفّر المترحّل من اللي فات، وسجلاتك زي ما هي."],
      ["#rall", "يمسح كل حاجة. اعمل backup الأول."]]],
    ["التحديثات", [
      ["#vbtn", "يجيب آخر نسخة من GitHub. لونه بينوّر لما يبقى فيه تحديث."]]]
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
    box = el("dialog"); box.id = "help"; box.dir = "rtl"; box.lang = "ar";
    var head = el("div", "hhead"), x = el("button", "lnk", "✕ إغلاق");
    head.appendChild(el("b", "", "إزاي تستخدم التطبيق")); head.appendChild(x);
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
