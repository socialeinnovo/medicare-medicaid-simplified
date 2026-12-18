/* Medicare and Medicaid, Simplified: the body figures on step 3.
   A realistic, shaded man and woman, front and back, drawn as SVG so the
   tap areas in app.js line up with them at any size. Each figure is centred
   on cx and fits the same box as before: head at y 18-78, shoulders at 90,
   hips at 200, feet at 410. Modest, medical-chart style. */
(function () {
  "use strict";

  // Smooth closed curve through points (Catmull-Rom turned into cubic Béziers).
  function smooth(pts, closed) {
    var n = pts.length, d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    var last = closed ? n : n - 1;
    for (var i = 0; i < last; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (!closed) { if (i === 0) p0 = p1; if (i + 2 >= n) p3 = p2; }
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += "C" + c1x.toFixed(1) + " " + c1y.toFixed(1) + " " + c2x.toFixed(1) + " " + c2y.toFixed(1) +
           " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return d + (closed ? "Z" : "");
  }
  // Right half (dx from the centre line, y) mirrored into a whole outline.
  function mirror(cx, half) {
    var right = half.map(function (p) { return [cx + p[0], p[1]]; });
    var left = half.slice().reverse().map(function (p) { return [cx - p[0], p[1]]; });
    return right.concat(left);
  }
  function path(d, cls, extra) { return '<path class="' + cls + '" d="' + d + '"' + (extra || "") + "/>"; }
  function line(cx, pts, cls) { return path(smooth(pts.map(function (p) { return [cx + p[0], p[1]]; }), false), cls || "contour"); }
  function both(cx, pts, cls) { return line(cx, pts, cls) + line(cx, pts.map(function (p) { return [-p[0], p[1]]; }), cls); }

  /* Body outline, neck down, right half, from the neck round the arm and
     down the leg to the crotch. */
  var SHAPE = {
    man: [
      [11, 72], [13, 84], [28, 88], [42, 93], [52, 103], [56, 120], [58, 142], [60, 160], [61, 182],
      [60, 204], [58, 216], [61, 228], [59, 241], [52, 247], [47, 236], [46, 220], [46, 204],
      [45, 180], [43, 160], [41, 140], [37, 116], [35, 136], [32, 160], [31, 180], [34, 200],
      [35, 228], [33, 260], [28, 292], [27, 306], [29, 330], [27, 356], [20, 384], [20, 396],
      [34, 404], [33, 410], [7, 410], [7, 396], [8, 380], [7, 350], [7, 312], [6, 290], [5, 250], [2, 222]
    ],
    woman: [
      [9, 72], [11, 84], [24, 88], [36, 92], [45, 101], [48, 118], [50, 140], [52, 160], [54, 182],
      [55, 204], [53, 214], [56, 226], [54, 238], [48, 243], [44, 232], [43, 216], [42, 200],
      [40, 178], [37, 158], [35, 138], [33, 118], [32, 138], [27, 162], [28, 178], [37, 200],
      [39, 226], [35, 258], [28, 290], [26, 306], [28, 330], [25, 356], [18, 384], [18, 396],
      [31, 403], [30, 409], [7, 409], [7, 396], [8, 380], [7, 350], [6, 312], [5, 290], [4, 250], [2, 222]
    ]
  };

  function head(cx, sex) {
    var w = sex === "woman" ? 22 : 24;
    return '<ellipse class="skin" cx="' + cx + '" cy="47" rx="' + w + '" ry="29"/>' +
      // ears
      '<ellipse class="skin" cx="' + (cx - w - 2) + '" cy="50" rx="5" ry="9"/>' +
      '<ellipse class="skin" cx="' + (cx + w + 2) + '" cy="50" rx="5" ry="9"/>';
  }

  function hair(cx, sex, side) {
    if (sex === "man") {
      return side === "front"
        ? path(smooth([[cx - 25, 44], [cx - 24, 26], [cx - 12, 17], [cx + 4, 16], [cx + 18, 20], [cx + 25, 32], [cx + 25, 44],
                       [cx + 20, 33], [cx + 8, 28], [cx - 6, 28], [cx - 18, 32]], true), "hair")
        : path(smooth([[cx - 25, 50], [cx - 25, 30], [cx - 14, 18], [cx, 16], [cx + 14, 18], [cx + 25, 30], [cx + 25, 50],
                       [cx + 18, 66], [cx, 70], [cx - 18, 66]], true), "hair");
    }
    return side === "front"
      ? path(smooth([[cx - 27, 88], [cx - 30, 60], [cx - 27, 30], [cx - 14, 16], [cx + 2, 14], [cx + 18, 19], [cx + 28, 32],
                     [cx + 30, 60], [cx + 27, 88], [cx + 20, 84], [cx + 22, 56], [cx + 19, 34], [cx + 6, 27], [cx - 8, 30],
                     [cx - 19, 38], [cx - 22, 56], [cx - 20, 84]], true), "hair")
      : path(smooth([[cx - 28, 90], [cx - 30, 60], [cx - 27, 30], [cx - 14, 16], [cx, 14], [cx + 14, 16], [cx + 27, 30],
                     [cx + 30, 60], [cx + 28, 90], [cx + 10, 96], [cx - 10, 96]], true), "hair");
  }

  function face(cx, sex) {
    var brow = sex === "woman" ? "contour soft" : "contour";
    return both(cx, [[5, 36], [11, 34], [17, 36]], brow) +
      '<ellipse class="eye" cx="' + (cx - 10) + '" cy="42" rx="4" ry="2.2"/>' +
      '<ellipse class="eye" cx="' + (cx + 10) + '" cy="42" rx="4" ry="2.2"/>' +
      line(cx, [[-2, 44], [-3, 54], [0, 56], [3, 55]], "contour soft") +
      line(cx, [[-7, 63], [0, 65], [7, 63]], sex === "woman" ? "lips" : "contour");
  }

  function clothes(cx, sex, side) {
    var briefs = side === "front"
      ? smooth([[cx - 34, 196], [cx + 34, 196], [cx + 36, 212], [cx + 10, 224], [cx, 232], [cx - 10, 224], [cx - 36, 212]], true)
      : smooth([[cx - 34, 192], [cx + 34, 192], [cx + 37, 214], [cx + 20, 230], [cx, 226], [cx - 20, 230], [cx - 37, 214]], true);
    if (sex === "man") return path(briefs, "cloth");
    var top = side === "front"
      ? smooth([[cx - 32, 116], [cx - 16, 112], [cx, 122], [cx + 16, 112], [cx + 32, 116], [cx + 33, 136], [cx + 18, 146], [cx, 140], [cx - 18, 146], [cx - 33, 136]], true)
      : smooth([[cx - 33, 124], [cx + 33, 124], [cx + 33, 138], [cx - 33, 138]], true);
    var straps = side === "front"
      ? line(cx, [[-24, 113], [-26, 98], [-24, 90]], "strap") + line(cx, [[24, 113], [26, 98], [24, 90]], "strap")
      : line(cx, [[-22, 125], [-20, 104], [-18, 90]], "strap") + line(cx, [[22, 125], [20, 104], [18, 90]], "strap");
    return path(top, "cloth") + straps + path(briefs, "cloth");
  }

  function details(cx, sex, side) {
    var s = "";
    if (side === "front") {
      // collarbones, navel, knees, wrists
      s += both(cx, [[4, 92], [16, 94], [30, 92]], "contour soft");
      s += '<ellipse class="navel" cx="' + cx + '" cy="182" rx="2" ry="3"/>';
      s += both(cx, [[11, 300], [17, 304], [23, 300]], "contour soft");
      s += both(cx, [[24, 250], [17, 258], [10, 252]], "contour soft");
      if (sex === "man") {
        s += both(cx, [[3, 104], [14, 118], [28, 122], [36, 112]]);
        s += line(cx, [[0, 128], [0, 172]], "contour soft");
        s += both(cx, [[8, 150], [16, 150]], "contour soft") + both(cx, [[8, 164], [15, 164]], "contour soft");
        s += both(cx, [[30, 150], [22, 196]], "contour soft");
      } else {
        s += both(cx, [[24, 160], [22, 182], [30, 200]], "contour soft");
      }
    } else {
      // spine, shoulder blades, back of knees
      s += line(cx, [[0, 90], [0, 186]], "contour soft");
      s += both(cx, [[10, 106], [24, 112], [28, 128], [16, 136]], "contour soft");
      s += both(cx, [[10, 290], [17, 294], [23, 290]], "contour soft");
      s += both(cx, [[26, 70], [14, 76], [12, 86]], "contour soft");
      if (sex === "man") s += both(cx, [[34, 104], [40, 112]], "contour soft");
    }
    // fingers hint
    s += both(cx, sex === "man" ? [[52, 238], [53, 246]] : [[47, 234], [48, 241]], "contour soft");
    return s;
  }

  function figure(cx, sex, side) {
    sex = sex === "woman" ? "woman" : "man";
    var outline = smooth(mirror(cx, SHAPE[sex]), true);
    var g = '<g class="person ' + sex + " " + side + '">';
    if (sex === "woman" && side === "front") {
      // long hair falls behind the shoulders
      g += path(smooth([[cx - 28, 40], [cx - 30, 70], [cx - 28, 100], [cx + 28, 100], [cx + 30, 70], [cx + 28, 40]], true), "hair");
    }
    g += path(outline, "skin") + head(cx, sex);
    if (side === "front") g += face(cx, sex);
    g += hair(cx, sex, side) + clothes(cx, sex, side) + details(cx, sex, side) + "</g>";
    return g;
  }

  /* Shared gradients; put once in the <svg>. */
  function defs() {
    return '<defs>' +
      '<linearGradient id="skinShade" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0" stop-color="#B98466"/><stop offset="0.3" stop-color="#D8A98A"/>' +
        '<stop offset="0.55" stop-color="#E2B697"/><stop offset="1" stop-color="#B07A5C"/>' +
      '</linearGradient>' +
      '<linearGradient id="clothShade" x1="0" x2="0" y1="0" y2="1">' +
        '<stop offset="0" stop-color="#5B6F8A"/><stop offset="1" stop-color="#43546C"/>' +
      '</linearGradient>' +
    '</defs>';
  }

  window.MMS_BODY = { figure: figure, defs: defs };
})();
