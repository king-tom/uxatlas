
(function () {
'use strict';
function n(x) { return Math.round(x * 100) / 100; }
function R(k, x, y, w, h, r) { return '<rect class="' + k + '" x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '"' + (r ? ' rx="' + r + '"' : '') + '/>'; }
function C(k, x, y, r) { return '<circle class="' + k + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
function D(k, d) { return '<path class="' + k + '" d="' + d + '"/>'; }
function B(k, x, h, w, u) { return R(k, x, u - h, w, h); }
function pt(cx, cy, r, g) { var a = (g - 90) * Math.PI / 180; return n(cx + r * Math.cos(a)) + ' ' + n(cy + r * Math.sin(a)); }
function S(cx, cy, r0, r1, g0, g1, f) {
f = f || 0; var h = (g1 - g0) / 2, m = g0 + h, w = function (r) { return Math.asin(Math.min(1, f / 2 / r)) * 180 / Math.PI; }, gross = g1 - g0 > 180 ? 1 : 0;
var a = w(r1), d = 'M' + pt(cx, cy, r1, g0 + a) + 'A' + r1 + ' ' + r1 + ' 0 ' + gross + ' 1 ' + pt(cx, cy, r1, g1 - a);
if (r0) { var i = w(r0); return d + 'L' + pt(cx, cy, r0, g1 - i) + 'A' + r0 + ' ' + r0 + ' 0 ' + gross + ' 0 ' + pt(cx, cy, r0, g0 + i) + 'Z'; }
return d + 'L' + pt(cx, cy, f / 2 / Math.sin(Math.min(h, 90) * Math.PI / 180), m) + 'Z';
}
function F(x0, y0, x1, y1, h) { var m = (x0 + x1) / 2; return 'M' + x0 + ' ' + y0 + 'C' + m + ' ' + y0 + ' ' + m + ' ' + y1 + ' ' + x1 + ' ' + y1 + 'v' + h + 'C' + m + ' ' + (y1 + h) + ' ' + m + ' ' + (y0 + h) + ' ' + x0 + ' ' + (y0 + h) + 'Z'; }
function poly(p) { return 'M' + p.map(function (q) { return n(q[0]) + ' ' + n(q[1]); }).join('L') + 'Z'; }
function innen(p, d) {
var k = p.map(function (a, i) { var b = p[(i + 1) % p.length], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return { x: a[0] - y / l * d, y: a[1] + x / l * d, u: x, v: y }; });
return k.map(function (b, i) { var a = k[(i + k.length - 1) % k.length], det = a.u * b.v - a.v * b.u, t = ((b.x - a.x) * b.v - (b.y - a.y) * b.u) / det; return [a.x + t * a.u, a.y + t * a.v]; });
}
function loch(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z'; }
var K = { A: [4, 14], B: [11, 6], C: [18, 9], D: [24, 5], E: [34, 4], F: [44, 11], G: [40, 19], H: [43, 26], I: [36, 31], J: [35, 40], K: [27, 44], L: [24, 36], M: [14, 35], N: [6, 27], P: [17, 21], Q: [29, 20] };
function flaeche(s) { return s.split('').map(function (c) { return K[c]; }); }
var GEBIET = ['ABCPN', 'CDEQP', 'EFGHIQ', 'NPQLM', 'QIJKL'].map(flaeche), KUESTE = poly(flaeche('ABCDEFGHIJKLMN'));
function figur(k, x, y) { return C(k, x, y + 3.5, 3.5) + D(k, 'M' + (x - 5) + ' ' + (y + 18) + 'v-5a5 5 0 0 1 10 0v5z'); }
function netz(r) {
function e(q, i) { var a = (i * 72 - 90) * Math.PI / 180; return [24 + q * Math.cos(a), 26 + q * Math.sin(a)]; }
return r.map(function (q, i) { return D('t', poly(innen([e(22, i), e(22, i + 1), e(r[(i + 1) % 5] + 2, i + 1), e(q + 2, i)], .9))); }).join('') + D('v', poly(r.map(e)));
}
function stufe(k, y, h) { var a = function (v) { return 20 - (v - 4) * .4; }; return D(k, poly([[24 - a(y), y], [24 + a(y), y], [24 + a(y + h), y + h], [24 - a(y + h), y + h]])); }
function sichel(links) { var x = links ? 18 : 30, a = links ? 30 : 18, r = 15, q = 14, d = 12, t = (d * d + q * q - r * r) / (2 * d), y = Math.sqrt(q * q - t * t), sx = links ? x + t : x - t, f = links ? 0 : 1; return 'M' + n(sx) + ' ' + n(24 - y) + 'A14 14 0 1 ' + f + ' ' + n(sx) + ' ' + n(24 + y) + 'A15 15 0 0 ' + (1 - f) + ' ' + n(sx) + ' ' + n(24 - y) + 'Z'; }
function linse() { var y = Math.sqrt(13 * 13 - 36); return 'M24 ' + n(24 - y) + 'A13 13 0 0 1 24 ' + n(24 + y) + 'A13 13 0 0 1 24 ' + n(24 - y) + 'Z'; }
var WINKEL = D('t', 'M4 4h3v37h37v3h-40z');
var V = {
'bar-chart': B('v', 4, 18, 7, 44) + B('v', 15, 40, 7, 44) + B('v', 26, 25, 7, 44) + B('v', 37, 32, 7, 44),
'stacked-bar-chart': B('v', 4, 13, 10, 44) + B('t', 4, 13, 10, 29) + B('v', 19, 21, 10, 44) + B('t', 19, 17, 10, 21) + B('v', 34, 9, 10, 44) + B('t', 34, 21, 10, 33),
'grouped-bar-chart': B('v', 4, 20, 8, 44) + B('t', 13, 36, 8, 44) + B('v', 27, 40, 8, 44) + B('t', 36, 16, 8, 44),
'waterfall-chart': B('v', 4, 40, 6.4, 44) + R('t', 12.4, 4, 6.4, 11) + R('t', 20.8, 15, 6.4, 13) + R('t', 29.2, 19, 6.4, 9) + B('v', 37.6, 25, 6.4, 44),
'bullet-graph': D('t', 'M4 12h28v6H4zM4 30h28v6H4zM40 12h4v24h-4zM26 20h6v8h-6z') + R('v', 4, 20, 20, 8) + R('v', 34, 8, 4, 32),
'radar-chart': netz([15, 6, 14, 8, 13]),
'dot-plot-dumbbell': R('t', 15, 7.5, 14, 3) + R('t', 23, 22.5, 11, 3) + R('t', 15, 37.5, 5, 3) + C('t', 9, 9, 5) + C('v', 35, 9, 5) + C('t', 17, 24, 5) + C('v', 39, 24, 5) + C('t', 9, 39, 5) + C('v', 25, 39, 5),
'slope-chart': R('t', 4, 4, 3, 40) + R('t', 41, 4, 3, 40) + D('vl', 'M12.5 38L35.5 10') + D('tl', 'M12.5 14L19 16.8M33.5 23.1L35.5 24'),
'population-pyramid': R('v', 16, 4, 7, 8.5) + R('v', 9, 14.5, 14, 8.5) + R('v', 4, 25, 19, 8.5) + R('v', 7, 35.5, 16, 8.5) + R('t', 25, 4, 10, 8.5) + R('t', 25, 14.5, 16, 8.5) + R('t', 25, 25, 19, 8.5) + R('t', 25, 35.5, 14, 8.5),
'pictogram-chart': figur('v', 9, 4) + figur('v', 24, 4) + figur('v', 39, 4) + figur('v', 9, 26) + figur('v', 24, 26) + figur('t', 39, 26),
'radial-bar-chart': D('v', S(24, 24, 16, 21, 0, 285)) + D('v', S(24, 24, 9, 14, 0, 215)) + D('v', S(24, 24, 2, 7, 0, 130)),
'area-chart': D('vl', 'M6.5 28L18 15L29 21.5L41.5 6.5') + D('t', 'M4 36.8L18.6 20.6L29.8 27.2L44 10.2V44H4z'),
'gantt-chart': R('v', 4, 4, 17, 8.5) + R('v', 13, 14.5, 17, 8.5) + R('v', 22, 25, 13, 8.5) + R('v', 29, 35.5, 15, 8.5),
'line-chart': WINKEL + D('vl', 'M12 33L20 20L29 26L41 9'),
'sparkline': R('t', 4, 17, 14, 14, 2) + D('vs', 'M23 29L27.5 19L32 31L36.5 15L40.5 22') + C('v', 40.5, 22.5, 3.5),
'dual-axis-chart': R('v', 4, 4, 3, 40) + R('t', 41, 4, 3, 40) + D('vs', 'M12 21L19 9L27 17L36 7') + D('ts', 'M12 38L20 32L28 37L36 25'),
'combo-chart': D('vs', 'M8 22L18 9L29 15L40 6') + B('t', 4, 14, 8, 44) + B('t', 14.7, 24, 8, 44) + B('t', 25.3, 18, 8, 44) + B('t', 36, 27, 8, 44),
'pie-chart': D('v', S(24, 24, 0, 20, 0, 130, 2)) + D('t', S(24, 24, 0, 20, 130, 215, 2)) + D('t', S(24, 24, 0, 20, 215, 360, 2)),
'sankey-diagram': D('t', F(8, 10, 40, 4, 14)) + D('t', F(8, 24, 40, 24, 8)) + D('t', F(8, 32, 40, 38, 6)) + R('v', 4, 10, 4, 28) + R('v', 40, 4, 4, 14) + R('v', 40, 24, 4, 8) + R('v', 40, 38, 4, 6),
'treemap': R('v', 4, 6, 21, 22) + R('v', 4, 30, 21, 12) + R('t', 27, 6, 17, 15) + R('t', 27, 23, 9, 19) + R('t', 38, 23, 6, 19),
'funnel-chart': stufe('v', 4, 8.5) + stufe('v', 14.5, 8.5) + stufe('v', 25, 8.5) + stufe('v', 35.5, 8.5),
'venn-network-charts': D('t', sichel(true)) + D('t', sichel(false)) + D('v', linse()),
'word-cloud': R('t', 15, 4, 17, 6, 3) + R('v', 4, 12, 28, 11, 5.5) + R('t', 34, 14, 10, 7, 3.5) + R('t', 6, 25, 12, 7, 3.5) + R('v', 20, 25, 22, 9, 4.5) + R('t', 12, 37, 20, 6, 3),
'network-diagram': D('tn', 'M24 23L9 10M24 23L39 12M24 23L10 38M24 23L38 38M9 10L39 12M10 38L38 38') + C('v', 24, 23, 6.5) + C('v', 9, 9, 5) + C('v', 39, 11, 5) + C('v', 10, 39, 5) + C('v', 38, 39, 5),
'sunburst-chart': C('v', 24, 24, 5) + D('v', S(24, 24, 7, 13, 0, 150, 2)) + D('v', S(24, 24, 7, 13, 150, 240, 2)) + D('v', S(24, 24, 7, 13, 240, 360, 2)) + D('t', S(24, 24, 15, 21, 0, 60, 2)) + D('t', S(24, 24, 15, 21, 60, 150, 2)) + D('t', S(24, 24, 15, 21, 240, 300, 2)),
'box-plot': R('t', 11.5, 10, 3, 6) + R('t', 11.5, 38, 3, 6) + R('v', 5, 18, 16, 10) + R('v', 5, 30, 16, 6) + R('t', 33.5, 4, 3, 5) + R('t', 33.5, 29, 3, 8) + R('v', 27, 11, 16, 6) + R('v', 27, 19, 16, 8),
'choropleth-map': ['t', 'l', 'v', 'l', 't'].map(function (k, i) { return D(k, poly(innen(GEBIET[i], .8))); }).join(''),
'heatmap-chart': (function () { var m = ['lttl', 'tvvt', 'ltvt', 'lltl'], s = ''; m.forEach(function (z, y) { z.split('').forEach(function (k, x) { s += R(k, 4 + x * 10.5, 4 + y * 10.5, 8.5, 8.5); }); }); return s; })(),
'histogram': D('v', 'M4 44V34h8V20h8V4h8v12h8v16h8v12z'),
'scatterplot': WINKEL + C('v', 13, 34, 3) + C('v', 18, 25, 3) + C('v', 23, 33, 3) + C('v', 26, 20, 3) + C('v', 32, 27, 3) + C('v', 33, 12, 3) + C('v', 40, 19, 3) + C('v', 41, 8, 3),
'symbol-map': D('t hohl', KUESTE + loch(15, 21, 6.5) + loch(32, 15, 9) + loch(29, 34, 5.5)) + C('v', 15, 21, 4.5) + C('v', 32, 15, 7) + C('v', 29, 34, 3.5),
'small-multiples': [[4, 4], [26, 4], [4, 26], [26, 26]].map(function (q, i) { var h = [[7, 11, 6], [10, 6, 12], [5, 8, 12], [12, 7, 9]][i]; return D('v', 'M' + q[0] + ' ' + (q[1] + 14) + h.map(function (v, j) { return (j ? 'h1.5' : '') + 'v' + -v + 'h5v' + v; }).join('') + 'z') + R('t', q[0], q[1] + 15.5, 18, 2.5); }).join('')
};
function svg(id) { return V[id] ? '<svg class="pk" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + V[id] + '</svg>' : ''; }
var GRUPPEN = [
['dataviz-comparison', 'Werte vergleichen', 'bar-chart grouped-bar-chart stacked-bar-chart waterfall-chart bullet-graph radar-chart dot-plot-dumbbell slope-chart population-pyramid pictogram-chart radial-bar-chart'.split(' ')],
['dataviz-trend', 'Verlauf zeigen', 'line-chart area-chart sparkline combo-chart dual-axis-chart gantt-chart'.split(' ')],
['dataviz-shares-relations', 'Anteile und Beziehungen', 'pie-chart sunburst-chart treemap funnel-chart sankey-diagram venn-network-charts network-diagram word-cloud'.split(' ')],
['dataviz-distribution-maps', 'Verteilung und Karten', 'histogram box-plot scatterplot heatmap-chart choropleth-map symbol-map'.split(' ')],
['dataviz-readability', 'Daten lesbar machen', ['small-multiples']]
];
window.CHART_PIKTO = { svg: svg, ids: Object.keys(V), gruppen: GRUPPEN, helfer: { R: R, C: C, D: D, S: S, F: F, pt: pt, poly: poly, GEBIET: GEBIET } };
})();


(function (K) {
'use strict';
K.pikto = function (id) { return window.CHART_PIKTO ? window.CHART_PIKTO.svg(id) : ''; };
K.hatBild = function (id) { var B = window.CHART_BILD; return !!(B && B.text[id]); };
K.bildBand = function (id) {
if (!K.hatBild(id)) return '';
var B = window.CHART_BILD, TB = K.T.band;
K.resetBands();
return K.band({ kind: 'diagram', label: TB.art.diagramm, sub: TB.unter.funnel, caption: B.text[id].cap, inner: B.bild(id), flat: true });
};
})(window.AtlasApp = window.AtlasApp || {});
