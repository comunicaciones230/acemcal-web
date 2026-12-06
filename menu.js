/* ACEMCAL | Menú principal con submenús desplegables.
   ÚNICO lugar donde se edita el menú: para agregar una página o un submenú nuevo, agrega una línea aquí.
   Formato: ['Nombre', '/pagina']  o  ['Nombre', '/pagina', [ ['Subpágina', '/pagina'], ... ]]
   Las direcciones van SIN «.html» (www.acemcal.org/equipo). GitHub Pages abre equipo.html solo. */
(function () {
  'use strict';
  var MENU = [
    ['Inicio', '/'],
    ['Quiénes somos', '/quienes-somos', [
      ['Equipo', '/quienes-somos#equipo'],
      ['Identidad y trayectoria', '/quienes-somos#identidad'],
      ['¿Qué nos rige?', '/quienes-somos#normativa'],
      ['¿A qué pertenecemos?', '/quienes-somos#afiliaciones']
    ]],
    ['Qué hacemos', '/que-hacemos'],
    ['Actividades', '/actividades', [
      ['Actividades', '/actividades'],
      ['Participación y proyección', '/participacion']
    ]],
    ['Instrúyete', '/instruyete', [
      ['Biblioteca', '/instruyete#biblioteca'],
      ['Diccionario', '/instruyete#diccionario'],
      ['Preguntas y práctica', '/instruyete#preguntas'],
      ['Investiga', '/instruyete#investiga'],
      ['Oportunidades', '/instruyete#oportunidades']
    ]],
    ['Miembros', '/miembros', [
      ['Zona de miembros', '/miembros'],
      ['Portal de miembros', '/portal'],
      ['Inscripción', '/inscripcion'],
      ['Solicitar documentos', '/solicitudes']
    ]],
    ['Contacto', '/contacto'],
    ['Dona', '/dona']
  ];

  var nav = document.querySelector('header.barra nav');
  if (!nav) return;

  /* Direcciones limpias: si alguien entra por un enlace viejo (equipo.html), la barra
     del navegador muestra /equipo, sin recargar y sin perder ?parámetros ni #secciones. */
  function sinHtml(ruta) {
    return ruta.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  }
  if (/\.html$/.test(location.pathname) && window.history && history.replaceState) {
    history.replaceState(history.state, '', sinHtml(location.pathname) + location.search + location.hash);
  }
  /* Los enlaces internos que aún digan «.html» (por ejemplo, los escritos en el Sheets)
     se limpian justo antes de abrirse. */
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[href]');
    if (!l || l.origin !== location.origin || !/\.html$/.test(l.pathname)) return;
    l.pathname = sinHtml(l.pathname);
  }, true);

  var actual = sinHtml(location.pathname).replace(/\/+$/, '') || '/';
  if (actual.charAt(0) !== '/') actual = '/' + actual;

  function a(texto, href) {
    var e = document.createElement('a');
    e.href = href; e.textContent = texto;
    if (href === actual) e.setAttribute('aria-current', 'page');   /* los enlaces a #secciones no se marcan */
    if (href === '/dona') e.className = 'nav-dona';          /* «Dona» resalta como botón */
    return e;
  }

  nav.textContent = '';
  var items = [];

  MENU.forEach(function (m, i) {
    if (!m[2]) { nav.appendChild(a(m[0], m[1])); return; }

    var activo = m[2].some(function (s) { return s[1].split('#')[0] === actual; });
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

/* ACEMCAL | Aviso de cookies y enlace «Privacidad y cookies» en el pie · actualización 29
   La web no usa cookies de publicidad ni de seguimiento: el aviso solo informa (no bloquea la página).
   Al pulsar «Entendido» se recuerda en el navegador y no vuelve a salir. Si algún día se agregan
   estadísticas o publicidad, hay que cambiar este aviso por uno que pida permiso antes de cargarlas. */
(function () {
  'use strict';
  var CLAVE = 'acemcal-aviso-cookies', VERSION = '1';

  function pie() {
    var env = document.querySelector('footer .envoltura');
    if (!env || env.querySelector('.pie-legal')) return;
    var p = document.createElement('p'); p.className = 'pie-legal';
    var a = document.createElement('a'); a.href = '/politica-privacidad#cookies'; a.textContent = 'Privacidad y cookies';
    p.appendChild(a); env.appendChild(p);
  }

  function aviso() {
    var visto = null;
    try { visto = localStorage.getItem(CLAVE); } catch (e) { /* navegador sin almacenamiento: se muestra igual */ }
    if (visto === VERSION || /politica-privacidad/.test(location.pathname)) return;
    var caja = document.createElement('div');
    caja.className = 'aviso-cookies'; caja.setAttribute('role', 'region'); caja.setAttribute('aria-label', 'Aviso de cookies');
    var t = document.createElement('p');
    t.innerHTML = '<span aria-hidden="true">🍪</span> Esta web <strong>no usa cookies de publicidad ni de seguimiento</strong>. ' +
      'Solo guardamos lo necesario para que funcione el portal de miembros, y algunos servicios de Google que usamos pueden usar las suyas. ' +
      '<a href="/politica-privacidad#cookies">Más información</a>';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'boton'; b.textContent = 'Entendido';
    b.addEventListener('click', function () {
      try { localStorage.setItem(CLAVE, VERSION); } catch (e) {}
      caja.classList.add('saliendo');
      setTimeout(function () { caja.remove(); }, 250);
    });
    caja.appendChild(t); caja.appendChild(b);
    document.body.appendChild(caja);
  }

  function iniciar() { pie(); aviso(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
