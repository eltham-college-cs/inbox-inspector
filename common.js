/* Shared helpers for the Eltham Cyber apps */
window.Cyber = (function () {
  "use strict";
  var hash = (location.hash || "").replace("#", "").toLowerCase();
  var MODE = hash === "demo" ? "demo" : (hash === "teacher_code" || hash === "teacher") ? "teacher" : "pupil";

  function store(appKey) {
    var KEY = "eltham-cyber-" + appKey + "-v1";
    var mem = {};
    return {
      load: function (def) {
        if (MODE === "demo") return JSON.parse(JSON.stringify(def));
        try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) return Object.assign(JSON.parse(JSON.stringify(def)), s); } catch (e) {}
        return JSON.parse(JSON.stringify(def));
      },
      save: function (state) {
        if (MODE === "demo") { mem = state; return; }
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
      },
      reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} }
    };
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }

  function byte(size, mood, dark) {
    size = size || 90;
    var stroke = dark ? "#FFFFFF" : "#1F1A3D";
    var eyes = mood === "happy"
      ? '<path d="M80 110 Q90 98 100 110" fill="none" stroke="#5EF0C8" stroke-width="6" stroke-linecap="round"/><path d="M120 110 Q130 98 140 110" fill="none" stroke="#5EF0C8" stroke-width="6" stroke-linecap="round"/>'
      : mood === "worried"
      ? '<ellipse cx="90" cy="110" rx="9" ry="11" fill="#FFC93C"/><ellipse cx="130" cy="110" rx="9" ry="11" fill="#FFC93C"/><path d="M78 92 L100 98 M142 92 L120 98" stroke="#FFC93C" stroke-width="5" stroke-linecap="round"/>'
      : '<ellipse class="blink" cx="90" cy="108" rx="10" ry="12" fill="#5EF0C8"/><ellipse class="blink" cx="130" cy="108" rx="10" ry="12" fill="#5EF0C8"/>';
    var mouth = mood === "worried" ? '<path d="M96 132 Q110 124 124 132" fill="none" stroke="#FFC93C" stroke-width="5" stroke-linecap="round"/>' : '<path d="M94 126 Q110 136 126 126" fill="none" stroke="#5EF0C8" stroke-width="5" stroke-linecap="round"/>';
    return '<svg class="bob" width="' + size + '" height="' + Math.round(size * 1.09) + '" viewBox="0 0 220 240" aria-hidden="true">' +
      '<line x1="110" y1="62" x2="110" y2="34" stroke="' + stroke + '" stroke-width="6" stroke-linecap="round"/>' +
      '<circle class="glow" cx="110" cy="28" r="10" fill="#FFC93C" stroke="' + stroke + '" stroke-width="5"/>' +
      '<rect x="44" y="60" width="132" height="112" rx="36" fill="#7C5CFF" stroke="' + stroke + '" stroke-width="6"/>' +
      '<rect x="62" y="80" width="96" height="62" rx="20" fill="#1F1A3D"/>' + eyes + mouth +
      '<rect x="70" y="170" width="80" height="44" rx="16" fill="#9C84FF" stroke="' + stroke + '" stroke-width="6"/></svg>';
  }

  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  function modeBar() {
    if (MODE === "pupil") return;
    var b = document.createElement("div");
    b.className = "modebar";
    b.textContent = MODE === "demo" ? "DEMO MODE · nothing is saved" : "TEACHER MODE · everything unlocked";
    document.body.insertBefore(b, document.body.firstChild);
  }

  /* Ask for name + form once (pupil mode only). cb(name) */
  function nameGate(state, save, title, cb) {
    if (MODE !== "pupil" || state.name) { cb(state.name || (MODE === "demo" ? "Demo" : "Teacher")); return; }
    var o = document.createElement("div");
    o.className = "overlay";
    o.innerHTML = '<form class="card modal" autocomplete="off"><div class="byte-row" style="margin-bottom:10px">' + byte(80) +
      '<div class="bubble">Hi, I\'m Byte! Tell me who you are so I can save your progress.</div></div><h2>' + esc(title) + '</h2>' +
      '<div class="field"><label for="nm">First name and form</label><input id="nm" maxlength="40" placeholder="e.g. Sam 8X" required></div>' +
      '<button class="btn coral" type="submit" style="width:100%">Start</button></form>';
    document.body.appendChild(o);
    var inp = o.querySelector("input"); setTimeout(function () { inp.focus(); }, 50);
    o.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = inp.value.trim(); if (!v) return;
      state.name = v.slice(0, 40); save(); o.remove(); cb(state.name);
    });
  }

  return { MODE: MODE, store: store, esc: esc, byte: byte, toast: toast, modeBar: modeBar, nameGate: nameGate };
})();
