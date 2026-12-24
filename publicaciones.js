/* ACEMCAL | Archivo de publicaciones (/publicaciones) · actualización 42
   Lee SOLO la pestaña «Publicaciones IG» de la Hoja Maestra (datos.json → "hojaPublicaciones").
   La pestaña «Instagram» es aparte: alimenta el celular de la portada (instagram.js).
   Columnas (se reconocen por el encabezado): Fecha | Enlace | Imagen | Texto | Comité | Tipo | Activo
   Enlace admite: Instagram, o el ENLACE PÚBLICO de Canva (…/view o …/watch), que muestra su portada y abre el diseño aquí mismo, sin subir imágenes.
   Un enlace de EDICIÓN de Canva (…/edit) nunca se publica.
   Tipo = «Enseñanza»: la fila sale en Instrúyete (Biblioteca), no en /publicaciones. */
(function () {
  'use strict';
  var cont = document.getElementById('publicaciones');
  if (!cont) return;
  var $ = function (id) { return document.getElementById(id); };
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var CC = window.ACEMCAL_COMITES || { colores: {}, alias: {}, base: '#292960' };
  var ENSENA = cont.getAttribute('data-tipo') === 'ensenanza';
  var val = function (id) { return $(id) ? $(id).value : ''; };
  var PASO = 24, visibles = PASO, todas = [];

  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function leerCSV(t) {
    var filas = [], fila = [], act = '', q = false, i, c;
    for (i = 0; i < t.length; i++) {
      c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { act += '"'; i++; } else q = false; } else act += c; }
      else if (c === '"') q = true;
      else if (c === ',') { fila.push(act); act = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; fila.push(act); filas.push(fila); fila = []; act = ''; }
      else act += c;
    }
    if (act !== '' || fila.length) { fila.push(act); filas.push(fila); }
    return filas;
  }
  function fecha(v) {
    var m = String(v || '').match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/), d;
    if (m) d = new Date(+m[3], +m[2] - 1, +m[1], 12);
    else if ((m = String(v || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) d = new Date(+m[1], +m[2] - 1, +m[3], 12);
    return d && !isNaN(d) ? d : null;
  }
  function enlaceIG(v) { v = String(v || '').trim(); return /^https:\/\/(www\.)?instagram\.com\/\S+$/i.test(v) ? v.split('?')[0] : ''; }
  function canva(v) { var m = String(v || '').trim().match(/^https:\/\/(?:www\.)?canva\.com\/design\/([\w-]+)\/([\w-]+)\/(?:view|watch)(?:[?#]\S*)?$/i); return m ? 'https://www.canva.com/design/' + m[1] + '/' + m[2] + '/view' : ''; }
  function fuentes(v) {
    v = String(v || '').trim(); if (!v) return [];
    var m = v.match(/drive\.google\.com\/file\/d\/([\w-]+)/) || v.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
    if (m) return ['https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1080'];
    if (/^https:\/\//i.test(v) || v.charAt(0) === '/') return [v];
    return ['/imagenes/' + encodeURI(v), '/' + encodeURI(v)];
  }
  function color(c) { var k = norm(c).replace(/[^a-z]/g, ''); return CC.colores[CC.alias[k] || k] || '#292960'; }

  function procesar(csv) {
    var filas = leerCSV(csv), enc = (filas[0] || []).map(function (h) { return norm(h).replace(/[^a-z]/g, ''); });
    var g = function (f, n) { var i = enc.indexOf(n); return i < 0 ? '' : String(f[i] || '').trim(); };
    return filas.slice(1).map(function (f, i) {
      var t = g(f, 'texto'), d = fecha(g(f, 'fecha')), com = g(f, 'comite'), tipo = g(f, 'tipo');
      return { id: i, ok: ['si', 's', 'x', 'yes', 'true', '1'].indexOf(norm(g(f, 'activo'))) > -1, fecha: d, anio: d ? String(d.getFullYear()) : '',
               enlace: enlaceIG(g(f, 'enlace')), canva: canva(g(f, 'enlace')), imgs: fuentes(g(f, 'imagen')), texto: t, comite: com, tipo: tipo, busca: norm([t, com, tipo].join(' ')) };
    }).filter(function (p) { return p.ok && (norm(p.tipo) === 'ensenanza') === ENSENA && (p.texto || p.enlace || p.canva || p.imgs.length); })
      .sort(function (a, b) { return (b.fecha ? +b.fecha : 0) - (a.fecha ? +a.fecha : 0) || a.id - b.id; });
  }

  /* Visor: abre el diseño de Canva (todas las láminas) encima de la página. Solo se carga al tocar la tarjeta. */
  function abrir(p) {
    var d = el('dialog', 'pub-visor'), caja = el('div', 'pub-visor-caja'), x = el('button', 'pub-visor-x', '×'), f = el('iframe');
    x.type = 'button'; x.setAttribute('aria-label', 'Cerrar');
    d.setAttribute('aria-label', p.texto || 'Publicación');
    f.title = p.texto || 'Publicación de ACEMCAL'; f.allowFullscreen = true; f.setAttribute('allow', 'fullscreen'); f.src = p.canva + '?embed';
    caja.appendChild(el('span', 'pub-visor-carga', 'Cargando el diseño…')); caja.appendChild(f);
    d.appendChild(x); d.appendChild(caja); document.body.appendChild(d);
    x.onclick = function () { d.close(); };
    d.onclick = function (e) { if (e.target === d) d.close(); };
    d.onclose = function () { d.remove(); };
    d.showModal();
  }

  function tarjeta(p) {
    var card = el('article', 'pub-card'); card.style.setProperty('--c', color(p.comite));
    var m = el(p.enlace ? 'a' : p.canva ? 'button' : 'div', 'pub-foto');
    if (p.enlace) { m.href = p.enlace; m.target = '_blank'; m.rel = 'noopener noreferrer'; m.setAttribute('aria-label', 'Ver en Instagram: ' + (p.texto.slice(0, 80) || 'publicación')); }
    m.appendChild(el('span', 'pub-sinfoto', p.comite || 'ACEMCAL'));
    if (p.canva) {
      m.type = 'button'; m.setAttribute('aria-label', 'Abrir publicación: ' + (p.texto.slice(0, 100) || 'ACEMCAL')); m.onclick = function () { abrir(p); };
      if (!p.imgs.length) p.imgs = [p.canva.replace(/view$/, 'screen')]; // portada que entrega Canva: no ocupa espacio en la web
    }
    if (p.imgs.length) {
      var im = el('img'), n = 0; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
      im.onerror = function () { n++; if (n < p.imgs.length) im.src = p.imgs[n]; else im.remove(); };
      im.src = p.imgs[0]; m.appendChild(im);
    }
    card.appendChild(m);
    var c = el('div', 'pub-cuerpo');
    if (p.comite || p.tipo) {
      var et = el('div', 'pub-etiquetas');
      if (p.comite) et.appendChild(el('span', 'pub-comite', p.comite));
      if (p.tipo) et.appendChild(el('span', '', p.tipo));
      c.appendChild(et);
    }
    if (p.texto) {
      var t = el('p', 'pub-texto', p.texto); c.appendChild(t);
      if (p.texto.length > 150) {
        t.classList.add('corto');
        var b = el('button', 'pub-mas', 'Leer más'); b.type = 'button'; b.setAttribute('aria-expanded', 'false');
        b.onclick = function () { var a = t.classList.toggle('corto'); b.textContent = a ? 'Leer más' : 'Leer menos'; b.setAttribute('aria-expanded', a ? 'false' : 'true'); };
        c.appendChild(b);
      }
    }
    var pie = el('div', 'pub-abajo');
    if (p.fecha) pie.appendChild(el('span', '', p.fecha.getDate() + ' de ' + MESES[p.fecha.getMonth()] + ' de ' + p.fecha.getFullYear()));
    if (p.enlace) { var a = el('a', '', 'Ver en Instagram ↗'); a.href = p.enlace; a.target = '_blank'; a.rel = 'noopener noreferrer'; pie.appendChild(a); }
    if (p.canva) { var v = el('button', 'pub-mas pub-ver', 'Ver publicación'); v.type = 'button'; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.onclick = function () { abrir(p); }; pie.appendChild(v); }
    if (pie.childNodes.length) c.appendChild(pie);
    card.appendChild(c);
    return card;
  }

  function opciones(id, valores, todos) {
    var s = $(id), u = valores.filter(function (v, i, a) { return v && a.findIndex(function (x) { return norm(x) === norm(v); }) === i; });
    s.replaceChildren(); s.appendChild(new Option(todos, ''));
    u.forEach(function (v) { s.appendChild(new Option(v, norm(v))); });
    s.parentNode.hidden = u.length < 2;
  }
  function pintar() {
    var q = norm(val('pub-q')).split(/\s+/).filter(Boolean), an = val('pub-anio'), co = val('pub-comite'), ti = val('pub-tipo');
    var l = todas.filter(function (p) {
      return (!an || p.anio === an) && (!co || norm(p.comite) === co) && (!ti || norm(p.tipo) === ti) && q.every(function (w) { return p.busca.indexOf(w) > -1; });
    });
    if ($('pub-conteo')) $('pub-conteo').textContent = todas.length > 1 ? l.length + (l.length === 1 ? ' publicación' : ' publicaciones') : '';
    cont.replaceChildren();
    if (!l.length) { cont.appendChild(el('p', 'pub-vacio', todas.length ? 'No encontramos publicaciones con esa búsqueda.' : 'Pronto compartiremos aquí nuestras publicaciones.')); return; }
    var g = el('div', 'pub-grid'); l.slice(0, visibles).forEach(function (p) { g.appendChild(tarjeta(p)); }); cont.appendChild(g);
    if (l.length > visibles) {
      var b = el('button', 'prox-todas', 'Ver más publicaciones'); b.type = 'button';
      b.onclick = function () { visibles += PASO; pintar(); }; cont.appendChild(b);
    }
  }

  fetch('/datos.json', { cache: 'no-store' }).then(function (r) { return r.json(); })
    .then(function (d) { return fetch(d.hojaPublicaciones, { cache: 'no-store' }); })
    .then(function (r) { if (!r.ok) throw Error('hoja'); return r.text(); })
    .then(function (csv) {
      todas = procesar(csv);
      if (ENSENA) {
        // Instrúyete: si aún no hay material, queda el «Próximamente» de siempre
        if (!todas.length) return;
        cont.closest('section').querySelectorAll('.temas, .temas-pronto').forEach(function (e) { e.hidden = true; });
        cont.parentNode.hidden = false; pintar(); return;
      }
      opciones('pub-anio', todas.map(function (p) { return p.anio; }), 'Todos');
      opciones('pub-comite', todas.map(function (p) { return p.comite; }).sort(), 'Todos');
      opciones('pub-tipo', todas.map(function (p) { return p.tipo; }).sort(), 'Todos');
      $('pub-controles').hidden = todas.length < 4;
      ['pub-q', 'pub-anio', 'pub-comite', 'pub-tipo'].forEach(function (id) { $(id).addEventListener('input', function () { visibles = PASO; pintar(); }); });
      pintar();
    })
    .catch(function (e) { console.error('Publicaciones:', e); if (ENSENA) return; cont.replaceChildren(el('p', 'pub-vacio', 'No pudimos cargar las publicaciones. Míralas en nuestro Instagram.')); });
})();
