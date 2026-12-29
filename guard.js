"use strict";
/*! (c) 2026 Black Stone. All rights reserved. */
/* Runs before app.js, so it still works if app.js is broken. It protects data and repairs the app files; it cannot rewrite code. */
(function () {
  /* Each published copy (folder) keeps its own data. The old shared data is copied once and left untouched. */
  var OLD = "budget_tracker_v1", KEY = OLD + ":" + location.pathname.replace(/[^/]*$/, "");
  try { if (localStorage.getItem(KEY) === null) ["_good", "_prev", ""].forEach(function (s) { var v = localStorage.getItem(OLD + s); if (v !== null) localStorage.setItem(KEY + s, v) }) } catch (e) { }
  window.STORE_KEY = KEY;
  var GOOD = KEY + "_good", ERR = KEY + "_errors", booted = false;
  function get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }
  function set(k, v) { try { localStorage.setItem(k, v) } catch (e) { } }
  function valid(t) { try { return Array.isArray(JSON.parse(t).entries) } catch (e) { return false } }
  function note(m) {
    var a = []; try { a = JSON.parse(get(ERR)) || [] } catch (e) { }
    a.unshift({ at: new Date().toISOString(), m: String(m).slice(0, 300) }); set(ERR, JSON.stringify(a.slice(0, 20)));
  }
  function say(m) { var b = document.getElementById("errBanner"); if (b) { b.style.display = "block"; b.textContent = m } }

  /* 1. Damaged data: keep a copy of it, then bring back the last good one. */
  var raw = get(KEY), restored = false;
  if (raw !== null && !valid(raw)) {
    set(KEY + "_corrupt", raw); note("Saved data was damaged");
    if (valid(get(GOOD))) { set(KEY, get(GOOD)); restored = true }
  }
  function snapshot() { var t = get(KEY); if (booted && t && valid(t)) set(GOOD, t) }

  setInterval(snapshot, 60000);

  window.addEventListener("error", function (e) { note((e.message || "Error") + " @" + (e.lineno || "?")) });
  window.addEventListener("unhandledrejection", function (e) { note(e.reason) });

  /* 2. App did not start: download the files again, once, and only when online. */
  window.addEventListener("load", function () {
    booted = window.APP_OK === true;
    if (booted) {
      try { sessionStorage.removeItem("repaired") } catch (e) { }
      snapshot(); if (restored) say("Damaged data was found and the last good copy was restored. Please check your records.");
      return;
    }
    try { if (sessionStorage.getItem("repaired")) { say("The app could not start. Your data was not deleted."); return } sessionStorage.setItem("repaired", "1") } catch (e) { return }
    fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw 0;
      var jobs = [];
      if (self.caches) jobs.push(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf("monthly-expenses-" + new URL("./", location.href).href + "|") === 0 }).map(function (n) { return caches.delete(n) })) }));
      if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistration().then(function (g) { return g && g.unregister() }));
      return Promise.all(jobs).then(function () { location.reload() });
    }).catch(function () { say("The app could not start and there is no connection. Your data was not deleted.") });
  });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") snapshot() });
})();
