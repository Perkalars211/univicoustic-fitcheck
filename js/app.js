/* UniVicoustic distributor fit check. Plain JavaScript, no build step, no external requests.
   Answers live only in memory. Nothing is stored or sent unless the KAM taps a copy or save button. */
(function () {
  "use strict";

  var F = window.FITCHECK;
  var CFG = window.FITCHECK_CONFIG || {};
  var Q = F.QUESTIONS;
  var N = Q.length;
  var MAX = N * 4;
  var appEl = document.getElementById("app");

  var state = newState();
  function newState() {
    return {
      step: 0,
      answers: Q.map(function () { return -1; }),
      company: "", country: "", contact: "", kam: "", notes: "",
      verts: [],
      copyMsg: "", showFallback: false,
      saveStatus: "", saving: false, saved: false,
      runId: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 8)
    };
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function ptsAt(i) { return state.answers[i] >= 0 ? Q[i].opts[state.answers[i]].pts : 0; }
  function optAt(i) { return state.answers[i] >= 0 ? Q[i].opts[state.answers[i]] : null; }

  /* Scoring and knock-out rules */
  function compute() {
    var total = 0;
    Q.forEach(function (q, i) { total += ptsAt(i); });
    var verdict = total >= F.GO_AT ? "Go" : total >= F.HOLD_AT ? "Hold" : "No-go";
    var reasons = [];
    Q.forEach(function (q, i) {
      var o = optAt(i);
      if (o && o.ko === "nogo") {
        verdict = "No-go";
        reasons.push(q.short + ": " + o.label + ". A compliance red flag means No-go.");
      }
    });
    if (verdict === "Go") {
      Q.forEach(function (q, i) {
        var o = optAt(i);
        if (o && o.ko === "hold") {
          verdict = "Hold";
          reasons.push(q.short + ": " + o.label + ". This caps the result at Hold until it is resolved.");
        }
      });
    }
    if (!reasons.length) {
      reasons.push(
        verdict === "Go" ? "Score of " + total + " is " + F.GO_AT + " or more, with no knock-out answers." :
        verdict === "Hold" ? "Score of " + total + " sits between " + F.HOLD_AT + " and " + (F.GO_AT - 1) + "." :
        "Score of " + total + " is under " + F.HOLD_AT + "."
      );
    }
    var secPct = F.SECTIONS.map(function (s, si) {
      var idx = [], sum = 0;
      Q.forEach(function (q, i) { if (q.sec === si) { idx.push(i); sum += ptsAt(i); } });
      return Math.round(sum / (idx.length * 4) * 100);
    });
    var order = Q.map(function (q, i) { return i; });
    function prio(i) { var k = F.PRIORITY.indexOf(Q[i].key); return k >= 0 ? k : 9; }
    var strengths = order.slice().sort(function (a, b) { return ptsAt(b) - ptsAt(a) || a - b; })
      .filter(function (i) { return ptsAt(i) >= 3; }).slice(0, 3);
    var gaps = order.slice().sort(function (a, b) { return ptsAt(a) - ptsAt(b) || prio(a) - prio(b) || a - b; })
      .filter(function (i) { return ptsAt(i) <= 2; }).slice(0, 3);
    var next = verdict === "Go"
      ? "Send the full distributor questionnaire and the documents list. Do not agree territory, exclusivity, credit or prices until the full review is done."
      : verdict === "Hold"
      ? "Agree an action plan with the partner: pick the gaps above, give each an owner and a date, and re-run this check in about 30 days."
      : "Decline politely and keep the door open. Suggested wording: \u201CThank you for your time and interest in UniVicoustic. After our conversation, we do not think we are the right fit at this stage, but we would be glad to stay in touch.\u201D";
    var line = verdict === "Go" ? "A strong fit" : verdict === "Hold" ? "Promising, with gaps to close" : "Not a fit at this stage";
    return { total: total, verdict: verdict, reasons: reasons, secPct: secPct, strengths: strengths, gaps: gaps, next: next, line: line };
  }

  function answerLine(i) {
    var o = optAt(i);
    return Q[i].short + ": " + (o ? o.label : "not asked") + " (" + ptsAt(i) + "/4)";
  }

  /* Plain-text summary for pasting into Copper */
  function summaryText() {
    var r = compute(), L = [];
    L.push("DISTRIBUTOR FIT CHECK \u2013 UniVicoustic");
    L.push("Date: " + new Date().toLocaleDateString("en-GB"));
    L.push("Company: " + (state.company || "\u2013"));
    L.push("Country: " + (state.country || "\u2013"));
    L.push("Contact: " + (state.contact || "\u2013"));
    L.push("KAM: " + (state.kam || "\u2013"));
    L.push("");
    L.push("RESULT: " + r.verdict.toUpperCase() + " \u2013 " + r.total + "/" + MAX + " (Go " + F.GO_AT + "+, Hold " + F.HOLD_AT + "\u2013" + (F.GO_AT - 1) + ", No-go under " + F.HOLD_AT + ")");
    r.reasons.forEach(function (x) { L.push("Why: " + x); });
    L.push("");
    L.push("SECTION SCORES");
    F.SECTIONS.forEach(function (s, si) { L.push("- " + s + ": " + r.secPct[si] + "%"); });
    L.push("");
    L.push("ANSWERS");
    Q.forEach(function (q, i) { L.push((i + 1) + ". " + answerLine(i)); });
    if (state.verts.length) L.push("Verticals named: " + state.verts.join(", "));
    L.push("");
    if (r.strengths.length) {
      L.push("TOP STRENGTHS");
      r.strengths.forEach(function (i) { L.push("- " + Q[i].short + ": " + optAt(i).label); });
    }
    if (r.gaps.length) {
      L.push("TOP GAPS");
      r.gaps.forEach(function (i) { L.push("- " + Q[i].short + ": " + optAt(i).label); });
    }
    L.push("");
    L.push("NEXT STEP: " + r.next);
    if (state.notes) { L.push(""); L.push("NOTES: " + state.notes); }
    L.push("");
    L.push("Indicative screening only. No terms, prices, exclusivity or credit limits were agreed on the call.");
    return L.join("\n");
  }

  /* JSON payload for the optional "Save to Copper" step (version 2) */
  function payload() {
    var r = compute(), sec = {};
    F.SECTIONS.forEach(function (s, si) { sec[s] = r.secPct[si]; });
    return {
      id: state.runId,
      version: F.version,
      createdAt: new Date().toISOString(),
      token: CFG.saveToken || "",
      kam: state.kam, company: state.company, country: state.country, contact: state.contact,
      score: r.total, maxScore: MAX, result: r.verdict, reasons: r.reasons,
      sectionScores: sec,
      strengths: r.strengths.map(function (i) { return Q[i].short + ": " + optAt(i).label; }),
      gaps: r.gaps.map(function (i) { return Q[i].short + ": " + optAt(i).label; }),
      answers: Q.map(function (q, i) { return answerLine(i); }),
      verticals: state.verts, notes: state.notes
    };
  }

  /* Rendering */
  function field(id, label, value, ph, tag) {
    var control = tag === "textarea"
      ? '<textarea id="' + id + '" placeholder="' + esc(ph) + '" maxlength="1500">' + esc(value) + "</textarea>"
      : '<input id="' + id + '" type="text" value="' + esc(value) + '" placeholder="' + esc(ph) + '" maxlength="200" autocomplete="off">';
    return '<div class="field"><label for="' + id + '">' + esc(label) + "</label>" + control + "</div>";
  }
  function bindFields(map) {
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function () {
        state[map[id]] = el.value;
        var fb = document.getElementById("fallback");
        if (fb) fb.value = summaryText();
      });
    });
  }
  function show(html, focusSel) {
    appEl.innerHTML = html;
    var f = appEl.querySelector(focusSel || "h1, h2");
    if (f) { f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }
  function on(sel, fn) {
    var el = appEl.querySelector(sel);
    if (el) el.addEventListener("click", fn);
  }

  function renderIntro() {
    show(
      '<section class="card">' +
      '<p class="eyebrow">UniVicoustic \u00B7 Key account managers</p>' +
      '<h1 class="hero"><strong>15</strong> questions to size up a distributor.</h1>' +
      '<p class="lede">About five minutes. Read each question aloud, tap the closest answer, and the result appears at the end.</p>' +
      '<div class="fields-grid">' +
      field("f-company", "Company name", state.company, "Company") +
      field("f-country", "Country", state.country, "Country") +
      field("f-contact", "Contact name and role", state.contact, "Name, role") +
      field("f-kam", "KAM", state.kam, "Your name") +
      "</div>" +
      '<div class="btn-row"><button class="btn" id="start" type="button">Start the check</button></div>' +
      "</section>"
    );
    bindFields({ "f-company": "company", "f-country": "country", "f-contact": "contact", "f-kam": "kam" });
    on("#start", function () { state.step = 1; render(); });
  }

  function renderQuestion() {
    var qi = state.step - 1, q = Q[qi], r = compute();
    var opts = q.opts.map(function (o, oi) {
      var sel = state.answers[qi] === oi;
      return '<button type="button" class="opt" role="radio" aria-checked="' + sel + '" data-oi="' + oi + '">' +
        '<span class="ltr" aria-hidden="true">' + String.fromCharCode(65 + oi) + "</span><span>" + esc(o.label) + "</span></button>";
    }).join("");
    var verts = q.verticals
      ? '<div class="chips" role="group" aria-label="Verticals named">' + F.VERTICALS.map(function (v) {
          return '<button type="button" class="chip" data-v="' + esc(v) + '" aria-pressed="' + (state.verts.indexOf(v) >= 0) + '">' + esc(v) + "</button>";
        }).join("") + "</div>"
      : "";
    show(
      '<section class="card">' +
      "<div>" +
      '<div class="progress-row"><p class="eyebrow">Question ' + state.step + " of " + N + '</p>' +
      '<p class="running" aria-live="polite">Running score <b>' + r.total + "</b> / " + MAX + "</p></div>" +
      '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + state.step + '"><span style="width:' + (state.step / N * 100) + '%"></span></div>' +
      "</div>" +
      "<div><p class=\"eyebrow\">" + esc(F.SECTIONS[q.sec]) + '</p><h1 class="q-title">' + esc(q.title) + "</h1></div>" +
      '<div class="say"><p class="eyebrow">Say</p><p>\u201C' + esc(q.say) + "\u201D</p></div>" +
      '<div class="opts" role="radiogroup" aria-label="' + esc(q.title) + '">' + opts + "</div>" +
      verts +
      (q.hint ? '<p class="hint">' + esc(q.hint) + "</p>" : "") +
      '<div class="btn-row"><button type="button" class="btn quiet" id="back">Back</button>' +
      (state.answers[qi] >= 0 ? '<button type="button" class="btn quiet" id="next">Next</button>' : "") +
      "</div></section>"
    );
    appEl.querySelectorAll(".opt").forEach(function (b) {
      b.addEventListener("click", function () {
        state.answers[qi] = Number(b.getAttribute("data-oi"));
        state.step = qi + 2;
        render();
      });
    });
    appEl.querySelectorAll(".chip").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-v"), k = state.verts.indexOf(v);
        if (k >= 0) state.verts.splice(k, 1); else state.verts.push(v);
        b.setAttribute("aria-pressed", String(k < 0));
      });
    });
    on("#back", function () { state.step -= 1; render(); });
    on("#next", function () { state.step += 1; render(); });
  }

  function gaugeSvg(total) {
    var gx = 10 + total * 5;
    return '<svg viewBox="0 0 320 76" role="img" aria-label="Score ' + total + " of " + MAX + '">' +
      '<rect x="10" y="30" width="150" height="14" fill="#8A8580"/>' +
      '<rect x="160" y="30" width="60" height="14" fill="#BDB8B3"/>' +
      '<rect x="220" y="30" width="90" height="14" fill="#E3DFDB"/>' +
      '<polygon points="' + (gx - 7) + ",6 " + (gx + 7) + ",6 " + gx + ',24" fill="#FA4632"/>' +
      '<rect x="' + (gx - 1) + '" y="24" width="2" height="26" fill="#FA4632"/>' +
      '<text class="g-label" x="85" y="64" text-anchor="middle">No-go \u00B7 under ' + F.HOLD_AT + "</text>" +
      '<text class="g-label" x="190" y="64" text-anchor="middle">Hold</text>' +
      '<text class="g-label" x="265" y="64" text-anchor="middle">Go \u00B7 ' + F.GO_AT + "+</text></svg>";
  }

  function radarSvg(secPct) {
    var n = F.AXES.length, cx = 170, cy = 150, R = 88;
    function at(i, rad) {
      var a = (-90 + 360 / n * i) * Math.PI / 180;
      return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
    }
    function poly(fr) {
      return fr.map(function (f, i) { var p = at(i, R * f); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
    }
    var s = '<svg viewBox="-20 0 380 300" role="img" aria-label="Section scores">';
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      s += '<polygon points="' + poly(F.AXES.map(function () { return f; })) + '" fill="none" stroke="#D4D0CC" stroke-width="1"/>';
    });
    F.AXES.forEach(function (a, i) {
      var p = at(i, R);
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#D4D0CC" stroke-width="1"/>';
    });
    s += '<polygon points="' + poly(secPct.map(function (p) { return Math.max(p, 4) / 100; })) + '" fill="#1E1E1E" fill-opacity="0.14" stroke="#1E1E1E" stroke-width="2"/>';
    F.AXES.forEach(function (a, i) {
      var p = at(i, R + 26), anchor = p[0] < cx - 8 ? "end" : p[0] > cx + 8 ? "start" : "middle";
      s += '<text class="r-label" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(a) + " " + secPct[i] + "%</text>";
    });
    return s + "</svg>";
  }

  function listBlock(title, idxs) {
    if (!idxs.length) return "";
    return '<div class="list-block"><h2 class="eyebrow">' + title + "</h2>" + idxs.map(function (i) {
      return '<div class="item"><b>' + esc(Q[i].short) + ".</b> " + esc(optAt(i).label) + "</div>";
    }).join("") + "</div>";
  }

  function renderResult() {
    var r = compute();
    show(
      '<section class="card">' +
      '<p class="eyebrow">Result' + (state.company ? " \u00B7 " + esc(state.company) : "") + "</p>" +
      '<div><h1 class="verdict">' + r.verdict + '</h1><p class="verdict-sub">' + r.line + " \u00B7 " + r.total + " of " + MAX + "</p></div>" +
      gaugeSvg(r.total) +
      '<p class="why">' + esc(r.reasons.join(" ")) + "</p>" +
      radarSvg(r.secPct) +
      listBlock("Top strengths", r.strengths) +
      listBlock("Top gaps", r.gaps) +
      '<div class="next"><p class="eyebrow">Next step</p><p>' + esc(r.next) + "</p></div>" +
      '<div class="fields-grid">' +
      field("f-company", "Company name", state.company, "Company") +
      field("f-country", "Country", state.country, "Country") +
      field("f-contact", "Contact name and role", state.contact, "Name, role") +
      field("f-kam", "KAM", state.kam, "Your name") +
      "</div>" +
      field("f-notes", "Notes", state.notes, "Anything worth recording", "textarea") +
      '<div class="btn-row">' +
      '<button type="button" class="btn" id="copy">Copy summary for Copper</button>' +
      (CFG.saveEndpoint ? '<button type="button" class="btn" id="save"' + (state.saving || state.saved ? " disabled" : "") + ">Save to Copper</button>" : "") +
      '<button type="button" class="btn quiet" id="back">Back to answers</button>' +
      '<button type="button" class="btn quiet" id="restart">Start a new check</button>' +
      "</div>" +
      '<p class="msg" id="msg" aria-live="polite">' + esc(state.copyMsg + (state.copyMsg && state.saveStatus ? " " : "") + state.saveStatus) + "</p>" +
      (state.showFallback
        ? '<div class="field"><label for="fallback">Summary text. Select all and copy if the button did not work.</label><textarea id="fallback" class="fallback" readonly>' + esc(summaryText()) + "</textarea></div>"
        : "") +
      '<div class="close-logo"><img src="assets/Logo-01.svg" alt="UniVicoustic. Makes sound sense." width="190" height="44"></div>' +
      "</section>"
    );
    bindFields({ "f-company": "company", "f-country": "country", "f-contact": "contact", "f-kam": "kam", "f-notes": "notes" });
    on("#copy", doCopy);
    on("#save", doSave);
    on("#back", function () { state.step = N; render(); });
    on("#restart", function () { state = newState(); render(); });
    var fb = document.getElementById("fallback");
    if (fb) fb.addEventListener("focus", function () { fb.select(); });
  }

  function setMsg(t) {
    state.copyMsg = t;
    var m = document.getElementById("msg");
    if (m) m.textContent = t + (t && state.saveStatus ? " " : "") + state.saveStatus;
  }
  function showFallbackBox() {
    if (document.getElementById("fallback")) return;
    state.showFallback = true;
    var box = document.createElement("div");
    box.className = "field";
    box.innerHTML = '<label for="fallback">Summary text. Select all and copy if the button did not work.</label><textarea id="fallback" class="fallback" readonly></textarea>';
    var msg = document.getElementById("msg");
    msg.parentNode.insertBefore(box, msg.nextSibling);
    var ta = box.querySelector("textarea");
    ta.value = summaryText();
    ta.addEventListener("focus", function () { ta.select(); });
  }
  function doCopy() {
    var text = summaryText();
    showFallbackBox();
    var ta = document.getElementById("fallback");
    if (ta) ta.value = text;
    function fallbackCopy() {
      try {
        ta.focus(); ta.select();
        var ok = document.execCommand && document.execCommand("copy");
        setMsg(ok ? "Summary copied. Paste it into Copper." : "Copying was blocked. The summary is in the box below: select it and copy.");
      } catch (e) {
        setMsg("Copying was blocked. The summary is in the box below: select it and copy.");
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { setMsg("Summary copied. Paste it into Copper."); },
        fallbackCopy
      );
    } else {
      fallbackCopy();
    }
  }

  function doSave() {
    if (!CFG.saveEndpoint || state.saving || state.saved) return;
    state.saving = true;
    state.saveStatus = "Saving\u2026";
    setMsg(state.copyMsg);
    var btn = document.getElementById("save");
    if (btn) btn.disabled = true;
    fetch(CFG.saveEndpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload())
    }).then(function (res) { return res.json(); }).then(function (j) {
      state.saving = false;
      if (j && j.ok) { state.saved = true; state.saveStatus = "Saved. Copper Sales Ops will file it on the company."; }
      else { state.saveStatus = "Not saved" + (j && j.error ? ": " + j.error : "") + ". Please use Copy summary instead."; if (btn) btn.disabled = false; }
      setMsg(state.copyMsg);
    }).catch(function () {
      state.saving = false;
      state.saveStatus = "Could not confirm the save. Please use Copy summary instead.";
      if (btn) btn.disabled = false;
      setMsg(state.copyMsg);
    });
  }

  function render() {
    if (state.step === 0) renderIntro();
    else if (state.step <= N) renderQuestion();
    else renderResult();
  }

  render();
  /* Test hook, harmless in production: lets automated checks jump to a result. */
  window.__fitcheck = { state: function () { return state; }, render: render };
})();
