/* Hilos: la pieza gráfica de Wings, hecha en WebGL sin librerías.
   Los mismos 300 hilos cuentan el método: enredo (fase 1), anillos con un
   centro (fase 2) y alas (fase 3). `fase(0..2)` mueve la forma.
   La usan la portada (sección del método), las cubiertas y la imagen de redes. */
(function () {
  'use strict';
  function azar(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var VS = [
    'attribute vec3 a;attribute vec3 b;attribute vec3 c;attribute vec4 m;attribute vec3 tn;',
    'uniform float p,time,asp,esc;uniform vec2 pos,raton;varying float va;varying float vt;',
    'float ee(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}',
    'void main(){',
    ' float d=m.z*.42;float k1=ee((p-d)/.58);float k2=ee((p-1.-d)/.58);',
    ' vec3 A=a+vec3(sin(time*.5+m.z*40.+a.y*4.),cos(time*.42+a.x*4.+m.z*22.),sin(time*.3+a.y*3.))*.035;',
    ' float g=time*.10*(m.z>.5?1.:-1.);vec3 B=b;B.xz=mat2(cos(g),sin(g),-sin(g),cos(g))*B.xz;',
    ' vec3 C=c;float al=abs(c.x);C.y+=sin(time*1.1-al*1.5)*.11*al*al;C.z+=cos(time*1.1-al*1.5)*.10*al;',
    ' vec3 P=mix(mix(A,B,k1),C,k2);',
    ' float ry=raton.x*.35+sin(time*.12)*.12*(1.-k2);float rx=raton.y*.22+mix(0.,.42,k1)*(1.-k2)+k2*.10;',
    ' P.xz=mat2(cos(ry),sin(ry),-sin(ry),cos(ry))*P.xz;P.yz=mat2(cos(rx),sin(rx),-sin(rx),cos(rx))*P.yz;',
    ' float w=1.+P.z*.34;vec2 q=P.xy/w*esc;',
    ' gl_Position=vec4((q.x)/asp+pos.x,q.y+pos.y,0.,1.);',
    ' float flujo=pow(fract(m.y-time*.06*(.5+m.z)+m.z*7.),7.);',
    ' va=(.20+.34*clamp(.5-P.z*.55,0.,1.))+.75*flujo;',
    ' va*=mix(1.,smoothstep(0.,.08,m.y)*smoothstep(1.,.82,m.y),k2);',
    ' va*=1.+.7*k2;',
    ' vt=mix(mix(tn.x,tn.y,k1),tn.z,k2);',
    '}'].join('\n');
  var FS = 'precision mediump float;varying float va;varying float vt;uniform vec3 c0,c1;uniform float op;void main(){gl_FragColor=vec4(mix(c0,c1,vt),va*op*mix(1.,1.35,vt));}';

  window.Hilos = function (canvas, o) {
    o = o || {};
    var gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false, preserveDrawingBuffer: !!o.captura });
    if (!gl) return null;
    var S = o.hilos || 300, M = 90, r = azar(o.semilla || 7), n = S * M;
    var A = new Float32Array(n * 3), B = new Float32Array(n * 3), C = new Float32Array(n * 3), X = new Float32Array(n * 4), T = new Float32Array(n * 3);
    var idx = new Uint16Array(S * (M - 1) * 2), q = 0;
    for (var s = 0; s < S; s++) {
      var fuga = r() < .15, z = r(), i, k;
      // fase 1: enredo. Suma de senos con radios distintos; algunos hilos gotean hacia fuera
      var f = [], ce = [(r() - .5) * .5, (r() - .5) * .42, (r() - .5) * .5];
      for (k = 0; k < 9; k++) f.push([.5 + r() * 2.6, r() * 6.283, (.30 + r() * .42) / (1 + (k % 3) * .85)]);
      // fase 2: anillos concéntricos y radios que alimentan el centro
      var radio = r() < .24, an = r() * 6.283, R = .16 + 1.02 * Math.pow(s / S, .85), inc = (r() - .5) * .16;
      // fase 3: alas
      var lado = s % 2 ? 1 : -1, u = Math.pow(((s >> 1) + .5) / (S / 2), .82), capa = r();
      var ox = .03 + 1.12 * u, oy = -.10 + .98 * Math.sin(Math.min(u, .62) / .62 * 1.5708) * .62 + Math.max(0, u - .62) * .42;
      var cob = capa < .34; // plumas cortas de cobertura, pegadas al borde
      var dir = -1.78 + .42 * u + 1.62 * Math.pow(u, 3.2) + (r() - .5) * .05, L = (.40 + .16 * Math.sin(u * 3.1) + .78 * Math.pow(u, 2.1)) * (cob ? .38 : .88 + .12 * r()), curva = .30 - .62 * u;
      for (i = 0; i < M; i++) {
        var t = i / (M - 1), j = s * M + i, x, y, zz, h = t * 6.283 * .9;
        x = ce[0] + f[0][2] * Math.sin(h * f[0][0] + f[0][1]) + f[1][2] * Math.sin(h * f[1][0] + f[1][1]) + f[2][2] * .5 * Math.sin(h * 2 * f[2][0] + f[2][1]);
        y = ce[1] + f[3][2] * Math.sin(h * f[3][0] + f[3][1]) + f[4][2] * Math.sin(h * f[4][0] + f[4][1]) + f[5][2] * .5 * Math.sin(h * 2 * f[5][0] + f[5][1]);
        zz = ce[2] + f[6][2] * Math.sin(h * f[6][0] + f[6][1]) + f[7][2] * Math.sin(h * f[7][0] + f[7][1]);
        if (fuga && t > .55) { var g = (t - .55) / .45; x = x * (1 - g * .30) + g * .14 * Math.sin(s); y -= g * g * (.8 + 1.1 * z); }
        A[j * 3] = x; A[j * 3 + 1] = y; A[j * 3 + 2] = zz;
        if (radio) { var rr = 1.55 - t * 1.40; B[j * 3] = Math.cos(an) * rr; B[j * 3 + 1] = inc * 2.2 * (1 - t); B[j * 3 + 2] = Math.sin(an) * rr; }
        else { var th = an + t * 6.283; B[j * 3] = Math.cos(th) * R; B[j * 3 + 1] = inc * Math.sin(th * 2 + an) * R + .34 * (1 - R) * (capa - .5); B[j * 3 + 2] = Math.sin(th) * R; }
        var dd = dir + curva * t * t;
        C[j * 3] = lado * (ox + Math.cos(dd) * L * t); C[j * 3 + 1] = oy + Math.sin(dd) * L * t; C[j * 3 + 2] = -.10 * u + (capa - .5) * .16 * t;
        X[j * 4] = s / S; X[j * 4 + 1] = t; X[j * 4 + 2] = z; X[j * 4 + 3] = capa;
        T[j * 3] = fuga ? Math.min(1, Math.max(0, (t - .45) * 3)) : 0;
        T[j * 3 + 1] = radio ? Math.max(0, t * 1.6 - .7) : (R < .34 ? 1 : 0);
        T[j * 3 + 2] = capa > .90 || u > .965 ? 1 : 0;
        if (i < M - 1) { idx[q++] = j; idx[q++] = j + 1; }
      }
    }
    function sh(ty, src) { var x = gl.createShader(ty); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    [['a', A, 3], ['b', B, 3], ['c', C, 3], ['m', X, 4], ['tn', T, 3]].forEach(function (d) {
      var l = gl.getAttribLocation(pr, d[0]), bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, d[1], gl.STATIC_DRAW);
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, d[2], gl.FLOAT, false, 0, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    var U = {}; ['p', 'time', 'asp', 'esc', 'pos', 'raton', 'c0', 'c1', 'op'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    function col(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
    gl.uniform3fv(U.c0, col(o.hilo || '#e6e1d8')); gl.uniform3fv(U.c1, col(o.acento || '#ff1a00')); gl.uniform1f(U.op, o.opacidad || 1);
    var api = { p: 0, x: 0, y: 0, esc: .8, mx: 0, my: 0, cx: 0, cy: 0,
      medir: function () { var d = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== (w * d | 0) || canvas.height !== (h * d | 0)) { canvas.width = w * d; canvas.height = h * d; gl.viewport(0, 0, canvas.width, canvas.height); } },
      pintar: function (time) {
        api.medir(); api.cx += (api.mx - api.cx) * .05; api.cy += (api.my - api.cy) * .05;
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.p, api.p); gl.uniform1f(U.time, time); gl.uniform1f(U.asp, canvas.width / canvas.height); gl.uniform1f(U.esc, api.esc);
        gl.uniform2f(U.pos, api.x, api.y); gl.uniform2f(U.raton, api.cx, api.cy);
        gl.drawElements(gl.LINES, idx.length, gl.UNSIGNED_SHORT, 0);
      } };
    return api;
  };
})();
