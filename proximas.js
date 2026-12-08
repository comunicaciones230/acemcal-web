/* ACEMCAL | «Próximas actividades» (actividades.html) y «Agéndate» (portada, con data-max="3").
   Lee la MISMA pestaña «cronograma» del Google Sheets que usa el calendario
   (enlace CSV en datos.json → "hojaCronograma") y muestra solo lo que viene:
   las actividades cuya fecha (o fecha fin) es hoy o posterior.
   Colores por comité: colores.js. Si algo falla, la página conserva su texto de respaldo. */
(function () {
  'use strict';
  var cont = document.getElementById('proximas');
  if (!cont) return;

  var MAX = parseInt(cont.getAttribute('data-max'), 10) || 0;   /* en la portada: solo las próximas N, sin botón de «ver más» */
  var VISIBLES = 6;   /* cuántas tarjetas se ven al inicio; el resto, con el botón «Ver más» */

  var CC = window.ACEMCAL_COMITES || { colores: {}, alias: {}, base: '#4BB9E8' };
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MESES_N = {};
  MESES.forEach(function (m, i) { MESES_N[m] = i + 1; MESES_N[m.slice(0, 3)] = i + 1; });
  MESES_N.sept = 9; MESES_N.setiembre = 9;

  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---- CSV ---- */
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

  /* ---- Fechas: 2026-03-15 · 15/03/2026 · 15 de marzo de 2026 · 15 marzo ---- */
  function fecha(texto) {
    var t = norm(texto), m, y, mes, dia;
    if (!t) return null;
    if ((m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) { y = +m[1]; mes = +m[2]; dia = +m[3]; }
    else if ((m = t.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/))) { dia = +m[1]; mes = +m[2]; y = +m[3]; if (y < 100) y += 2000; }
    else {
      var ws = t.split(/[^a-z0-9]+/);
      for (var i = 0; i < ws.length; i++) if (MESES_N[ws[i]]) { mes = MESES_N[ws[i]]; break; }
      m = t.match(/\b(20\d{2})\b/); y = m ? +m[1] : new Date().getFullYear();
      m = t.replace(/\b20\d{2}\b/, ' ').match(/\b([0-3]?\d)\b/); dia = m ? +m[1] : 0;
    }
    if (!mes || !dia || mes > 12 || dia > 31) return null;
    var d = new Date(y, mes - 1, dia, 12);
    return d.getMonth() === mes - 1 ? d : null;
  }
  function clave(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }

  /* ---- Enlace de inscripción: solo se acepta http(s) ---- */
  function enlaceSeguro(v) { v = String(v || '').trim(); return /^https?:\/\/\S+$/i.test(v) ? v : ''; }

  /* ---- Imágenes ---- */
  function urlImagen(v, ancho) {
    v = String(v || '').trim(); if (!v) return '';
    var m = v.match(/drive\.google\.com\/file\/d\/([\w-]+)/) || v.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
    if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w' + (ancho || 1200);
    if (/^(https?:)?\/\//.test(v) || v.charAt(0) === '/') return v;
    return 'imagenes/' + encodeURI(v);
  }

  /* ---- Texto con **negrita**, *cursiva* y || = salto de línea ---- */
  function rico(padre, texto) {
    String(texto || '').split(/\s*\|\|\s*|\r?\n/).forEach(function (l, i) {
      if (i) padre.appendChild(document.createElement('br'));
      l.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).forEach(function (p) {
        if (!p) return;
        if (/^\*\*[^*]+\*\*$/.test(p)) padre.appendChild(el('strong', '', p.slice(2, -2)));
        else if (/^\*[^*]+\*$/.test(p)) padre.appendChild(el('em', '', p.slice(1, -1)));
        else padre.appendChild(document.createTextNode(p));
      });
    });
  }

  /* ---- Color por comité ---- */
  function claveComite(c) { var k = norm(c).replace(/[^a-z]/g, ''); return CC.alias[k] || k; }
  function colorValido(v) { return /^#[0-9a-f]{3,8}$/i.test(String(v || '').trim()) ? String(v).trim() : ''; }
  function fondoDe(ev) { return colorValido(ev.color) || CC.colores[ev.k] || CC.base; }
  function textoSobre(bg) {
    var m = bg.match(/#([0-9a-f]{6})/i); if (!m) return '#1B1B3A';
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var L = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return (0.2126 * L(r) + 0.7152 * L(g) + 0.0722 * L(b)) > 0.36 ? '#1B1B3A' : '#FFFFFF';
  }

  /* ---- Lectura de la hoja (columnas reconocidas por el nombre del encabezado) ---- */
  var SINON = {
    fecha: ['fecha', 'fechainicio', 'inicio', 'dia'], fin: ['fechafin', 'fin', 'hasta', 'fechafinal'],
    hora: ['hora', 'horario'], actividad: ['actividad', 'evento', 'nombre', 'titulo', 'actividades'],
    comite: ['comite', 'comites', 'area', 'division'], lugar: ['lugar', 'ubicacion', 'sitio'],
    descripcion: ['descripcion', 'detalle', 'detalles'], imagen: ['imagen', 'foto', 'poster', 'afiche'], color: ['color'],
    inscripcion: ['inscripcion', 'inscribirse', 'inscribirme', 'formulario', 'enlaceinscripcion', 'enlaceformulario']
  };
  function procesar(csv) {
    var filas = leerCSV(csv).filter(function (f) { return f.some(function (x) { return x.trim(); }); });
    if (!filas.length) return [];
    var enc = filas[0].map(function (h) { return norm(h).replace(/[^a-z]/g, ''); }), col = {}, hay = 0;
    Object.keys(SINON).forEach(function (k) { enc.forEach(function (h, i) { if (SINON[k].indexOf(h) > -1 && col[k] == null) { col[k] = i; hay++; } }); });
    if (hay < 2) col = { fecha: 0, fin: 1, hora: 2, actividad: 3, comite: 4, lugar: 5, descripcion: 6, imagen: 7, color: 8, inscripcion: 9 };
    var g = function (f, k) { return col[k] == null ? '' : String(f[col[k]] || '').trim(); };
    var out = [];
    filas.slice(1).forEach(function (f, i) {
      var ini = fecha(g(f, 'fecha')), act = g(f, 'actividad');
      if (!ini || !act) return;
      var fin = fecha(g(f, 'fin')); if (!fin || clave(fin) < clave(ini)) fin = ini;
      var com = g(f, 'comite');
      out.push({ id: i, ini: ini, fin: fin, hora: g(f, 'hora'), actividad: act, comite: com, k: claveComite(com),
                 lugar: g(f, 'lugar'), descripcion: g(f, 'descripcion'), imagen: g(f, 'imagen'), color: g(f, 'color'), inscripcion: enlaceSeguro(g(f, 'inscripcion')) });
    });
    return out.sort(function (a, b) { return clave(a.ini) - clave(b.ini) || a.id - b.id; });
  }

  /* ---- Tarjeta ---- */
  function etiquetaFecha(ev) {
    var a = ev.ini, b = ev.fin, abr = function (d) { return MESES[d.getMonth()].slice(0, 3); };
    if (clave(a) === clave(b)) return { num: String(a.getDate()), mes: abr(a) };
    if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return { num: a.getDate() + '–' + b.getDate(), mes: abr(a) };
    return { num: a.getDate() + ' ' + abr(a), mes: '→ ' + b.getDate() + ' ' + abr(b) };
  }
  function fechaLarga(ev) {
    var f = function (d) { return d.getDate() + ' de ' + MESES[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' de ' + d.getFullYear() : ''); };
    return clave(ev.ini) === clave(ev.fin) ? f(ev.ini) : f(ev.ini) + ' al ' + f(ev.fin);
  }

  function tarjeta(ev, hoy) {
    var bg = fondoDe(ev), fg = textoSobre(bg);
    var card = el('article', 'prox-card');
    card.style.setProperty('--c', bg);

    var f = etiquetaFecha(ev), fechaBox = el('div', 'prox-fecha');
    fechaBox.style.background = bg; fechaBox.style.color = fg;
    fechaBox.appendChild(el('b', '', f.num)); fechaBox.appendChild(el('span', '', f.mes));
    card.appendChild(fechaBox);

    var cuerpo = el('div', 'prox-cuerpo');
    var fila = el('div', 'prox-fila');
    var tag = el('span', 'prox-etiqueta', ev.comite || 'ACEMCAL'); tag.style.background = bg; tag.style.color = fg;
    fila.appendChild(tag);
    if (clave(ev.ini) <= hoy && hoy <= clave(ev.fin)) fila.appendChild(el('span', 'prox-ahora', clave(ev.ini) === clave(ev.fin) ? 'Hoy' : 'En curso'));
    cuerpo.appendChild(fila);

    cuerpo.appendChild(el('h3', '', ev.actividad));

    var meta = el('p', 'prox-meta');
    meta.appendChild(el('span', '', '📅 ' + fechaLarga(ev)));
    if (ev.hora) meta.appendChild(el('span', '', '🕒 ' + ev.hora));
    if (ev.lugar) meta.appendChild(el('span', '', '📍 ' + ev.lugar));
    cuerpo.appendChild(meta);

    if (ev.inscripcion) {
      var ins = el('a', 'prox-inscribir', '📝 Inscribirme'); ins.href = ev.inscripcion; ins.target = '_blank'; ins.rel = 'noopener';
      ins.setAttribute('aria-label', 'Inscribirme a ' + ev.actividad);
      cuerpo.appendChild(ins);
    }

    var extra = el('div', 'prox-extra');
    if (ev.descripcion) { var p = el('p', 'prox-desc'); rico(p, ev.descripcion); extra.appendChild(p); }
    if (ev.imagen) {
      var a = el('a', 'prox-img'); a.href = urlImagen(ev.imagen, 2000); a.target = '_blank'; a.rel = 'noopener'; a.title = 'Abrir imagen completa';
      var im = el('img'); im.src = urlImagen(ev.imagen, 1000); im.alt = 'Imagen de ' + ev.actividad; im.loading = 'lazy';
      im.onerror = function () {
        var u = this.getAttribute('src') || '';
        if (!this.dataset.reintento && u.indexOf('imagenes/') === 0) { this.dataset.reintento = '1'; this.src = u.slice('imagenes/'.length); a.href = this.src; return; }
        a.remove();
      };
      a.appendChild(im); extra.appendChild(a);
    }
    if (extra.childNodes.length) {
      cuerpo.appendChild(extra);
      var mas = el('button', 'prox-mas', 'Ver detalle'); mas.type = 'button'; mas.setAttribute('aria-expanded', 'false');
      mas.onclick = function () {
        var abierta = card.classList.toggle('abierta');
        mas.setAttribute('aria-expanded', abierta ? 'true' : 'false');
        mas.textContent = abierta ? 'Ocultar detalle' : 'Ver detalle';
      };
      cuerpo.appendChild(mas);
    }
    card.appendChild(cuerpo);
    return card;
  }

  /* ---- Anuncio de inscripciones abiertas (portada: <section id="anuncio-inscripcion" hidden>) ---- */
  function anuncio(lista) {
    var caja = document.getElementById('anuncio-inscripcion'); if (!caja) return;
    var abiertas = lista.filter(function (e) { return e.inscripcion; });
    if (!abiertas.length) { caja.hidden = true; return; }
    var txt = caja.querySelector('.anuncio-texto'); if (!txt) return;
    txt.textContent = '';
    txt.appendChild(el('strong', '', abiertas.length === 1 ? 'Inscripciones abiertas: ' : 'Inscripciones abiertas a ' + abiertas.length + ' actividades. '));
    if (abiertas.length === 1) txt.appendChild(document.createTextNode(abiertas[0].actividad + '. '));
    else txt.appendChild(document.createTextNode('Próxima: ' + abiertas[0].actividad + '. '));
    txt.appendChild(document.createTextNode('Para inscribirte, entra a Actividades.'));
    caja.hidden = false;
  }

  /* ---- Pintado ---- */
  function pintar(todas) {
    /* Actualización 31: comparte el cronograma con latido.js (cuenta regresiva y cifras de la portada) */
    window.ACEMCAL_CRONOGRAMA = todas;
    try { document.dispatchEvent(new CustomEvent('acemcal:cronograma', { detail: todas })); } catch (e) {}
    var hoy = clave(new Date());
    var lista = todas.filter(function (e) { return clave(e.fin) >= hoy; });
    anuncio(lista);
    if (MAX) lista = lista.slice(0, MAX);
    cont.textContent = '';
    if (!lista.length) {
      cont.appendChild(el('p', 'prox-vacio', 'Por ahora no hay actividades programadas. Pronto publicaremos nuevas.'));
      return;
    }
    var grid = el('div', 'prox-grid');
    lista.forEach(function (ev, i) {
      var t = tarjeta(ev, hoy);
      if (i >= VISIBLES) t.hidden = true;
      grid.appendChild(t);
    });
    cont.appendChild(grid);

    if (!MAX && lista.length > VISIBLES) {
      var resto = lista.length - VISIBLES, verTodas = false;
      var b = el('button', 'prox-todas', 'Ver las ' + resto + ' restantes'); b.type = 'button';
      b.onclick = function () {
        verTodas = !verTodas;
        Array.prototype.forEach.call(grid.children, function (c, i) { if (i >= VISIBLES) c.hidden = !verTodas; });
        b.textContent = verTodas ? 'Ver menos' : 'Ver las ' + resto + ' restantes';
      };
      cont.appendChild(b);
    }
  }

  fetch('datos.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('datos.json'); return r.json(); })
    .then(function (d) {
      if (!d.hojaCronograma) return;
      var h = d.hojaCronograma;
      return fetch(h + (h.indexOf('?') > -1 ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('hoja'); return r.text(); })
        .then(function (t) { pintar(procesar(t)); });
    })
    .catch(function (e) { console.error('Próximas actividades:', e); });
})();
