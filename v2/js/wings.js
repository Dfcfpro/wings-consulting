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

  /* Navegación: barra fija que marca en qué parte estás; en el móvil se aparta al bajar */
  var nav = $('#nav'), menu = $('#menu'), boton = $('.nav__boton'), ultimo = 0, v1 = $('[data-v1]');
  if (v1 && /\/blog\/|\/legal\//.test(location.pathname)) v1.href += location.pathname.replace(/^.*?\/(blog|legal)\//, '$1/'); // misma página en la V1
  function cerrarMenu() { if (menu.hidden) return; menu.hidden = true; boton.setAttribute('aria-expanded', 'false'); boton.firstElementChild.textContent = 'Menú'; nav.classList.remove('abierto'); d.body.style.overflow = ''; if (lenis) lenis.start(); }
  boton.addEventListener('click', function () { if (!menu.hidden) return cerrarMenu(); menu.hidden = false; boton.setAttribute('aria-expanded', 'true'); boton.firstElementChild.textContent = 'Cerrar'; nav.classList.add('abierto'); d.body.style.overflow = 'hidden'; if (lenis) lenis.stop(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { cerrarMenu(); boton.focus(); } });
  var enlaces = $$('.nav__enlaces a').filter(function (a) { return a.getAttribute('href').charAt(0) === '#'; });
  var secciones = enlaces.map(function (a) { return $(a.getAttribute('href')); });

  /* Rollo de 35 mm: las fotos pasan a corte, como diapositivas. Se cargan al acercarse */
  var rollo = $('#rollo');
  if (rollo && !quieto) {
    var fotos = $$('img', rollo), cual = 0, reloj = 0, pedidas = false;
    var pasa = function () { var n = (cual + 1) % fotos.length; if (!fotos[n].complete || !fotos[n].naturalWidth) return; fotos[cual].classList.remove('on'); fotos[n].classList.add('on'); cual = n; };
    new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) { clearInterval(reloj); reloj = 0; return; }
      if (!pedidas) { pedidas = true; fotos.forEach(function (x) { if (x.dataset.src) { x.srcset = x.dataset.srcset; x.src = x.dataset.src; } }); }
      if (!reloj) reloj = setInterval(pasa, 1500);
    }, { rootMargin: '20% 0px' }).observe(rollo);
  }

  /* «Escríbenos» se escribe al llegar y luego los hilos respiran */
  var lt = $('#trazo');
  if (lt && w.Trazo) {
    var mano = w.Trazo(lt, { hilos: movil.matches ? 22 : 34 }), ini = 0, enMano = false, previo = 0;
    lt.style.aspectRatio = mano.AN + ' / ' + mano.AL;
    var escribe = function (t) {
      if (!enMano) return; if (!ini) ini = t; var a = tope((t - ini) / 3000, 0, 1);
      if (a < 1 || t - previo > 48) { previo = t; mano.pintar(a < .5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2) / 2, t / 1000); }
      requestAnimationFrame(escribe);
    };
    if (quieto) { var fija = function () { mano.pintar(1, 1); }; new IntersectionObserver(fija).observe(lt); w.addEventListener('resize', fija); }
    else new IntersectionObserver(function (es) {
      var ve = es[0].isIntersecting && es[0].intersectionRatio > .25;
      if (ve && !enMano) { enMano = true; requestAnimationFrame(escribe); } else if (!es[0].isIntersecting) enMano = false;
    }, { threshold: [0, .3, .6] }).observe(lt);
  }

  /* Método: los hilos cambian de forma con el scroll */
  var lienzo = $('#hilos'), metodo = $('.metodo'), hilos = null, fases = $$('.fase'), enMetodo = false;
  if (lienzo && w.Hilos) {
    try { hilos = w.Hilos(lienzo, { hilos: movil.matches ? 190 : 300, hilo: '#141414', acento: '#ff1a00', opacidad: .92 }); } catch (x) { hilos = null; }
    if (hilos) {
      new IntersectionObserver(function (es) { enMetodo = es[0].isIntersecting; if (enMetodo) requestAnimationFrame(cuadro); }, { rootMargin: '10% 0px' }).observe(metodo);
      w.addEventListener('pointermove', function (e) { hilos.mx = e.clientX / w.innerWidth * 2 - 1; hilos.my = e.clientY / w.innerHeight * 2 - 1; }, { passive: true });
    }
  }
  function faseActual() { // 0 en la entrada; 1, 2 y 3 en cada fase, con tramo quieto alrededor
    var m = w.innerHeight * .5, p = 0; fases.forEach(function (f) { var r = f.getBoundingClientRect(), b = w.innerHeight * .62; p += tope((m + b * .5 - r.top) / b, 0, 1); }); return p;
  }
  // sitio y tamaño de la figura en cada forma: [x, y, escala], en escritorio y en móvil
  var pv = 0, rotulos = $$('#capas li'), SITIO = [[.47, 0, .80], [.40, 0, .60], [.47, 0, .80], [.44, -.02, .60]], SITIOT = [[.47, 0, .72], [.32, 0, .43], [.47, 0, .72], [.46, -.02, .48]], SITIOM = [[0, .46, .40], [-.25, .47, .285], [0, .46, .40], [0, .45, .27]];
  function sitio(p) { var S = movil.matches ? SITIOM : w.innerWidth <= 1240 ? SITIOT : SITIO, i = Math.min(2, Math.floor(p)), q = p - i; q = q * q * (3 - 2 * q); return S[i].map(function (v, k) { return v + (S[i + 1][k] - v) * q; }); }
  function cuadro(t) {
    if (!enMetodo) return; var o = faseActual(); pv += (o - pv) * (quieto ? 1 : .07); var q = sitio(pv);
    hilos.p = pv; hilos.x = q[0]; hilos.y = q[1]; hilos.esc = q[2]; hilos.pintar(quieto ? 3 : t / 1000);
    var ve = tope(1 - Math.abs(pv - 1) * 5, 0, 1); // rótulos de las capas, pegados a cada piso
    rotulos.forEach(function (l, i) { l.style.opacity = ve; if (ve) { var c = hilos.punto(.8, hilos.ALTO[i], -.8); l.style.transform = 'translate(' + c[0].toFixed(1) + 'px,' + c[1].toFixed(1) + 'px) translateY(-50%)'; } });
    if (!quieto) requestAnimationFrame(cuadro);
  }

  var espera = false, partes = $$('main > section[id]');
  function alBajar() {
    espera = false; var y = w.scrollY, h = w.innerHeight, fin = $('#reserva');
    nav.classList.toggle('arriba', y < 20); if (Math.abs(y - ultimo) > 6) { nav.classList.toggle('baja', y > ultimo && y > 160); ultimo = y; }
    var act = -1; secciones.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < h * .45) act = i; }); if (fin && fin.getBoundingClientRect().top < h * .45) act = -1;
    enlaces.forEach(function (a, i) { a.classList.toggle('activo', i === act); if (i === act) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (v1) { var id = ''; partes.forEach(function (s) { if (s.getBoundingClientRect().top < h * .5) id = s.id; }); v1.href = v1.href.split('#')[0] + (id && id !== 'inicio' ? '#' + (id === 'asistente' ? 'solucion' : id) : ''); }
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
