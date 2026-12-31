/* Hilos: la pieza gráfica de Wings, hecha en WebGL sin librerías.
   Los mismos 300 hilos pasan de una forma a otra (p = 0, 1, 2, 3). El orden se elige con `formas`:
     método     enredo, embudo, pisos, pantalla   (empresa enredada, ir al centro, montar por capas, solución terminada)
     informe    hoja, bola                        (el informe que acaba arrugado)
     cubiertas  enredo, capas, embudo, cinta      (orden por defecto; lo usan las cubiertas y las imágenes para redes) */
(function () {
  'use strict';
  function azar(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // cómo se mueve cada forma con el tiempo; giro = cámara, per = perspectiva, vai = vaivén, fin = puntas que se apagan, luz = fuerza del trazo
  var FORMA = {
    enredo: { giro: [0, 0], per: 1, vai: .12, fin: 0, luz: 1, vs: 'q+=vec3(sin(time*.5+m.z*40.+q.y*4.),cos(time*.42+q.x*4.+m.z*22.),sin(time*.3+q.y*3.))*.035;' },
    capas: { giro: [.785, .52], per: .45, vai: 0, fin: 0, luz: 1, vs: 'q.y+=sin(time*.7+q.y*5.)*.018+sin(q.x*3.+q.z*2.+time*.6)*.012;' },
    embudo: { giro: [0, .42], per: 1, vai: 0, fin: 0, luz: 1, vs: 'float g=time*.10*(m.z>.5?1.:-1.);q.xz=mat2(cos(g),sin(g),-sin(g),cos(g))*q.xz;' },
    cinta: { giro: [.10, .06], per: 1, vai: 0, fin: 1, luz: 1, vs: 'q.y+=sin(time*.8-m.y*6.)*.035;q.z+=cos(time*.7-m.y*5.+m.w*2.)*.04;' },
    pisos: { giro: [.785, .52], per: .45, vai: 0, fin: 0, luz: 1.05, vs: 'q.y+=sin(q.x*3.+q.z*2.+time*.6)*.012;' },
    pantalla: { giro: [.30, .10], per: .9, vai: .05, fin: 0, luz: 1.5, vs: 'q.z+=sin(time*.7+q.x*2.+q.y*1.5)*.02;' },
    hoja: { giro: [-.34, .10], per: .9, vai: .05, fin: 0, luz: 1.45, vs: 'q.z+=sin(time*.9+q.x*2.4+q.y*1.6)*.035;' },
    bola: { giro: [.5, .25], per: .9, vai: .12, fin: 0, luz: 1.15, vs: '' }
  };
  function VS(f) {
    return ['precision highp float;attribute vec3 a,l,b,c;attribute vec4 m,tn;',
    'uniform float p,time,asp,esc,per,luz,ret;uniform vec2 pos,giro;varying float va;varying float vt;',
    'float ee(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}',
    f.map(function (n, i) { return 'vec3 f' + i + '(vec3 q){' + FORMA[n].vs + 'return q;}'; }).join('\n'),
    'void main(){',
    ' float d=m.z*ret,an=1.-ret;float k0=ee((p-d)/an);float k1=ee((p-1.-d)/an);float k2=ee((p-2.-d)/an);',
    ' vec3 P=mix(mix(mix(f0(a),f1(l),k0),f2(b),k1),f3(c),k2);',
    ' P.xz=mat2(cos(giro.x),sin(giro.x),-sin(giro.x),cos(giro.x))*P.xz;P.yz=mat2(cos(giro.y),sin(giro.y),-sin(giro.y),cos(giro.y))*P.yz;',
    ' float w=1.+P.z*.34*per;vec2 q=P.xy/w*esc;',
    ' gl_Position=vec4((q.x)/asp+pos.x,q.y+pos.y,0.,1.);',
    ' float flujo=pow(fract(m.y-time*.06*(.5+m.z)+m.z*7.),7.);',
    ' va=((.20+.34*clamp(.5-P.z*.55,0.,1.))+.75*flujo)*luz;',
    ' float pt=smoothstep(0.,.14,m.y)*smoothstep(1.,.86,m.y);',
    ' va*=mix(1.,pt,mix(mix(mix(' + f.map(function (n) { return FORMA[n].fin.toFixed(1); }).slice(0, 2).join(',') + ',k0),' + FORMA[f[2]].fin.toFixed(1) + ',k1),' + FORMA[f[3]].fin.toFixed(1) + ',k2));',
    ' vt=mix(mix(mix(tn.x,tn.y,k0),tn.z,k1),tn.w,k2);',
    '}'].join('\n');
  }
  var FS = 'precision mediump float;varying float va;varying float vt;uniform vec3 c0,c1;uniform float op;void main(){gl_FragColor=vec4(mix(c0,c1,vt),va*op*mix(1.,1.35,vt));}';

  function marcoDe(x0, y0, x1, y1, t) { // recorre un rectángulo, con las esquinas exactas
    var u = Math.min(1, Math.round(t * 89) / 88) * 4, k = Math.min(3, u | 0), f = u - k;
    return k === 0 ? [x0 + (x1 - x0) * f, y0] : k === 1 ? [x1, y0 + (y1 - y0) * f] : k === 2 ? [x1 - (x1 - x0) * f, y1] : [x0, y1 - (y1 - y0) * f];
  }
  // reparte los hilos entre las piezas de un dibujo según su peso: [peso, función(j, n, t, azar) -> [x, y, z, tinte]]
  function reparte(piezas, S, M, r, P, T, col) {
    var total = 0, s = 0, ac = 0; piezas.forEach(function (x) { total += x[0]; });
    piezas.forEach(function (x, k) {
      ac += x[0]; var hasta = k === piezas.length - 1 ? S : Math.round(ac / total * S), n = hasta - s;
      for (var j = 0; j < n; j++, s++) { var z = [r(), r(), r()]; for (var i = 0; i < M; i++) { var q = x[1](j, n, i / (M - 1), z), o = s * M + i; P[o * 3] = q[0]; P[o * 3 + 1] = q[1]; P[o * 3 + 2] = q[2]; T[o * 4 + col] = q[3] || 0; } }
    });
  }
  var barra = [.30, .42, .38, .55, .50, .68, .62, .82, 1], sube = function (x) { return .10 + .62 * Math.pow(x, 1.5) + .10 * Math.sin(x * 9) * (1 - x * .5) + .06 * Math.sin(x * 21); };
  // La solución terminada: una pantalla con su menú, un gráfico que sube, barras y una lista con las cosas hechas
  var PANTALLA = [
    [16, function (j, n, t) { var g = j / n * .035, q = marcoDe(-1.22 - g, -.80 - g, 1.22 + g, .80 + g, t); return [q[0], q[1], 0, 0]; }],
    [5, function (j, n, t) { return [-1.22 + 2.44 * t, .64 + j * .004, 0, 0]; }],
    [9, function (j, n, t) { var c = j % 3, a = t * 6.283, R = .024 - (j / 3 | 0) * .006; return [-1.13 + c * .08 + Math.cos(a) * R, .72 + Math.sin(a) * R, -.02, c ? 0 : 1]; }],
    [4, function (j, n, t) { return [-.96 + j * .004, .64 - 1.44 * t, 0, 0]; }],
    [20, function (j, n, t) { var c = j % 5, g = (j / 5 | 0) * .010, y = .47 - c * .19, q = marcoDe(-1.145 + g, y - .055 + g, -1.035 - g, y + .055 - g, t); return [q[0], q[1], -.03, c === 1 ? 1 : 0]; }],
    [12, function (j, n, t) { var c = j % 3, g = (j / 3 | 0) * .005, b = [[-.84, -.02, 1.10, .53], [-.84, -.70, .06, -.13], [.18, -.70, 1.10, -.13]][c], q = marcoDe(b[0] - g, b[1] - g, b[2] + g, b[3] + g, t); return [q[0], q[1], -.05, 0]; }],
    [66, function (j, n, t) { var k = j / (n - 1), a = j >= n - 5; return [-.79 + 1.77 * t, .02 + (sube(t) * .47) * (a ? 1 + (j - n + 5) * .010 : k), -.08 - .10 * k, a ? 1 : 0]; }],
    [92, function (j, n, t) { var c = j % 9, f = (j / 9 | 0) / Math.max(1, Math.ceil(n / 9) - 1), x = -.78 + c * .091; return [x + f * .062, -.66 + .43 * barra[c] * t, -.10, c === 8 ? 1 : 0]; }],
    [20, function (j, n, t) { var c = j % 4, a = t * 6.283, R = .036 - (j / 4 | 0) * .005; return [.27 + Math.cos(a) * R, -.29 - c * .115 + Math.sin(a) * R, -.10, c < 3 ? 1 : 0]; }],
    [28, function (j, n, t) { var c = j % 4, f = (j / 4 | 0), L = [.62, .50, .68, .40][c] * (f > 3 ? .6 : 1); return [.37 + L * t, -.27 - c * .115 - f * .006 - (f > 3 ? .014 : 0), -.10, 0]; }]
  ];
  // El informe: una hoja con su título, sus párrafos y su gráfico
  var garabato = function (x0, L, y, j, t, z) { return [x0 + L * t, y + .010 * Math.sin(t * L * 92 + z[0] * 1.4) * Math.sin(t * L * 17 + 1) + (z[1] - .5) * .010, 0, 0]; };
  var HOJA = [
    [16, function (j, n, t) { var g = j / n * .016, q = marcoDe(-.66 - g, -.92 - g, .66 + g, .92 + g, t); return [q[0], q[1], 0, 0]; }],
    [64, function (j, n, t) { return [-.66 + 1.32 * t, -.92 + 1.84 * (j + .5) / n, 0, 0]; }],
    [26, function (j, n, t) { var c = j % 2; return [-.52 + [.86, .52][c] * t, .74 - c * .11 + (j / 2 | 0) / (n / 2) * .055, 0, 1]; }],
    [88, function (j, n, t, z) { var c = j % 11, y = .47 - c * .062 - (c > 5 ? .05 : 0); return garabato(-.52, [1.03, .98, 1.04, 1, 1.02, .44, 1.03, .97, 1.02, 1, .62][c], y, j, t, z); }],
    [66, function (j, n, t) { var c = j % 7, f = (j / 7 | 0) / Math.max(1, Math.ceil(n / 7) - 1), x = -.50 + c * .078; return [x + f * .052, -.74 + .34 * [.5, .8, .62, .95, .7, .42, .28][c] * t, 0, c === 6 ? 1 : 0]; }],
    [32, function (j, n, t, z) { var c = j % 4; return garabato(.14, [.38, .34, .37, .22][c], -.45 - c * .075, j, t, z); }],
    [8, function (j, n, t) { return [-.52 + .5 * t, -.745 - j * .002, 0, 0]; }]
  ];
  // Papel arrugado: el mismo plano doblado muchas veces (ondas triangulares) y recogido en una bola
  function dientes(a) { return 4 * Math.abs(a - Math.floor(a + .5)) - 1; }
  function arruga(x, y) {
    var u = x / .66, v = y / .92, th = u * 2.9 + .75 * dientes(.55 * v + .35 * u + .2) + .22 * dientes(1.7 * v - .9 * u), fi = v * 1.30 + .42 * dientes(.62 * u - .38 * v + .4) + .14 * dientes(2.1 * u + .7 * v);
    var R = .47 + .085 * dientes(1.25 * u + .8 * v + .1) + .065 * dientes(-.9 * u + 1.7 * v + .3) + .04 * dientes(2.7 * u + 2.2 * v + .6), k = Math.cos(fi) * R; return [Math.cos(th) * k, Math.sin(fi) * R, Math.sin(th) * k];
  }

  window.Hilos = function (canvas, o) {
    o = o || {}; var formas = (o.formas || ['enredo', 'capas', 'embudo', 'cinta']).slice(), cuantas = formas.length; while (formas.length < 4) formas.push(formas[formas.length - 1]);
    var gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false, preserveDrawingBuffer: !!o.captura });
    if (!gl) return null;
    var S = o.hilos || 300, M = 90, r = azar(o.semilla || 7), n = S * M;
    var A = new Float32Array(n * 3), D = new Float32Array(n * 3), B = new Float32Array(n * 3), C = new Float32Array(n * 3), X = new Float32Array(n * 4), T = new Float32Array(n * 4);
    var ALTO = [.66, .22, -.22, -.66], relieve = function (x, z, k) { return .055 * Math.sin(x * 4.1 + k * 1.9) * Math.cos(z * 3.6 + k * 2.3) + .045 * Math.sin(x * 2 - z * 5 + k); };
    var idx = new Uint16Array(S * (M - 1) * 2), q = 0;
    for (var s = 0; s < S; s++) {
      var fuga = r() < .15, z = r(), i, k;
      // fase 1: enredo. Suma de senos con radios distintos; algunos hilos gotean hacia fuera
      var f = [], ce = [(r() - .5) * .5, (r() - .5) * .42, (r() - .5) * .5];
      for (k = 0; k < 9; k++) f.push([.5 + r() * 2.6, r() * 6.283, (.30 + r() * .42) / (1 + (k % 3) * .85)]);
      // fase 2: anillos concéntricos y radios que alimentan el centro
      var radio = r() < .24, an = r() * 6.283, R = .16 + 1.02 * Math.pow(s / S, .85), inc = (r() - .5) * .16;
      // capas: cuatro pisos de la empresa, con relieve; tres hilos dibujan el borde de cada piso
      var piso = s % 4, fila = (s >> 2) / (S / 4 - 1), marco = (s >> 2) >= S / 4 - 3, gotea = !marco && r() < .07, corte = .35 + r() * .5;
      // cinta: banda torcida que sube, da una vuelta entera y sigue subiendo
      var capa = r(), v = (s + .5) / S * 2 - 1;
      for (i = 0; i < M; i++) {
        var t = i / (M - 1), j = s * M + i, x, y, zz, h = t * 6.283 * .9;
        x = ce[0] + f[0][2] * Math.sin(h * f[0][0] + f[0][1]) + f[1][2] * Math.sin(h * f[1][0] + f[1][1]) + f[2][2] * .5 * Math.sin(h * 2 * f[2][0] + f[2][1]);
        y = ce[1] + f[3][2] * Math.sin(h * f[3][0] + f[3][1]) + f[4][2] * Math.sin(h * f[4][0] + f[4][1]) + f[5][2] * .5 * Math.sin(h * 2 * f[5][0] + f[5][1]);
        zz = ce[2] + f[6][2] * Math.sin(h * f[6][0] + f[6][1]) + f[7][2] * Math.sin(h * f[7][0] + f[7][1]);
        if (fuga && t > .55) { var g = (t - .55) / .45; x = x * (1 - g * .30) + g * .14 * Math.sin(s); y -= g * g * (.8 + 1.1 * z); }
        A[j * 3] = x; A[j * 3 + 1] = y; A[j * 3 + 2] = zz;
        if (radio) { var rr = 1.55 - t * 1.40; B[j * 3] = Math.cos(an) * rr; B[j * 3 + 1] = inc * 2.2 * (1 - t); B[j * 3 + 2] = Math.sin(an) * rr; }
        else { var th = an + t * 6.283; B[j * 3] = Math.cos(th) * R; B[j * 3 + 1] = inc * Math.sin(th * 2 + an) * R + .34 * (1 - R) * (capa - .5); B[j * 3 + 2] = Math.sin(th) * R; }
        var lx = (t * 2 - 1) * .8, lz = (fila * 2 - 1) * .8, ly = ALTO[piso];
        if (marco) { var q4 = t * 4 % 4, cara = Math.min(3, q4 | 0), fr = (t === 1 ? 1 : q4 - cara) * 1.6 - .8, mg = .8 + ((s >> 2) % 3) * .012; if (t === 1) { cara = 3; }
          lx = [fr, mg, -fr, -mg][cara]; lz = [-mg, fr, mg, -fr][cara]; ly += ((s >> 2) % 3) * .006; }
        else ly += relieve(lx, lz, piso);
        if (gotea && t > corte) { var cae = (t - corte) / (1 - corte); lx = (corte * 2 - 1) * .8 + .03 * Math.sin(cae * 9 + s); ly = ALTO[piso] + relieve(lx, lz, piso) - cae * (.40 + (piso === 3 ? .1 : 0)); }
        D[j * 3] = lx; D[j * 3 + 1] = ly; D[j * 3 + 2] = lz;
        // centro de la cinta: avance + bucle
        var bu = Math.min(1, Math.max(0, (t - .24) / .46)), gi = (bu * .45 + bu * bu * (3 - 2 * bu) * .55) * 6.283, Rb = .43;
        var cxn = -1.42 + 3.55 * (t < .24 ? t : t > .70 ? t - .46 + .10 : .24 + .10 * bu) + Rb * Math.sin(gi), cyn = -.74 + 1.32 * Math.pow(t, 1.7) + Rb * (1 - Math.cos(gi)) * .92;
        var tw = .35 + t * 3.5, anch = .22 + .16 * Math.sin(t * 3.14), wv = (v + (capa - .5) * .22) * anch * (1 + .16 * Math.sin(t * 7 + s * 1.7));
        C[j * 3] = cxn - Math.sin(gi + .5) * Math.cos(tw) * wv; C[j * 3 + 1] = cyn + Math.cos(gi + .5) * Math.cos(tw) * wv; C[j * 3 + 2] = Math.sin(tw) * wv * 1.5 + (bu - .5) * .30;
        X[j * 4] = s / S; X[j * 4 + 1] = t; X[j * 4 + 2] = z; X[j * 4 + 3] = capa;
        T[j * 4] = fuga ? Math.min(1, Math.max(0, (t - .45) * 3)) : 0;
        T[j * 4 + 1] = gotea ? Math.min(1, Math.max(0, (t - corte + .12) * 6)) : 0;
        T[j * 4 + 2] = radio ? Math.max(0, t * 1.6 - .7) : (R < .34 ? 1 : 0);
        T[j * 4 + 3] = Math.abs(v) > .93 || capa > .95 ? 1 : 0;
        if (i < M - 1) { idx[q++] = j; idx[q++] = j + 1; }
      }
    }
    // las formas nuevas se calculan aparte para no cambiar el azar de las cubiertas ya hechas
    var TI = { enredo: 0, capas: 1, embudo: 2, cinta: 3 }, PO = { enredo: A, capas: D, embudo: B, cinta: C }, T2 = new Float32Array(n * 4), r2 = azar((o.semilla || 7) + 99);
    if (formas.indexOf('pantalla') > -1) { PO.pantalla = new Float32Array(n * 3); reparte(PANTALLA, S, M, r2, PO.pantalla, T2, 0); }
    if (formas.indexOf('hoja') > -1) {
      PO.hoja = new Float32Array(n * 3); reparte(HOJA, S, M, r2, PO.hoja, T2, 1); PO.bola = new Float32Array(n * 3);
      for (i = 0; i < n; i++) { var bo = arruga(PO.hoja[i * 3], PO.hoja[i * 3 + 1]); PO.bola[i * 3] = bo[0]; PO.bola[i * 3 + 1] = bo[1]; PO.bola[i * 3 + 2] = bo[2]; T2[i * 4 + 2] = T2[i * 4 + 1] * .8; }
    }
    if (formas.indexOf('pisos') > -1) { // capas ya montadas: planos más tranquilos y, en rojo, lo que las conecta
      var PI = PO.pisos = new Float32Array(D), nudos = []; for (i = 0; i < 9; i++) nudos.push([-.62 + (i % 3) * .60 + (r2() - .5) * .22, -.60 + (i / 3 | 0) * .58 + (r2() - .5) * .22]);
      for (s = 0; s < S; s++) {
        piso = s % 4; fila = (s >> 2) / (S / 4 - 1); marco = (s >> 2) >= S / 4 - 3; var une = !marco && s % 9 === 4, nu = nudos[(s / 9 | 0) % 9], pk = (s / 9 | 0) % 3, jx = (r2() - .5) * .05, jz = (r2() - .5) * .05;
        for (i = 0; i < M; i++) {
          t = i / (M - 1); j = s * M + i; var tin = 0;
          if (une) {
            var X0 = nu[0] + jx, Z0 = nu[1] + jz, en = t < .3 ? t / .3 : 1, sa = t > .7 ? (t - .7) / .3 : 0, ba = Math.min(1, Math.max(0, (t - .3) / .4));
            PI[j * 3] = -.8 + (X0 + .8) * en + (.8 - X0) * sa; PI[j * 3 + 2] = Z0; var y0 = ALTO[pk] + .55 * relieve(PI[j * 3], Z0, pk), y1 = ALTO[pk + 1] + .55 * relieve(PI[j * 3], Z0, pk + 1); PI[j * 3 + 1] = y0 + (y1 - y0) * ba;
            tin = Math.min(1, Math.max(0, 1.4 - Math.abs(t - .5) * 4.4));
          } else if (!marco) { PI[j * 3] = (t * 2 - 1) * .8; PI[j * 3 + 2] = (fila * 2 - 1) * .8; PI[j * 3 + 1] = ALTO[piso] + .55 * relieve(PI[j * 3], PI[j * 3 + 2], piso); }
          T2[j * 4 + 3] = tin;
        }
      }
    }
    var de = { pantalla: 0, hoja: 1, bola: 2, pisos: 3 }, TN = new Float32Array(n * 4);
    formas.forEach(function (f, k) { var F = f in TI ? T : T2, c0 = f in TI ? TI[f] : de[f]; for (var x = 0; x < n; x++) TN[x * 4 + k] = F[x * 4 + c0]; });
    function sh(ty, src) { var x = gl.createShader(ty); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS(formas))); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    [['a', PO[formas[0]], 3], ['l', PO[formas[1]], 3], ['b', PO[formas[2]], 3], ['c', PO[formas[3]], 3], ['m', X, 4], ['tn', TN, 4]].forEach(function (d) {
      var l = gl.getAttribLocation(pr, d[0]), bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, d[1], gl.STATIC_DRAW);
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, d[2], gl.FLOAT, false, 0, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    var U = {}; ['p', 'time', 'asp', 'esc', 'pos', 'giro', 'per', 'luz', 'ret', 'c0', 'c1', 'op'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    function col(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
    gl.uniform3fv(U.c0, col(o.hilo || '#e6e1d8')); gl.uniform3fv(U.c1, col(o.acento || '#ff1a00')); gl.uniform1f(U.op, o.opacidad || 1); gl.uniform1f(U.ret, o.retardo == null ? .42 : o.retardo);
    // valor intermedio de una propiedad entre la forma de la que viene y a la que va
    function entre(p, f) { var i = Math.min(2, Math.max(0, Math.floor(p))), q = Math.min(1, Math.max(0, p - i)); q = q * q * (3 - 2 * q); var u = f(FORMA[formas[i]]), v = f(FORMA[formas[i + 1]]); return u + (v - u) * q; }
    function giro(p, t) { return [entre(p, function (f) { return f.giro[0]; }) + api.cx * .35 + Math.sin(t * .12) * entre(p, function (f) { return f.vai; }), entre(p, function (f) { return f.giro[1]; }) + api.cy * .22]; }
    var api = { formas: cuantas, t: 0, p: 0, x: 0, y: 0, esc: .8, mx: 0, my: 0, cx: 0, cy: 0,
      medir: function () { var d = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== (w * d | 0) || canvas.height !== (h * d | 0)) { canvas.width = w * d; canvas.height = h * d; gl.viewport(0, 0, canvas.width, canvas.height); } },
      pintar: function (time) {
        api.medir(); api.cx += (api.mx - api.cx) * .05; api.cy += (api.my - api.cy) * .05;
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.p, api.p); gl.uniform1f(U.time, time); gl.uniform1f(U.asp, canvas.width / canvas.height); gl.uniform1f(U.esc, api.esc);
        gl.uniform2f(U.pos, api.x, api.y); api.t = time; var gg = giro(api.p, time); gl.uniform2f(U.giro, gg[0], gg[1]); gl.uniform1f(U.per, entre(api.p, function (f) { return f.per; })); gl.uniform1f(U.luz, entre(api.p, function (f) { return f.luz; }));
        gl.drawElements(gl.LINES, idx.length, gl.UNSIGNED_SHORT, 0);
      },
      // dónde cae en pantalla (px) un punto de la figura; sirve para colocar los rótulos
      punto: function (x, y, z) {
        var gg = giro(api.p, api.t), a = gg[0], b = gg[1], X1 = Math.cos(a) * x - Math.sin(a) * z, Z1 = Math.sin(a) * x + Math.cos(a) * z, Y1 = Math.cos(b) * y - Math.sin(b) * Z1, Z2 = Math.sin(b) * y + Math.cos(b) * Z1, w = 1 + Z2 * .34 * entre(api.p, function (f) { return f.per; }), h = canvas.clientHeight / 2;
        return [canvas.clientWidth / 2 * (1 + api.x) + X1 / w * api.esc * h, h * (1 - api.y) - Y1 / w * api.esc * h];
      }, ALTO: ALTO };
    return api;
  };
})();
