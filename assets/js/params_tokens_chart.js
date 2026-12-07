(function () {
  var families = JSON.parse(document.getElementById("ptc-data").textContent);
  var fig = document.getElementById("ptc");
  var plot = fig.querySelector(".ptc-plot");
  var tip = fig.querySelector(".ptc-tip");
  var NS = "http://www.w3.org/2000/svg";

  var W = 900, H = 560, m = { l: 76, r: 24, t: 20, b: 58 };
  var X0 = 7, X1 = 10, Y0 = 11, Y1 = 13;            // log10 domains
  var pw = W - m.l - m.r, ph = H - m.t - m.b;
  var x = function (v) { return m.l + (Math.log10(v) - X0) / (X1 - X0) * pw; };
  var y = function (v) { return m.t + ph - (Math.log10(v) - Y0) / (Y1 - Y0) * ph; };
  var EMAX = Math.max.apply(null, families.map(function (f) { return f.epochs; }));
  var RMAX = 34;
  var r = function (e) { return RMAX * Math.sqrt(e / EMAX); };   // area ∝ epochs

  function fmtParams(v) { return v >= 1e9 ? (v / 1e9).toFixed(2).replace(/\.?0+$/, "") + " B" : Math.round(v / 1e6 * 10) / 10 + " M"; }
  function fmtTokens(v) { return v >= 1e12 ? (v / 1e12).toFixed(2) + " T" : (v / 1e9).toFixed(1) + " B"; }
  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "ptc-svg" });
  plot.appendChild(svg);

  // Grid + ticks
  var grid = el("g", { class: "ptc-grid" }, svg);
  var xt = [[1e7, "10 M"], [1e8, "100 M"], [1e9, "1 B"], [1e10, "10 B"]];
  var yt = [[1e11, "100 B"], [1e12, "1 T"], [1e13, "10 T"]];
  xt.forEach(function (t) {
    el("line", { x1: x(t[0]), x2: x(t[0]), y1: m.t, y2: m.t + ph }, grid);
    el("text", { x: x(t[0]), y: m.t + ph + 20, class: "ptc-tick", "text-anchor": "middle" }, svg, t[1]);
  });
  yt.forEach(function (t) {
    el("line", { x1: m.l, x2: m.l + pw, y1: y(t[0]), y2: y(t[0]) }, grid);
    el("text", { x: m.l - 10, y: y(t[0]) + 4, class: "ptc-tick", "text-anchor": "end" }, svg, t[1]);
  });
  // Minor log ticks (2..9) as short marks on the axes
  for (var d = X0; d < X1; d++) for (var k = 2; k < 10; k++) {
    var xv = x(k * Math.pow(10, d));
    el("line", { x1: xv, x2: xv, y1: m.t + ph, y2: m.t + ph + 4, class: "ptc-axis" }, svg);
  }
  for (d = Y0; d < Y1; d++) for (k = 2; k < 10; k++) {
    var yv = y(k * Math.pow(10, d));
    el("line", { x1: m.l - 4, x2: m.l, y1: yv, y2: yv, class: "ptc-axis" }, svg);
  }
  el("line", { x1: m.l, x2: m.l + pw, y1: m.t + ph, y2: m.t + ph, class: "ptc-axis" }, svg);
  el("line", { x1: m.l, x2: m.l, y1: m.t, y2: m.t + ph, class: "ptc-axis" }, svg);
  el("text", { x: m.l + pw / 2, y: H - 12, class: "ptc-title", "text-anchor": "middle" }, svg, "Parameters");
  el("text", { x: 18, y: m.t + ph / 2, class: "ptc-title", "text-anchor": "middle",
               transform: "rotate(-90 18 " + (m.t + ph / 2) + ")" }, svg, "Total tokens seen");

  // Size legend (empty region right of centre, between the 1-4 T and 0.3 T rows)
  var lg = el("g", { class: "ptc-legend" }, svg);
  var lx0 = x(1.6e9), lyTitle = y(2.1e12), lyBase = lyTitle + 82;
  el("rect", { x: lx0 - 12, y: lyTitle - 18, width: 196, height: 122, rx: 6, class: "ptc-legend-bg" }, lg);
  var lx = lx0;
  el("text", { x: lx, y: lyTitle, class: "ptc-tick" }, lg, "Bubble area ∝ epochs");
  [5, 50, 150].forEach(function (e) {
    var rr = r(e);
    el("circle", { cx: lx + rr, cy: lyBase - rr, r: rr, class: "ptc-legend-circle" }, lg);
    el("text", { x: lx + rr, y: lyBase + 16, class: "ptc-tick", "text-anchor": "middle" }, lg, String(e));
    lx += 2 * rr + 18;
  });

  // Bubbles
  var marks = el("g", {}, svg), labels = el("g", {}, svg), hits = el("g", {}, svg);
  var rows = [];
  families.forEach(function (f) {
    var rr = r(f.epochs), cy = y(f.tokens);
    var xs = f.models.map(function (mm) { return x(mm.params); });
    f.models.forEach(function (mm, i) {
      var cx = xs[i];
      el("circle", { cx: cx, cy: cy, r: rr, class: "ptc-bubble" }, marks);
      if (mm.size) {
        if (rr >= 14) el("text", { x: cx, y: cy + 4, class: "ptc-size", "text-anchor": "middle" }, labels, mm.size);
        else el("text", { x: cx, y: cy - rr - 5, class: "ptc-size", "text-anchor": "middle" }, labels, mm.size);
      }
      var hit = el("circle", { cx: cx, cy: cy, r: Math.max(rr, 12), class: "ptc-hit", tabindex: 0,
                               "aria-label": mm.name + ": " + fmtParams(mm.params) + " parameters, " +
                               fmtTokens(f.tokens) + " tokens, " + f.epochs + " epochs" }, hits);
      var notes = [mm.note, f.note].filter(Boolean);
      var show = function () {
        tip.innerHTML = "<strong>" + mm.name + "</strong>" +
          "<div><span>Parameters</span><b>" + fmtParams(mm.params) + "</b></div>" +
          "<div><span>Tokens seen</span><b>" + fmtTokens(f.tokens) + "</b></div>" +
          "<div><span>Epochs</span><b>≈" + f.epochs + "</b></div>" +
          notes.map(function (n) { return "<p>" + n + "</p>"; }).join("");
        tip.hidden = false;
        var b = plot.getBoundingClientRect(), fb = fig.getBoundingClientRect(), s = b.width / W;
        var px = b.left - fb.left + cx * s, py = b.top - fb.top + (cy - rr) * s;
        var tw = tip.offsetWidth;
        tip.style.left = Math.min(Math.max(px - tw / 2, 0), fb.width - tw) + "px";
        tip.style.top = (py - tip.offsetHeight - 8) + "px";
      };
      var hide = function () { tip.hidden = true; };
      hit.addEventListener("mouseenter", show); hit.addEventListener("focus", show);
      hit.addEventListener("mouseleave", hide); hit.addEventListener("blur", hide);
      rows.push([mm.name, mm.params, f.tokens, f.epochs]);
    });
    // Family label
    var lo = Math.min.apply(null, xs), hi = Math.max.apply(null, xs);
    var p = { above: [ lo, cy - rr - (rr >= 14 ? 8 : 20), "middle" ],
              below: [ lo, cy + rr + 16, "middle" ],
              left:  [ lo - rr - 8, cy + 4, "end" ],
              right: [ hi + rr + 8, cy + 4, "start" ] }[f.label_pos];
    var famText = f.models.length === 1 ? f.models[0].name : f.family;
    el("text", { x: p[0], y: p[1], class: "ptc-family", "text-anchor": p[2] }, labels, famText);
  });

  // Data table
  var tb = fig.querySelector(".ptc-data tbody");
  rows.forEach(function (rw) {
    var tr = document.createElement("tr");
    [rw[0], fmtParams(rw[1]), fmtTokens(rw[2]), "≈" + rw[3]].forEach(function (c) {
      var td = document.createElement("td"); td.textContent = c; tr.appendChild(td);
    });
    tb.appendChild(tr);
  });
})();
