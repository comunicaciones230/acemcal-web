/* ACEMCAL | Cronograma tipo calendario.
   Lee la pestaña «cronograma» del Google Sheets (enlace CSV en datos.json → "hojaCronograma").
   Columnas (el orden no importa, se reconocen por el nombre del encabezado):
   Fecha | Fecha fin (opcional) | Hora | Actividad | Comité | Lugar | Descripción | Imagen | Color (opcional) */
(function () {
  'use strict';
  var raiz = document.getElementById('cal-grid');
  if (!raiz) return;

  /* ====== COLORES POR COMITÉ: se editan en colores.js ====== */
  var CC = window.ACEMCAL_COMITES || { colores: {}, alias: {}, base: '#4BB9E8' };
  var COLORES = CC.colores, ALIAS = CC.alias, COLOR_BASE = CC.base;
  var DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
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
  var clave = function (d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

  /* ---- Imágenes (carpeta imagenes/, enlace directo o Google Drive) ---- */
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
  function claveComite(c) {
    var k = norm(c).replace(/[^a-z]/g, '');
    return ALIAS[k] || k;
  }
  function colorValido(v) { return /^#[0-9a-f]{3,8}$/i.test(String(v || '').trim()) ? v.trim() : ''; }
  function fondoDe(ev) { return colorValido(ev.color) || COLORES[ev.k] || COLOR_BASE; }
  function textoSobre(bg) {
    var m = bg.match(/#([0-9a-f]{6})/i); if (!m || bg.indexOf('gradient') > -1) return '#1B1B3A';
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var L = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    var lum = .2126 * L(r) + .7152 * L(g) + .0722 * L(b);
    return lum > .36 ? '#1B1B3A' : '#FFFFFF';
  }
  function pintar(nodo, ev) { var bg = fondoDe(ev); nodo.style.background = bg; nodo.style.color = textoSobre(bg); }

  /* ---- Estado ---- */
  var eventos = [], porDia = {}, ocultos = {}, vista = new Date(), nombres = {};
  vista = new Date(vista.getFullYear(), vista.getMonth(), 1, 12);

  var $titulo = document.getElementById('cal-titulo'), $agenda = document.getElementById('cal-agenda'),
      $ley = document.getElementById('cal-leyenda'), $velo = document.getElementById('cal-velo'),
      $modal = document.getElementById('cal-modal');

  function indexar() {
    porDia = {};
    eventos.forEach(function (e) {
      if (ocultos[e.k]) return;
      var d = new Date(e.ini.getTime()), n = 0;
      while (clave(d) <= clave(e.fin) && n++ < 62) {
        (porDia[clave(d)] = porDia[clave(d)] || []).push(e);
        d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12);
      }
    });
  }

  function etiqueta(ev) { var s = el('span', 'cal-etiqueta', ev.comite || 'ACEMCAL'); pintar(s, ev); return s; }
  function rangoTexto(ev) {
    var f = function (d) { return d.getDate() + ' de ' + MESES[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' de ' + d.getFullYear() : ''); };
    return clave(ev.ini) === clave(ev.fin) ? f(ev.ini) : f(ev.ini) + ' al ' + f(ev.fin);
  }

  /* ---- Ventana de detalle (una actividad o todas las de un día) ---- */
  function abrirModal(lista, tituloDia) {
    $modal.textContent = '';
    var cab = el('div', 'cal-modal-cab'), cuerpo = el('div', 'cal-modal-cuerpo');
    var unico = lista.length === 1 ? lista[0] : null;
    if (unico) { pintar(cab, unico); cab.appendChild(etiqueta(unico)); cab.appendChild(el('h3', '', unico.actividad)); }
    else { cab.style.background = '#06064F'; cab.style.color = '#fff'; cab.appendChild(el('h3', '', tituloDia)); }
    var x = el('button', 'cal-cerrar', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Cerrar'); x.onclick = cerrar; cab.appendChild(x);
    $modal.appendChild(cab);

    function detalle(ev, destino) {
      var datos = el('div', 'cal-datos');
      datos.appendChild(el('span', '', '📅 ' + rangoTexto(ev)));
      if (ev.hora) datos.appendChild(el('span', '', '🕒 ' + ev.hora));
      if (ev.lugar) datos.appendChild(el('span', '', '📍 ' + ev.lugar));
      destino.appendChild(datos);
      if (ev.inscripcion) {
        var ins = el('a', 'prox-inscribir', '📝 Inscribirme'); ins.href = ev.inscripcion; ins.target = '_blank'; ins.rel = 'noopener';
        destino.appendChild(ins);
      }
      if (ev.descripcion) { var p = el('p'); rico(p, ev.descripcion); destino.appendChild(p); }
      if (ev.imagen) {
        var a = el('a'); a.href = urlImagen(ev.imagen, 2000); a.target = '_blank'; a.rel = 'noopener'; a.title = 'Abrir imagen completa';
        var im = el('img'); im.src = urlImagen(ev.imagen, 1000); im.alt = 'Imagen de ' + ev.actividad; im.onerror = function () { a.remove(); };
        a.appendChild(im); destino.appendChild(a);
      }
    }
    if (unico) detalle(unico, cuerpo);
    else {
      var ul = el('div', 'cal-lista-dia');
      lista.forEach(function (ev) { ul.appendChild(item(ev, ev.ini, function () { abrirModal([ev]); })); });
      cuerpo.appendChild(ul);
    }
    $modal.appendChild(cuerpo);
    $velo.classList.add('abierto'); x.focus();
  }
  function cerrar() { $velo.classList.remove('abierto'); }
  $velo.addEventListener('click', function (e) { if (e.target === $velo) cerrar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });

  function item(ev, dia, alClic) {
    var b = el('button', 'cal-item'); b.type = 'button';
    var f = el('div', 'cal-item-fecha'); pintar(f, ev);
    f.appendChild(el('b', '', String(dia.getDate()))); f.appendChild(el('span', '', MESES[dia.getMonth()].slice(0, 3)));
    var c = el('div', 'cal-item-cuerpo');
    c.appendChild(el('strong', '', ev.actividad)); 
    var s = el('small'); s.appendChild(etiqueta(ev)); s.appendChild(document.createTextNode([ev.hora, ev.lugar].filter(Boolean).join(' · '))); c.appendChild(s);
    b.appendChild(f); b.appendChild(c); b.onclick = alClic; return b;
  }

  /* ---- Dibujo del mes ---- */
  function dibujar() {
    var y = vista.getFullYear(), m = vista.getMonth();
    $titulo.textContent = MESES[m] + ' ' + y;
    raiz.textContent = '';
    var primero = new Date(y, m, 1, 12), desfase = (primero.getDay() + 6) % 7;
    var inicio = new Date(y, m, 1 - desfase, 12), hoy = clave(new Date());
    var filas = Math.ceil((desfase + new Date(y, m + 1, 0).getDate()) / 7);

    for (var i = 0; i < filas * 7; i++) {
      var d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i, 12), k = clave(d);
      var lista = porDia[k] || [], dow = i % 7;
      var celda = el('div', 'cal-dia' + (d.getMonth() !== m ? ' otro-mes' : '') + (dow > 4 ? ' fin-semana' : '') + (k === hoy ? ' hoy' : ''));
      celda.setAttribute('role', 'button'); celda.tabIndex = 0;
      celda.setAttribute('aria-label', d.getDate() + ' de ' + MESES[d.getMonth()] + (lista.length ? ', ' + lista.length + ' actividad(es)' : ''));
      celda.appendChild(el('span', 'cal-num', String(d.getDate())));
      lista.slice(0, 3).forEach(function (ev) {
        var chip = el('button', 'cal-chip', ev.actividad); chip.type = 'button'; chip.title = ev.actividad + (ev.comite ? ' · ' + ev.comite : '');
        pintar(chip, ev);
        chip.onclick = function (e) { e.stopPropagation(); abrirModal([ev]); };
        celda.appendChild(chip);
      });
      if (lista.length > 3) { var mas = el('button', 'cal-mas', '+' + (lista.length - 3) + ' más'); mas.type = 'button'; celda.appendChild(mas); }
      if (lista.length) {
        (function (l, dd) {
          var abrir = function () { abrirModal(l, dd.getDate() + ' de ' + MESES[dd.getMonth()]); };
          celda.onclick = abrir; celda.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } };
        })(lista, d);
      } else { celda.style.cursor = 'default'; celda.removeAttribute('role'); celda.removeAttribute('tabindex'); }
      raiz.appendChild(celda);
    }
    agenda();
  }

  function agenda() {
    var y = vista.getFullYear(), m = vista.getMonth(), vistos = {}, delMes = [];
    Object.keys(porDia).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) {
      if (Math.floor(k / 100) !== y * 100 + m + 1) return;
      porDia[k].forEach(function (e) { if (!vistos[e.id]) { vistos[e.id] = 1; delMes.push(e); } });
    });
    $agenda.textContent = '';
    $agenda.appendChild(el('h3', '', 'Actividades de ' + MESES[m]));
    if (!delMes.length) { $agenda.appendChild(el('div', 'cal-vacio', eventos.length ? 'No hay actividades programadas este mes.' : 'Pronto publicaremos aquí el cronograma de actividades.')); return; }
    delMes.forEach(function (ev) {
      var dia = ev.ini.getMonth() === m && ev.ini.getFullYear() === y ? ev.ini : new Date(y, m, 1, 12);
      $agenda.appendChild(item(ev, dia, function () { abrirModal([ev]); }));
    });
  }

  function leyenda() {
    $ley.textContent = '';
    var claves = [], vistos = {};
    eventos.forEach(function (e) { if (!e.fiesta && !vistos[e.k]) { vistos[e.k] = 1; claves.push(e); } });
    if (!claves.length) claves = Object.keys(COLORES).filter(function (k) { return k !== 'cpedec' && k !== 'cepedec'; }).map(function (k) { return { k: k, comite: k.toUpperCase() }; });
    claves.forEach(function (ev) {
      var b = el('button', 'cal-filtro'); b.type = 'button'; b.setAttribute('aria-pressed', 'true');
      var p = el('i'); p.style.background = fondoDe({ k: ev.k, color: '' });
      b.appendChild(p); b.appendChild(document.createTextNode(ev.comite || 'ACEMCAL'));
      b.onclick = function () {
        ocultos[ev.k] = !ocultos[ev.k]; b.setAttribute('aria-pressed', ocultos[ev.k] ? 'false' : 'true');
        indexar(); dibujar();
      };
      $ley.appendChild(b);
    });
  }

  function mover(n) { vista = new Date(vista.getFullYear(), vista.getMonth() + n, 1, 12); dibujar(); }
  document.getElementById('cal-ant').onclick = function () { mover(-1); };
  document.getElementById('cal-sig').onclick = function () { mover(1); };
  document.getElementById('cal-hoy').onclick = function () { var h = new Date(); vista = new Date(h.getFullYear(), h.getMonth(), 1, 12); dibujar(); };

  /* ---- Lectura del Sheets ---- */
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
    var datos = filas.slice(1);
    if (hay < 2) { col = { fecha: 0, fin: 1, hora: 2, actividad: 3, comite: 4, lugar: 5, descripcion: 6, imagen: 7, color: 8, inscripcion: 9 }; }
    var g = function (f, k) { return col[k] == null ? '' : String(f[col[k]] || '').trim(); };
    var out = [];
    datos.forEach(function (f, i) {
      var ini = fecha(g(f, 'fecha')), act = g(f, 'actividad');
      if (!ini || !act) return;
      var fin = fecha(g(f, 'fin')); if (!fin || clave(fin) < clave(ini)) fin = ini;
      var com = g(f, 'comite'), k = claveComite(com);
      out.push({ id: i, ini: ini, fin: fin, hora: g(f, 'hora'), actividad: act, comite: com, k: k, lugar: g(f, 'lugar'),
                 descripcion: g(f, 'descripcion'), imagen: g(f, 'imagen'), color: g(f, 'color'),
                 inscripcion: (/^https?:\/\/\S+$/i.test(g(f, 'inscripcion')) ? g(f, 'inscripcion') : '') });
    });
    return out.sort(function (a, b) { return clave(a.ini) - clave(b.ini); });
  }

  /* Actualización 35: Navidad, Año Viejo y Año Nuevo aparecen solos en el calendario (sin tocar el Sheets).
     Si el Sheets ya trae una actividad ese día con ese nombre, manda la del Sheets. No salen en los filtros. */
  function temporada(lista) {
    var y = new Date().getFullYear(), out = [];
    [y - 1, y, y + 1].forEach(function (a) {
      [[11, 25, '🎄 Navidad', 'navidad', '#99CC0B', '**Regalemos sonrisas.** Feliz Navidad para ti y tu familia.'],
       [11, 31, '✨ Año Viejo', 'ano viejo', '#F4D03A', 'Despedimos un año lleno de ciencia, servicio y amistad.'],
       [0, 1, '🎉 Año Nuevo', 'ano nuevo', '#4BB9E8', '¡Feliz año nuevo de parte de toda la familia ACEMCAL!']].forEach(function (f, i) {
        var d = new Date(a, f[0], f[1], 12), k = clave(d);
        if (lista.some(function (e) { return clave(e.ini) <= k && k <= clave(e.fin) && norm(e.actividad).indexOf(f[3]) > -1; })) return;
        out.push({ id: 'fiesta' + a + i, ini: d, fin: d, hora: '', actividad: f[2], comite: 'Temporada', k: 'temporada', lugar: '',
                   descripcion: f[5], imagen: '', color: f[4], inscripcion: '', fiesta: true });
      });
    });
    return out;
  }

  function listo(lista) {
    eventos = lista.concat(temporada(lista)).sort(function (a, b) { return clave(a.ini) - clave(b.ini); });
    var h = clave(new Date()), prox = eventos.filter(function (e) { return !e.fiesta && clave(e.fin) >= h; })[0] || eventos.filter(function (e) { return !e.fiesta; }).pop();
    var hayEsteMes = eventos.some(function (e) { return e.ini.getFullYear() * 12 + e.ini.getMonth() <= vista.getFullYear() * 12 + vista.getMonth() && e.fin.getFullYear() * 12 + e.fin.getMonth() >= vista.getFullYear() * 12 + vista.getMonth(); });
    if (prox && !hayEsteMes) vista = new Date(prox.ini.getFullYear(), prox.ini.getMonth(), 1, 12);
    leyenda(); indexar(); dibujar();
  }

  leyenda(); indexar(); dibujar();   /* calendario vacío mientras carga */

  fetch('datos.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    var hoja = d.hojaCronograma;
    if (!hoja) return listo(procesar_respaldo(d.cronograma));
    return fetch(hoja + (hoja.indexOf('?') > -1 ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('hoja'); return r.text(); })
      .then(function (t) { listo(procesar(t)); });
  }).catch(function (e) { console.error('Cronograma:', e); });

  function procesar_respaldo(l) { return []; }
})();
