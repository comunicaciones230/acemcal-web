/* ACEMCAL | Menú principal con submenús desplegables.
   ÚNICO lugar donde se edita el menú: para agregar una página o un submenú nuevo, agrega una línea aquí.
   Formato: ['Nombre', 'archivo.html']  o  ['Nombre', 'archivo.html', [ ['Subpágina', 'archivo.html'], ... ]] */
(function () {
  'use strict';
  var MENU = [
    ['Inicio', 'index.html'],
    ['Quiénes somos', 'quienes-somos.html'],
    ['Equipo', 'equipo.html'],
    ['Qué hacemos', 'que-hacemos.html'],
    ['Actividades', 'actividades.html', [
      ['Actividades', 'actividades.html'],
      ['Participación y proyección', 'participacion.html']
    ]],
    ['Instrúyete', 'instruyete.html', [
      ['Inicio de Instrúyete', 'instruyete.html'],
      ['Biblioteca', 'biblioteca.html'],
      ['Diccionario', 'diccionario.html'],
      ['ACEMCAL y ASCEMCOL', 'conoce.html'],
      ['Preguntas', 'preguntas.html'],
      ['Investiga', 'investiga.html'],
      ['Práctica', 'practica.html'],
      ['Oportunidades', 'oportunidades.html']
    ]],
    ['Miembros', 'miembros.html', [
      ['Zona de miembros', 'miembros.html'],
      ['Portal de miembros', 'portal.html'],
      ['Inscripción', 'inscripcion.html'],
      ['Solicitar documentos', 'solicitudes.html']
    ]],
    ['Contacto', 'contacto.html']
  ];

  var nav = document.querySelector('header.barra nav');
  if (!nav) return;

  var actual = (location.pathname.split('/').pop() || 'index.html');
  if (!/\.html$/.test(actual)) actual = actual === '' ? 'index.html' : actual + '.html';

  function a(texto, href) {
    var e = document.createElement('a');
    e.href = href; e.textContent = texto;
    if (href === actual) e.setAttribute('aria-current', 'page');
    return e;
  }

  nav.textContent = '';
  var items = [];

  MENU.forEach(function (m, i) {
    if (!m[2]) { nav.appendChild(a(m[0], m[1])); return; }

    var activo = m[2].some(function (s) { return s[1] === actual; });
    var item = document.createElement('div');
    item.className = 'nav-item' + (activo ? ' activo' : '');

    item.appendChild(a(m[0], m[1]));

    var id = 'submenu-' + i;
    var boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'sub-boton';
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-controls', id);
    boton.setAttribute('aria-label', 'Mostrar las páginas de ' + m[0]);
    boton.innerHTML = '<span aria-hidden="true">▾</span>';
    item.appendChild(boton);

    var sub = document.createElement('div');
    sub.className = 'submenu';
    sub.id = id;
    m[2].forEach(function (s) { sub.appendChild(a(s[0], s[1])); });
    item.appendChild(sub);

    function abrir(v) {
      item.classList.toggle('abierto', v);
      boton.setAttribute('aria-expanded', v ? 'true' : 'false');
    }
    boton.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var v = !item.classList.contains('abierto');
      items.forEach(function (o) { o.cerrar(); });
      abrir(v);
    });
    item.addEventListener('mouseenter', function () {
      if (window.matchMedia('(min-width:1241px)').matches) abrir(true);
    });
    item.addEventListener('mouseleave', function () {
      if (window.matchMedia('(min-width:1241px)').matches) abrir(false);
    });
    item.addEventListener('focusin', function () {
      if (window.matchMedia('(min-width:1241px)').matches) abrir(true);
    });
    item.addEventListener('focusout', function (ev) {
      if (!item.contains(ev.relatedTarget)) abrir(false);
    });
    items.push({ cerrar: function () { abrir(false); } });
    nav.appendChild(item);
  });

  document.addEventListener('click', function (ev) {
    if (!nav.contains(ev.target)) items.forEach(function (o) { o.cerrar(); });
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') items.forEach(function (o) { o.cerrar(); });
  });
})();
