/* Agenda: calendario de verdad. Primero el día y la hora; los datos se piden al ir a reservar.
   Sin cuenta de Cal.com usa el horario de contenido/sitio.json y deja el correo escrito.
   Con cal_usuario y cal_evento, los huecos libres y la reserva salen de Cal.com. */
(function () {
  'use strict';
  var d = document, caja = d.getElementById('agenda'); if (!caja) return;
  var C = JSON.parse(caja.dataset.conf), $ = function (i) { return d.getElementById('agenda-' + i); }, ZONA = 'Europe/Madrid', CAL = C.cal_usuario && C.cal_evento;
  var dos = function (n) { return ('0' + n).slice(-2); }, clave = function (x) { return x.getFullYear() + '-' + dos(x.getMonth() + 1) + '-' + dos(x.getDate()); }, larga = function (x) { return x.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }); };
  var hoy = new Date(); hoy.setHours(12, 0, 0, 0);
  var desde = new Date(hoy), hasta = new Date(hoy), k = 0;
  while (k < C.antelacion_dias) { desde.setDate(desde.getDate() + 1); if (C.dias.indexOf(desde.getDay()) > -1) k++; } // antelación en días de trabajo
  hasta.setDate(hasta.getDate() + C.semanas * 7);
  var mes = new Date(desde.getFullYear(), desde.getMonth(), 1, 12), dia = null, hora = null, libres = {}, pedidos = {}, foco = null;

  function abre(x) { // horas que se ofrecen un día: [texto, valor]
    var c = clave(x); if (x < desde || x > hasta) return [];
    if (CAL) return libres[c] || [];
    if (C.dias.indexOf(x.getDay()) < 0 || C.festivos.indexOf(c) > -1 || C.festivos.indexOf(c.slice(5)) > -1) return [];
    return C.horas.map(function (h) { return [h, h]; });
  }
  function pide() { // huecos libres del mes en Cal.com
    var m = clave(mes).slice(0, 7); if (!CAL || pedidos[m]) return; pedidos[m] = 1; caja.classList.add('cargando');
    var fin = new Date(mes.getFullYear(), mes.getMonth() + 1, 0, 12), q = new URLSearchParams({ username: C.cal_usuario, eventTypeSlug: C.cal_evento, start: clave(mes < desde ? desde : mes), end: clave(fin), timeZone: ZONA });
    fetch('https://api.cal.com/v2/slots?' + q, { headers: { 'cal-api-version': '2024-09-04' } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (r) {
      Object.keys(r.data || {}).forEach(function (c) { libres[c] = r.data[c].map(function (s) { var i = s.start || s; return [new Date(i).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: ZONA }), i]; }); });
      caja.classList.remove('cargando'); pinta();
    }).catch(function () { delete pedidos[m]; caja.classList.remove('cargando'); $('horas').innerHTML = '<p>No he podido cargar los huecos. Escríbeme a <a href="mailto:' + C.correo + '">' + C.correo + '</a> y buscamos hora.</p>'; });
  }
  function pinta() {
    $('mes').textContent = mes.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    var caj = $('dias'), n = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate(), hueco = (mes.getDay() + 6) % 7; caj.textContent = '';
    for (var i = 1; i <= n; i++) {
      var x = new Date(mes.getFullYear(), mes.getMonth(), i, 12), h = abre(x), b = d.createElement('button'); b.type = 'button'; b.textContent = i; b.dataset.d = i; if (i === 1) b.style.gridColumnStart = hueco + 1;
      b.disabled = !h.length; b.setAttribute('aria-label', larga(x) + (h.length ? '' : ', sin huecos')); b.setAttribute('aria-pressed', String(!!dia && clave(dia) === clave(x))); caj.append(b);
    }
    $('antes').disabled = mes <= new Date(desde.getFullYear(), desde.getMonth(), 1, 23); $('despues').disabled = new Date(mes.getFullYear(), mes.getMonth() + 1, 1, 12) > hasta;
    horas(); pide();
  }
  function horas() {
    var z = $('horas'); z.textContent = ''; var p = d.createElement('p'); z.append(p); if (!dia) { p.textContent = 'Elige un día para ver las horas.'; return; }
    p.innerHTML = '<strong></strong>'; p.firstChild.textContent = larga(dia); var g = d.createElement('div'); z.append(g);
    abre(dia).forEach(function (h, i) { var b = d.createElement('button'); b.type = 'button'; b.textContent = h[0]; b.style.setProperty('--i', i); b.setAttribute('aria-label', 'Reservar a las ' + h[0]); b.addEventListener('click', function () { hora = h; paso(2); }); g.append(b); });
  }
  function paso(n) {
    $(1).hidden = n !== 1; $(2).hidden = n !== 2; $(3).hidden = n !== 3;
    if (n === 2) { var t = larga(dia) + ', a las ' + hora[0]; $('cita').textContent = t.charAt(0).toUpperCase() + t.slice(1); $('estado').textContent = ''; }
    var f = n === 1 ? foco : n === 2 ? $('cita') : $('hecho'); if (f && f.focus) f.focus({ preventScroll: true });
    if (caja.getBoundingClientRect().top < 0) caja.scrollIntoView({ block: 'start' });
  }
  $('dias').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b || b.disabled) return; dia = new Date(mes.getFullYear(), mes.getMonth(), +b.dataset.d, 12); foco = b; [].forEach.call($('dias').children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); horas(); });
  $('dias').addEventListener('keydown', function (ev) { // flechas para moverse por el mes
    var s = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[ev.key]; if (!s) return; ev.preventDefault(); var L = [].slice.call($('dias').children), i = L.indexOf(d.activeElement) + s; while (L[i] && L[i].disabled) i += s > 0 ? 1 : -1; if (L[i]) L[i].focus();
  });
  function cambia(s) { mes = new Date(mes.getFullYear(), mes.getMonth() + s, 1, 12); dia = null; pinta(); }
  $('antes').addEventListener('click', function () { cambia(-1); }); $('despues').addEventListener('click', function () { cambia(1); });
  $('cambiar').addEventListener('click', function () { paso(1); }); $('otra').addEventListener('click', function () { paso(1); });

  var f = $(2), estado = $('estado');
  function hecho(t, x) { $('hecho').textContent = t; $('hecho-txt').textContent = x; paso(3); }
  f.addEventListener('input', function (e) { var c = e.target.closest('.campo'); if (c) { c.classList.remove('mal'); e.target.removeAttribute('aria-invalid'); } });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (f.web.value) return; var mal = null;
    [].forEach.call(f.querySelectorAll('[required]'), function (c) { var ok = c.value.trim() && (c.type !== 'email' || /^\S+@\S+\.\S+$/.test(c.value.trim())); c.closest('.campo').classList.toggle('mal', !ok); c.setAttribute('aria-invalid', String(!ok)); if (!ok && !mal) mal = c; });
    if (mal) { estado.textContent = 'Falta algún dato o el correo no está bien escrito.'; mal.focus(); return; }
    var v = { nombre: f.nombre.value.trim(), correo: f.correo.value.trim(), empresa: f.empresa.value.trim(), mensaje: f.mensaje.value.trim() }, cita = $('cita').textContent, url = '', cuerpo;
    if (CAL) { url = 'https://api.cal.com/v2/bookings'; cuerpo = { start: new Date(hora[1]).toISOString(), username: C.cal_usuario, eventTypeSlug: C.cal_evento, attendee: { name: v.nombre, email: v.correo, timeZone: ZONA, language: 'es' }, bookingFieldsResponses: { notes: (v.empresa ? 'Empresa: ' + v.empresa + '\n' : '') + v.mensaje } }; }
    else if (C.envio) { url = C.envio; cuerpo = Object.assign({ cita: cita }, v); }
    if (url) {
      estado.textContent = 'Reservando…'; var h = { 'Content-Type': 'application/json', Accept: 'application/json' }; if (CAL) h['cal-api-version'] = '2026-02-25';
      fetch(url, { method: 'POST', headers: h, body: JSON.stringify(cuerpo) }).then(function (r) { if (!r.ok) throw 0; f.reset(); hecho('Reservado', cita + '. Te llega la confirmación a ' + v.correo + '.'); }).catch(function () { estado.textContent = 'No se ha podido reservar. Prueba con otra hora o escríbeme a ' + C.correo + '.'; });
    } else {
      location.href = 'mailto:' + C.correo + '?subject=' + encodeURIComponent('30 minutos: ' + cita) + '&body=' + encodeURIComponent('Hola, David:\n\nQuiero reservar los 30 minutos.\n\nCita: ' + cita + '\nNombre: ' + v.nombre + '\nCorreo: ' + v.correo + (v.empresa ? '\nEmpresa: ' + v.empresa : '') + '\n\nLo que la tiene atascada:\n' + v.mensaje + '\n');
      hecho('Solo falta enviarlo', 'Se ha abierto tu correo con la cita escrita: ' + cita.charAt(0).toLowerCase() + cita.slice(1) + '. Envíalo y te la confirmo. Si no se abre, escríbeme a ' + C.correo + '.');
    }
  });
  pinta();
  try { var nudo = sessionStorage.getItem('nudo'), m = document.querySelector('#reserva textarea[name=mensaje]'); if (nudo && m) { m.value = nudo; sessionStorage.removeItem('nudo'); } } catch (x) { /* sin almacenamiento */ }
})();
