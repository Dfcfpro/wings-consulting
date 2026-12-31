/* Calculadoras de las guías. Nada sale del navegador: los números se guardan en localStorage. */
(function () {
  'use strict';
  var eur = function (n) { return Math.round(n).toLocaleString('es-ES', { useGrouping: true }) + ' €'; }, h = function (n) { return Math.round(n).toLocaleString('es-ES', { useGrouping: true }) + ' h'; };
  function lee(k, x) { try { return JSON.parse(localStorage.getItem('wings-' + k)) || x; } catch (e) { return x; } }
  function guarda(k, v) { try { localStorage.setItem('wings-' + k, JSON.stringify(v)); } catch (e) {} }
  function csv(nombre, filas) { var t = '\ufeff' + filas.map(function (f) { return f.map(function (c) { return typeof c === 'number' ? String(Math.round(c * 100) / 100).replace('.', ',') : '"' + String(c).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n'); var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = nombre; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
  var num = function (i) { return Math.max(0, parseFloat(i.value) || 0); }, limpio = function (s) { var d = document.createElement('i'); d.textContent = s; return d.innerHTML.replace(/"/g, '&quot;'); };

  var F = document.querySelector('[data-calc=fugas]');
  if (F) (function () {
    var ej = { sueldo: 24000, ss: 32, horas: 1700, t: [['Pasar pedidos del correo al Excel', 25, 6, 1], ['Buscar la última versión de un documento', 15, 5, 3], ['Perseguir facturas sin cobrar', 5, 30, 1]] }, S = lee('fugas', JSON.parse(JSON.stringify(ej)));
    var caja = F.querySelector('.calc__filas'), res = F.querySelector('.calc__res');
    function pinta() {
      ['sueldo', 'ss', 'horas'].forEach(function (k) { F.querySelector('[data-k=' + k + ']').value = S[k]; });
      caja.innerHTML = S.t.map(function (t, i) { return '<div class="calc__fila" data-i="' + i + '"><label>Tarea<input data-c="0" value="' + limpio(t[0]) + '"></label><label>Veces por semana<input type="number" min="0" data-c="1" value="' + t[1] + '" inputmode="decimal"></label><label>Minutos cada vez<input type="number" min="0" data-c="2" value="' + t[2] + '" inputmode="decimal"></label><label>Personas<input type="number" min="0" data-c="3" value="' + t[3] + '" inputmode="numeric"></label><output></output><button type="button" class="calc__quita" aria-label="Quitar esta tarea">×</button></div>'; }).join(''); cuenta();
    }
    function hora() { return S.sueldo * (1 + S.ss / 100) / Math.max(1, S.horas); }
    function an(t) { return t[1] * t[2] * t[3] * 46 / 60; }
    function cuenta() {
      var th = 0; S.t.forEach(function (t, i) { th += an(t); var o = caja.children[i] && caja.children[i].querySelector('output'); if (o) o.textContent = eur(an(t) * hora()); });
      var top = S.t.slice().sort(function (a, b) { return an(b) - an(a); })[0];
      res.innerHTML = '<strong>' + eur(th * hora()) + ' al año</strong><span>Son ' + h(th) + ' de trabajo, a ' + hora().toFixed(1).replace('.', ',') + ' € la hora, contando 46 semanas.' + (top && an(top) ? ' Empieza por «' + limpio(top[0]) + '»: es ' + (th ? Math.round(an(top) / th * 100) : 0) + ' % del total.' : '') + '</span>'; guarda('fugas', S);
    }
    F.addEventListener('input', function (e) { var k = e.target.dataset.k, c = e.target.dataset.c; if (k) S[k] = num(e.target); else if (c) { var i = +e.target.closest('.calc__fila').dataset.i; S.t[i][+c] = +c ? num(e.target) : e.target.value; } cuenta(); });
    F.addEventListener('click', function (e) { var a = e.target.dataset.a; if (e.target.classList.contains('calc__quita')) { S.t.splice(+e.target.closest('.calc__fila').dataset.i, 1); pinta(); } else if (a === 'mas') { S.t.push(['', 5, 10, 1]); pinta(); caja.lastElementChild.querySelector('input').focus(); } else if (a === 'cero') { S = JSON.parse(JSON.stringify(ej)); S.t = [['', 5, 10, 1]]; pinta(); } else if (a === 'csv') csv('fugas-de-mi-empresa.csv', [['Tarea', 'Veces por semana', 'Minutos cada vez', 'Personas', 'Horas al año', 'Coste al año (€)']].concat(S.t.map(function (t) { return [t[0], t[1], t[2], t[3], an(t), an(t) * hora()]; }))); });
    pinta();
  })();

  var C = document.querySelector('[data-calc=caja]');
  if (C) (function () {
    var ej = { saldo: 38000, retraso: 0, cobros: [9000, 12000, 6000, 14000, 9000, 8000, 15000, 5000, 9000, 12000, 7000, 13000, 9000], pagos: [6000, 5000, 4000, 21000, 6000, 5000, 4000, 22000, 6000, 5000, 4000, 21000, 12000] }, S = lee('caja', JSON.parse(JSON.stringify(ej))), res = C.querySelector('.calc__res');
    function pinta() { C.querySelector('[data-k=saldo]').value = S.saldo; C.querySelector('[data-k=retraso]').value = S.retraso; ['cobros', 'pagos'].forEach(function (s) { C.querySelector('[data-s=' + s + ']').innerHTML = S[s].map(function (v, i) { return '<label>Sem ' + (i + 1) + '<input type="number" min="0" step="100" inputmode="numeric" data-i="' + i + '" value="' + v + '" aria-label="' + s + ', semana ' + (i + 1) + '"></label>'; }).join(''); }); cuenta(); }
    function serie(r) { var s = S.saldo, o = []; for (var i = 0; i < 13; i++) { s += (i - r >= 0 ? S.cobros[i - r] : 0) - S.pagos[i]; o.push(s); } return o; }
    function cuenta() {
      var o = serie(S.retraso), b = serie(0), min = Math.min.apply(0, o), mi = o.indexOf(min), rojo = o.findIndex(function (x) { return x < 0; }), gasto = S.pagos.reduce(function (a, x) { return a + x; }, 0) / 13, W = 780, H = 230, todo = o.concat(b, [0, S.saldo]), mx = Math.max.apply(0, todo), mn = Math.min.apply(0, todo), y = function (v) { return 14 + (mx - v) / ((mx - mn) || 1) * (H - 44); }, x = function (i) { return 26 + i * (W - 52) / 12; };
      var p = function (a) { return a.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(''); };
      C.querySelector('[data-v=retraso]').textContent = S.retraso + (S.retraso === 1 ? ' semana' : ' semanas');
      res.innerHTML = '<strong>' + (rojo > -1 ? 'Semana ' + (rojo + 1) + ', en rojo' : eur(min) + ' en la semana ' + (mi + 1)) + '</strong><span>' + (rojo > -1 ? 'Te quedas sin dinero en la semana ' + (rojo + 1) + '. El peor momento es la semana ' + (mi + 1) + ', con ' + eur(min) + '. Tienes ' + rojo + ' semanas para actuar.' : 'Es tu punto más bajo: eso es lo que de verdad puedes gastar hoy.') + ' Sin ingresar nada aguantarías ' + (gasto ? (S.saldo / gasto).toFixed(1).replace('.', ',') : '0') + ' semanas.</span><svg class="calc__graf" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Evolución del saldo en 13 semanas"><line x1="26" x2="' + (W - 26) + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="#ff1a00" stroke-width="1.5" stroke-dasharray="5 5"/>' + (S.retraso ? '<path d="' + p(b) + '" fill="none" stroke="#7d776d" stroke-width="2"/>' : '') + '<path d="' + p(o) + '" fill="none" stroke="#e6e1d8" stroke-width="3.5"/>' + o.map(function (v, i) { return '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="' + (i === mi ? 7 : 3.5) + '" fill="' + (v < 0 || i === mi ? '#ff1a00' : '#e6e1d8') + '"/><text x="' + x(i) + '" y="' + (H - 4) + '" fill="#a59f94" font-size="15" text-anchor="middle">' + (i + 1) + '</text>'; }).join('') + '</svg>'; guarda('caja', S);
    }
    C.addEventListener('input', function (e) { var k = e.target.dataset.k, i = e.target.dataset.i; if (k) S[k] = parseFloat(e.target.value) || 0; else if (i) S[e.target.closest('[data-s]').dataset.s][+i] = num(e.target); cuenta(); });
    C.addEventListener('click', function (e) { var a = e.target.dataset.a; if (a === 'cero') { S = JSON.parse(JSON.stringify(ej)); pinta(); } else if (a === 'csv') { var o = serie(S.retraso); csv('caja-13-semanas.csv', [['Semana', 'Cobros', 'Pagos', 'Saldo']].concat(o.map(function (v, i) { return [i + 1, i - S.retraso >= 0 ? S.cobros[i - S.retraso] : 0, S.pagos[i], v]; }))); } });
    pinta();
  })();

  var A = document.querySelector('[data-calc=auto]');
  if (A) (function () {
    function cuenta() {
      var g = function (k) { return +A.querySelector('[data-k=' + k + ']').value; }, v = g('vol'), r = g('reglas'), dg = g('digital'), ri = g('riesgo'), t, x; A.querySelector('[data-v=vol]').textContent = v === 20 ? '20 h o más' : v + ' h';
      if (v < 1) { t = 'Déjala como está'; x = 'Se lleva tan poco tiempo que montar algo costaría más de lo que ahorra. Busca una tarea con más horas.'; }
      else if (ri === 0) { t = 'Con una persona al mando'; x = 'La IA puede preparar o resumir, pero la decisión tiene que tomarla alguien. No es un buen primer proyecto.'; }
      else if (r === 0) { t = 'Primero, escríbela'; x = 'Antes de automatizar hay que saber cómo se hace. Pon el proceso en una hoja, con sus casos raros, y vuelve a hacer el test.'; }
      else if (dg === 0) { t = 'Primero, sácala del papel'; x = 'La información tiene que estar en algún sitio que una máquina pueda leer. Ese es tu primer paso y ya ahorra tiempo por sí solo.'; }
      else if (r === 2 && dg === 2 && ri === 2) { t = v >= 3 ? 'Empieza por esta' : 'Sí, si es fácil'; x = (v >= 3 ? 'Tiene volumen, reglas claras y poco riesgo. ' : 'Se puede hacer, aunque el ahorro es pequeño. ') + 'Mira primero si basta con una regla o una conexión entre programas: quizá ni necesites IA.'; }
      else { t = 'Sí, con revisión'; x = 'Buena candidata si alguien valida el resultado antes de que salga. Pruébala dos semanas en paralelo y apunta qué se corrige.'; }
      A.querySelector('.calc__res').innerHTML = '<strong>' + t + '</strong><span>' + x + (v >= 1 ? ' En juego hay unas ' + h(v * 46) + ' al año.' : '') + '</span>';
    }
    A.addEventListener('input', cuenta); cuenta();
  })();
})();
