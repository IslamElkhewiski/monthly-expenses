"use strict";
(function () {
  var mine = self.BUILD || { n: 0, at: "" }, txt = document.getElementById("vtext"), btn = document.getElementById("vbtn");
  var latest = null, reloading = false;
  function ago(d) {
    var m = Math.floor((Date.now() - d) / 60000);
    if (m < 1) return "just now"; if (m < 60) return m + " min ago";
    var h = Math.floor(m / 60); if (h < 24) return h + " h ago";
    var n = Math.floor(h / 24); return n + (n === 1 ? " day ago" : " days ago");
  }
  function label(extra) {
    var d = new Date(mine.at);
    txt.textContent = mine.n ? "Version " + mine.n + " · " + d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " (" + ago(d) + ")" : "Local version";
    if (extra) { var s = document.createElement("small"); s.textContent = extra; txt.appendChild(s) }
  }
  function check() {
    return fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json() }).then(function (v) {
      latest = v; var newer = v.n > mine.n;
      btn.classList.toggle("new", newer);
      label(newer ? "New update available (" + ago(new Date(v.at)) + ")" : "Up to date");
      return newer;
    });
  }
  function done(m) { btn.disabled = false; btn.classList.remove("spin"); label(m) }
  btn.onclick = function () {
    btn.disabled = true; btn.classList.add("spin"); label("Checking...");
    check().then(function (newer) {
      if (!newer) return done("Up to date");
      label("Updating...");
      if (!navigator.serviceWorker) return location.reload();
      return navigator.serviceWorker.getRegistration().then(function (g) {
        if (!g) return location.reload();
        return g.update().then(function () { if (!g.installing && !g.waiting) return location.reload(); setTimeout(function () { done("Not ready yet. Try again in a few minutes.") }, 20000) });
      });
    }).catch(function () { done("Could not check. Are you online?") });
  };
  if (navigator.serviceWorker) {
    var had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (had && !reloading) { if (document.getElementById("amt").value || document.getElementById("pamt").value) label("Update ready. Save your entry, then close and reopen."); else { reloading = true; location.reload() } } had = true });
  }
  label(); check().catch(function () { label("Offline") });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") check().catch(function () { }) });
})();
