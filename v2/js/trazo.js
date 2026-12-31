/* Trazo: «Escríbenos» a mano, con los mismos hilos que las ilustraciones.
   Cada letra es una línea central dibujada a mano (abajo) y encima van ~26 hilos
   que se separan y se cruzan un poco, como en la pieza del método. */
(function () {
  'use strict';
  // y hacia arriba; altura de la x = 1. Cada letra: [ancho de avance, trazos]
  var E = [1.62, [[[1.42, 1.80], [1.30, 2.12], [.92, 2.26], [.52, 2.08], [.38, 1.72], [.58, 1.36], [1.02, 1.24], [.62, 1.14], [.20, .84], [.08, .42], [.32, .06], [.78, -.04], [1.22, .12], [1.62, .30]]]],
    s = [.86, [[[0, .30], [.22, .66], [.42, 1.08], [.47, .90], [.62, .56], [.62, .20], [.40, .0], [.14, .06], [.30, .02], [.58, .04], [.86, .30]]]],
    c = [.86, [[[0, .30], [.24, .78], [.52, 1.02], [.74, .92], [.70, .80], [.52, .98], [.26, .84], [.16, .46], [.28, .08], [.56, -.02], [.86, .30]]]],
    r = [.84, [[[0, .30], [.16, .72], [.26, 1.12], [.33, .92], [.50, .88], [.66, .93], [.60, .66], [.50, .30], [.56, .04], [.70, .06], [.84, .30]]]],
    i = [.74, [[[0, .30], [.14, .62], [.24, 1.0], [.20, .56], [.17, .18], [.30, -.01], [.52, .08], [.74, .34]], [[.10, 1.36], [.20, 1.58], [.36, 1.86]]]],
    b = [.94, [[[0, .30], [.26, .86], [.48, 1.52], [.50, 2.08], [.34, 2.20], [.20, 1.80], [.15, 1.10], [.14, .42], [.26, .04], [.50, .0], [.70, .26], [.70, .66], [.54, .90], [.52, .78], [.70, .72], [.94, .82]]]],
    e = [.80, [[[-.02, .80], [.10, .50], [.34, .54], [.58, .78], [.52, 1.02], [.32, 1.02], [.16, .72], [.18, .30], [.36, .01], [.60, .06], [.80, .30]]]],
    n = [1.08, [[[0, .30], [.12, .72], [.22, 1.0], [.24, .60], [.20, .04], [.30, .52], [.52, .94], [.72, .92], [.74, .56], [.74, .18], [.84, .0], [.98, .10], [1.08, .30]]]],
    o = [.96, [[[0, .30], [.18, .70], [.48, 1.0], [.30, .92], [.14, .52], [.24, .10], [.48, .0], [.70, .30], [.70, .74], [.50, 1.0], [.46, .86], [.66, .76], [.96, .80]]]],
    fin = [2.0, [[[0, .80], [.20, .92], [.40, 1.12], [.44, .92], [.60, .58], [.62, .20], [.36, -.04], [-.10, -.02], [-.34, -.22], [.10, -.42], [.70, -.34], [1.30, -.10], [2.1, .22]]]];
  function curva(P, paso) { // Catmull-Rom a puntos equiespaciados
    var o = [], k, t, n = P.length, g = function (i) { return P[Math.max(0, Math.min(n - 1, i))]; };
    for (k = 0; k < n - 1; k++) { var a = g(k - 1), b0 = g(k), c0 = g(k + 1), d = g(k + 2); for (t = 0; t < 1; t += .05) { var q = t * t, u = q * t; o.push([0, 1].map(function (m) { return .5 * (2 * b0[m] + (c0[m] - a[m]) * t + (2 * a[m] - 5 * b0[m] + 4 * c0[m] - d[m]) * q + (3 * b0[m] - a[m] - 3 * c0[m] + d[m]) * u); })); } }
    o.push(P[n - 1]); var R = [o[0]], ac = 0;
    for (k = 1; k < o.length; k++) { var dx = o[k][0] - o[k - 1][0], dy = o[k][1] - o[k - 1][1], L = Math.hypot(dx, dy); ac += L; if (ac >= paso) { R.push(o[k]); ac = 0; } }
    return R;
  }
  var x = 0, linea = [], tildes = [];
  [E, s, c, r, i, b, e, n, o, fin].forEach(function (l) { l[1].forEach(function (tr, k) { var q = tr.map(function (p) { return [p[0] + x, p[1]]; }); if (k) tildes.push(q); else linea = linea.concat(linea.length ? q.slice(1) : q); }); x += l[0]; });
  var sesgo = function (p) { return [p[0] + p[1] * .20, p[1]]; };
  var TR = [curva(linea.map(sesgo), .022)].concat(tildes.map(function (t) { return curva(t.map(sesgo), .022); }));
  var caja = [Infinity, Infinity, -Infinity, -Infinity]; TR.forEach(function (t) { t.forEach(function (p) { caja[0] = Math.min(caja[0], p[0]); caja[1] = Math.min(caja[1], p[1]); caja[2] = Math.max(caja[2], p[0]); caja[3] = Math.max(caja[3], p[1]); }); });
  var AIRE = .16, AN = caja[2] - caja[0] + AIRE * 2, AL = caja[3] - caja[1] + AIRE * 2;
  TR = TR.map(function (t) { return t.map(function (p, k) { var a = t[Math.max(0, k - 5)], b1 = t[Math.min(t.length - 1, k + 5)], dx = b1[0] - a[0], dy = b1[1] - a[1], L = Math.hypot(dx, dy) || 1; return [p[0] - caja[0] + AIRE, caja[3] - p[1] + AIRE, dy / L, dx / L]; }); });

  window.Trazo = function (canvas, op) {
    op = op || {}; var g = canvas.getContext('2d'), H = op.hilos || 34, col = op.colores || ['#141414', '#e6e1d8'], az = 7, r01 = function () { az = (az * 16807) % 2147483647; return az / 2147483647; }, S = [];
    for (var k = 0; k < H; k++) S.push({ d: (r01() - .5) * (k % 8 === 3 ? 4.2 : 2), f1: 1.1 + r01() * 2.2, f2: 3 + r01() * 5, a: r01() * 6.28, b: r01() * 6.28, op: .6 + r01() * .4, c: k % 9 === 4 ? 1 : 0, w: .7 + r01() * .55, tarde: r01() * .05, ini: Math.floor(r01() * 9), fin: Math.floor(r01() * 14) });
    var api = { AN: AN, AL: AL,
      // avance 0..1: cuánto se ha escrito; t: respiración de los hilos
      pintar: function (avance, t) {
        var d = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = w * AL / AN; if (canvas.width !== Math.round(w * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
        var z = canvas.width / AN, total = TR[0].length + TR[1].length * 2.2; g.clearRect(0, 0, canvas.width, canvas.height); g.lineJoin = g.lineCap = 'round';
        S.forEach(function (s) {
          var av = Math.max(0, Math.min(1, (avance - s.tarde) / (1 - .05))) * total; g.strokeStyle = col[s.c]; g.globalAlpha = s.op; g.lineWidth = Math.max(.75 * d, s.w * z * .0062); g.beginPath();
          TR.forEach(function (T, m) {
            var hasta = m ? Math.min(T.length, (av - TR[0].length) / 2.2) : Math.min(T.length, av), base = m * 90;
            var q0 = m ? s.ini / 3 | 0 : s.ini; hasta = Math.min(hasta, T.length - (m ? s.fin / 3 : s.fin)); // puntas deshilachadas
            for (var k = q0; k < hasta; k++) { var p = T[k], u = (k + base) * .022, sep = (s.d * .046 + .040 * Math.sin(u * s.f1 + s.a + t * .5) + .014 * Math.sin(u * s.f2 + s.b - t * .4)) * (.66 + .5 * Math.abs(p[2])); var X = (p[0] + p[2] * sep) * z, Y = (p[1] + p[3] * sep) * z; if (k > q0) g.lineTo(X, Y); else g.moveTo(X, Y); }
          });
          g.stroke();
        }); g.globalAlpha = 1;
      } };
    return api;
  };
})();
