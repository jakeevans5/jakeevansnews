(function () {
  var T = window.TRACKER, $ = function (id) { return document.getElementById(id); };
  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function day(d) { var p = d.split("-"); return MON[p[1] - 1] + " " + (+p[2]) + ", " + p[0]; }
  function src(d) { var m = T.meetings[d]; return m[2] || "https://ecode360.com/NE3370/document/" + m[1] + ".pdf"; }
  function money(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function link(d) { var m = T.meetings[d]; return m[1] || m[2] ? '<a href="' + src(d) + '" target="_blank" rel="noopener">' + day(d) + ' ' + (m[3] || 'minutes') + '</a>' : '<strong>' + day(d) + ' recording, unofficial</strong>'; }
  function opts(sel, list) { sel.innerHTML += list.map(function (x) { return "<option>" + esc(x) + "</option>"; }).join(""); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }).sort(); }

  // Projects
  opts($("p-topic"), uniq(T.projects.map(function (p) { return p[2]; })));
  function projects() {
    var t = $("p-topic").value;
    $("p-list").innerHTML = T.projects.filter(function (p) { return !t || p[2] === t; }).map(function (p) {
      var last = p[5][p[5].length - 1][0];
      return '<article class="trk-card" id="proj-' + T.projects.indexOf(p) + '" tabindex="-1"><div class="trk-row"><span class="trk-topic">' + p[2] + '</span><span class="trk-stage">' + p[1] + '</span></div><h3>' + esc(p[0]) + '</h3>' +
        (p[3] ? '<p class="trk-amt">' + p[3] + '</p>' : '') + '<p class="trk-note">' + esc(p[4]) + '</p>' + (p[6] ? '<p class="trk-note"><strong>In the FY2027 budget:</strong> ' + esc(p[6]) + '</p>' : '') + '<p class="trk-note">Last council action or report: ' + day(last) + '</p>' +
        '<details><summary>Timeline and sources</summary><ol>' + p[5].map(function (e) { return '<li>' + esc(e[1]) + ' ' + link(e[0]) + '</li>'; }).join("") + '</ol></details></article>';
    }).join("");
  }

  // Timeline: one row per project, one mark per council action
  var T0 = Date.UTC(2026, 3, 1), T1 = Date.UTC(2026, 10, 1);
  T.projects.forEach(function (p) { p[5].forEach(function (e) { var q = e[0].split("-"); T1 = Math.max(T1, Date.UTC(+q[0], +q[1], 1)); }); });
  function pct(ms) { return (100 * (ms - T0) / (T1 - T0)).toFixed(2); }
  function at(d) { var q = d.split("-"); return pct(Date.UTC(q[0], q[1] - 1, q[2])); }
  function timeline() {
    var t = $("p-topic").value, months = "", lines = "", m = new Date(T0);
    while (+m < T1) {
      months += '<span style="left:' + pct(+m) + '%">' + MON[m.getUTCMonth()] + '</span>';
      lines += '<i style="left:' + pct(+m) + '%"></i>';
      m.setUTCMonth(m.getUTCMonth() + 1);
    }
    $("p-gantt").innerHTML = '<div class="gt-row gt-head"><span></span><div class="gt-track">' + months + '</div></div>' + T.projects.map(function (p, i) {
      if (t && p[2] !== t) return "";
      var a = at(p[5][0][0]), b = at(p[5][p[5].length - 1][0]);
      return '<div class="gt-row"><button type="button" data-p="' + i + '">' + esc(p[0]) + '<small>' + p[1] + '</small></button><div class="gt-track" role="img" aria-label="' +
        esc(p[5].map(function (e) { return day(e[0]) + ": " + e[1]; }).join(" ")).replace(/"/g, "&quot;") + '">' + lines + '<b style="left:' + a + '%;width:' + (b - a) + '%"></b>' +
        p[5].map(function (e) { return '<em class="' + (e[2] || "vote") + '" style="left:' + at(e[0]) + '%" title="' + day(e[0]) + ': ' + esc(e[1]).replace(/"/g, "&quot;") + '"></em>'; }).join("") + '</div></div>';
    }).join("");
    $("p-gantt").querySelectorAll("button").forEach(function (b) {
      b.onclick = function () { var c = $("proj-" + b.dataset.p); c.querySelector("details").open = true; c.scrollIntoView({ block: "center" }); c.focus({ preventScroll: true }); };
    });
  }
  function drawProjects() { projects(); timeline(); }
  $("p-topic").onchange = drawProjects; drawProjects();

  // Money
  $("m-funds").innerHTML = T.audit.funds.map(function (f) { return '<tr><th scope="row">' + f[0] + '</th><td>' + money(f[1]) + '</td><td>' + money(f[2]) + '</td><td>' + money(f[3]) + '</td></tr>'; }).join("") +
    '<tr class="trk-total"><th scope="row">Total</th>' + [1, 2, 3].map(function (i) { return '<td>' + money(T.audit.funds.reduce(function (s, f) { return s + f[i]; }, 0)) + '</td>'; }).join("") + '</tr>';
  $("m-audit").innerHTML = T.audit.label + '. Source: <a href="' + T.audit.source + '" target="_blank" rel="noopener">city financial statements</a>.';
  function moneyRows(kind) {
    return T.votes.filter(function (v) { return v[5] === kind; }).sort(function (a, b) { return b[4] - a[4]; }).map(function (v) {
      return '<tr><td class="trk-num">' + money(v[4]) + '</td><td><strong>' + esc(v[2]) + '</strong>' + (v[10] ? '<br><span class="trk-note">' + esc(v[10]) + '</span>' : '') + '</td><td>' + link(v[0]) + '</td></tr>';
    }).join("");
  }
  $("m-out").innerHTML = moneyRows("out"); $("m-in").innerHTML = moneyRows("in");

  // Budget
  var B = window.BUDGET;
  function sum(a) { return a.reduce(function (s, x) { return s + x[1]; }, 0); }
  function whole(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function mil(n) { return "$" + (n / 1e6).toFixed(1) + " million"; }
  function bars(id, rows) {
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    $(id).innerHTML = rows.map(function (r) { return '<div class="bar-row"><span>' + esc(r[0]) + '</span><div' + (r.length > 2 ? ' class="has-spent"' : '') + '><i style="width:' + Math.max(0.4, 100 * r[1] / max) + '%">' + (r[2] ? '<b style="width:' + 100 * r[2] / r[1] + '%"></b>' : '') + (r[3] ? '<u style="width:' + 100 * r[3] / r[1] + '%"></u>' : '') + '</i></div><strong>' + whole(r[1]) + '</strong>' +
        (r.length > 2 ? '<small>' + (r[2] ? whole(r[2]) : 'Nothing') + ' spent' + (r[3] ? ', ' + whole(r[3]) + ' under contract' : '') + '</small>' : '') + '</div>'; }).join("");
  }
  function pg(n) { return '<a href="' + B.pdf + '#page=' + n + '" target="_blank" rel="noopener">Budget page ' + n + '</a>'; }
  var cap = sum(B.capital), op = sum(B.operating), rev = sum(B.revenue);
  $("b-total").textContent = mil(cap + op);
  $("b-lead").innerHTML = '<strong>' + mil(cap) + '</strong> is for buildings, equipment and other big projects. The other <strong>' + mil(op) + '</strong> runs city services.';
  $("b-src").innerHTML = 'Source: <a href="' + B.pdf + '" target="_blank" rel="noopener">adopted budget</a>, pages 12 and 85.';
  function col(a, i) { return a.reduce(function (s, x) { return s + (x[i] || 0); }, 0); }
  $("b-sofar").innerHTML = 'As of ' + B.asOf + ', two months into the budget year, the city had spent <strong>' + mil(col(B.capital, 2) + col(B.operating, 2)) + '</strong>. Another <strong>' + mil(col(B.capital, 3)) + '</strong> of big-project money was under contract. Source: <a href="' + B.statusPdf + '" target="_blank" rel="noopener">monthly budget report</a>.';
  $("b-revnote").textContent = "The city expects " + mil(rev) + " in new money. The rest comes from the water and sewer sale and other savings.";
  bars("b-capital", B.capital); bars("b-operating", B.operating); bars("b-revenue", B.revenue); bars("b-reserves", B.reserves);
  $("b-plan").innerHTML = '<div class="plan-row plan-head"><span></span>' + B.years.map(function (y) { return '<b>' + y + '</b>'; }).join("") + '</div>' + B.plan.map(function (p) {
    return '<div class="plan-row"><div><strong>' + esc(p[0]) + '</strong><span class="trk-note">' + (p[2] ? esc(p[2]) + ' ' : '') + pg(p[4]) + '</span></div>' + p[3].map(function (a, i) {
      return a ? '<em data-y="' + B.years[i] + '">' + (a === "finish" ? "Finishes" : whole(a)) + '</em>' : '<em class="none"></em>';
    }).join("") + '</div>';
  }).join("");

  // Votes
  opts($("v-topic"), uniq(T.votes.map(function (v) { return v[3]; })));
  function votes() {
    var q = $("v-q").value.toLowerCase(), t = $("v-topic").value, r = $("v-res").value;
    var list = T.votes.filter(function (v) {
      return (!t || v[3] === t) && (!r || (r === "split" ? v[8] > 0 && v[7] > 0 || v[9] > 0 : v[6] === r)) && (!q || (v[1] + v[2] + v[10] + v[3]).toLowerCase().indexOf(q) > -1);
    }).slice().reverse();
    $("v-count").textContent = list.length + " of " + T.votes.length + " entries";
    $("v-list").innerHTML = list.map(function (v) {
      return '<article class="trk-vote"><div class="trk-row"><span class="trk-topic">' + day(v[0]) + ' · ' + v[1] + '</span><span class="trk-res ' + (v[6] === "Failed" ? "no" : "yes") + '">' + v[6] + ' ' + v[7] + '-' + v[8] + (v[9] ? '-' + v[9] : '') + '</span></div><h3>' + esc(v[2]) + '</h3><p class="trk-note">' +
        (v[4] ? '<strong>' + money(v[4]) + '.</strong> ' : '') + (v[10] ? esc(v[10]) + ' ' : '') + '</p><p class="trk-note">' + link(v[0]) + '</p></article>';
    }).join("") || '<p>No entries match. Try a different word or topic.</p>';
  }
  ["v-q", "v-topic", "v-res"].forEach(function (i) { $(i).oninput = votes; }); votes();

  // Records
  $("r-list").innerHTML = Object.keys(T.meetings).sort().reverse().map(function (d) { return '<li>' + link(d) + ' <span class="trk-note">' + T.meetings[d][0] + '</span></li>'; }).join("");
  $("trk-asof").textContent = "Covers council meetings from April 21 through " + T.through + ". Last updated " + T.updated + ".";

  // Tabs
  var names = ["projects", "budget", "money", "votes", "records"];
  function show(n) {
    if (names.indexOf(n) < 0) n = "projects";
    names.forEach(function (x) { $("tab-" + x).hidden = x !== n; $("btn-" + x).setAttribute("aria-pressed", x === n); });
  }
  names.forEach(function (n) { $("btn-" + n).onclick = function () { show(n); try { history.replaceState(null, "", "#" + n); } catch (e) {} }; });
  window.addEventListener("hashchange", function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
})();
