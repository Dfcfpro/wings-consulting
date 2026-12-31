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
  var lenis = null;
  if (w.Lenis && raton && !quieto) { lenis = w.__lenis = new w.Lenis({ lerp: .12 }); (function v(t) { lenis.raf(t); requestAnimationFrame(v); })(0); }
  $$('a[href*="#"]').forEach(function (a) { a.addEventListener('click', function (ev) {
    var u = new URL(a.href); if (u.pathname !== location.pathname || !u.hash) return; var x = $(decodeURIComponent(u.hash)); if (!x) return;
    ev.preventDefault(); cerrarMenu(); history.pushState(null, '', u.hash);
    if (lenis) lenis.scrollTo(x, { duration: 1.3 }); else x.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
    x.setAttribute('tabindex', '-1'); x.focus({ preventScroll: true });
  }); });

  /* Navegación: se recoge al bajar, vuelve al subir y cambia de color según el fondo */
  var nav = $('#nav'), menu = $('#menu'), boton = $('.nav__boton'), ultimo = 0, tonos = $$('[data-tono]');
  function cerrarMenu() { if (menu.hidden) return; menu.hidden = true; boton.setAttribute('aria-expanded', 'false'); boton.setAttribute('aria-label', 'Abrir el menú'); nav.classList.remove('abierto'); d.body.style.overflow = ''; if (lenis) lenis.start(); }
  boton.addEventListener('click', function () { if (!menu.hidden) return cerrarMenu(); menu.hidden = false; boton.setAttribute('aria-expanded', 'true'); boton.setAttribute('aria-label', 'Cerrar el menú'); nav.classList.add('abierto'); d.body.style.overflow = 'hidden'; if (lenis) lenis.stop(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { cerrarMenu(); boton.focus(); } });
  var enlaces = $$('.nav__enlaces a').filter(function (a) { return a.getAttribute('href').charAt(0) === '#'; });
  var secciones = enlaces.map(function (a) { return $(a.getAttribute('href')); });

  /* Vídeos de fondo: se cargan al acercarse y se paran fuera de pantalla */
  if (!quieto) $$('video[data-src]').forEach(function (v) {
    new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (e.isIntersecting) { if (!v.src) { v.src = movil.matches && v.dataset.srcM ? v.dataset.srcM : v.dataset.src; } v.muted = true; var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
    }); }, { rootMargin: '30% 0px' }).observe(v);
  });

  /* Método: los hilos cambian de forma con el scroll */
  var lienzo = $('#hilos'), metodo = $('.metodo'), hilos = null, fases = $$('.fase'), enMetodo = false;
  if (lienzo && w.Hilos) {
    try { hilos = w.Hilos(lienzo, { hilos: movil.matches ? 190 : 300 }); } catch (x) { hilos = null; }
    if (hilos) {
      new IntersectionObserver(function (es) { enMetodo = es[0].isIntersecting; if (enMetodo) requestAnimationFrame(cuadro); }, { rootMargin: '10% 0px' }).observe(metodo);
      w.addEventListener('pointermove', function (e) { hilos.mx = e.clientX / w.innerWidth * 2 - 1; hilos.my = e.clientY / w.innerHeight * 2 - 1; }, { passive: true });
    }
  }
  function faseActual() { // 0, 1, 2 en el centro de cada fase, con tramo quieto alrededor
    var m = w.innerHeight * .5, p = 0; fases.forEach(function (f, i) { if (!i) return; var r = f.getBoundingClientRect(), b = w.innerHeight * .62; p += tope((m + b * .5 - r.top) / b, 0, 1); }); return p;
  }
  var pv = 0;
  function cuadro(t) {
    if (!enMetodo) return; var o = faseActual(); pv += (o - pv) * (quieto ? 1 : .07); var k = tope(pv - 1, 0, 1), m = movil.matches;
    hilos.p = pv; hilos.x = m ? 0 : .47 - k * .03; hilos.y = m ? .46 : k * -.06; hilos.esc = m ? .40 - k * .16 : .80 - k * .29;
    hilos.pintar(quieto ? 3 : t / 1000); if (!quieto) requestAnimationFrame(cuadro);
  }

  var marco = $('.ala__marco'), espera = false;
  function alBajar() {
    espera = false; var y = w.scrollY, h = w.innerHeight;
    nav.classList.toggle('arriba', y < 40); if (Math.abs(y - ultimo) > 6) { nav.classList.toggle('baja', y > ultimo && y > 160); ultimo = y; }
    var tono = 'claro'; tonos.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= 44 && r.bottom > 44) tono = s.dataset.tono; });
    if (marco) { var r = marco.getBoundingClientRect(); if (!quieto) marco.style.setProperty('--ab', tope((h - r.top) / (h * .85), 0, 1).toFixed(3)); if (r.top <= 44 && r.bottom > 44) tono = 'oscuro'; else if (r.top > 44 && tono === 'oscuro' && r.top < h) tono = 'claro'; }
    nav.classList.toggle('sobre-oscuro', tono === 'oscuro'); nav.classList.toggle('sobre-rojo', tono === 'rojo');
    var act = -1; secciones.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < h * .45) act = i; }); enlaces.forEach(function (a, i) { a.classList.toggle('activo', i === act); });
    if (quieto && hilos && enMetodo) requestAnimationFrame(cuadro);
  }
  w.addEventListener('scroll', function () { if (!espera) { espera = true; requestAnimationFrame(alBajar); } }, { passive: true }); w.addEventListener('resize', alBajar); alBajar();

  /* Índice de las guías */
  var ind = $$('.indice a'); if (ind.length) { var h2 = ind.map(function (a) { return d.getElementById(decodeURIComponent(a.hash.slice(1))); }); w.addEventListener('scroll', function () { var k = -1; h2.forEach(function (x, i) { if (x && x.getBoundingClientRect().top < w.innerHeight * .35) k = i; }); ind.forEach(function (a, i) { a.classList.toggle('activo', i === k); }); }, { passive: true }); }

  /* Reserva: próximos diez días laborables, a partir de pasado mañana */
  var f = $('#ficha');
  if (f) {
    var dias = $('#dias'), x = new Date(), n = 0, sem = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], fiestas = ['01-01', '01-06', '05-01', '08-15', '09-11', '10-12', '11-01', '12-06', '12-08', '12-25', '12-26'];
    x.setDate(x.getDate() + 1);
    while (n < 10) { x.setDate(x.getDate() + 1); var clave = ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); if (x.getDay() % 6 === 0 || fiestas.indexOf(clave) > -1) continue;
      var largo = x.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }), l = d.createElement('label');
      l.innerHTML = '<input type="radio" name="dia" value="' + largo + '"' + (n ? '' : ' checked') + ' aria-label="' + largo + '"><span>' + sem[x.getDay()] + '<b>' + x.getDate() + '</b></span>'; dias.appendChild(l); n++; }
    var estado = $('.ficha__estado', f);
    f.addEventListener('input', function (e) { var c = e.target.closest('.campo'); if (c) c.classList.remove('mal'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (f.web.value) return; var mal = null;
      $$('[required]', f).forEach(function (c) { var ok = c.value.trim() && (c.type !== 'email' || /^\S+@\S+\.\S+$/.test(c.value.trim())); c.closest('.campo').classList.toggle('mal', !ok); c.setAttribute('aria-invalid', String(!ok)); if (!ok && !mal) mal = c; });
      if (mal) { estado.textContent = 'Falta algún dato o el correo no está bien escrito.'; mal.focus(); return; }
      var v = {}; new FormData(f).forEach(function (a, b) { if (b !== 'web') v[b] = String(a).trim(); });
      if (f.dataset.envio) {
        estado.textContent = 'Enviando…';
        fetch(f.dataset.envio, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(v) }).then(function (r) { if (!r.ok) throw 0; f.reset(); estado.textContent = 'Recibido. Te confirmo la hora por correo.'; }).catch(function () { estado.textContent = 'No se ha podido enviar. Escríbeme a ' + f.dataset.correo + '.'; });
      } else {
        var cuerpo = 'Hola, David:\n\nQuiero reservar los 30 minutos.\n\nDía: ' + v.dia + '\nHora: ' + v.franja.toLowerCase() + '\nNombre: ' + v.nombre + '\nCorreo: ' + v.correo + (v.empresa ? '\nEmpresa: ' + v.empresa : '') + '\n\nLo que la tiene atascada:\n' + v.mensaje + '\n';
        location.href = 'mailto:' + f.dataset.correo + '?subject=' + encodeURIComponent('30 minutos: ' + v.nombre) + '&body=' + encodeURIComponent(cuerpo);
        estado.textContent = 'Se ha abierto tu correo con el mensaje escrito: solo tienes que enviarlo. Si no se abre, escríbeme a ' + f.dataset.correo + '.';
      }
    });
  }
})();
