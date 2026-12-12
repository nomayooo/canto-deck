/* Cantonese word grid (3 columns), shared by recap and multi-word previews in chat.
   The chat card only supplies the data:
     <div id="canto-grid"></div>
     <script>window.CANTO_GRID = {items:[{han, jp, en, audio}]}</script>
   then loads this file with a created <script> element.
   audio: URL of the word's Google voice clip (or null). Buttons: Hear it, open full card (p), add to deck (aa). */
(function () {
  var G = window.CANTO_GRID || {};
  var root = document.getElementById("canto-grid");
  if (!root) { root = document.createElement("div"); document.body.appendChild(root); }
  var send = function (t) { if (typeof sendPrompt === "function") sendPrompt(t); };
  var inChat = typeof sendPrompt === "function";
  var css = ""
    + ".cg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}"
    + ".cg .t{background:var(--surface-2);border:0.5px solid var(--border);border-radius:14px;padding:22px 10px 16px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;min-width:0}"
    + ".cg .h{font-size:clamp(28px,8vw,46px);font-weight:500;line-height:1.15;font-family:'Noto Serif HK','PingFang HK','Microsoft JhengHei',serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}"
    + ".cg .j{font-size:16px;color:var(--text-accent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}"
    + ".cg .e{font-size:14px;color:var(--text-secondary);line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.7em}"
    + ".cg .b{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;justify-content:center}"
    + ".cg .b button{width:44px;height:40px;padding:0;display:inline-flex;align-items:center;justify-content:center;font-size:20px;box-sizing:border-box;margin:0}"
    + ".cg .on{background:var(--bg-accent);color:var(--text-accent)}"
    + ".cg-note{font-size:13px;color:var(--text-muted);margin-top:10px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  root.innerHTML = '<h2 class="sr-only">Grid of Cantonese word cards.</h2><div class="cg"></div>' + (G.note ? '<div class="cg-note"></div>' : "");
  if (G.note) root.querySelector(".cg-note").textContent = G.note;
  var grid = root.querySelector(".cg"), a = null;
  (G.items || []).forEach(function (w) {
    var d = document.createElement("div"); d.className = "t";
    d.innerHTML = '<div class="h"></div><div class="j"></div><div class="e"></div><div class="b">'
      + (w.audio ? '<button class="p" aria-label="Hear it"><i class="ti ti-volume" aria-hidden="true"></i></button>' : "")
      + (inChat ? '<button class="c" aria-label="Open full card"><i class="ti ti-arrows-maximize" aria-hidden="true"></i></button><button class="a" aria-label="Add to deck"><i class="ti ti-plus" aria-hidden="true"></i></button>' : "")
      + "</div>";
    d.querySelector(".h").textContent = w.han || "";
    d.querySelector(".j").textContent = w.jp || "";
    d.querySelector(".e").textContent = w.en || "";
    var p = d.querySelector(".p");
    if (p) p.onclick = function () {
      if (a) a.pause();
      a = new Audio(w.audio); p.classList.add("on");
      a.onended = a.onerror = function () { p.classList.remove("on"); };
      a.play().catch(function () { p.classList.remove("on"); });
    };
    var c = d.querySelector(".c"); if (c) c.onclick = function () { send("p " + w.han); };
    var ad = d.querySelector(".a"); if (ad) ad.onclick = function () { send("aa " + w.han); };
    grid.appendChild(d);
  });
})();
