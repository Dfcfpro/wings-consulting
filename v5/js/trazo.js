/* Trazo: «Antes de escribirnos» con la letra del logotipo (Anton, licencia OFL), que se escribe sola.
   L tiene el contorno exacto de cada letra; T, el recorrido del bolígrafo por dentro. El contorno recorta el
   recorrido, así que lo que queda escrito es la letra tal cual. Solo están las letras que usa el texto. */
(function () {
  'use strict';
  // [ancho de avance, contorno]; misma escala que logo.svg: las mayúsculas van de y = 18 a y = 130
  var L = {"A":[63.1,"M1.90 130.00L12.70 18.28L50.59 18.28L61.19 130.00L40.05 130.00L38.47 111.97L25.01 111.97L23.61 130.00L1.90 130.00ZM26.60 94.14L36.75 94.14L31.87 37.32L30.85 37.32L26.60 94.14Z"],"N":[64.75,"M4.95 130.00L4.95 18.28L27.93 18.28L38.21 71.79L38.21 18.28L59.80 18.28L59.80 130.00L37.96 130.00L26.79 74.14L26.79 130.00L4.95 130.00Z"],"T":[51.42,"M14.54 130.00L14.54 39.74L1.27 39.74L1.27 18.28L50.15 18.28L50.15 39.74L36.88 39.74L36.88 130.00L14.54 130.00Z"],"E":[53.51,"M4.95 130.00L4.95 18.28L49.64 18.28L49.64 39.86L27.68 39.86L27.68 61.63L48.75 61.63L48.75 82.65L27.68 82.65L27.68 108.23L51.10 108.23L51.10 130.00L4.95 130.00Z"],"S":[59.99,"M31.48 131.02Q16.19 131.02 9.43 123.40Q2.67 115.78 2.67 99.15L2.67 88.23L24.76 88.23L24.76 102.20Q24.76 106.07 25.93 108.26Q27.10 110.45 30.02 110.45Q33.07 110.45 34.25 108.67Q35.42 106.89 35.42 102.83Q35.42 97.69 34.40 94.23Q33.39 90.77 30.88 87.63Q28.37 84.49 23.93 80.30L13.90 70.78Q2.67 60.17 2.67 46.53Q2.67 32.24 9.30 24.75Q15.93 17.26 28.50 17.26Q43.86 17.26 50.31 25.45Q56.75 33.64 56.75 50.34L34.02 50.34L34.02 42.66Q34.02 40.37 32.72 39.10Q31.42 37.83 29.20 37.83Q26.53 37.83 25.30 39.32Q24.06 40.81 24.06 43.16Q24.06 45.51 25.33 48.24Q26.60 50.97 30.34 54.53L43.23 66.90Q47.10 70.59 50.34 74.68Q53.57 78.77 55.54 84.20Q57.51 89.63 57.51 97.44Q57.51 113.18 51.70 122.10Q45.89 131.02 31.48 131.02Z"],"D":[64.11,"M4.95 130.00L4.95 18.28L35.67 18.28Q47.73 18.28 53.83 24.98Q59.92 31.67 59.92 44.56L59.92 96.86Q59.92 112.73 54.37 121.37Q48.81 130.00 34.91 130.00L4.95 130.00ZM27.42 110.26L31.29 110.26Q37.45 110.26 37.45 104.29L37.45 46.65Q37.45 41.07 35.96 39.45Q34.47 37.83 29.90 37.83L27.42 37.83L27.42 110.26Z"],"C":[61.64,"M30.98 131.02Q18.85 131.02 11.46 123.46Q4.06 115.91 4.06 102.32L4.06 50.78Q4.06 34.53 10.51 25.90Q16.95 17.26 31.48 17.26Q39.42 17.26 45.61 20.18Q51.80 23.10 55.35 28.91Q58.91 34.72 58.91 43.54L58.91 62.84L36.69 62.84L36.69 46.34Q36.69 41.32 35.42 39.58Q34.15 37.83 31.48 37.83Q28.37 37.83 27.30 40.08Q26.22 42.34 26.22 46.08L26.22 102.01Q26.22 106.64 27.58 108.54Q28.95 110.45 31.48 110.45Q34.34 110.45 35.52 108.10Q36.69 105.75 36.69 102.01L36.69 81.88L59.16 81.88L59.16 103.02Q59.16 117.75 51.73 124.38Q44.31 131.02 30.98 131.02Z"],"R":[61.95,"M4.95 130.00L4.95 18.28L39.23 18.28Q47.80 18.28 52.18 22.18Q56.56 26.09 58.05 33.10Q59.54 40.12 59.54 49.57Q59.54 58.72 57.22 64.17Q54.91 69.63 48.50 71.73Q53.77 72.81 55.89 76.96Q58.02 81.12 58.02 87.72L58.02 130.00L35.99 130.00L35.99 86.26Q35.99 81.38 33.99 80.20Q31.99 79.03 27.55 79.03L27.55 130.00L4.95 130.00ZM27.68 59.67L33.07 59.67Q37.71 59.67 37.71 49.57Q37.71 43.04 36.69 41.00Q35.67 38.97 32.88 38.97L27.68 38.97L27.68 59.67Z"],"I":[29.45,"M3.94 130.00L3.94 18.28L25.52 18.28L25.52 130.00L3.94 130.00Z"],"B":[62.21,"M4.95 130.00L4.95 18.28L35.23 18.28Q47.42 18.28 52.97 24.22Q58.53 30.15 58.53 43.80L58.53 48.69Q58.53 56.56 55.70 61.44Q52.88 66.33 47.10 67.86Q54.65 69.76 57.22 76.77Q59.80 83.79 59.80 93.88Q59.80 104.74 57.76 112.86Q55.73 120.99 50.40 125.49Q45.07 130.00 35.23 130.00L4.95 130.00ZM26.79 60.37L31.36 60.37Q34.47 60.37 35.36 57.95Q36.25 55.54 36.25 52.18L36.25 40.94Q36.25 35.55 31.48 35.55L26.79 35.55L26.79 60.37ZM29.01 110.32Q37.71 110.32 37.71 102.07L37.71 88.10Q37.71 83.34 36.28 80.58Q34.85 77.82 30.91 77.82L26.79 77.82L26.79 110.20Q28.18 110.32 29.01 110.32Z"],"O":[63.22,"M31.61 131.02Q18.22 131.02 11.14 122.92Q4.06 114.83 4.06 99.53L4.06 46.46Q4.06 32.12 11.08 24.69Q18.09 17.26 31.61 17.26Q45.13 17.26 52.15 24.69Q59.16 32.12 59.16 46.46L59.16 99.53Q59.16 114.83 52.08 122.92Q45.01 131.02 31.61 131.02ZM31.80 110.45Q36.88 110.45 36.88 100.61L36.88 46.08Q36.88 37.83 31.93 37.83Q26.34 37.83 26.34 46.27L26.34 100.74Q26.34 105.94 27.61 108.20Q28.88 110.45 31.80 110.45Z"]," ":[30.47,""]};
  var T = {
    A: [[[12, 134], [28, 14]], [[35, 14], [51, 134]], [[18, 101], [46, 101]]],
    N: [[[15.5, 134], [15.5, 14]], [[19, 14], [46, 134]], [[49, 134], [49, 14]]],
    T: [[[-2, 28], [54, 28]], [[25.7, 28], [25.7, 134]]],
    E: [[[15, 14], [15, 134]], [[15, 28], [56, 28]], [[15, 72], [54, 72]], [[15, 120], [56, 120]]],
    S: [[[47, 56], [47, 40], [41, 28], [30, 26], [18, 30], [14, 44], [20, 58], [31, 70], [43, 84], [46, 102], [41, 117], [30, 122], [18, 118], [13, 104], [13, 88]]],
    D: [[[15, 14], [15, 134]], [[15, 28], [33, 28], [46, 34], [49, 50], [49, 74], [49, 98], [46, 114], [33, 120], [15, 120]]],
    C: [[[48, 60], [48, 42], [43, 29], [32, 26], [19, 30], [15, 45], [15, 74], [15, 103], [19, 119], [32, 122], [43, 118], [48, 106], [48, 86]]],
    R: [[[15, 14], [15, 134]], [[15, 28], [34, 28], [46, 33], [49, 48], [46, 63], [36, 70], [15, 71]], [[34, 70], [45, 78], [48, 98], [50, 134]]],
    I: [[[14.7, 14], [14.7, 134]]],
    B: [[[15, 14], [15, 134]], [[15, 28], [36, 28], [47, 35], [48, 48], [45, 61], [33, 69], [15, 70]], [[15, 70], [36, 72], [48, 84], [49, 100], [46, 114], [34, 120], [15, 120]]],
    O: [[[37, 26], [23, 27], [15, 42], [15, 74], [15, 106], [22, 120], [32, 122], [43, 119], [49, 106], [49, 74], [49, 42], [43, 29], [31, 26]]]
  };
  function curva(P, paso) { // recorrido suave a puntos equiespaciados
    var o = [], n = P.length, g = function (i) { return P[Math.max(0, Math.min(n - 1, i))]; }, k, t;
    if (n === 2) { var m = Math.ceil(Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) / paso); for (k = 0; k <= m; k++) o.push([P[0][0] + (P[1][0] - P[0][0]) * k / m, P[0][1] + (P[1][1] - P[0][1]) * k / m]); return o; }
    for (k = 0; k < n - 1; k++) { var a = g(k - 1), b = g(k), c = g(k + 1), d = g(k + 2); for (t = 0; t < 1; t += .1) { var q = t * t, u = q * t; o.push([0, 1].map(function (z) { return .5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * q + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * u); })); } }
    o.push(P[n - 1]); return o;
  }
  window.Trazo = function (canvas, op) {
    op = op || {}; var lineas = op.texto || ['Antes de', 'escribirnos'], TINTA = op.color || '#ff1a00', HILO = op.hilo || '#141414', LINEA = 126, PASO = 3, letras = [], AN = 0, total = 0, PEN = 26, H = 13;
    lineas.forEach(function (tx, f) { var x = 0; tx.toUpperCase().split('').forEach(function (c) { var l = L[c]; if (T[c]) { var tr = T[c].map(function (p) { return curva(p, PASO); }), n = tr.reduce(function (s, p) { return s + p.length; }, 0); letras.push({ x: x, y: f * LINEA, p: new Path2D(l[1]), tr: tr, n: n, ini: total }); total += n * .82; } x += l[0] - 1.2; }); AN = Math.max(AN, x); });
    var fin = letras[letras.length - 1]; total = fin.ini + fin.n; AN += 6; var AL = LINEA * (lineas.length - 1) + 126, X0 = 2, Y0 = -9;
    var g = canvas.getContext('2d'), az = 7, r = function () { az = az * 16807 % 2147483647; return az / 2147483647; }, S = [];
    for (var k = 0; k < H; k++) S.push({ d: (k + .5) / H * 2 - 1 + (r() - .5) * .12, f: .5 + r() * 1.2, a: r() * 6.28, l: 5 + r() * 15, w: .7 + r() * .7 });
    function linea(P, d0, d1, sep, t, s) { // tramo de un hilo, separado `sep` del centro del trazo
      g.beginPath(); for (var k = Math.max(0, d0); k < d1; k++) { var p = P[k], a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, z = sep + (s ? Math.sin(k * .22 * s.f + s.a + t * 6) * 1.7 : 0); if (k > d0 && k > 0) g.lineTo(p[0] - dy / m * z, p[1] + dx / m * z); else g.moveTo(p[0] - dy / m * z, p[1] + dx / m * z); } g.stroke();
    }
    return { AN: AN, AL: AL,
      // avance 0..1: cuánto se ha escrito. Delante van los hilos; detrás, la tinta que los rellena
      pintar: function (avance, t) {
        var d = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = w * AL / AN; if (canvas.width !== Math.round(w * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
        var z = canvas.width / AN, va = avance * (total + 24); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.lineJoin = 'round'; g.lineCap = 'butt';
        letras.forEach(function (l) {
          var q = va - l.ini; if (q <= 0) return; g.setTransform(z, 0, 0, z, (l.x + X0) * z, (l.y + Y0) * z);
          if (q >= l.n + 24) { g.fillStyle = TINTA; g.fill(l.p); return; }
          g.save(); g.clip(l.p); var ac = 0;
          l.tr.forEach(function (P) {
            var hasta = q - ac, tinta = Math.min(P.length, Math.floor(hasta - 11)); ac += P.length;
            if (tinta > 1) { g.strokeStyle = TINTA; g.lineWidth = PEN; linea(P, 0, tinta, 0, t); }
            if (hasta > 1 && hasta < P.length + 24) S.forEach(function (s, i) { g.strokeStyle = i % 4 === 1 ? TINTA : HILO; g.lineWidth = s.w; linea(P, Math.max(0, Math.floor(hasta - 34)), Math.min(P.length, Math.floor(hasta - s.l * .35)), s.d * PEN * .5, t, s); });
          });
          g.restore();
          // puntas sueltas que asoman por delante del trazo
          ac = 0; l.tr.forEach(function (P) { var hasta = q - ac; ac += P.length; if (hasta <= 1 || hasta > P.length + 6) return; S.forEach(function (s, i) { if (i % 2) return; g.strokeStyle = i % 4 ? HILO : TINTA; g.globalAlpha = .75; g.lineWidth = s.w * .8; linea(P, Math.floor(hasta - 13), Math.min(P.length, Math.floor(hasta)), s.d * PEN * .72, t, s); }); g.globalAlpha = 1; });
        });
      } };
  };
})();
