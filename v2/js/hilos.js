/* Hilos: la pieza gráfica de Wings, hecha en WebGL sin librerías.
   Los mismos 300 hilos cuentan el método: enredo (p=0), capas separadas para
   poder mirarlas (p=1), embudo con un centro (p=2) y una sola cinta que da la
   vuelta y sigue subiendo (p=3).
   La usan la sección del método, las cubiertas y las imágenes para redes. */
(function () {
  'use strict';
  function azar(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var VS = [
    'attribute vec3 a;attribute vec3 l;attribute vec3 b;attribute vec3 c;attribute vec4 m;attribute vec4 tn;',
    'uniform float p,time,asp,esc;uniform vec2 pos,raton,giro;varying float va;varying float vt;',
    'float ee(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}',
    'void main(){',
    ' float d=m.z*.42;float k0=ee((p-d)/.58);float k1=ee((p-1.-d)/.58);float k2=ee((p-2.-d)/.58);',
    ' vec3 A=a+vec3(sin(time*.5+m.z*40.+a.y*4.),cos(time*.42+a.x*4.+m.z*22.),sin(time*.3+a.y*3.))*.035;',
    ' vec3 L=l;L.y+=sin(time*.7+l.y*5.)*.018+sin(l.x*3.+l.z*2.+time*.6)*.012;',
    ' float g=time*.10*(m.z>.5?1.:-1.);vec3 B=b;B.xz=mat2(cos(g),sin(g),-sin(g),cos(g))*B.xz;',
    ' vec3 C=c;C.y+=sin(time*.8-m.y*6.)*.035;C.z+=cos(time*.7-m.y*5.+m.w*2.)*.04;',
    ' vec3 P=mix(mix(mix(A,L,k0),B,k1),C,k2);',
    ' float ry=giro.x+raton.x*.35+sin(time*.12)*.12*(1.-k0);float rx=giro.y+raton.y*.22;',
    ' P.xz=mat2(cos(ry),sin(ry),-sin(ry),cos(ry))*P.xz;P.yz=mat2(cos(rx),sin(rx),-sin(rx),cos(rx))*P.yz;',
    ' float w=1.+P.z*.34*(1.-.55*k0*(1.-k1));vec2 q=P.xy/w*esc;',
    ' gl_Position=vec4((q.x)/asp+pos.x,q.y+pos.y,0.,1.);',
    ' float flujo=pow(fract(m.y-time*.06*(.5+m.z)+m.z*7.),7.);',
    ' va=(.20+.34*clamp(.5-P.z*.55,0.,1.))+.75*flujo;',
    ' va*=mix(1.,smoothstep(0.,.14,m.y)*smoothstep(1.,.86,m.y),k2);',
    ' vt=mix(mix(mix(tn.x,tn.y,k0),tn.z,k1),tn.w,k2);',
    '}'].join('\n');
  var FS = 'precision mediump float;varying float va;varying float vt;uniform vec3 c0,c1;uniform float op;void main(){gl_FragColor=vec4(mix(c0,c1,vt),va*op*mix(1.,1.35,vt));}';

  window.Hilos = function (canvas, o) {
    o = o || {};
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
    function sh(ty, src) { var x = gl.createShader(ty); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    [['a', A, 3], ['l', D, 3], ['b', B, 3], ['c', C, 3], ['m', X, 4], ['tn', T, 4]].forEach(function (d) {
      var l = gl.getAttribLocation(pr, d[0]), bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, d[1], gl.STATIC_DRAW);
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, d[2], gl.FLOAT, false, 0, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    var U = {}; ['p', 'time', 'asp', 'esc', 'pos', 'raton', 'giro', 'c0', 'c1', 'op'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    function col(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
    gl.uniform3fv(U.c0, col(o.hilo || '#e6e1d8')); gl.uniform3fv(U.c1, col(o.acento || '#ff1a00')); gl.uniform1f(U.op, o.opacidad || 1);
    // giro de la cámara en cada forma: enredo de frente, capas en isométrica, embudo inclinado y cinta casi de frente
    var GIRO = [[0, 0], [.785, .52], [0, .42], [.10, .06]];
    function giro(p) { var i = Math.min(2, Math.max(0, Math.floor(p))), f = Math.min(1, Math.max(0, p - i)); f = f * f * (3 - 2 * f); return [GIRO[i][0] + (GIRO[i + 1][0] - GIRO[i][0]) * f, GIRO[i][1] + (GIRO[i + 1][1] - GIRO[i][1]) * f]; }
    var api = { p: 0, x: 0, y: 0, esc: .8, mx: 0, my: 0, cx: 0, cy: 0,
      medir: function () { var d = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== (w * d | 0) || canvas.height !== (h * d | 0)) { canvas.width = w * d; canvas.height = h * d; gl.viewport(0, 0, canvas.width, canvas.height); } },
      pintar: function (time) {
        api.medir(); api.cx += (api.mx - api.cx) * .05; api.cy += (api.my - api.cy) * .05;
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.p, api.p); gl.uniform1f(U.time, time); gl.uniform1f(U.asp, canvas.width / canvas.height); gl.uniform1f(U.esc, api.esc);
        gl.uniform2f(U.pos, api.x, api.y); gl.uniform2f(U.raton, api.cx, api.cy); var gg = giro(api.p); gl.uniform2f(U.giro, gg[0], gg[1]);
        gl.drawElements(gl.LINES, idx.length, gl.UNSIGNED_SHORT, 0);
      },
      // dónde cae en pantalla (px) un punto de la forma de capas; sirve para colocar los rótulos
      punto: function (x, y, z) {
        var gg = giro(api.p), a = gg[0] + api.cx * .35, b = gg[1] + api.cy * .22, X1 = Math.cos(a) * x - Math.sin(a) * z, Z1 = Math.sin(a) * x + Math.cos(a) * z, Y1 = Math.cos(b) * y - Math.sin(b) * Z1, Z2 = Math.sin(b) * y + Math.cos(b) * Z1, w = 1 + Z2 * .34 * .45, h = canvas.clientHeight / 2;
        return [canvas.clientWidth / 2 * (1 + api.x) + X1 / w * api.esc * h, h * (1 - api.y) - Y1 / w * api.esc * h];
      }, ALTO: ALTO };
    return api;
  };
})();
