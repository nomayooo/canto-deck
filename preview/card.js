/* Cantonese preview card, shared by every "p" preview in chat.
   The chat card only supplies the data:
     <div id="canto-card"></div>
     <script>window.CANTO_CARD = {han, jp, en, audio, ex:[{tok:[...], jp, en, src}]}</script>
     <script src="https://cdn.jsdelivr.net/gh/nomayooo/canto-deck@<commit>/preview/card.js"></script>
   audio: URL of the Google voice clip (or null). src: "words.hk" | "tatoeba:<id>" | "generated".
   audioBase + tokAudio (optional): tapped example words that have a clip play from audioBase + encodeURIComponent(word) + ".mp3". */
(function () {
  var C = window.CANTO_CARD || {};
  var root = document.getElementById("canto-card");
  if (!root) { root = document.createElement("div"); document.body.appendChild(root); }
  var send = function (t) { if (typeof sendPrompt === "function") sendPrompt(t); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); };
  var isP = function (t) { return /^[\p{P}\p{S}\s]+$/u.test(t); };
  var GT = function (t) { return "https://translate.google.com/?sl=yue&tl=en&op=translate&text=" + encodeURIComponent(t); };

  var css = ""
    + ".cc{background:var(--surface-2);border:0.5px solid var(--border);border-radius:12px;padding:1.25rem 1.5rem;max-width:560px}"
    + ".cc .top{display:flex;align-items:center;gap:20px;flex-wrap:wrap}"
    + ".cc .han{font-size:52px;font-weight:500;line-height:1.1;font-family:'Noto Serif HK','PingFang HK','Microsoft JhengHei',serif}"
    + ".cc .jp{font-size:18px;font-weight:500;color:var(--text-accent)}"
    + ".cc .en{font-size:15px;color:var(--text-secondary)}"
    + ".cc .row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center}"
    + ".cc .row button,.cc .row .gtb{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 12px;line-height:1;margin:0;box-sizing:border-box;vertical-align:middle}"
    + ".cc .row.dv{margin-top:8px;gap:6px}"
    + ".cc .row .dev{height:28px;padding:0 10px;font-size:12px}"
    + ".cc .row .lbl{display:inline-flex;align-items:center;height:28px}"
    + ".cc .lbl{font-size:12px;color:var(--text-muted)}"
    + ".cc .on{background:var(--bg-accent);color:var(--text-accent)}"
    + ".cc .gtb{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px;border:0.5px solid var(--border-strong);border-radius:var(--radius);color:var(--text-primary);text-decoration:none;font-size:14px}"
    + ".cc .exs{border-top:0.5px solid var(--border);margin-top:16px;padding-top:14px;display:flex;flex-direction:column;gap:18px}"
    + ".cc .ex{display:flex;gap:10px;align-items:flex-start;padding-bottom:6px}"
    + ".cc .play{flex:none;width:32px;height:32px;padding:0;margin-top:-1px;display:inline-flex;align-items:center;justify-content:center;line-height:1;box-sizing:border-box}"
    + ".cc .play i{font-size:16px;line-height:1;display:block}"
    + ".cc .zh{font-size:17px;line-height:1.7}"
    + ".cc .ejp{font-size:13px;color:var(--text-accent)}"
    + ".cc .een{font-size:14px;color:var(--text-secondary)}"
    + ".cc .tk{font:inherit;color:inherit;background:none;border:0;border-bottom:1px dotted var(--border-strong);border-radius:3px;padding:0 1px;cursor:pointer;height:auto}"
    + ".cc .tk:hover,.cc .tk.sel{background:var(--bg-accent);color:var(--text-accent)}"
    + ".cc .tk.self{color:var(--text-danger);font-weight:500}"
    + ".cc .gvrow{display:flex;gap:10px;margin:10px 0 4px;flex-wrap:wrap;align-items:center}"
    + ".cc .gv{height:32px;padding:0 12px;font-size:13px;line-height:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;margin:0}"
    + ".cc .gvrow .src{align-self:center}"
    + ".cc .gtl{font-size:12px;color:var(--text-accent);white-space:nowrap}"
    + ".cc .src{display:inline-block;font-size:11px;letter-spacing:.04em;text-transform:uppercase;padding:2px 8px;border-radius:999px;background:var(--surface-1);color:var(--text-muted)}"
    + ".cc .src.gen{color:var(--text-warning,var(--text-muted))}"
    + ".cc .src.ok{color:var(--text-success,var(--text-muted))}"
    + ".cc .pick{display:none;margin-top:12px;background:var(--surface-1);border-radius:var(--radius);padding:10px 12px;align-items:center;gap:8px;flex-wrap:wrap}"
    + ".cc .pw{font-size:18px;font-weight:500}"
    + ".cc .pick button,.cc .pick .gtb{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 10px;line-height:1;margin:0;box-sizing:border-box}"
    + ".cc .tip{font-size:13px;color:var(--text-muted);margin-top:12px}"
    + ".cc .note{font-size:13px;color:var(--text-warning);margin-top:6px}"
    + ".cc .credit{font-size:11px;color:var(--text-muted);margin-top:8px}"
    + ".cc .look{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-top:12px;font-size:13px}"
    + ".cc .look a{color:var(--text-accent);text-decoration:none;display:inline-flex;align-items:center;gap:4px}"
    + ".cc .look a:hover{text-decoration:underline}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function srcLabel(s) {
    s = s || "generated";
    if (s === "words.hk") return '<span class="src ok">words.hk</span>';
    if (s.indexOf("tatoeba:") === 0) return '<span class="src ok">Tatoeba #' + esc(s.slice(8)) + "</span>";
    return '<span class="src gen">Generated</span>';
  }

  var ex = (C.ex || []).map(function (e, i) {
    var text = (e.tok || []).join("");
    var toks = (e.tok || []).map(function (t) {
      return isP(t) ? esc(t) : '<button class="tk' + (C.han && t.indexOf(C.han) >= 0 ? " self" : "") + '">' + esc(t) + "</button>";
    }).join("");
    return '<div class="ex"><button class="play" data-s="' + esc(text) + '" aria-label="Play example ' + (i + 1) + ' with device voice"><i class="ti ti-player-play" aria-hidden="true"></i></button>'
      + '<div style="min-width:0;flex:1"><div class="zh">' + toks + '</div><div class="ejp">' + esc(e.jp) + '</div><div class="een">' + esc(e.en) + "</div>"
      + '<div class="gvrow"><button class="gv" data-gv="' + esc(text) + '"><i class="ti ti-brand-google" aria-hidden="true"></i> Google voice ↗</button>' + srcLabel(e.src)
      + '<a class="gtl" href="' + GT(text) + '">Listen on Google Translate ↗</a></div></div></div>';
  }).join("");

  var srcs = (C.ex || []).map(function (e) { return e.src || "generated"; });
  var credit = [];
  if (srcs.some(function (s) { return s === "words.hk"; })) credit.push("words.hk examples © 香港辭書有限公司, non-commercial open data licence");
  if (srcs.some(function (s) { return s.indexOf("tatoeba:") === 0; })) credit.push("Tatoeba examples CC BY 2.0 FR");

  var voiceBtns = C.audio
    ? '<button id="cc-ga"><i class="ti ti-brand-google" aria-hidden="true"></i> Google voice</button><button id="cc-gas">Slow</button>'
    : '<a class="gtb" href="' + GT(C.han) + '"><i class="ti ti-language" aria-hidden="true"></i> Hear on Google Translate ↗</a>';

  root.innerHTML = '<h2 class="sr-only">Cantonese preview card for ' + esc(C.han) + ", " + esc(C.jp) + ", meaning " + esc(C.en) + ".</h2>"
    + '<div class="cc"><div class="top"><div class="han">' + esc(C.han) + '</div><div style="flex:1;min-width:160px">'
    + '<div class="jp">' + esc(C.jp) + '</div><div class="en">' + esc(C.en) + "</div>"
    + '<div class="row">' + voiceBtns + '<button id="cc-add"><i class="ti ti-plus" aria-hidden="true"></i> Add to deck ↗</button></div>'
    + '<div class="row dv"><span class="lbl">Device voice:</span><button class="dev" data-s="' + esc(C.han) + '">Hear it</button><button class="dev" data-s="' + esc(C.han) + '" data-r="0.6">Slow</button></div>'
    + "</div></div>"
    + '<div class="look"><span class="lbl">Real examples:</span>'
    + '<a href="https://words.hk/zidin/' + encodeURIComponent(C.han || "") + '" target="_blank" rel="noopener">words.hk ↗</a>'
    + '<a href="https://tatoeba.org/en/sentences/search?from=yue&to=eng&query=' + encodeURIComponent(C.han || "") + '" target="_blank" rel="noopener">Tatoeba ↗</a></div>'
    + '<div class="exs">' + ex + "</div>"
    + '<div class="pick" id="cc-pick"><span class="pw" id="cc-pw"></span><button id="cc-pg" style="display:none"><i class="ti ti-brand-google" aria-hidden="true"></i> Google voice</button><button id="cc-ph"><i class="ti ti-volume" aria-hidden="true"></i> Hear it</button><a class="gtb" id="cc-pgt" href="#" style="height:32px">Google ↗</a><button id="cc-pp">Preview ↗</button><button id="cc-pa"><i class="ti ti-plus" aria-hidden="true"></i> Add to deck ↗</button></div>'
    + '<div class="tip">Tap any word in the examples to hear, preview or add it.</div>'
    + '<div class="note" id="cc-note"></div>'
    + (credit.length ? '<div class="credit">' + esc(credit.join(" · ")) + "</div>" : "")
    + "</div>";

  var note = document.getElementById("cc-note");
  var ga = null;
  function playGA(rate, btn, url) {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (ga) ga.pause();
    ga = new Audio(url || C.audio); ga.playbackRate = rate;
    btn.classList.add("on");
    var off = function () { btn.classList.remove("on"); };
    ga.onended = off;
    ga.onerror = function () { off(); note.textContent = "Google voice couldn't load. Try again in a moment."; };
    ga.play().catch(function (err) { off(); note.textContent = "Google voice blocked here (" + err.name + ")."; });
  }
  if (C.audio) {
    document.getElementById("cc-ga").onclick = function (e) { playGA(1, e.currentTarget); };
    document.getElementById("cc-gas").onclick = function (e) { playGA(0.7, e.currentTarget); };
  }
  function voice() {
    var v = speechSynthesis.getVoices();
    return v.find(function (x) { return /zh[-_]HK|yue/i.test(x.lang); }) || v.find(function (x) { return /cantonese|hong kong/i.test(x.name); });
  }
  function say(t, r) {
    if (!("speechSynthesis" in window)) { note.textContent = "Device voice doesn't play here. Use Google voice instead."; return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t); u.lang = "zh-HK";
    var v = voice(); if (v) u.voice = v; else note.textContent = "No Cantonese voice on this device. Use Google voice instead.";
    u.rate = r || 0.9; speechSynthesis.speak(u);
  }
  var cur = "";
  var tokSet = {}; (C.tokAudio || []).forEach(function (t) { tokSet[t] = 1; });
  function tokUrl(t) {
    if (t === C.han && C.audio) return C.audio;
    return C.audioBase && tokSet[t] ? C.audioBase + encodeURIComponent(t) + ".mp3" : null;
  }
  root.addEventListener("click", function (e) {
    var g = e.target.closest("[data-gv]"); if (g) { send("gv " + g.dataset.gv); return; }
    var s = e.target.closest("[data-s]"); if (s) { say(s.dataset.s, +s.dataset.r || 0.9); return; }
    var k = e.target.closest(".tk");
    if (k) {
      root.querySelectorAll(".tk.sel").forEach(function (x) { x.classList.remove("sel"); });
      k.classList.add("sel"); cur = k.textContent;
      document.getElementById("cc-pw").textContent = cur;
      document.getElementById("cc-pgt").href = GT(cur);
      document.getElementById("cc-pick").style.display = "flex";
      document.getElementById("cc-pg").style.display = tokUrl(cur) ? "inline-flex" : "none";
    }
  });
  document.getElementById("cc-add").onclick = function () { send("aa " + C.han); };
  document.getElementById("cc-ph").onclick = function () { say(cur); };
  document.getElementById("cc-pg").onclick = function (e) { var u = tokUrl(cur); if (u) playGA(1, e.currentTarget, u); };
  document.getElementById("cc-pp").onclick = function () { send("p " + cur); };
  document.getElementById("cc-pa").onclick = function () { send("aa " + cur); };
})();
