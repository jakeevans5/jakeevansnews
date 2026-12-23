(function () {
  var T = window.TRACKER, $ = function (id) { return document.getElementById(id); };
  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function day(d) { var p = d.split("-"); return MON[p[1] - 1] + " " + (+p[2]) + ", " + p[0]; }
  function src(d) { return "https://ecode360.com/NE3370/document/" + T.meetings[d][1] + ".pdf"; }
  function money(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function link(d) { return '<a href="' + src(d) + '" target="_blank" rel="noopener">' + day(d) + ' minutes</a>'; }
  function opts(sel, list) { sel.innerHTML += list.map(function (x) { return "<option>" + esc(x) + "</option>"; }).join(""); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }).sort(); }

  // Projects
  opts($("p-topic"), uniq(T.projects.map(function (p) { return p[2]; })));
  function projects() {
    var t = $("p-topic").value;
    $("p-list").innerHTML = T.projects.filter(function (p) { return !t || p[2] === t; }).map(function (p) {
      var last = p[5][p[5].length - 1][0];
      return '<article class="trk-card"><div class="trk-row"><span class="trk-topic">' + p[2] + '</span><span class="trk-stage">' + p[1] + '</span></div><h3>' + esc(p[0]) + '</h3>' +
        (p[3] ? '<p class="trk-amt">' + p[3] + '</p>' : '') + '<p class="trk-note">' + esc(p[4]) + '</p><p class="trk-note">Last council action or report: ' + day(last) + '</p>' +
        '<details><summary>Timeline and sources</summary><ol>' + p[5].map(function (e) { return '<li>' + esc(e[1]) + ' ' + link(e[0]) + '</li>'; }).join("") + '</ol></details></article>';
    }).join("");
  }
  $("p-topic").onchange = projects; projects();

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

  // Votes
  opts($("v-topic"), uniq(T.votes.map(function (v) { return v[3]; })));
  function votes() {
    var q = $("v-q").value.toLowerCase(), t = $("v-topic").value, r = $("v-res").value;
    var list = T.votes.filter(function (v) {
      return (!t || v[3] === t) && (!r || (r === "split" ? v[8] > 0 && v[7] > 0 || v[9] > 0 : v[6] === r)) && (!q || (v[1] + v[2] + v[10] + v[3]).toLowerCase().indexOf(q) > -1);
    }).slice().reverse();
    $("v-count").textContent = list.length + " of " + T.votes.length + " entries";
    $("v-list").innerHTML = list.map(function (v) {
      var jake = v[11] || (v[6] === "Failed" ? "No" : "Yes");
      return '<article class="trk-vote"><div class="trk-row"><span class="trk-topic">' + day(v[0]) + ' · ' + v[1] + '</span><span class="trk-res ' + (v[6] === "Failed" ? "no" : "yes") + '">' + v[6] + ' ' + v[7] + '-' + v[8] + (v[9] ? '-' + v[9] : '') + '</span></div><h3>' + esc(v[2]) + '</h3><p class="trk-note">' +
        (v[4] ? '<strong>' + money(v[4]) + '.</strong> ' : '') + (v[10] ? esc(v[10]) + ' ' : '') + '</p><p class="trk-note">Jake\u2019s vote: <strong>' + jake + '</strong> · ' + link(v[0]) + '</p></article>';
    }).join("") || '<p>No entries match. Try a different word or topic.</p>';
  }
  ["v-q", "v-topic", "v-res"].forEach(function (i) { $(i).oninput = votes; }); votes();

  // Records
  $("r-list").innerHTML = Object.keys(T.meetings).sort().reverse().map(function (d) { return '<li>' + link(d) + ' <span class="trk-note">' + T.meetings[d][0] + '</span></li>'; }).join("");
  $("trk-asof").textContent = "Covers posted council minutes from April 21 through " + T.through + ". Last updated " + T.updated + ".";

  // Tabs
  var names = ["projects", "money", "votes", "records"];
  function show(n) {
    if (names.indexOf(n) < 0) n = "projects";
    names.forEach(function (x) { $("tab-" + x).hidden = x !== n; $("btn-" + x).setAttribute("aria-pressed", x === n); });
  }
  names.forEach(function (n) { $("btn-" + n).onclick = function () { show(n); try { history.replaceState(null, "", "#" + n); } catch (e) {} }; });
  window.addEventListener("hashchange", function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
})();
