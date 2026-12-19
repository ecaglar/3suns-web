/* The reference pages (sky calendars): show every <time datetime="...Z"> in UTC, as printed, or in the reader's own
   time zone. The choice is kept for the next page. Times stay UTC in the HTML for search engines and readers without
   JavaScript. */
(function () {
  "use strict";
  var KEY = "3suns.ref.tz";
  var sw = document.querySelector("[data-tz-switch]");
  var times = Array.prototype.slice.call(document.querySelectorAll("time[datetime$='Z']"));
  if (!sw || !times.length || !window.Intl) return;
  var zone = "";
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { zone = ""; }
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  times.forEach(function (t) { t.setAttribute("data-utc-text", t.textContent); });
  function local(t) {
    var d = new Date(t.getAttribute("datetime").replace("Z", ":00Z"));
    var parts = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: zone || undefined, year: "numeric", month: "numeric", day: "numeric",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).forEach(function (p) { parts[p.type] = p.value; });
    return Number(parts.day) + " " + MON[Number(parts.month) - 1] + (t.getAttribute("data-y") === "1" ? " " + parts.year : "") +
      " " + parts.hour + ":" + parts.minute;
  }
  var name = sw.querySelector("[data-tz-name]");
  var place = zone ? zone.split("/").pop().replace(/_/g, " ") : "";
  function apply(mode) {
    times.forEach(function (t) { t.textContent = mode === "local" ? local(t) : t.getAttribute("data-utc-text"); });
    sw.querySelectorAll("button[data-tz]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-tz") === mode)); });
    if (name) name.textContent = mode === "local" && place ? "(" + place + ")" : "";
    document.querySelectorAll("th").forEach(function (th) {
      if (/^When \((UTC|your time)\)$/.test(th.textContent)) th.textContent = mode === "local" ? "When (your time)" : "When (UTC)";
    });
  }
  sw.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-tz]");
    if (!b) return;
    var mode = b.getAttribute("data-tz");
    try { localStorage.setItem(KEY, mode); } catch (err) { /* private mode */ }
    apply(mode);
  });
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (err) { saved = null; }
  if (saved === "local") apply("local");
})();
