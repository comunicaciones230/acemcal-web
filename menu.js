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
    ['Qué hacemos', '/que-hacemos', [
      ['Nuestros ejes', '/que-hacemos#ejes'],
      ['Programas y eventos', '/que-hacemos#programas'],
      ['Comités', '/que-hacemos#elige-comite'],
      ['Intercambios', '/intercambios']
    ]],
    ['Actividades', '/actividades', [
      ['Actividades', '/actividades'],
      ['Participación y proyección', '/participacion'],
      ['Publicaciones', '/publicaciones']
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

/* ACEMCAL | Accesibilidad · actualización 30
   - Enlace «Saltar al contenido» para quien navega con teclado o lector de pantalla.
   - Botón ♿ (abajo a la izquierda) con un panel: tamaño de letra, alto contraste, subrayar enlaces,
     letra más espaciada, cursor grande, detener animaciones y leer la página en voz alta.
   - Las preferencias se guardan en el navegador de cada persona (localStorage) y se aplican en todas las páginas.
   - Enlace «Accesibilidad» en el pie de página, hacia /accesibilidad. */
(function () {
  'use strict';
  var CLAVE = 'acemcal-accesibilidad';
  var raiz = document.documentElement;
  var TAMANOS = [100, 115, 130, 150];
  var OPCIONES = [
    ['contraste', 'Alto contraste', 'Texto negro, fondos lisos y bordes marcados'],
    ['enlaces', 'Resaltar enlaces', 'Subraya y destaca todos los enlaces'],
    ['legible', 'Letra más legible', 'Letra más ancha, con más espacio entre letras y renglones'],
    ['cursor', 'Cursor grande', 'Un puntero del mouse más grande y visible'],
    ['quieto', 'Detener animaciones', 'Quita los movimientos y transiciones']
  ];

  var pref = {};
  try { pref = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { pref = {}; }

  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(pref)); } catch (e) {} }
  function aplicar() {
    var t = TAMANOS[pref.tamano || 0] || 100;
    raiz.style.fontSize = t === 100 ? '' : t + '%';
    OPCIONES.forEach(function (o) { raiz.classList.toggle('a11y-' + o[0], !!pref[o[0]]); });
  }
  aplicar();   /* se aplica de inmediato, antes de que se vea la página, para evitar parpadeos */

  /* ---------- Lectura en voz alta (SpeechSynthesis del navegador) ---------- */
  var voz = window.speechSynthesis || null;
  var leyendo = false, actual = null, cola = [], botonLeer = null;

  function vozEspanol() {
    var vs = voz.getVoices();
    return vs.filter(function (v) { return /^es[-_]CO/i.test(v.lang); })[0] ||
      vs.filter(function (v) { return /^es[-_](419|MX|US)/i.test(v.lang); })[0] ||
      vs.filter(function (v) { return /^es/i.test(v.lang); })[0] || null;
  }
  function marcar(el) {
    if (actual) actual.classList.remove('a11y-leyendo');
    actual = el || null;
    if (actual) {
      actual.classList.add('a11y-leyendo');
      var r = actual.getBoundingClientRect();
      if (r.top < 80 || r.bottom > innerHeight - 40) actual.scrollIntoView({ block: 'center', behavior: pref.quieto ? 'auto' : 'smooth' });
    }
  }
  function detener() {
    leyendo = false; cola = [];
    if (voz) voz.cancel();
    marcar(null);
    if (botonLeer) { botonLeer.textContent = '🔊 Leer la página en voz alta'; botonLeer.setAttribute('aria-pressed', 'false'); }
  }
  function visible(el) {
    if (el.closest('[hidden],[aria-hidden="true"],.a11y-panel,.aviso-cookies,script,style,nav')) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function bloques() {
    var main = document.querySelector('main') || document.body;
    return Array.prototype.filter.call(
      main.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,figcaption,blockquote,td,th,summary,label,.persona-cargo,.persona-nombre'),
      function (el) {
        if (!visible(el)) return false;
        /* evita leer dos veces: si un bloque está dentro de otro que también se lee, se omite el de adentro */
        var padre = el.parentElement && el.parentElement.closest('p,li,dd,blockquote,td,th,figcaption,summary,label');
        return !padre && el.textContent.replace(/\s+/g, ' ').trim().length > 1;
      });
  }
  function siguiente() {
    if (!leyendo) return;
    var el = cola.shift();
    if (!el) { detener(); return; }
    var texto = (el.nodeType === 1 ? (el.getAttribute('aria-label') || el.innerText || el.textContent) : String(el))
      .replace(/\s+/g, ' ').trim();
    if (!texto) { siguiente(); return; }
    if (el.nodeType === 1) marcar(el);
    var u = new SpeechSynthesisUtterance(texto);
    u.lang = 'es-CO'; u.rate = 1;
    var v = vozEspanol(); if (v) u.voice = v;
    u.onend = siguiente;
    u.onerror = function (e) { if (e.error !== 'interrupted' && e.error !== 'canceled') siguiente(); };
    voz.speak(u);
  }
  function leer() {
    if (!voz) return;
    if (leyendo) { detener(); return; }
    var sel = String(window.getSelection ? window.getSelection() : '').trim();
    cola = sel.length > 2 ? [sel] : bloques();
    if (!cola.length) return;
    leyendo = true; voz.cancel();
    if (botonLeer) { botonLeer.textContent = '⏹ Detener la lectura'; botonLeer.setAttribute('aria-pressed', 'true'); }
    siguiente();
  }
  addEventListener('pagehide', function () { if (voz) voz.cancel(); });

  /* ---------- Panel ---------- */
  function crearPanel() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'a11y-boton';
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'a11y-panel');
    b.setAttribute('aria-label', 'Opciones de accesibilidad');
    b.title = 'Opciones de accesibilidad';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><circle cx="12" cy="4" r="2.2" fill="currentColor"/><path d="M4.5 8.2c2.4.7 4.9 1 7.5 1s5.1-.3 7.5-1M12 9.2v5.3m0 0-3 6.6m3-6.6 3 6.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    var p = document.createElement('div');
    p.className = 'a11y-panel'; p.id = 'a11y-panel'; p.hidden = true;
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-labelledby', 'a11y-titulo');

    var h = '<div class="a11y-cabeza"><h2 id="a11y-titulo">Accesibilidad</h2>' +
      '<button type="button" class="a11y-cerrar" aria-label="Cerrar las opciones de accesibilidad">✕</button></div>' +
      '<div class="a11y-grupo"><span class="a11y-etiqueta" id="a11y-tam-etq">Tamaño de la letra</span>' +
      '<div class="a11y-tamanos" role="group" aria-labelledby="a11y-tam-etq">' +
      '<button type="button" data-tam="-1" aria-label="Letra más pequeña">A−</button>' +
      '<output class="a11y-tam-valor" aria-live="polite"></output>' +
      '<button type="button" data-tam="1" aria-label="Letra más grande">A+</button></div></div>' +
      '<div class="a11y-opciones">';
    OPCIONES.forEach(function (o) {
      h += '<button type="button" class="a11y-op" data-op="' + o[0] + '" aria-pressed="false">' +
        '<strong>' + o[1] + '</strong><span>' + o[2] + '</span></button>';
    });
    h += '</div>';
    if (voz) h += '<button type="button" class="a11y-leer" aria-pressed="false">🔊 Leer la página en voz alta</button>' +
      '<p class="a11y-nota">Si seleccionas un texto antes de pulsar, se lee solo ese texto.</p>';
    h += '<div class="a11y-pie"><button type="button" class="a11y-reset">Restablecer</button>' +
      '<a href="/accesibilidad">Más sobre accesibilidad</a></div>';
    p.innerHTML = h;

    var valor = p.querySelector('.a11y-tam-valor');
    function refrescar() {
      valor.textContent = (TAMANOS[pref.tamano || 0] || 100) + ' %';
      p.querySelector('[data-tam="-1"]').disabled = !(pref.tamano > 0);
      p.querySelector('[data-tam="1"]').disabled = (pref.tamano || 0) >= TAMANOS.length - 1;
      Array.prototype.forEach.call(p.querySelectorAll('.a11y-op'), function (x) {
        x.setAttribute('aria-pressed', pref[x.getAttribute('data-op')] ? 'true' : 'false');
      });
    }
    function abrir(v) {
      p.hidden = !v; b.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (v) p.querySelector('.a11y-cerrar').focus(); else b.focus();
    }

    b.addEventListener('click', function () { abrir(p.hidden); });
    p.querySelector('.a11y-cerrar').addEventListener('click', function () { abrir(false); });
    p.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.stopPropagation(); abrir(false); } });
    document.addEventListener('click', function (ev) {
      if (!p.hidden && !p.contains(ev.target) && !b.contains(ev.target)) { p.hidden = true; b.setAttribute('aria-expanded', 'false'); }
    });
    Array.prototype.forEach.call(p.querySelectorAll('[data-tam]'), function (x) {
      x.addEventListener('click', function () {
        pref.tamano = Math.max(0, Math.min(TAMANOS.length - 1, (pref.tamano || 0) + Number(x.getAttribute('data-tam'))));
        guardar(); aplicar(); refrescar();
      });
    });
    Array.prototype.forEach.call(p.querySelectorAll('.a11y-op'), function (x) {
      x.addEventListener('click', function () {
        var k = x.getAttribute('data-op'); pref[k] = !pref[k];
        guardar(); aplicar(); refrescar();
      });
    });
    p.querySelector('.a11y-reset').addEventListener('click', function () {
      pref = {}; guardar(); aplicar(); refrescar(); detener();
    });
    botonLeer = p.querySelector('.a11y-leer');
    if (botonLeer) botonLeer.addEventListener('click', leer);

    refrescar();
    document.body.appendChild(b);
    document.body.appendChild(p);

    /* En celular, si está el aviso de cookies, el botón sube para no quedar tapado */
    function hayAviso() { document.body.classList.toggle('con-aviso-cookies', !!document.querySelector('.aviso-cookies')); }
    hayAviso();
    if (window.MutationObserver) new MutationObserver(hayAviso).observe(document.body, { childList: true });
  }

  function saltar() {
    var main = document.querySelector('main');
    if (!main || document.querySelector('.a11y-saltar')) return;
    if (!main.id) main.id = 'contenido';
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    var s = document.createElement('a');
    s.className = 'a11y-saltar'; s.href = '#' + main.id; s.textContent = 'Saltar al contenido';
    document.body.insertBefore(s, document.body.firstChild);
  }

  function pie() {
    var env = document.querySelector('footer .envoltura');
    if (!env) return;
    var legal = env.querySelector('.pie-legal');
    if (!legal) { legal = document.createElement('p'); legal.className = 'pie-legal'; env.appendChild(legal); }
    if (legal.querySelector('a[href="/accesibilidad"]')) return;
    if (legal.childNodes.length) legal.appendChild(document.createTextNode(' · '));
    var a = document.createElement('a'); a.href = '/accesibilidad'; a.textContent = 'Accesibilidad';
    legal.appendChild(a);
  }

  function iniciar() { saltar(); crearPanel(); pie(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

/* ACEMCAL | Pie de página completo · actualización 45
   Dibujo propio de Manizales: nevado, catedral, cafetales y cable aéreo.
   Un solo lugar para todas las páginas. Para cambiar enlaces, edita COLUMNAS: ['Nombre', '/pagina']. */
(function () {
  'use strict';
  var COLUMNAS = [
    [['Quiénes somos', [['Equipo', '/quienes-somos#equipo'], ['Identidad y trayectoria', '/quienes-somos#identidad'], ['¿Qué nos rige?', '/quienes-somos#normativa'], ['¿A qué pertenecemos?', '/quienes-somos#afiliaciones']]],
     ['Actividades', [['Próximas actividades', '/actividades'], ['Participación y proyección', '/participacion'], ['Publicaciones', '/publicaciones']]]],
    [['Qué hacemos', [['Nuestros ejes', '/que-hacemos#ejes'], ['Programas y eventos', '/que-hacemos#programas'], ['Comités', '/que-hacemos#elige-comite'], ['Intercambios', '/intercambios']]],
     ['Miembros', [['Inscribirme', '/inscripcion'], ['Mi portal', '/portal'], ['Consultar puntos', '/miembros'], ['Instrúyete', '/instruyete']]]]
  ];
  var DIBUJO = '<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="300" height="400" fill="#D6EFFB"/><g fill="#fff"><path d="M28 74a15 15 0 0 1 28-8 12 12 0 0 1 20 9 9 9 0 0 1 0 17H32a9 9 0 0 1-4-18zM206 48a12 12 0 0 1 23-6 10 10 0 0 1 16 7 7 7 0 0 1 0 14h-36a7 7 0 0 1-3-15z"/></g><path fill="#4BB9E8" d="M-10 290L58 176Q78 150 100 158L122 148Q146 142 164 168L200 214 236 196 310 290Z"/><path fill="#fff" d="M58 176Q78 150 100 158L122 148Q146 142 164 168L183 192 166 188 154 202 138 186 122 204 104 186 88 202 72 188 46 197Z"/><path fill="#2D9280" d="M-10 268C50 232 110 262 160 270S260 244 310 262V410H-10Z"/><g fill="#06064F"><path d="M205 300V226l9-34 9 34v74zM184 300v-46l7-24 7 24v46zM230 300v-46l7-24 7 24v46zM176 300v-26h76v26z"/><path d="M214 178v16M208 184h12" stroke="#06064F" stroke-width="3.5" stroke-linecap="round"/></g><g fill="#F4D03A"><circle cx="214" cy="238" r="5.5"/><path d="M209 300v-20a5 5 0 0 1 10 0v20zM188 268h6v12h-6zM234 268h6v12h-6z"/></g><path fill="#99CC0B" d="M-10 312C70 270 150 322 310 280V410H-10Z"/><path d="M-10 340C70 300 150 348 310 306" fill="none" stroke="#5E8A00" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/><path d="M-10 360C70 320 150 368 310 326" fill="none" stroke="#5E8A00" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/><path d="M-10 380C70 340 150 388 310 346" fill="none" stroke="#5E8A00" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/><path d="M-10 400C70 360 150 408 310 366" fill="none" stroke="#5E8A00" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/><path d="M-5 92L305 142" stroke="#06064F" stroke-width="3.5"/><g transform="translate(92 107)"><circle r="6" fill="#06064F" cy="1"/><path d="M0 0V20" stroke="#06064F" stroke-width="4"/><rect x="-33" y="19" width="66" height="50" rx="13" fill="#F4D03A" stroke="#06064F" stroke-width="4"/><rect x="-24" y="28" width="48" height="22" rx="6" fill="#fff"/><path d="M-19 40h9l5-8 8 14 5-6h11" fill="none" stroke="#06064F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
  var INSTAGRAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.2"/><path d="M17.5 6.5h.01"/></svg>';
  var CORREO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>';

  function armar() {
    var env = document.querySelector('footer .envoltura');
    if (!env || env.querySelector('.pie-grande')) return;
    var h = '<div class="pie-dibujo">' + DIBUJO + '</div>';
    COLUMNAS.forEach(function (col) {
      h += '<div class="pie-col">' + col.map(function (g) {
        return '<div class="pie-grupo"><h2>' + g[0] + '</h2><ul>' + g[1].map(function (e) { return '<li><a href="' + e[1] + '">' + e[0] + '</a></li>'; }).join('') + '</ul></div>';
      }).join('') + '</div>';
    });
    h += '<div class="pie-col pie-marca"><img src="/logo-negativo.png" alt="ACEMCAL" width="170" height="170" loading="lazy">' +
      '<div class="pie-grupo"><h2>Contacto</h2><p><a href="mailto:acemcal@ucaldas.edu.co">acemcal@ucaldas.edu.co</a><br>Facultad de Ciencias para la Salud, Universidad de Caldas, Manizales</p></div>' +
      '<div class="pie-grupo"><h2>Síguenos</h2><div class="pie-redes"><a href="https://www.instagram.com/acemcal_/" target="_blank" rel="noopener" aria-label="Instagram de ACEMCAL (se abre en otra pestaña)">' + INSTAGRAM + '</a>' +
      '<a href="mailto:acemcal@ucaldas.edu.co" aria-label="Escribir un correo a ACEMCAL">' + CORREO + '</a></div></div></div>';
    var n = document.createElement('div'); n.className = 'pie-grande'; n.innerHTML = h;
    env.insertBefore(n, env.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armar); else armar();
})();
