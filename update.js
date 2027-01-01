"use strict";
/*! (c) 2026 Black Stone. All rights reserved. */
(function () {
  var mine = self.BUILD || { n: 0, at: "" }, txt = document.getElementById("vtext"), btn = document.getElementById("vbtn");
  var latest = null, reloading = false;
  var bar = document.getElementById("vbar"), checked = null;
  function put(id, t) { document.getElementById(id).textContent = t }
  function time(d) { return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) }
  function show(state, kind, note) {
    var d = mine.at ? new Date(mine.at) : null;
    var full = d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + " · " + time(d) : "";
    bar.setAttribute("data-s", kind || "ok");
    put("vstate", state);
    put("vmon", d ? d.toLocaleDateString("en-US", { month: "short" }).toUpperCase() : "DEV");
    put("vday", d ? d.getDate() : "–");
    put("vwhen", "Version " + (mine.v || "0.1.1"));
    put("vsub", (note ? note + " · " : "") + (d ? "Updated " + full : "Not published"));
    txt.title = checked ? "Checked " + time(checked) : "";
  }
  function check() {
    return fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json() }).then(function (v) {
      latest = v; checked = new Date(); var newer = v.n > mine.n;
      btn.classList.toggle("new", newer);
      show(newer ? "Update ready" : "Up to date", newer ? "new" : "ok", newer ? "Tap the button to update" : "");
      return newer;
    });
  }
  function done(state, kind, note) { btn.disabled = false; btn.classList.remove("spin"); show(state, kind, note) }
  btn.onclick = function () {
    btn.disabled = true; btn.classList.add("spin"); show("Checking...");
    check().then(function (newer) {
      if (!newer) return done("Up to date");
      show("Updating...", "new");
      if (!navigator.serviceWorker) return location.reload();
      return navigator.serviceWorker.getRegistration().then(function (g) {
        if (!g) return location.reload();
        return g.update().then(function () { if (!g.installing && !g.waiting) return location.reload(); setTimeout(function () { done("Not ready yet", "new", "Try again in a few minutes") }, 20000) });
      });
    }).catch(function () { done("Could not check", "off", "Are you online?") });
  };
  if (navigator.serviceWorker) {
    var had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (had && !reloading) { if (document.getElementById("amt").value || document.getElementById("pamt").value) show("Update ready", "new", "Save entry, then reopen"); else { reloading = true; location.reload() } } had = true });
  }
  show("Checking..."); check().catch(function () { show("Offline", "off") });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") check().catch(function () { }) });
})();
