/* Proyectos: al pasar por una fila (ratón o teclado) se ve al lado su esquema */
(function () {
  'use strict';
  var f = [].slice.call(document.querySelectorAll('.ind:not(.ind--sola) > li')); if (!f.length) return;
  function pon(x) { f.forEach(function (y) { y.classList.toggle('on', y === x); }); }
  f.forEach(function (x) { x.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pon(x); }); x.addEventListener('focusin', function () { pon(x); }); });
})();
