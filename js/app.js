/* UniVicoustic distributor fit check, version 2: a call script that steers the conversation.
   Plain JavaScript, no build step, no external requests.
   Answers live only in memory. Nothing is stored or sent unless the KAM taps a copy or save button. */
(function () {
  "use strict";

  var F = window.FITCHECK;
  var CFG = window.FITCHECK_CONFIG || {};
  var Q = F.QUESTIONS;
  var N = Q.length;
  var CLOSE = N + 1; // step number of the wrap-up and result screen
  var appEl = document.getElementById("app");
  var drawerEl = document.getElementById("drawer-root");

  var state = newState();
  function newState() {
    return {
      step: 0,
      answers: Q.map(function () { return -1; }),
      company: "", country: "", contact: "", kam: "", notes: "",
      verts: [],
      finish: false,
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
  function firstName(s, fallback) {
    var t = String(s || "").trim().split(/[\s,]+/)[0];
    return t || fallback;
  }

  /* Scoring: percentage of the points available on the questions that were answered */
  function compute() {
    var answered = [], total = 0;
    Q.forEach(function (q, i) { if (state.answers[i] >= 0) { answered.push(i); total += ptsAt(i); } });
    var maxPts = answered.length * 4;
    var pct = maxPts ? Math.round(total / maxPts * 100) : 0;
    var verdict = pct >= F.GO_PCT ? "Go" : pct >= F.HOLD_PCT ? "Hold" : "No-go";
    var reasons = [];
    var redFlag = false;
    Q.forEach(function (q, i) {
      var o = optAt(i);
      if (o && o.ko === "nogo") {
        redFlag = true;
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
      var ci = Q.length - 1;
      if (state.answers[ci] < 0 && verdict === "Go") {
        verdict = "Hold";
        reasons.push("Compliance has not been asked yet. This caps the result at Hold until it is.");
      }
    }
    if (!reasons.length) {
      reasons.push(
        verdict === "Go" ? "Score of " + pct + "% is " + F.GO_PCT + "% or more, with no knock-out answers." :
        verdict === "Hold" ? "Score of " + pct + "% sits between " + F.HOLD_PCT + "% and " + (F.GO_PCT - 1) + "%." :
        "Score of " + pct + "% is under " + F.HOLD_PCT + "%."
      );
    }
    var secPct = F.SECTIONS.map(function (s, si) {
      var n = 0, sum = 0;
      Q.forEach(function (q, i) { if (q.sec === si && state.answers[i] >= 0) { n++; sum += ptsAt(i); } });
      return n ? Math.round(sum / (n * 4) * 100) : null;
    });
    var order = answered.slice();
    function prio(i) { var k = F.PRIORITY.indexOf(Q[i].key); return k >= 0 ? k : 9; }
    var strengths = order.slice().sort(function (a, b) { return ptsAt(b) - ptsAt(a) || a - b; })
      .filter(function (i) { return ptsAt(i) >= 3; }).slice(0, 3);
    var gaps = order.slice().sort(function (a, b) { return ptsAt(a) - ptsAt(b) || prio(a) - prio(b) || a - b; })
      .filter(function (i) { return ptsAt(i) <= 2; }).slice(0, 3);
    var skipped = Q.map(function (q, i) { return i; }).filter(function (i) { return state.answers[i] < 0; });
    var line = verdict === "Go" ? "A strong fit" : verdict === "Hold" ? "Promising, with gaps to close" : "Not a fit at this stage";
    return {
      total: total, maxPts: maxPts, pct: pct, answered: answered.length, skipped: skipped,
      verdict: verdict, reasons: reasons, secPct: secPct, strengths: strengths, gaps: gaps,
      line: line, redFlag: redFlag
    };
  }

  /* Closing scripts, which change with the result */
  var DECLINE = "Thank you for your time and interest in UniVicoustic. After our conversation, we do not think we are the right fit at this stage, but we would be glad to stay in touch, and you are very welcome to contact us again if your plans change.";
  function closing(r) {
    var name = firstName(state.contact, "[name]");
    var gapNames = r.gaps.map(function (i) { return Q[i].short.toLowerCase(); });
    var gapText = gapNames.length ? gapNames.join(", ").replace(/, ([^,]*)$/, " and $1") : "a few details";
    if (r.verdict === "Go") {
      return {
        title: "Go: closing script",
        say: "Thank you, " + name + ", this has been really helpful. From what I have heard, there looks like a good basis to explore working together. My next step is to send you a short questionnaire and a list of company documents we would need. Who on your side would complete it, and what would be a realistic date? After that, we can set up a follow-up call to talk about what a partnership could look like. I'll also send you a short summary of today's call.",
        steps: [
          "Send the full distributor questionnaire and the documents list within two working days.",
          "Book a follow-up call for after they return it.",
          "Paste the summary into Copper and note who will complete the questionnaire.",
          "Do not agree any terms or prices. Those come after the full review."
        ]
      };
    }
    if (r.verdict === "Hold") {
      return {
        title: "Hold: closing script",
        say: "Thank you, " + name + ", this has been really useful. There is real potential here, and there are a few points I would like us to look at together: " + gapText + ". Let me send you a short note of what we discussed, and let's speak again in about a month to see where things stand. Does that work for you?",
        steps: [
          "Send a short action plan: the gaps above, with an owner and a date for each.",
          "Book a re-check in about 30 days and run this check again.",
          "Paste the summary into Copper.",
          "Agree no terms yet."
        ]
      };
    }
    return {
      title: "No-go: closing script",
      say: "Thank you, " + name + ", I have really appreciated your time and openness. I'll go back to the team with what we discussed and come back to you in writing in the next few days.",
      steps: [
        "Do not decline on the call. Confirm internally with Dealer & Distributor first.",
        "Send the polite decline below within a few working days.",
        "Paste the summary into Copper with the reason, and set a reminder to revisit in 6 to 12 months.",
        r.redFlag ? "A compliance red flag was recorded. Do not discuss it with the partner. Pass it to Dealer & Distributor." : "Keep the tone warm: this may be a future partner."
      ],
      decline: DECLINE
    };
  }

  function answerLine(i) {
    var o = optAt(i);
    return Q[i].short + ": " + (o ? o.label + " (" + ptsAt(i) + "/4)" : "not asked");
  }

  /* Plain-text summary for pasting into Copper */
  function summaryText() {
    var r = compute(), c = closing(r), L = [];
    L.push("DISTRIBUTOR FIT CHECK \u2013 UniVicoustic");
    L.push("Date: " + new Date().toLocaleDateString("en-GB"));
    L.push("Company: " + (state.company || "\u2013"));
    L.push("Country: " + (state.country || "\u2013"));
    L.push("Contact: " + (state.contact || "\u2013"));
    L.push("KAM: " + (state.kam || "\u2013"));
    L.push("");
    L.push("RESULT: " + r.verdict.toUpperCase() + " \u2013 " + r.total + "/" + r.maxPts + " points, " + r.pct + "% (Go " + F.GO_PCT + "%+, Hold " + F.HOLD_PCT + "\u2013" + (F.GO_PCT - 1) + "%, No-go under " + F.HOLD_PCT + "%)");
    L.push("Based on " + r.answered + " of " + N + " questions.");
    r.reasons.forEach(function (x) { L.push("Why: " + x); });
    L.push("");
    L.push("SECTION SCORES");
    F.SECTIONS.forEach(function (s, si) { L.push("- " + s + ": " + (r.secPct[si] === null ? "not asked" : r.secPct[si] + "%")); });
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
    L.push("NEXT STEPS");
    c.steps.forEach(function (s) { L.push("- " + s); });
    if (state.notes) { L.push(""); L.push("NOTES: " + state.notes); }
    L.push("");
    L.push("Indicative screening only. No terms or prices were agreed on the call.");
    return L.join("\n");
  }

  /* JSON package for the optional "Save to Copper" step */
  function savePackage() {
    var r = compute(), sec = {};
    F.SECTIONS.forEach(function (s, si) { sec[s] = r.secPct[si]; });
    return {
      id: state.runId,
      version: F.version,
      createdAt: new Date().toISOString(),
      token: CFG.saveToken || "",
      kam: state.kam, company: state.company, country: state.country, contact: state.contact,
      score: r.total, maxScore: r.maxPts, percent: r.pct, answered: r.answered, totalQuestions: N,
      result: r.verdict, reasons: r.reasons,
      sectionScores: sec,
      strengths: r.strengths.map(function (i) { return Q[i].short + ": " + optAt(i).label; }),
      gaps: r.gaps.map(function (i) { return Q[i].short + ": " + optAt(i).label; }),
      answers: Q.map(function (q, i) { return answerLine(i); }),
      verticals: state.verts, notes: state.notes
    };
  }

  /* Helpers for rendering */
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
  function show(html, opts) {
    opts = opts || {};
    var y = window.scrollY;
    appEl.innerHTML = html;
    if (opts.keepScroll) { window.scrollTo(0, y); return; }
    var f = appEl.querySelector("h1, h2");
    if (f) { f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }
  function on(sel, fn) {
    var el = appEl.querySelector(sel);
    if (el) el.addEventListener("click", fn);
  }
  function goto(step) { state.step = step; render(); }

  /* Screen 0: opening and rapport */
  function renderIntro() {
    var name = firstName(state.contact, "[name]");
    var kam = firstName(state.kam, "[your name]");
    var agenda = F.PHASES.slice(1).map(function (p) {
      return "<li><span>" + esc(p.name) + '</span><span class="mins">' + p.mins + " min</span></li>";
    }).join("");
    show(
      '<section class="card">' +
      '<p class="eyebrow">Opening and rapport \u00B7 about 2 minutes</p>' +
      '<h1 class="hero">A friendly call, <strong>14</strong> questions.</h1>' +
      '<p class="lede">Read the lines in quotes, tap the closest answer, then use the follow-up the page suggests. You can skip any question and come back to it.</p>' +
      '<div class="script"><p class="eyebrow">Say first</p><p>\u201CHello ' + esc(name) + ", this is " + esc(kam) + " from UniVicoustic. Thank you for making time. Is now still a good moment for about fifteen minutes?\u201D</p></div>" +
      '<div class="script"><p class="eyebrow">Who we are, in one line</p><p>\u201CUniVicoustic designs and makes acoustic solutions for audio, architecture and interiors, with our own production in Portugal and PET acoustic panels manufactured in India.\u201D</p></div>' +
      '<div class="script"><p class="eyebrow">The goal of the call</p><p>\u201CI\u2019d like to learn about your business and see whether working together makes sense. Nothing is agreed today, and I won\u2019t be talking about prices. I\u2019ll send you a short summary afterwards.\u201D</p></div>' +
      '<div><p class="eyebrow">Agenda to share</p><ol class="agenda">' + agenda + "</ol></div>" +
      '<div class="fields-grid">' +
      field("f-company", "Company name", state.company, "Company") +
      field("f-country", "Country", state.country, "Country") +
      field("f-contact", "Contact name and role", state.contact, "Name, role") +
      field("f-kam", "KAM", state.kam, "Your name") +
      "</div>" +
      '<div class="btn-row"><button class="btn" id="start" type="button">Start the call</button></div>' +
      "</section>"
    );
    bindFields({ "f-company": "company", "f-country": "country", "f-contact": "contact", "f-kam": "kam" });
    on("#start", function () { goto(1); });
  }

  /* Question screens */
  function callMap(qi) {
    var items = Q.map(function (q, i) {
      var mark = state.answers[i] >= 0 ? "\u2713" : (i === qi ? "\u25CF" : "\u2013");
      return '<li><button type="button" class="map-item" data-go="' + (i + 1) + '"' + (i === qi ? ' aria-current="step"' : "") + '><span class="mk">' + mark + "</span><span>" + (i + 1) + ". " + esc(q.short) + "</span></button></li>";
    }).join("");
    return '<details class="map"><summary>Call map and skipped questions</summary><ol>' + items + "</ol></details>";
  }

  function renderQuestion(keepScroll) {
    var qi = state.step - 1, q = Q[qi], r = compute();
    var phase = F.PHASES[q.phase];
    var chosen = state.answers[qi];
    var opts = q.opts.map(function (o, oi) {
      var sel = chosen === oi;
      return '<button type="button" class="opt" role="radio" aria-checked="' + sel + '" data-oi="' + oi + '">' +
        '<span class="ltr" aria-hidden="true">' + String.fromCharCode(65 + oi) + "</span><span>" + esc(o.label) + "</span></button>";
    }).join("");
    var verts = q.verticals
      ? '<div class="chips" role="group" aria-label="Verticals named">' + F.VERTICALS.map(function (v) {
          return '<button type="button" class="chip" data-v="' + esc(v) + '" aria-pressed="' + (state.verts.indexOf(v) >= 0) + '">' + esc(v) + "</button>";
        }).join("") + "</div>"
      : "";
    var follow = chosen >= 0
      ? '<div class="follow" id="follow"><p class="eyebrow">Follow-up</p><p>' + esc(q.opts[chosen].follow) + "</p></div>" +
        '<div class="bridge"><p class="eyebrow">Bridge to the next topic</p><p>\u201C' + esc(q.bridge) + "\u201D</p></div>"
      : "";
    var last = qi === N - 1;
    show(
      '<section class="card">' +
      "<div>" +
      '<div class="progress-row"><p class="eyebrow">' + esc(phase.name) + " \u00B7 question " + state.step + " of " + N + '</p>' +
      '<p class="running" aria-live="polite">Score so far <b>' + r.total + "</b> / " + r.maxPts + "</p></div>" +
      '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + state.step + '"><span style="width:' + (state.step / N * 100) + '%"></span></div>' +
      "</div>" +
      '<div class="script"><p class="eyebrow">Say</p><p>\u201C' + esc(q.say) + "\u201D</p></div>" +
      "<div><p class=\"eyebrow\">Ask</p><h1 class=\"q-title\">" + esc(q.ask) + "</h1></div>" +
      '<div class="opts" role="radiogroup" aria-label="' + esc(q.short) + '">' + opts + "</div>" +
      verts +
      (q.hint ? '<p class="hint">' + esc(q.hint) + "</p>" : "") +
      follow +
      '<div class="btn-row"><button type="button" class="btn quiet" id="back">Back</button>' +
      (chosen >= 0
        ? '<button type="button" class="btn" id="next">' + (last ? "Finish and see the result" : "Next question") + "</button>"
        : '<button type="button" class="btn quiet" id="skip">Skip for now</button>') +
      "</div>" +
      callMap(qi) +
      "</section>",
      { keepScroll: keepScroll }
    );
    appEl.querySelectorAll(".opt").forEach(function (b) {
      b.addEventListener("click", function () {
        state.answers[qi] = Number(b.getAttribute("data-oi"));
        renderQuestion(true);
        var f = document.getElementById("follow");
        if (f && f.scrollIntoView) f.scrollIntoView({ block: "nearest" });
      });
    });
    appEl.querySelectorAll(".chip").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-v"), k = state.verts.indexOf(v);
        if (k >= 0) state.verts.splice(k, 1); else state.verts.push(v);
        b.setAttribute("aria-pressed", String(k < 0));
      });
    });
    appEl.querySelectorAll(".map-item").forEach(function (b) {
      b.addEventListener("click", function () { goto(Number(b.getAttribute("data-go"))); });
    });
    on("#back", function () { goto(state.step - 1); });
    on("#next", function () { goto(state.step + 1); });
    on("#skip", function () { goto(state.step + 1); });
  }

  /* Gauge and radar */
  function gaugeSvg(pct) {
    var gx = 10 + pct * 3;
    return '<svg viewBox="0 0 320 76" role="img" aria-label="Score ' + pct + ' per cent">' +
      '<rect x="10" y="30" width="150" height="14" fill="#8A8580"/>' +
      '<rect x="160" y="30" width="60" height="14" fill="#BDB8B3"/>' +
      '<rect x="220" y="30" width="90" height="14" fill="#E3DFDB"/>' +
      '<polygon points="' + (gx - 7) + ",6 " + (gx + 7) + ",6 " + gx + ',24" fill="#FA4632"/>' +
      '<rect x="' + (gx - 1) + '" y="24" width="2" height="26" fill="#FA4632"/>' +
      '<text class="g-label" x="85" y="64" text-anchor="middle">No-go \u00B7 under ' + F.HOLD_PCT + "%</text>" +
      '<text class="g-label" x="190" y="64" text-anchor="middle">Hold</text>' +
      '<text class="g-label" x="265" y="64" text-anchor="middle">Go \u00B7 ' + F.GO_PCT + "%+</text></svg>";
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
    var s = '<svg viewBox="-50 0 440 300" role="img" aria-label="Section scores">';
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      s += '<polygon points="' + poly(F.AXES.map(function () { return f; })) + '" fill="none" stroke="#D4D0CC" stroke-width="1"/>';
    });
    F.AXES.forEach(function (a, i) {
      var p = at(i, R);
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#D4D0CC" stroke-width="1"/>';
    });
    s += '<polygon points="' + poly(secPct.map(function (p) { return Math.max(p === null ? 0 : p, 4) / 100; })) + '" fill="#1E1E1E" fill-opacity="0.14" stroke="#1E1E1E" stroke-width="2"/>';
    F.AXES.forEach(function (a, i) {
      var p = at(i, R + 26), anchor = p[0] < cx - 8 ? "end" : p[0] > cx + 8 ? "start" : "middle";
      s += '<text class="r-label" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(a) + " " + (secPct[i] === null ? "\u2013" : secPct[i] + "%") + "</text>";
    });
    return s + "</svg>";
  }

  function listBlock(title, idxs) {
    if (!idxs.length) return "";
    return '<div class="list-block"><h2 class="eyebrow">' + title + "</h2>" + idxs.map(function (i) {
      return '<div class="item"><b>' + esc(Q[i].short) + ".</b> " + esc(optAt(i).label) + "</div>";
    }).join("") + "</div>";
  }

  /* Wrap-up when questions are still open, then the result and closing script */
  function renderClose() {
    var r = compute();
    if (r.skipped.length && !state.finish) {
      var list = r.skipped.map(function (i) {
        return '<li><button type="button" class="map-item" data-go="' + (i + 1) + '"><span class="mk">\u2013</span><span>' + (i + 1) + ". " + esc(Q[i].short) + "</span></button></li>";
      }).join("");
      var enough = r.answered >= F.MIN_ANSWERS;
      show(
        '<section class="card">' +
        '<p class="eyebrow">Close and next steps</p>' +
        '<h1 class="q-title">' + r.skipped.length + (r.skipped.length === 1 ? " question is" : " questions are") + " still open</h1>" +
        '<p class="lede">If there is time, go back and ask them now. Otherwise you can finish with what you have. The result then uses the answered questions only.</p>' +
        '<ol class="map-list">' + list + "</ol>" +
        (enough ? "" : '<p class="hint">Please answer at least ' + F.MIN_ANSWERS + " questions to see a result. You have answered " + r.answered + ".</p>") +
        '<div class="btn-row"><button type="button" class="btn quiet" id="back">Back</button>' +
        '<button type="button" class="btn" id="finish"' + (enough ? "" : " disabled") + ">Finish with what we have</button></div>" +
        "</section>"
      );
      appEl.querySelectorAll(".map-item").forEach(function (b) {
        b.addEventListener("click", function () { goto(Number(b.getAttribute("data-go"))); });
      });
      on("#back", function () { goto(N); });
      on("#finish", function () { state.finish = true; render(); });
      return;
    }
    var c = closing(r);
    show(
      '<section class="card">' +
      '<p class="eyebrow">Close and next steps \u00B7 internal result' + (state.company ? " \u00B7 " + esc(state.company) : "") + "</p>" +
      '<div><h1 class="verdict">' + r.verdict + '</h1><p class="verdict-sub">' + r.line + " \u00B7 " + r.total + " of " + r.maxPts + " points (" + r.pct + "%)</p></div>" +
      gaugeSvg(r.pct) +
      '<p class="why">' + esc(r.reasons.join(" ")) + (r.skipped.length ? " Based on " + r.answered + " of " + N + " questions." : "") + "</p>" +
      radarSvg(r.secPct) +
      listBlock("Top strengths", r.strengths) +
      listBlock("Top gaps", r.gaps) +
      '<div class="script"><p class="eyebrow">' + esc(c.title) + '</p><p>\u201C' + esc(c.say) + "\u201D</p></div>" +
      '<div class="list-block"><h2 class="eyebrow">Next steps</h2><ul class="steps">' + c.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></div>" +
      (c.decline
        ? '<div class="script"><p class="eyebrow">Polite decline, to send in writing</p><p id="decline-text">\u201C' + esc(c.decline) + '\u201D</p><div class="btn-row"><button type="button" class="btn quiet" id="copy-decline">Copy decline text</button></div></div>'
        : "") +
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
      '<button type="button" class="btn quiet" id="back">Back to the questions</button>' +
      '<button type="button" class="btn quiet" id="restart">Start a new call</button>' +
      "</div>" +
      '<p class="msg" id="msg" aria-live="polite">' + esc(state.copyMsg + (state.copyMsg && state.saveStatus ? " " : "") + state.saveStatus) + "</p>" +
      (state.showFallback
        ? '<div class="field"><label for="fallback">Summary text. Select all and copy if the button did not work.</label><textarea id="fallback" class="fallback" readonly>' + esc(summaryText()) + "</textarea></div>"
        : "") +
      '<div class="close-logo"><img src="assets/Logo-01.svg" alt="UniVicoustic. Makes sound sense." width="190" height="44"></div>' +
      "</section>"
    );
    bindFields({ "f-company": "company", "f-country": "country", "f-contact": "contact", "f-kam": "kam", "f-notes": "notes" });
    on("#copy", function () { doCopy(summaryText(), "Summary copied. Paste it into Copper."); });
    on("#copy-decline", function () { doCopy(DECLINE, "Decline text copied."); });
    on("#save", doSave);
    on("#back", function () { state.finish = false; goto(N); });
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
    box.innerHTML = '<label for="fallback">Text to copy. Select all and copy if the button did not work.</label><textarea id="fallback" class="fallback" readonly></textarea>';
    var msg = document.getElementById("msg");
    msg.parentNode.insertBefore(box, msg.nextSibling);
    var ta = box.querySelector("textarea");
    ta.addEventListener("focus", function () { ta.select(); });
  }
  function doCopy(text, okMsg) {
    showFallbackBox();
    var ta = document.getElementById("fallback");
    if (ta) ta.value = text;
    function fallbackCopy() {
      try {
        ta.focus(); ta.select();
        var ok = document.execCommand && document.execCommand("copy");
        setMsg(ok ? okMsg : "Copying was blocked. The text is in the box below: select it and copy.");
      } catch (e) {
        setMsg("Copying was blocked. The text is in the box below: select it and copy.");
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { setMsg(okMsg); }, fallbackCopy);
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
      body: JSON.stringify(savePackage())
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

  /* Objections drawer */
  var drawerOpen = false;
  var opener = document.getElementById("open-objections");
  function renderDrawer() {
    if (!drawerOpen) { drawerEl.innerHTML = ""; return; }
    drawerEl.innerHTML =
      '<div class="scrim" id="scrim"></div>' +
      '<aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">' +
      '<div class="drawer-head"><h2 id="drawer-title">Handling common objections</h2><button type="button" class="btn quiet small" id="close-drawer">Close</button></div>' +
      '<p class="hint">Suggested replies in plain English. Adapt them to the conversation, and do not quote prices.</p>' +
      F.OBJECTIONS.map(function (o) {
        return "<details><summary>" + esc(o.q) + "</summary><p>" + esc(o.a) + "</p></details>";
      }).join("") +
      "</aside>";
    document.getElementById("close-drawer").addEventListener("click", function () { setDrawer(false); });
    document.getElementById("scrim").addEventListener("click", function () { setDrawer(false); });
    var first = drawerEl.querySelector("summary");
    if (first) first.focus();
  }
  function setDrawer(v) {
    drawerOpen = v;
    if (opener) opener.setAttribute("aria-expanded", String(v));
    document.body.classList.toggle("drawer-open", v);
    renderDrawer();
    if (!v && opener) opener.focus();
  }
  if (opener) opener.addEventListener("click", function () { setDrawer(!drawerOpen); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawerOpen) setDrawer(false); });

  function render() {
    if (state.step === 0) renderIntro();
    else if (state.step <= N) renderQuestion(false);
    else renderClose();
  }

  render();
  /* Test hook, harmless in production: lets automated checks inspect state. */
  window.__fitcheck = { state: function () { return state; }, render: render };
})();
