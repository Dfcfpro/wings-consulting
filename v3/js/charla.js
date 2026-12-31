/* Asistente de ejemplo: la persona pulsa una pregunta, la respuesta se escribe y salen otras.
   La conversación está en contenido/charla.json. Todo ocurre en el navegador. */
(function () {
  'use strict';
  var d = document, caja = d.getElementById('chat'); if (!caja) return;
  var DATOS = JSON.parse(d.getElementById('charla-datos').textContent), N = DATOS.n, FU = DATOS.f, hilo = d.getElementById('chat-hilo'), ops = d.getElementById('chat-opciones'), donde = d.getElementById('chat-donde');
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches, vistos = {}, turno = 0, llevo = 0;
  function el(t, c, x) { var n = d.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, quieto ? 0 : ms); }); }
  function abajo() { hilo.scrollTo({ top: hilo.scrollHeight, behavior: quieto ? 'auto' : 'smooth' }); }
  function extras(n) {
    var f = d.createDocumentFragment(), x;
    if (n.barras) { x = el('div', 'chat__barras'); x.setAttribute('role', 'img'); x.setAttribute('aria-label', 'Previsión de caja de 13 semanas'); n.barras.forEach(function (v, i) { var b = el('i', v < 20 ? 'mal' : ''); b.style.setProperty('--h', v + '%'); b.style.setProperty('--i', i); x.append(b); }); f.append(x); }
    if (n.lista) { x = el('ul', 'chat__lista'); n.lista.forEach(function (l) { var li = el('li'); li.append(el('span', '', l[0]), el('b', '', l[1])); x.append(li); }); f.append(x); }
    if (n.correo) { x = el('div', 'chat__correo'); x.append(el('p', 'chat__para', 'Para: ' + n.correo.para), el('p', '', n.correo.texto)); f.append(x); }
    if (n.fuentes) { // de dónde sale el dato y, en una tarjeta, cuándo cambió y quién lo tocó
      x = el('div', 'chat__fuentes'); x.append(el('p', '', 'Fuentes:')); var fs = el('div'); n.fuentes.forEach(function (s, i) { var b = el('span', '', s); b.style.setProperty('--c', FU[s][0]); b.style.setProperty('--i', i); fs.append(b); }); x.append(fs);
      var q = FU[n.fuentes[0]], t = el('div', 'chat__ficha'), dl = el('dl'); t.append(el('p', '', q[1])); [['Último cambio', q[2]], ['Quién', q[3]]].forEach(function (z) { var v = el('div'); v.append(el('dt', '', z[0]), el('dd', '', z[1])); dl.append(v); }); t.append(dl); x.append(t); f.append(x);
    }
    return f;
  }
  function opciones(k) {
    d.getElementById('chat-t').textContent = k === 'inicio' ? 'Elige qué preguntar' : 'Pregunta otra cosa';
    var n = N[k]; ops.textContent = '';
    var nuevas = n.sigue.filter(function (s) { return !vistos[s]; }); // primero lo que no se ha preguntado
    if (nuevas.length < 2) Object.keys(N).forEach(function (s) { if (nuevas.length < 3 && s !== 'inicio' && !vistos[s] && nuevas.indexOf(s) < 0) nuevas.push(s); });
    nuevas.slice(0, 4).forEach(function (s, i) { var b = el('button', 'chat__op', N[s].p); b.type = 'button'; b.style.setProperty('--i', i); b.addEventListener('click', function () { responde(s, true, b); }); ops.append(b); });
    if (llevo >= 3 || !nuevas.length) { var a = el('a', 'chat__op chat__op--si', 'Quiero algo así en mi empresa'); a.href = '#reserva'; ops.append(a); }
    if (llevo) { var o = el('button', 'chat__otra', 'Empezar de nuevo'); o.type = 'button'; o.addEventListener('click', function () { hilo.textContent = ''; vistos = {}; llevo = 0; responde('inicio'); }); ops.append(o); }
  }
  async function responde(k, pulsado, b0) {
    if (b0) b0.setAttribute('aria-pressed', 'true');
    var yo = ++turno, n = N[k]; vistos[k] = 1; ops.classList.add('espera'); ops.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    if (pulsado) { llevo++; hilo.append(el('p', 'chat__yo', n.p)); abajo(); hilo.focus({ preventScroll: true }); await espera(380); if (yo !== turno) return; }
    donde.textContent = n.donde;
    var r = el('div', 'chat__ella'), t = el('p', 'chat__texto'), piensa = el('p', 'chat__piensa', pulsado ? 'Consultando tus datos…' : '…');
    r.append(piensa); hilo.append(r); abajo(); await espera(pulsado ? 720 : 300); if (yo !== turno) return;
    piensa.remove(); r.append(t);
    if (quieto) t.textContent = n.r;
    else { // se escribe palabra a palabra; el lector de pantalla recibe la frase entera
      t.setAttribute('aria-label', n.r); var ps = n.r.split(' ');
      for (var i = 0; i < ps.length; i++) { var s = el('span', 'pal', ps[i] + ' '); s.setAttribute('aria-hidden', 'true'); t.append(s); if (i % 5 === 0) abajo(); await espera(34); if (yo !== turno) return; }
    }
    r.append(extras(n)); abajo(); await espera(260); if (yo !== turno) return;
    ops.classList.remove('espera'); opciones(k); abajo();
  }
  // empieza al llegar; hasta entonces se ve el saludo que viene en el HTML
  opciones('inicio'); vistos.inicio = 1;
  if (!quieto) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); if (!llevo) { hilo.textContent = ''; responde('inicio'); } } }, { rootMargin: '0px 0px -30% 0px' }).observe(caja);

  // trama de puntos detrás de la ventana
  var c = d.getElementById('chat-puntos');
  function trama() {
    var w = c.clientWidth, h = c.clientHeight, z = Math.min(2, window.devicePixelRatio || 1); if (!w) return; c.width = w * z; c.height = h * z; var g = c.getContext('2d'), s = 7, r = function () { s = s * 16807 % 2147483647; return s / 2147483647; }; g.scale(z, z); g.fillStyle = 'rgba(20,20,20,.13)';
    for (var y = 0; y < h; y += 9) for (var x = 0; x < w; x += 9) if (Math.sin(x / 140) + Math.cos(y / 90) + r() * .8 > .7) g.fillRect(x, y, 3, 3);
  }
  trama(); var p; window.addEventListener('resize', function () { clearTimeout(p); p = setTimeout(trama, 200); });
})();
