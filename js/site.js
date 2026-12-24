/* Search, next meeting, map, vote filters, property tax estimate. No libraries. */
(function () {
  var ROOT = document.currentScript.src.replace(/js\/site\.js.*$/, "");
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function url(p) { return ROOT + p.replace(/^\//, "") + (window.PREVIEW && /\/$/.test(p.split("#")[0]) ? "index.html" : ""); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }

  // Search
  var index;
  function load() { return index || (index = fetch(ROOT + "data/search.json").then(function (r) { if (!r.ok) throw 0; return r.json(); })); }
  function find(list, q) {
    var words = q.toLowerCase().split(/[^a-z0-9$.]+/).filter(function (w) { return w.length > 1; });
    if (!words.length) return [];
    return list.map(function (d) {
      var t = d.t.toLowerCase(), x = (d.t + " " + d.x).toLowerCase(), s = d.w || 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i], stem = w.length > 4 ? w.replace(/(ies|es|s|ing)$/, "") : w;
        if (x.indexOf(stem) < 0) return null;
        if (t.indexOf(stem) > -1) s += 10;
      }
      return { d: d, s: s };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s || (b.d.d || "").localeCompare(a.d.d || ""); }).map(function (r) { return r.d; });
  }
  $$("[data-search]").forEach(function (box) {
    var form = $("form", box), input = $("input", box), out = $(".hits", box), turn = 0;
    function run() {
      var q = input.value.trim(), my = ++turn;
      if (q.length < 2) { out.hidden = true; return; }
      load().then(function (list) {
        if (my !== turn) return;
        var hits = find(list, q); out.textContent = "";
        hits.slice(0, 12).forEach(function (h) { var a = el("a"); a.href = url(h.u); a.append(el("b", "", h.t), el("small", "", h.k)); out.append(a); });
        out.append(el("p", "note", hits.length ? (hits.length > 12 ? "Showing the top 12 of " + hits.length + ". Add a word to narrow it down." : hits.length + (hits.length === 1 ? " result" : " results")) : "Nothing found for “" + q + "”. Try one word, such as golf, water or police."));
        out.hidden = false;
      }).catch(function () { index = null; out.textContent = ""; out.append(el("p", "", "Search could not load. Check your connection and try again.")); out.hidden = false; });
    }
    input.addEventListener("input", run);
    form.addEventListener("submit", function (e) { e.preventDefault(); run(); });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape" && !out.hidden) { out.hidden = true; e.preventDefault(); } });
    document.addEventListener("click", function (e) { if (!box.parentNode.contains(e.target)) out.hidden = true; });
    $$("[data-q]", box.parentNode).forEach(function (b) { b.onclick = function () { input.value = b.dataset.q; input.focus(); run(); }; });
  });
  var dlg = $("#searchbox"), heroInput = $("#q");
  $$(".hd-search").forEach(function (a) { a.addEventListener("click", function (e) { if (!dlg || !dlg.showModal) return; e.preventDefault(); dlg.showModal(); $("input", dlg).focus(); }); });
  if (dlg) { $(".x", dlg).onclick = function () { dlg.close(); }; dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); }
  if (location.hash === "#search" && heroInput) heroInput.focus();
  document.addEventListener("click", function (e) { $$(".hd-menu[open]").forEach(function (m) { if (!m.contains(e.target)) m.open = false; }); });

  // Next meeting: first and third Tuesdays, 7 p.m. Rolls forward by itself.
  $$("[data-next]").forEach(function (n) {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth(), pick;
    for (var k = 0; k < 3 && !pick; k++) {
      var first = new Date(y, m + k, 1), off = (9 - first.getDay()) % 7;
      [1 + off, 15 + off].forEach(function (d) { var t = new Date(y, m + k, d, 21); if (!pick && t > now) pick = t; });
    }
    var planned = n.dataset.next.split("-"), p = new Date(planned[0], planned[1] - 1, planned[2], 21);
    var match = p > now; if (match) pick = p;
    $(".when", n).textContent = pick.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    var days = Math.round((new Date(pick.getFullYear(), pick.getMonth(), pick.getDate()) - new Date(y, m, now.getDate())) / 864e5);
    $("[data-days]", n).textContent = days === 0 ? "Today at 7 p.m." : days === 1 ? "Tomorrow at 7 p.m." : "In " + days + " days, at 7 p.m.";
    $$("[data-items]", n).forEach(function (x) { x.hidden = !match; });
    if (!match) $("[data-status]", n).textContent = "Based on the usual schedule. Check the city’s agenda to confirm.";
  });

  // Map
  $$(".map").forEach(function (m) {
    var img = $("img", m), pins = $$(".pin", m), R = 1968 / 2100, W, cx = +m.dataset.x, cy = +m.dataset.y, z = +m.dataset.z;
    function draw() {
      var w = m.clientWidth, h = m.clientHeight; W = Math.max(w, h / R, z);
      cx = Math.min(1 - w / 2 / W, Math.max(w / 2 / W, cx)); cy = Math.min(1 - h / 2 / (W * R), Math.max(h / 2 / (W * R), cy));
      var ox = w / 2 - cx * W, oy = h / 2 - cy * W * R;
      img.style.width = W + "px"; img.style.transform = "translate(" + ox + "px," + oy + "px)";
      pins.forEach(function (p) { p.style.left = ox + p.dataset.x * W + "px"; p.style.top = oy + p.dataset.y * W * R + "px";
        var t = p.lastElementChild, px = ox + p.dataset.x * W, half = t.offsetWidth / 2 + 6; t.style.marginLeft = (px > 0 && px < w ? Math.max(0, half - px) - Math.max(0, px + half - w) : 0) + "px"; });
    }
    new ResizeObserver(draw).observe(m); draw();
    if (!m.classList.contains("live")) return;
    function zoom(f) { z = Math.min(3400, Math.max(W * f, m.clientWidth)); draw(); }
    $$(".zoom button", m).forEach(function (b, i) { b.onclick = function () { zoom(i ? 1 / 1.5 : 1.5); }; });
    var pts = {}, moved = 0, gap = 0;
    m.addEventListener("pointerdown", function (e) { if (e.target.closest(".zoom")) return; pts[e.pointerId] = [e.clientX, e.clientY]; moved = 0; gap = 0; });
    window.addEventListener("pointermove", function (e) {
      var p = pts[e.pointerId]; if (!p) return; var ids = Object.keys(pts);
      if (ids.length === 1) { var dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); cx -= dx / W; cy -= dy / (W * R); }
      pts[e.pointerId] = [e.clientX, e.clientY];
      if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(g / gap); gap = g; moved = 99; }
      draw();
    });
    ["pointerup", "pointercancel"].forEach(function (t) { window.addEventListener(t, function (e) { delete pts[e.pointerId]; gap = 0; }); });
    m.addEventListener("click", function (e) { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);
    m.addEventListener("dragstart", function (e) { e.preventDefault(); });
  });

  // Vote filters
  var vq = $("#v-q");
  if (vq) {
    var rows = $$("#v-list .vt"), topic = $("#v-topic"), res = $("#v-res"), yr = $("#v-year");
    var filter = function () {
      var q = vq.value.toLowerCase().trim(), n = 0;
      rows.forEach(function (r) { var ok = (!q || r.textContent.toLowerCase().indexOf(q) > -1) && (!yr.value || r.dataset.y === yr.value) && (!topic.value || r.dataset.topic === topic.value) && (!res.value || r.dataset.res.split(" ").indexOf(res.value) > -1); r.hidden = !ok; if (ok) n++; });
      $("#v-count").textContent = n === rows.length ? "Showing all " + n + " entries." : n ? "Showing " + n + " of " + rows.length + " entries." : "No entries match. Try a different word or topic.";
    };
    [vq, topic, res, yr].forEach(function (x) { x.addEventListener("input", filter); });
    var want = new URLSearchParams(location.search).get("topic"); if (want) topic.value = [].some.call(topic.options, function (o) { return o.value === want; }) ? want : "";
    filter();
  }

  // Property tax estimate
  $$("[data-tax]").forEach(function (t) {
    var text = $("input[type=text]", t), range = $("input[type=range]", t), now = +t.dataset.tax, was = +t.dataset.was;
    function money(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
    function show(v) { var a = v * 0.19 / 100; $("output", t).textContent = money(a * now); $("[data-diff]", t).textContent = "That is " + money(a * now - a * was) + " more than last year’s rate would have been on the same home."; }
    text.addEventListener("input", function () { var v = Math.min(5e6, +text.value.replace(/[^0-9]/g, "")); text.value = v ? v.toLocaleString("en-US") : ""; range.value = v; show(v); });
    range.addEventListener("input", function () { text.value = (+range.value).toLocaleString("en-US"); show(+range.value); });
    show(+range.value);
  });

  // Sales tax receipt
  $$("[data-rc]").forEach(function (r) {
    var box = $("#spend"), rows = $$("li", r);
    function show(v) {
      var total = Math.round(v * 3), raw = rows.map(function (l) { return v * l.dataset.n / 16; }), c = raw.map(Math.floor), left = total - c.reduce(function (a, b) { return a + b; }, 0);
      raw.map(function (x, i) { return [x - c[i], i]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, Math.max(0, left)).forEach(function (o) { c[o[1]]++; });
      function money(n) { return "$" + (n / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
      rows.forEach(function (l, i) { $("strong", l).textContent = money(c[i]); }); $("output", r).textContent = money(total);
    }
    box.addEventListener("input", function () { show(Math.min(1e6, parseFloat(box.value.replace(/[^0-9.]/g, "")) || 0)); });
    $$("[data-spend]").forEach(function (b) { b.onclick = function () { box.value = b.dataset.spend; show(+b.dataset.spend); }; });
  });

  // Project timeline: keep the "today" line on today
  $$(".gt[data-t0]").forEach(function (g) { var a = +g.dataset.t0, z = +g.dataset.t1; g.style.setProperty("--now", Math.min(100, Math.max(0, 100 * (Date.now() - a) / (z - a))).toFixed(2)); });

  // Photo strip: moves by itself until someone touches it, pauses it or prefers less motion
  $$("[data-pics]").forEach(function (box) {
    var s = $(".pics-s", box), play = $("[data-play]", box), figs = $$("figure", s), on = false, over = false, seen = false;
    var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function go(d) {
      var pos = figs.map(function (f) { return f.offsetLeft - figs[0].offsetLeft; }), max = s.scrollWidth - s.clientWidth, x = s.scrollLeft, to;
      if (d > 0) to = x >= max - 4 ? 0 : Math.min(max, pos.filter(function (p) { return p > x + 8; })[0] || max);
      else to = x <= 4 ? max : pos.filter(function (p) { return p < x - 8; }).pop() || 0;
      s.scrollTo({ left: to, behavior: calm ? "auto" : "smooth" });
    }
    function set(v) { on = v; play.textContent = v ? "Pause" : "Play"; }
    $("[data-back]", box).onclick = function () { set(false); go(-1); };
    $("[data-fwd]", box).onclick = function () { set(false); go(1); };
    play.onclick = function () { set(!on); if (on) go(1); };
    ["pointerdown", "wheel", "keydown"].forEach(function (t) { s.addEventListener(t, function (e) { if (t !== "wheel" || Math.abs(e.deltaX) > Math.abs(e.deltaY)) set(false); }, { passive: true }); });
    s.addEventListener("mouseenter", function () { over = true; }); s.addEventListener("mouseleave", function () { over = false; });
    if (window.IntersectionObserver) new IntersectionObserver(function (r) { seen = r[r.length - 1].isIntersecting; }, { threshold: .4 }).observe(s);
    $$("img", s).forEach(function (i) { // try a photo again if it didn't load
      var src = i.getAttribute("src").split("?")[0], n = 0, wait = false;
      function again() { if (wait || n > 2) return; wait = true; n++; setTimeout(function () { wait = false; i.loading = "eager"; i.src = src + "?r=" + n; }, 1500 * n); }
      i.addEventListener("error", again); if (i.complete && !i.naturalWidth && i.currentSrc) again();
    });
    play.hidden = false; set(!calm);
    setInterval(function () { if (on && !over && seen && !document.hidden) go(1); }, 3500);
  });

  // Phone page: show the visitor's own phone first and offer a button where the browser allows it
  if ($("[data-os]")) {
    var ua = navigator.userAgent, os = /android/i.test(ua) ? "android" : /iphone|ipad|ipod/i.test(ua) ? "ios" : "", ask;
    if (os === "android") { var a = $('[data-os="android"]'); a.parentNode.insertBefore(a, a.parentNode.firstChild); }
    if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) $("[data-installed]").hidden = false;
    else if (/FBAN|FBAV|FB_IAB|Instagram/i.test(ua)) $("[data-inapp]").hidden = false;
    addEventListener("beforeinstallprompt", function (e) { if (!os) return; e.preventDefault(); ask = e; $("[data-install]").hidden = false; });
    $("[data-install]").onclick = function () { if (ask) { ask.prompt(); ask = null; this.hidden = true; } };
  }

  $$("[data-copy]").forEach(function (b) { b.onclick = function () { navigator.clipboard.writeText(b.dataset.copy).then(function () { b.textContent = "Link copied"; }, function () { b.textContent = b.dataset.copy; }); }; });
})();
