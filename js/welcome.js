/* Note shown once to each new visitor, on whichever page they arrive. To show a changed note to everyone again, raise the number in KEY. */
(function () {
  var KEY = "welcome-note-1", TEXT = "Jake Evans runs this site personally. He serves on the Neosho City Council, but this is not an official City of Neosho website and does not speak for the city or the council. If anything here differs from the official record, the official record is correct.";
  try { if (localStorage.getItem(KEY)) return; } catch (e) { try { if (sessionStorage.getItem(KEY)) return; } catch (x) { return; } }
  var d = document.createElement("dialog"); if (!d.showModal) return;
  function done() { try { localStorage.setItem(KEY, "1"); } catch (e) {} try { sessionStorage.setItem(KEY, "1"); } catch (e) {} }
  var s = document.createElement("style");
  s.textContent = ".wn{box-sizing:border-box;width:min(520px,calc(100vw - 32px));max-height:calc(100vh - 32px);margin:auto;padding:32px 34px 30px;border:0;border-top:6px solid #c01853;border-radius:8px;background:#fff;color:#10252d;font:18px/1.55 'Public Sans',system-ui,sans-serif;box-shadow:0 18px 60px rgba(6,30,40,.35)}.wn::backdrop{background:rgba(6,30,40,.55)}.wn h2{margin:0 0 12px;font:650 32px/1.12 Newsreader,Georgia,serif;color:#10252d;letter-spacing:-.012em}.wn p{margin:0 0 24px;color:#10252d;font-size:18px}.wn h2:focus{outline:0}.wn button{display:block;min-height:48px;padding:12px 30px;border:0;border-radius:6px;background:#0b4a5e;color:#fff;font:650 18px/1.3 'Public Sans',system-ui,sans-serif;cursor:pointer}.wn button:hover{background:#083746}.wn button:focus-visible{outline:3px solid #c01853;outline-offset:3px}@media(max-width:560px){.wn{padding:26px 22px 24px}.wn h2{font-size:28px}.wn button{width:100%}}";
  d.className = "wn"; d.setAttribute("aria-labelledby", "wn-h"); d.setAttribute("aria-describedby", "wn-p");
  var h = document.createElement("h2"), p = document.createElement("p"), b = document.createElement("button");
  h.id = "wn-h"; h.tabIndex = -1; h.autofocus = true; h.textContent = "Welcome to Jake Evans News"; p.id = "wn-p"; p.textContent = TEXT; b.type = "button"; b.textContent = "Got it";
  b.onclick = function () { d.close(); }; d.addEventListener("click", function (e) { if (e.target === d) { var r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
  d.addEventListener("close", function () { done(); d.remove(); });
  d.append(h, p, b); document.head.append(s); document.body.append(d); d.showModal();
})();
