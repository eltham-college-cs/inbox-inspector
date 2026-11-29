(function () {
  "use strict";
  var C = window.Cyber, esc = C.esc, MODE = C.MODE;
  var st = C.store("inbox");
  var S = st.load({ name: "", prog: {}, done: {}, quiz: { ans: {} } });
  function save() { st.save(S); }

  var LEVELS = [
    { id: "must", label: "MUST · 3 phishing emails" },
    { id: "should", label: "SHOULD · Real or phish?" },
    { id: "could", label: "COULD · Explain it" }
  ];
  var app = document.getElementById("app");
  var cur = { level: MODE === "demo" ? "demo" : "must", idx: 0 };
  var slam = {}, slamFor = {};
  var REASON = {}; REASONS.forEach(function (r) { REASON[r.id] = r.label; });

  function list(level) { return EMAILS[level] || []; }
  function firstName() { var n = (S.name || "").trim().split(/\s+/)[0]; return n || "Sam"; }
  function prog(id) { return S.prog[id] || (S.prog[id] = []); }
  function zoneCount(e) { return Object.keys(e.zones).length; }
  function levelDone(l) {
    if (l === "could") return Object.keys(S.quiz.ans).length >= TRICK_QUIZ.length;
    return list(l).every(function (e) { return S.done[e.id]; });
  }
  function unlocked(l) {
    if (MODE !== "pupil") return true;
    if (l === "must") return true;
    if (l === "should") return levelDone("must");
    return levelDone("should");
  }
  function totalFlags() {
    var n = 0;
    (MODE === "demo" ? ["demo"] : ["must", "should"]).forEach(function (l) { list(l).forEach(function (e) { n += prog(e.id).length; }); });
    return n;
  }

  // ---------- top bar ----------
  function drawTop() {
    var nav = document.getElementById("levels");
    nav.innerHTML = "";
    if (MODE === "demo") {
      nav.innerHTML = '<button class="lvl on" type="button">Practice email</button>';
    } else {
      LEVELS.forEach(function (l) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "lvl" + (cur.level === l.id ? " on" : "") + (levelDone(l.id) ? " done" : "") + (!unlocked(l.id) ? " locked" : "");
        b.textContent = l.label;
        b.setAttribute("aria-pressed", cur.level === l.id ? "true" : "false");
        b.addEventListener("click", function () {
          if (!unlocked(l.id)) { C.toast(l.id === "should" ? "Finish all 3 MUST emails first." : "Finish the SHOULD emails first."); return; }
          go(l.id, firstOpen(l.id));
        });
        nav.appendChild(b);
      });
    }
    document.getElementById("who").textContent = S.name || (MODE === "demo" ? "Demo" : "Teacher");
    document.getElementById("flagcount").textContent = totalFlags() + (totalFlags() === 1 ? " flag" : " flags");
    document.getElementById("btn-results").classList.toggle("hidden", MODE === "demo");
  }
  function firstOpen(l) {
    var L = list(l);
    for (var i = 0; i < L.length; i++) if (!S.done[L[i].id]) return i;
    return 0;
  }
  function go(level, idx) {
    cur.level = level; cur.idx = idx || 0;
    if (level === "could") {
      cur.review = false; cur.idx = 0;
      for (var k = 0; k < TRICK_QUIZ.length; k++) if (!S.quiz.ans[k]) { cur.idx = k; cur.review = true; break; }
      drawQuiz();
    } else drawMail();
    drawTop(); window.scrollTo(0, 0);
  }

  // ---------- email view ----------
  function segHTML(text, z, extra) {
    var found = z && prog(cur.email.id).indexOf(z) >= 0;
    return '<span class="seg' + (found ? " found" : "") + '" role="button" tabindex="0" data-seg="1" data-z="' + (z || "") + '"' + (extra || "") + '>' + esc(text) + '</span>' +
      (found ? '<span class="flagbadge">' + esc(cur.email.zones[z].label) + '</span>' : "");
  }
  function fill(t) { return String(t).replace("{first}", firstName()); }

  function emailHTML(e) {
    var h = '<div class="head"><h1>' + segHTML(e.subject, e.subjectZ, ' data-part="subject"') + '</h1>' +
      '<div><b>From:</b> ' + esc(e.fromName) + ' &lt;' + segHTML(e.from, e.fromZ, ' data-part="sender"') + '&gt;</div>' +
      '<div class="meta">To: you · ' + esc(e.time) + '</div></div><div class="body">';
    e.body.forEach(function (b) {
      if (b.p) {
        h += "<div>" + b.p.map(function (s) {
          if (typeof s === "string") return segHTML(fill(s), "", ' data-part="body"');
          return segHTML(fill(s.text), s.z, ' data-part="body"');
        }).join("") + "</div>";
      } else if (b.button) {
        var bt = b.button, f = bt.z && prog(e.id).indexOf(bt.z) >= 0;
        h += '<div><button type="button" class="fakebtn hovers' + (bt.text.indexOf(".") > 0 && bt.text.indexOf(" ") < 0 ? " plainlink" : "") + (f ? " found" : "") + '" data-seg="1" data-z="' + (bt.z || "") + '" data-part="link">' +
          esc(bt.text) + '<span class="tip"><b>Real address:</b> ' + esc(bt.href) + '</span></button>' +
          (f ? '<span class="flagbadge">' + esc(e.zones[bt.z].label) + '</span>' : "") + '</div>';
      } else if (b.attach) {
        var a = b.attach, fa = a.z && prog(e.id).indexOf(a.z) >= 0;
        h += '<div><button type="button" class="attach hovers' + (fa ? " found" : "") + '" data-seg="1" data-z="' + (a.z || "") + '" data-part="attach">' +
          '<svg width="28" height="32" viewBox="0 0 28 32" aria-hidden="true"><path d="M3 2 H18 L25 9 V30 H3 Z" fill="#FFF1D6" stroke="#1F1A3D" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 2 V9 H25" fill="none" stroke="#1F1A3D" stroke-width="2.5"/><rect x="10" y="14" width="8" height="10" rx="1" fill="#1F1A3D"/></svg>' +
          '<div><b>' + esc(a.name) + '</b><small>' + esc(a.size) + '</small></div><span class="tip"><b>File type:</b> ' + esc(a.type) + '</span></button>' +
          (fa ? '<span class="flagbadge">' + esc(e.zones[a.z].label) + '</span>' : "") + '</div>';
      } else if (b.sign) {
        h += "<div>" + b.sign.map(function (s) {
          var t = typeof s === "string" ? segHTML(fill(s), "", ' data-part="body"') : segHTML(fill(s.text), s.z, ' data-part="body"');
          return '<span class="signline">' + t + "</span>";
        }).join("") + "</div>";
      }
    });
    return h + "</div>";
  }

  function hasAttach(e) { return e.body.some(function (b) { return b.attach; }); }

  function drawMail() {
    var L = cur.level === "demo" ? EMAILS.demo : list(cur.level);
    var e = L[cur.idx]; cur.email = e;
    slam = slamFor[e.id] || (slamFor[e.id] = { s: false, l: false, a: !hasAttach(e), m: false });
    var isShould = cur.level === "should";
    var inbox = '<aside class="card inbox" aria-label="Inbox"><h2>Inbox</h2>' + L.map(function (m, i) {
      var d = S.done[m.id], status = "";
      if (d) status = '<span class="st ' + (d.correct ? "ok" : "bad") + '">' + (d.correct ? "done ✓" : "check ✗") + "</span>";
      else if (prog(m.id).length) status = '<span class="st">' + prog(m.id).length + (isShould ? " flags" : "/" + zoneCount(m)) + "</span>";
      return '<button type="button" class="item' + (i === cur.idx ? " on" : "") + '" data-i="' + i + '"><div class="top"><span>' + esc(m.fromName) + "</span>" + status + '</div><div class="sub">' + esc(m.subject) + "</div></button>";
    }).join("");
    if (cur.level === "must") {
      var tot = 0, got = 0; L.forEach(function (m) { tot += zoneCount(m); got += prog(m.id).length; });
      inbox += '<div class="foot"><small>MUST PROGRESS</small><div class="progress"><i style="width:' + Math.round(100 * got / tot) + '%"></i></div><div style="font-size:14px;margin-top:6px">' + got + " of " + tot + " red flags found</div></div>";
    } else if (isShould) {
      inbox += '<div class="foot"><small>SHOULD</small>One of these emails is <b>real</b>. Don\'t report it!</div>';
    } else {
      inbox += '<div class="foot"><small>PRACTICE</small>Nothing is saved in demo mode.</div>';
    }
    inbox += "</aside>";

    var n = zoneCount(e);
    var side = '<aside class="side"><div class="byte-row">' + C.byte(84) + '<div class="bubble" id="byteMsg" aria-live="polite">' +
      (isShould ? "Real or fake? Check every part, then decide." : "Start with the <b>sender</b>. Then hover over every button before you click it.") + "</div></div>" +
      '<div class="card pad"><div class="score"><h2 style="font-size:20px">Red flags found</h2><b id="cnt">' + prog(e.id).length + (isShould ? "" : "/" + n) + "</b></div>" +
      (isShould ? '<div class="target">Flags are bonus points here. The big question is: phishing or real?</div>' :
        '<div class="dots" id="dots">' + Object.keys(e.zones).map(function (z, i) { return '<span class="' + (i < prog(e.id).length ? "on" : "") + '"></span>'; }).join("") + "</div>" +
        '<div class="target">Find at least 4. Click any part of the email you think is suspicious.</div>') +
      '<div style="font-weight:800;font-size:14px;color:var(--muted);margin:12px 0 6px">SLAM CHECK</div><div class="slam" id="slam">' +
      '<div data-k="s"><i>S</i>Sender checked</div><div data-k="l"><i>L</i>Links hovered</div><div data-k="a"><i>A</i>Attachments checked</div><div data-k="m"><i>M</i>Message read</div></div></div>' +
      '<div class="verdict"><button class="btn coral" type="button" data-v="phish">Report phishing</button><button class="btn" type="button" data-v="safe">Looks safe</button></div></aside>';

    app.innerHTML = '<div class="mail">' + inbox + '<section class="card email" id="email" aria-label="Email">' + emailHTML(e) + "</section>" + side + "</div>";
    drawSlam();

    app.querySelectorAll(".inbox .item").forEach(function (b) {
      b.addEventListener("click", function () { go(cur.level, +b.dataset.i); });
    });
    app.querySelectorAll("[data-v]").forEach(function (b) {
      b.addEventListener("click", function () { verdict(b.dataset.v); });
    });
    var em = document.getElementById("email");
    em.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-seg]");
      if (!t || ev.target.closest(".picker")) return;
      track(t); openPicker(t);
    });
    em.addEventListener("keydown", function (ev) {
      if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches(".seg")) { ev.preventDefault(); track(ev.target); openPicker(ev.target); }
      if (ev.key === "Escape") closePicker();
    });
    em.querySelectorAll(".hovers").forEach(function (h) {
      ["mouseenter", "focus"].forEach(function (evn) { h.addEventListener(evn, function () { track(h); }); });
    });
    em.querySelectorAll('[data-part="sender"]').forEach(function (h) { h.addEventListener("mouseenter", function () { track(h); }); });
  }

  function track(el) {
    var p = el.dataset.part;
    if (p === "sender") slam.s = true;
    if (p === "link") slam.l = true;
    if (p === "attach") slam.a = true;
    if (p === "body" || p === "subject") slam.m = true;
    drawSlam();
  }
  function drawSlam() {
    var s = document.getElementById("slam"); if (!s) return;
    s.querySelectorAll("[data-k]").forEach(function (d) { d.classList.toggle("on", !!slam[d.dataset.k]); });
  }
  function say(html) { var b = document.getElementById("byteMsg"); if (b) b.innerHTML = html; }

  // ---------- flag picker ----------
  var picker = null;
  function closePicker() { if (picker) { picker.remove(); picker = null; } }
  function openPicker(target) {
    closePicker();
    var e = cur.email, z = target.dataset.z, zone = z && e.zones[z];
    var em = document.getElementById("email");
    if (zone && prog(e.id).indexOf(z) >= 0) { say("Already flagged: <b>" + esc(zone.label) + "</b>. " + esc(zone.why)); return; }
    if (target.classList.contains("hovers")) { target.classList.add("showtip"); setTimeout(function () { target.classList.remove("showtip"); }, 2500); }
    picker = document.createElement("div");
    picker.className = "card picker pop";
    picker.setAttribute("role", "dialog");
    picker.setAttribute("aria-label", "Why is this suspicious?");
    var chosen = null;
    picker.innerHTML = "<h3>Why is this suspicious?</h3><div class=\"opts\">" + REASONS.map(function (r) {
      return '<button type="button" class="chip" data-r="' + r.id + '">' + esc(r.label) + "</button>";
    }).join("") + '</div><div class="msg" aria-live="polite"></div><div class="row"><button type="button" class="btn small coral" data-act="flag">Flag it</button><button type="button" class="btn small" data-act="normal">Looks normal</button></div>';
    em.appendChild(picker);
    var er = em.getBoundingClientRect(), tr = target.getBoundingClientRect();
    var top = tr.bottom - er.top + 10, left = Math.min(Math.max(10, tr.left - er.left), er.width - picker.offsetWidth - 10);
    if (top + picker.offsetHeight > em.offsetHeight + 120) top = Math.max(10, tr.top - er.top - picker.offsetHeight - 10);
    picker.style.top = top + "px"; picker.style.left = Math.max(10, left) + "px";
    picker.querySelector(".chip").focus();
    var msg = picker.querySelector(".msg");
    picker.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var c = ev.target.closest("[data-r]");
      if (c) { chosen = c.dataset.r; picker.querySelectorAll(".chip").forEach(function (x) { x.classList.toggle("on", x === c); }); msg.textContent = ""; return; }
      var act = ev.target.closest("[data-act]");
      if (!act) return;
      if (act.dataset.act === "normal") {
        if (zone) { msg.className = "msg bad"; msg.textContent = "Look again. Something here IS suspicious."; picker.classList.remove("shake"); void picker.offsetWidth; picker.classList.add("shake"); return; }
        closePicker(); say("Good. Not everything is a trap. Keep checking the other parts."); return;
      }
      if (!chosen) { msg.className = "msg bad"; msg.textContent = "Pick a reason first."; return; }
      if (!zone) {
        target.classList.add("normal"); setTimeout(function () { target.classList.remove("normal"); }, 1500);
        closePicker(); say("This part looks <b>normal</b>, not a red flag. Keep looking!"); return;
      }
      if (zone.r.indexOf(chosen) >= 0) {
        prog(e.id).push(z); save(); closePicker();
        var keep = cur.idx; drawMail(); cur.idx = keep; drawTop();
        say("<b>Red flag!</b> " + esc(zone.why));
        C.toast("Red flag found: " + zone.label);
      } else {
        msg.className = "msg bad"; msg.textContent = "Good spot, it IS suspicious. But think about why. Try another reason.";
        picker.classList.remove("shake"); void picker.offsetWidth; picker.classList.add("shake");
      }
    });
  }
  document.addEventListener("click", function (ev) { if (picker && !ev.target.closest(".picker") && !ev.target.closest("[data-seg]")) closePicker(); });

  // ---------- verdict + debrief ----------
  function verdict(v) {
    var e = cur.email, correct = (v === "phish") === e.phish;
    if (cur.level !== "demo") { S.done[e.id] = { verdict: v, correct: correct, found: prog(e.id).slice() }; save(); }
    drawDebrief(e, v, correct);
    drawTop();
  }
  function drawDebrief(e, v, correct) {
    var found = prog(e.id), zones = Object.keys(e.zones), n = zones.length;
    var head = e.phish ? (correct ? "Correct, you reported it!" : "Careful! This one was phishing.") : (correct ? "Correct, it's a real email!" : "Oops, this one was real.");
    var sub = e.phish ? "You found <b>" + found.length + " of " + n + "</b> red flags." + (found.length < n ? " Check the ones you missed below." : " You found them all!") :
      "Not every email is a trap. Here's how you can tell this one is real.";
    var rows = e.phish ? zones.map(function (z, i) {
      var f = found.indexOf(z) >= 0, zz = e.zones[z];
      return '<div class="fl ' + (f ? "f" : "m") + ' slidein" style="animation-delay:' + (0.15 + i * 0.12) + 's"><span class="st">' + (f ? "FOUND" : "MISSED") + "</span><div><h3>" + esc(zz.label) + " <small style=\"font:600 14px var(--body);color:var(--muted)\">(" + esc(zz.r.map(function (r) { return REASON[r]; }).join(" / ")) + ")</small></h3><p>" + esc(zz.why) + "</p></div></div>";
    }).join("") : ["It uses your name.", "It comes from the school's real address (yourschool.sch.uk).", "The link goes exactly where it says.", "There's no deadline, threat or prize.", "It doesn't ask for a password, money or details."].map(function (t, i) {
      return '<div class="fl f slidein" style="animation-delay:' + (0.15 + i * 0.12) + 's"><span class="st">SAFE SIGN</span><div><p style="font-size:17px;font-weight:700">' + esc(t) + "</p></div></div>";
    }).join("");

    var L = cur.level === "demo" ? EMAILS.demo : list(cur.level);
    var nextIdx = -1; for (var i = 0; i < L.length; i++) if (!S.done[L[i].id] && i !== cur.idx) { nextIdx = i; break; }
    var nextBtn;
    if (cur.level === "demo") nextBtn = '<button class="btn gold" type="button" id="again" style="width:100%">Try the practice email again</button>';
    else if (nextIdx >= 0) nextBtn = '<button class="btn gold" type="button" id="next" style="width:100%">Next email: ' + esc(L[nextIdx].fromName) + " →</button>";
    else if (cur.level === "must") nextBtn = '<button class="btn gold" type="button" id="lvlnext" style="width:100%">MUST complete! On to SHOULD →</button>';
    else nextBtn = '<button class="btn gold" type="button" id="lvlnext" style="width:100%">SHOULD complete! On to COULD →</button>';

    var book = cur.level === "must" ? '<div class="card pad"><h2 style="font-size:22px">Copy into your book</h2><p style="margin:2px 0 10px;font-size:15px;color:var(--muted)">One column per email. Crossed-out flags are ones you missed: add them with a tick.</p>' + bookTable() + "</div>" : "";

    app.innerHTML = '<div class="debrief"><section class="main"><div class="card hero"><div class="stampbox' + (e.phish ? "" : " safe") + '">' + (e.phish ? "PHISHING!" : "GENUINE") + "</div>" +
      '<div style="flex:1 1 300px"><div style="font-weight:800;color:var(--muted)">' + esc(e.fromName) + "</div><h1>" + head + '</h1><div style="font-size:18px">' + sub + "</div></div>" +
      (e.phish ? '<div><div class="big" style="color:' + (found.length >= Math.min(4, n) ? "var(--teal)" : "var(--rust)") + '">' + found.length + "/" + n + '</div><div style="font-weight:800;font-size:14px;text-align:center">flags</div></div>' : "") + "</div>" + rows + "</section>" +
      '<aside class="aside">' + book + '<div class="byte-row">' + C.byte(70, correct ? "happy" : "worried") + '<div class="bubble dark">' +
      (correct ? (e.phish ? "Nice work! Remember: hover, check the sender, and never hand over passwords." : "Spot on. Being careful doesn't mean reporting everything.") :
        (e.phish ? "That one fooled you. Look at the flags you missed and you'll spot it next time." : "Real emails use your name, come from the real address, and don't rush you.")) +
      "</div></div>" + nextBtn + '<button class="btn small" type="button" id="back">Back to the email</button></aside></div>';

    var b;
    if ((b = document.getElementById("next"))) b.addEventListener("click", function () { go(cur.level, nextIdx); });
    if ((b = document.getElementById("again"))) b.addEventListener("click", function () { S.prog = {}; go("demo", 0); });
    if ((b = document.getElementById("lvlnext"))) b.addEventListener("click", function () { go(cur.level === "must" ? "should" : "could", 0); });
    document.getElementById("back").addEventListener("click", function () { go(cur.level, cur.idx); });
    window.scrollTo(0, 0);
  }

  function bookTable() {
    var M = list("must");
    var cols = M.map(function (e) {
      return Object.keys(e.zones).map(function (z) { return { t: e.zones[z].label, f: prog(e.id).indexOf(z) >= 0 }; });
    });
    var rows = Math.max.apply(null, cols.map(function (c) { return c.length; }));
    var h = '<div style="overflow-x:auto"><table class="book"><thead><tr>' + M.map(function (e) { return '<th scope="col">' + esc(e.fromName.replace(/ (Rewards|Deliveries|Helpdesk)$/, "")) + "</th>"; }).join("") + "</tr></thead><tbody>";
    for (var r = 0; r < rows; r++) {
      h += "<tr>" + cols.map(function (c, i) {
        var cell = c[r];
        if (!cell || !S.done[M[i].id]) return "<td>" + (S.done[M[i].id] ? "" : (r === 0 ? '<span style="color:var(--muted2)">not done yet</span>' : "")) + "</td>";
        return '<td class="' + (cell.f ? "" : "miss") + '">' + esc(cell.t) + "</td>";
      }).join("") + "</tr>";
    }
    return h + "</tbody></table></div>";
  }

  // ---------- COULD: trick quiz ----------
  function drawQuiz() {
    var answered = Object.keys(S.quiz.ans).length;
    var i = cur.idx;
    if (i >= TRICK_QUIZ.length || (answered >= TRICK_QUIZ.length && cur.idx === 0 && !cur.review)) { drawQuizEnd(); return; }
    var q = TRICK_QUIZ[i], a = S.quiz.ans[i];
    var score = Object.keys(S.quiz.ans).filter(function (k) { return S.quiz.ans[k].ok; }).length;
    app.innerHTML = '<div class="quiz"><div class="byte-row">' + C.byte(80) + '<div class="bubble">Phishers press <b>buttons</b> in your brain. Which trick is each line using?</div></div>' +
      '<div class="card qcard"><div style="display:flex;justify-content:space-between;font-weight:800;color:var(--muted)"><span>Explain it · ' + (i + 1) + " of " + TRICK_QUIZ.length + "</span><span>Score " + score + "</span></div>" +
      '<div class="progress" style="margin-top:8px"><i style="width:' + Math.round(100 * i / TRICK_QUIZ.length) + '%"></i></div>' +
      '<div class="qtext">"' + esc(q.text) + '"</div><div class="qopts" role="group" aria-label="Tricks">' + TRICKS.map(function (t) {
        var cls = a ? (q.ok.indexOf(t.id) >= 0 ? " right" : (a.pick === t.id ? " wrong" : "")) : "";
        return '<button type="button" class="chip' + cls + '" data-t="' + t.id + '"' + (a ? " disabled" : "") + ">" + esc(t.label) + "</button>";
      }).join("") + "</div>" +
      (a ? '<p class="slidein" style="font-size:18px;margin:14px 0 0"><b style="color:' + (a.ok ? "var(--teal)" : "var(--rust)") + '">' + (a.ok ? "Yes! " : "Not quite. ") + "</b>" + esc(q.why) + "</p>" +
        '<div style="margin-top:14px;text-align:right"><button class="btn gold" type="button" id="qnext">' + (i + 1 < TRICK_QUIZ.length ? "Next →" : "See my score") + "</button></div>" : "") +
      "</div></div>";
    app.querySelectorAll("[data-t]").forEach(function (b) {
      b.addEventListener("click", function () {
        S.quiz.ans[i] = { pick: b.dataset.t, ok: q.ok.indexOf(b.dataset.t) >= 0 }; save(); drawQuiz(); drawTop();
      });
    });
    var n = document.getElementById("qnext");
    if (n) n.addEventListener("click", function () { cur.idx = i + 1; cur.review = true; drawQuiz(); });
  }
  function drawQuizEnd() {
    cur.review = false;
    var score = Object.keys(S.quiz.ans).filter(function (k) { return S.quiz.ans[k].ok; }).length;
    app.innerHTML = '<div class="quiz"><div class="card qcard" style="text-align:center"><div class="stampbox safe" style="display:inline-block">COMPLETE</div><h1 style="font-size:34px;margin:16px 0 6px">You scored ' + score + " / " + TRICK_QUIZ.length + "</h1>" +
      '<p style="font-size:18px">Urgency, authority, fear, curiosity and greed: if you feel one of these, <b>slow down</b>.</p>' +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px"><button class="btn" type="button" id="qagain">Try again</button><button class="btn gold" type="button" id="qres">My results</button></div></div></div>';
    document.getElementById("qagain").addEventListener("click", function () { S.quiz.ans = {}; save(); cur.idx = 0; cur.review = true; drawQuiz(); drawTop(); });
    document.getElementById("qres").addEventListener("click", drawSummary);
  }

  // ---------- results ----------
  function drawSummary() {
    var M = list("must"), Sh = list("should");
    var mf = 0, mt = 0; M.forEach(function (e) { mf += prog(e.id).length; mt += zoneCount(e); });
    var sv = Sh.filter(function (e) { return S.done[e.id] && S.done[e.id].correct; }).length;
    var qs = Object.keys(S.quiz.ans).filter(function (k) { return S.quiz.ans[k].ok; }).length;
    app.innerHTML = '<div class="summary"><div class="card hero"><div class="byte-row">' + C.byte(80, "happy") + '</div><div style="flex:1"><div style="font-weight:800;color:var(--muted)">Inbox Inspector · results</div><h1>' + esc(S.name || "My results") + '</h1><div>' + new Date().toLocaleDateString("en-GB", { dateStyle: "long" }) + "</div></div>" +
      '<div class="noprint" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn gold" type="button" id="print">Print / save PDF</button><button class="btn small" type="button" id="reset">Reset</button></div></div>' +
      '<div class="sumgrid"><div class="card pad"><h2 style="font-size:20px">MUST · red flags</h2><div class="big" style="margin:8px 0">' + mf + "/" + mt + '</div><div style="text-align:center">' + M.filter(function (e) { return S.done[e.id]; }).length + " of 3 emails finished</div></div>" +
      '<div class="card pad"><h2 style="font-size:20px">SHOULD · real or phish</h2><div class="big" style="margin:8px 0">' + sv + "/" + Sh.length + '</div><div style="text-align:center">correct decisions</div></div>' +
      '<div class="card pad"><h2 style="font-size:20px">COULD · tricks</h2><div class="big" style="margin:8px 0">' + qs + "/" + TRICK_QUIZ.length + '</div><div style="text-align:center">tricks named</div></div></div>' +
      '<div class="card pad"><h2 style="font-size:22px;margin-bottom:8px">My red flags table</h2>' + bookTable() + "</div>" +
      '<div class="noprint" style="text-align:center"><button class="btn" type="button" id="backmail">Back to the emails</button></div></div>';
    document.getElementById("print").addEventListener("click", function () { window.print(); });
    document.getElementById("backmail").addEventListener("click", function () { go("must", 0); });
    document.getElementById("reset").addEventListener("click", function () {
      var o = document.createElement("div"); o.className = "overlay";
      o.innerHTML = '<div class="card modal"><h2>Reset everything?</h2><p>This wipes all your flags and answers on this computer.</p><div style="display:flex;gap:10px"><button class="btn coral" type="button" data-y>Yes, reset</button><button class="btn" type="button" data-n>Cancel</button></div></div>';
      document.body.appendChild(o);
      o.addEventListener("click", function (ev) {
        if (ev.target.hasAttribute("data-y")) { var nm = S.name; S = { name: nm, prog: {}, done: {}, quiz: { ans: {} } }; save(); o.remove(); go("must", 0); }
        else if (ev.target.hasAttribute("data-n") || ev.target === o) o.remove();
      });
    });
    drawTop(); window.scrollTo(0, 0);
  }
  document.getElementById("btn-results").addEventListener("click", drawSummary);

  // ---------- start ----------
  C.modeBar();
  C.nameGate(S, save, "Inbox Inspector", function () {
    if (MODE === "demo") go("demo", 0);
    else { var l = levelDone("must") && unlocked("should") && !levelDone("should") ? "should" : "must"; go(l, firstOpen(l)); }
  });
  drawTop();
})();
