/* Comportamiento de la web de Wings: sin dependencias salvo Lenis (scroll suave, solo con ratón). */
(function () {
  'use strict';
  var d = document, w = window, raiz = d.documentElement;
  var quieto = w.matchMedia('(prefers-reduced-motion: reduce)').matches, raton = w.matchMedia('(hover: hover) and (pointer: fine)').matches, movil = w.matchMedia('(max-width: 760px)');
  var $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var tope = function (x, a, b) { return Math.max(a, Math.min(b, x)); };

  /* Titulares: se parten en líneas y suben al entrar en pantalla */
  function partir(el) {
    var t = el.getAttribute('data-t') || el.textContent.trim(); el.setAttribute('data-t', t); el.setAttribute('aria-label', t);
    el.innerHTML = t.split(/\s+/).map(function (p) { return '<span style="display:inline-block">' + p + '</span>'; }).join(' ');
    var ls = [], y = null; $$('span', el).forEach(function (p) { if (y === null || Math.abs(p.offsetTop - y) > 4) { ls.push([]); y = p.offsetTop; } ls[ls.length - 1].push(p.textContent); });
    el.innerHTML = ls.map(function (l, i) { return '<span class="linea-t" aria-hidden="true"><span style="--i:' + i + '">' + l.join(' ') + '</span></span>'; }).join('');
  }
  var titulares = $$('[data-lineas]');
  function partirTodo() { if (!quieto) titulares.forEach(partir); }
  var ver = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); ver.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(function () { partirTodo(); titulares.concat($$('[data-sube]')).forEach(function (x) { ver.observe(x); }); });
  var ancho = w.innerWidth, pausa; w.addEventListener('resize', function () { if (w.innerWidth === ancho) return; ancho = w.innerWidth; clearTimeout(pausa); pausa = setTimeout(partirTodo, 180); });

  /* Scroll suave */
  var lenis = null, viaje = 0; // mientras dura el salto a un ancla, el menú se queda recogido para no tapar el título al que se llega
  if (w.Lenis && raton && !quieto) { lenis = w.__lenis = new w.Lenis({ lerp: .12 }); (function v(t) { lenis.raf(t); requestAnimationFrame(v); })(0); }
  $$('a[href*="#"]').forEach(function (a) { a.addEventListener('click', function (ev) {
    var u = new URL(a.href); if (u.pathname !== location.pathname || !u.hash) return; var x = $(decodeURIComponent(u.hash)); if (!x) return;
    ev.preventDefault(); cerrarMenu(); viaje = performance.now() + 1700; history.pushState(null, '', u.hash);
    if (lenis) lenis.scrollTo(x, { duration: 1.3 }); else x.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
    x.setAttribute('tabindex', '-1'); x.focus({ preventScroll: true });
  }); });

  /* Navegación: menú en vertical a la izquierda que se recoge en líneas al bajar; en el móvil es una barra */
  var nav = $('#nav'), menu = $('#menu'), boton = $('.nav__boton'), ultimo = 0, otras = $$('[data-version]'), cta = $('#cta'), carro = $('#carro');
  if (/\/casos\//.test(location.pathname)) otras.forEach(function (a) { a.href += /v3/.test(a.href) ? location.pathname.replace(/^.*?\/casos\//, 'casos/') : '#trabajos'; });
  if (/\/blog\/|\/legal\//.test(location.pathname)) otras.forEach(function (a) { a.href += location.pathname.replace(/^.*?\/(blog|legal)\//, '$1/'); }); // misma página en las versiones anteriores
  var fondos = $$('[data-tono]');
  function cerrarMenu() { if (menu.hidden) return; menu.hidden = true; boton.setAttribute('aria-expanded', 'false'); boton.firstElementChild.textContent = 'Menú'; nav.classList.remove('abierto'); d.body.style.overflow = ''; if (lenis) lenis.start(); }
  boton.addEventListener('click', function () { if (!menu.hidden) return cerrarMenu(); menu.hidden = false; boton.setAttribute('aria-expanded', 'true'); boton.firstElementChild.textContent = 'Cerrar'; nav.classList.add('abierto'); d.body.style.overflow = 'hidden'; if (lenis) lenis.stop(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { cerrarMenu(); boton.focus(); } });
  var enlaces = $$('.nav__enlaces a').filter(function (a) { return a.getAttribute('href').charAt(0) === '#'; });
  var secciones = enlaces.map(function (a) { return $(a.getAttribute('href')); });

  /* El informe: una hoja hecha con hilos que se arruga al bajar */
  var pl = $('#papel');
  if (pl && w.Hilos) {
    var papel = null, enPapel = false, pp = 0;
    var arruga = function (t) {
      if (!enPapel) return; var r = pl.getBoundingClientRect(), h = w.innerHeight, o = quieto ? .16 : tope((h * .68 - (r.top + r.height / 2)) / (h * .36) + .5, 0, 1); // empieza al asomar entera y es bola en el centro de la pantalla
     
      pp += (o - pp) * (quieto ? 1 : .13); var e = pp * pp * (3 - 2 * pp); papel.p = e; papel.esc = .84 + e * .22; papel.y = -.02 - e * .06; papel.pintar(quieto ? 3 : t / 1000 + e * 3); if (!quieto) requestAnimationFrame(arruga);
    };
    new IntersectionObserver(function (es) {
      enPapel = es[0].isIntersecting; if (!enPapel) return;
      if (!papel) { try { papel = w.Hilos(pl, { formas: ['hoja', 'bola'], retardo: 0, hilos: 300, hilo: '#141414', acento: '#ff1a00', opacidad: .92, semilla: 4 }); } catch (x) { papel = null; } if (!papel) { enPapel = false; return; } }
      requestAnimationFrame(arruga);
    }, { rootMargin: '10% 0px' }).observe(pl);
    w.addEventListener('pointermove', function (e) { if (papel) { papel.mx = (e.clientX / w.innerWidth * 2 - 1) * .8; papel.my = (e.clientY / w.innerHeight * 2 - 1) * .8; } }, { passive: true });
  }

  /* «Antes de escribirnos» se escribe con la letra del logotipo al llegar, y otra vez al pasar por encima */
  var lt = $('#trazo');
  if (lt && w.Trazo) {
    var mano = w.Trazo(lt), ini = 0, enMano = false, hecho = false;
    lt.style.aspectRatio = mano.AN + ' / ' + mano.AL;
    var escribe = function (t) {
      if (!ini) ini = t; var a = tope((t - ini) / 3600, 0, 1); mano.pintar(a, t / 1000);
      if (a < 1) requestAnimationFrame(escribe); else { enMano = false; hecho = true; }
    };
    var empieza = function () { if (enMano) return; enMano = true; ini = 0; requestAnimationFrame(escribe); };
    if (quieto) { var fija = function () { mano.pintar(1, 1); }; new IntersectionObserver(fija).observe(lt); w.addEventListener('resize', fija); }
    else {
      new IntersectionObserver(function (es) { if (es[0].isIntersecting && !hecho) empieza(); }, { threshold: .5 }).observe(lt);
      if (raton) lt.addEventListener('pointerenter', function () { if (hecho) empieza(); }); w.addEventListener('resize', function () { if (hecho && !enMano) mano.pintar(1, 1); });
    }
  }

  /* Método: los hilos cambian de forma con el scroll */
  var lienzo = $('#hilos'), metodo = $('.metodo'), hilos = null, fases = $$('.fase'), enMetodo = false;
  if (lienzo && w.Hilos) {
    try { hilos = w.Hilos(lienzo, { formas: ['enredo', 'embudo', 'pisos', 'pantalla'], hilos: movil.matches ? 200 : 300, hilo: '#141414', acento: '#ff1a00', opacidad: .92 }); } catch (x) { hilos = null; }
    if (hilos) {
      new IntersectionObserver(function (es) { enMetodo = es[0].isIntersecting; if (enMetodo) requestAnimationFrame(cuadro); }, { rootMargin: '10% 0px' }).observe(metodo);
      w.addEventListener('pointermove', function (e) { hilos.mx = e.clientX / w.innerWidth * 2 - 1; hilos.my = e.clientY / w.innerHeight * 2 - 1; }, { passive: true });
    }
  }
  function faseActual() { // 0 en la entrada; 1, 2 y 3 en cada fase, con tramo quieto alrededor
    var m = w.innerHeight * .5, p = 0; fases.forEach(function (f) { var r = f.getBoundingClientRect(), b = w.innerHeight * .62; p += tope((m + b * .5 - r.top) / b, 0, 1); }); return p;
  }
  // sitio y tamaño de la figura en cada forma: [x, y, escala], en escritorio y en móvil
  var pv = 0, rotulos = $$('#capas li'), letreros = $$('#letreros li').map(function (l) { return [l, +l.dataset.x, +l.dataset.y]; }), SITIO = [[.50, 0, .72], [.50, 0, .72], [.325, 0, .56], [.48, 0, .66]], SITIOT = [[.47, 0, .72], [.47, 0, .72], [.32, 0, .43], [.50, 0, .45]], SITIOM = [[0, .46, .40], [0, .46, .40], [-.33, .47, .27], [.02, .47, .315]];
  function sitio(p) { var S = movil.matches ? SITIOM : w.innerWidth <= 1240 ? SITIOT : SITIO, i = Math.min(2, Math.floor(p)), q = p - i; q = q * q * (3 - 2 * q); return S[i].map(function (v, k) { return v + (S[i + 1][k] - v) * q; }); }
  function cuadro(t) {
    if (!enMetodo) return; var o = faseActual(); pv += (o - pv) * (quieto ? 1 : .07); var q = sitio(pv);
    hilos.p = pv; hilos.x = q[0]; hilos.y = q[1]; hilos.esc = q[2]; hilos.pintar(quieto ? 3 : t / 1000);
    var ve = tope(1 - Math.abs(pv - 2) * 5, 0, 1); // rótulos de las capas, pegados a cada piso
    rotulos.forEach(function (l, i) { l.style.opacity = ve; if (ve) { var c = hilos.punto(.8, hilos.ALTO[i], -.8); l.style.transform = 'translate(' + c[0].toFixed(1) + 'px,' + c[1].toFixed(1) + 'px) translateY(-50%)'; } });
    var vp = movil.matches ? 0 : tope((pv - 2.86) * 9, 0, 1); // nombres dentro de la pantalla final, inclinados con ella
    letreros.forEach(function (l) { l[0].style.opacity = vp; if (vp) { var a = hilos.punto(l[1], l[2], -.1), b = hilos.punto(l[1] + .3, l[2], -.1); l[0].style.transform = 'translate(' + a[0].toFixed(1) + 'px,' + a[1].toFixed(1) + 'px) rotate(' + Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(4) + 'rad) translateY(-50%)'; } });
    if (!quieto) requestAnimationFrame(cuadro);
  }

  var espera = false, partes = $$('main > section[id]');
  function alBajar() {
    espera = false; var y = w.scrollY, h = w.innerHeight, fin = $('#reserva');
    nav.classList.toggle('arriba', y < 20); if (Math.abs(y - ultimo) > 6) { nav.classList.toggle('baja', (y > ultimo || performance.now() < viaje) && y > 160); ultimo = y; }
    var act = -1; secciones.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < h * .45) act = i; }); if (fin && fin.getBoundingClientRect().top < h * .45) act = -1;
    enlaces.forEach(function (a, i) { a.classList.toggle('activo', i === act); if (i === act) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    var tn = ''; fondos.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= 60 && r.bottom > 60) tn = s.dataset.tono; }); nav.dataset.sobre = tn;
    if (cta) { var cy = cta.getBoundingClientRect().top + 60, tono = ''; fondos.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= cy && r.bottom > cy) tono = s.dataset.tono; }); cta.dataset.sobre = tono; var cb = carro && carro.getBoundingClientRect(); cta.classList.toggle('fuera', (!!fin && fin.getBoundingClientRect().top < h * .55) || (!!cb && cb.top < cy + 90 && cb.bottom > cy - 90)); }
    if (otras.length) { var id = ''; partes.forEach(function (s) { if (s.getBoundingClientRect().top < h * .5) id = s.id; }); otras.forEach(function (a) { a.href = a.href.split('#')[0] + (id && id !== 'inicio' ? '#' + (id === 'asistente' && !/v[23]\//.test(a.href) ? 'solucion' : id) : ''); }); }
    if (quieto && hilos && enMetodo) requestAnimationFrame(cuadro);
  }
  w.addEventListener('scroll', function () { if (!espera) { espera = true; requestAnimationFrame(alBajar); } }, { passive: true }); w.addEventListener('resize', alBajar); alBajar();

  /* Índice de las guías */
  var ind = $$('.indice a'); if (ind.length) { var h2 = ind.map(function (a) { return d.getElementById(decodeURIComponent(a.hash.slice(1))); }); w.addEventListener('scroll', function () { var k = -1; h2.forEach(function (x, i) { if (x && x.getBoundingClientRect().top < w.innerHeight * .35) k = i; }); ind.forEach(function (a, i) { a.classList.toggle('activo', i === k); }); }, { passive: true }); }

  /* Fondo de la reserva: olas de hilos, rojo sobre rojo */
  var ol = $('#olas');
  if (ol) {
    var olas = function () {
      var W = ol.clientWidth, H = ol.clientHeight, z = Math.min(2, w.devicePixelRatio || 1); if (!W) return; ol.width = W * z; ol.height = H * z; var g = ol.getContext('2d'), s = 11, r = function () { s = s * 16807 % 2147483647; return s / 2147483647; }; g.scale(z, z); g.strokeStyle = '#b81200';
      for (var n = Math.round(H / 13), i = 0; i < n; i++) { var y = H * (i + .5) / n, f = r() * 6.28; g.globalAlpha = .10 + r() * .28; g.lineWidth = .8 + r() * .7; g.beginPath(); for (var x = -10; x <= W + 10; x += 14) { var Y = y + Math.sin(x * .0042 + i * .07) * H * .07 + Math.sin(x * .011 + i * .13 + f * .12) * 11; if (x < 0) g.moveTo(x, Y); else g.lineTo(x, Y); } g.stroke(); }
    };
    olas(); var tr; if (w.ResizeObserver) new ResizeObserver(function () { clearTimeout(tr); tr = setTimeout(olas, 120); }).observe(ol);
  }
})();
