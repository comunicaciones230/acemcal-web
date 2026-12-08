/* ACEMCAL | Espacios dinámicos · actualización 32
   Zonas con diseño propio que se administran desde la pestaña «Tarjetas» del Sheets (columna Pagina):
     descubre        → portada, «Descubre ACEMCAL» (mosaico de accesos a los espacios)
     que-hacemos     → Qué hacemos, los ejes en pestañas (Formación, Investigación, Proyección, Representación)
     programas       → Qué hacemos, tarjetas que se voltean (STB, CAS, NERS, CUMIS…)
     historia        → Quiénes somos, línea de tiempo animada
     plazas          → Intercambios, plazas disponibles (tipo pase de abordar)
     intercambistas  → Intercambios, quienes ya se fueron
     intercambios    → Intercambios, pasos para aplicar y preguntas frecuentes
     comite-<clave>  → espacio de cada comité (/comite?c=scora): publicaciones del comité
   Además: selector de comités con mascotas, botón «Entrar al espacio» en cada comité y la página /comite.
   Requiere colores.js (mascotas y colores) y tarjetas.js (que llama a estas zonas). Todo tiene respaldo:
   si el Sheets no trae filas, se ve un contenido de ejemplo o una invitación, nunca un espacio vacío. */
(function () {
  'use strict';

  /* ================== utilidades ================== */
  function norm(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  function clean(t) { return String(t || '').trim(); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null && txt !== '') e.textContent = txt; return e; }
  function U() { return window.ACEMCAL_UTIL || {}; }
  function rico(padre, t) { if (U().texto) U().texto(padre, t); else padre.textContent = String(t || '').replace(/\|\|/g, ' '); return padre; }
  function img(v, w) { return U().urlImagen ? U().urlImagen(v, w) : v; }
  function link(v) { return U().enlace ? U().enlace(v) : v; }
  function externo(a, href) { a.href = link(href); if (/^https?:/i.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; }
  function orden(rows) { return rows.slice().sort(function (a, b) { return (Number(a.orden) || 0) - (Number(b.orden) || 0); }); }
  function quieto() {
    return document.documentElement.classList.contains('a11y-quieto') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function plano(t) { return String(t || '').replace(/\*\*?|\|\|/g, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim(); }
  var CORREO = 'acemcal@ucaldas.edu.co';

  /* ================== comités: colores, mascotas, nombres ================== */
  var COMITES = ['scome', 'scope', 'score', 'scora', 'scoph', 'scorp', 'cpedec', 'dpm', 'dsm', 'cbd'];
  var SIGLA = { scome: 'SCOME', scope: 'SCOPE', score: 'SCORE', scora: 'SCORA', scoph: 'SCOPH', scorp: 'SCORP',
                cpedec: 'CPEDEC', dpm: 'DPM', dsm: 'DSM', cbd: 'CBD', decos: 'DECOS' };
  /* Tema corto de respaldo (el nombre completo sale de la pestaña de comités del Sheets) */
  var TEMA = { scome: 'Educación médica', scope: 'Intercambios profesionales', score: 'Intercambios de investigación',
               scora: 'Salud sexual y reproductiva', scoph: 'Salud pública', scorp: 'Derechos humanos y paz' };
  function info(clave) {
    var C = window.ACEMCAL_CARGOS || { lista: [], conImagen: [] };
    var colores = (window.ACEMCAL_COMITES && window.ACEMCAL_COMITES.colores) || {};
    var r = (C.lista || []).filter(function (x) { return x[0] === clave; })[0] || [];
    return {
      clave: clave, sigla: SIGLA[clave] || clave.toUpperCase(), tema: TEMA[clave] || '',
      color: r[2] || colores[clave] || '#292960', emoji: r[3] || '', mascota: r[4] || '',
      imagen: (window.ACEMCAL_MASCOTAS && window.ACEMCAL_MASCOTAS.imagen(clave)) ||
        ((C.conImagen || []).indexOf(clave) > -1 ? '/imagenes/mascota-' + clave + '.png' : '')
    };
  }
  function claveDe(texto) {
    var t = norm(texto).replace(/[^a-z0-9]+/g, ' ');
    var C = window.ACEMCAL_CARGOS;
    if (C && C.de) { var k = C.de(texto).clave; if (k && (COMITES.indexOf(k) > -1 || k === 'decos')) return k; }
    var w = t.split(' ');
    for (var i = 0; i < COMITES.length; i++) if (w.indexOf(COMITES[i]) > -1) return COMITES[i];
    return '';
  }
  function figuraMascota(i, cls) {
    var f = el('span', 'masc ' + (cls || ''));
    f.style.setProperty('--c', i.color);
    if (i.imagen) {
      f.classList.add('con-img');
      var im = el('img'); im.src = i.imagen; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.setAttribute('data-mascota', i.clave);
      im.onerror = function () { im.remove(); f.classList.remove('con-img'); f.appendChild(el('span', 'masc-emoji', i.emoji || i.sigla.slice(0, 2))); };
      f.appendChild(im);
    } else f.appendChild(el('span', 'masc-emoji', i.emoji || i.sigla.slice(0, 2)));
    f.setAttribute('aria-hidden', 'true');
    return f;
  }

  /* ================== lectura de las hojas publicadas (CSV) ================== */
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
  var datosP = null;
  function datos() {
    if (!datosP) datosP = fetch('/datos.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    return datosP;
  }
  function hoja(clave, columnas) {
    return datos().then(function (d) {
      var url = d[clave];
      if (!url) return [];
      return fetch(url + (url.indexOf('?') > -1 ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error(clave); return r.text(); })
        .then(function (csv) {
          return leerCSV(csv).slice(1).filter(function (f) { return f.some(function (x) { return clean(x); }); })
            .map(function (f) { var o = {}; columnas.forEach(function (c, i) { o[c] = clean(f[i]); }); return o; });
        }).catch(function () { return []; });
    });
  }

  /* ================== portada: «Descubre ACEMCAL» ================== */
  var DESCUBRE = [
    { titulo: 'Encuentra tu comité', descripcion: 'Cada comité tiene su espacio, su mascota y sus campañas. ¿Con cuál te identificas?',
      enlace: '/que-hacemos#elige-comite', icono: '🐾', visual: 'mascotas', color: '#4BB9E8' },
    { titulo: 'Rota en otro país', descripcion: 'Plazas de intercambio clínico y de investigación, y las historias de quienes ya se fueron.',
      enlace: '/intercambios', icono: '✈️', visual: 'avion', color: '#99CC0B' },
    { titulo: 'Programas y eventos', descripcion: 'Salud en tu Barrio, CAS, NERS, CUMIS, CAMPIS y todo lo que hacemos en comunidad.',
      enlace: '/que-hacemos#programas', icono: '🩺', visual: 'siglas', color: '#F4D03A', foto: 'stb2026.jpg' },
    { titulo: 'Nuestra historia', descripcion: 'Desde 1987 construyendo ciencia médica con calidad humana.',
      enlace: '/quienes-somos#trayectoria', icono: '📜', visual: 'anio', color: '#292960', foto: 'asambleageneralordinaria2024.jpg' }
  ];
  /* Ruta del avión: la línea, la estela que se llena y el avión van en el MISMO dibujo,
     así el avión sigue exactamente el arco a cualquier tamaño de pantalla (animateMotion de SVG). */
  var RUTA = 'M26 108 C 66 34, 158 6, 214 58';
  function rutaAvion() {
    var ic = '/iconos/';
    return '<svg class="tile-ruta anim-smil" viewBox="0 0 240 132" preserveAspectRatio="xMidYMid meet">' +
      '<image class="nube n1" href="' + ic + '2601-fe0f.webp" x="150" y="78" width="46" height="46"/>' +
      '<image class="nube n2" href="' + ic + '2601-fe0f.webp" x="36" y="8" width="34" height="34"/>' +
      '<path class="ruta-base" d="' + RUTA + '"/>' +
      '<path class="ruta-estela" d="' + RUTA + '" pathLength="100"><animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;0.8;1" dur="5s" repeatCount="indefinite"/></path>' +
      '<circle class="ruta-origen" cx="26" cy="108" r="5"/><circle class="ruta-origen-halo" cx="26" cy="108" r="5"><animate attributeName="r" values="5;14;5" dur="2.5s" repeatCount="indefinite"/><animate attributeName="opacity" values=".5;0;.5" dur="2.5s" repeatCount="indefinite"/></circle>' +
      '<image href="' + ic + 'acemcal2/ubicacion.webp" x="199" y="28" width="30" height="30"/>' +
      '<g><animateMotion dur="5s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" path="' + RUTA + '"/>' +
      '<image href="' + ic + '2708-fe0f.webp" x="-17" y="-17" width="34" height="34" transform="rotate(45)"/></g>' +
      '</svg>';
  }
  function zonaDescubre(target, rows) {
    var lista = rows.length ? orden(rows).map(function (r) {
      return { titulo: r.titulo, descripcion: r.descripcion, enlace: r.enlace, icono: r.icono, imagen: r.imagen };
    }) : DESCUBRE;
    target.className = 'descubre-grid';
    target.replaceChildren();
    lista.slice(0, 6).forEach(function (t, i) {
      var a = el(t.enlace ? 'a' : 'div', 'descubre-tile tile-' + (i + 1));
      if (t.enlace) externo(a, t.enlace);
      if (t.color) a.style.setProperty('--c', t.color);
      if (t.imagen) { a.classList.add('con-foto'); a.style.setProperty('--foto', 'url("' + img(t.imagen, 1000) + '")'); }
      var vis = el('div', 'tile-visual'); vis.setAttribute('aria-hidden', 'true');
      if (t.foto) { vis.classList.add('con-foto-real'); vis.style.setProperty('--foto', 'url("' + img(t.foto, 1000) + '")'); }
      if (t.visual === 'mascotas') {
        ['scora', 'scope', 'cpedec', 'dsm', 'scoph'].forEach(function (k, j) { var m = figuraMascota(info(k), 'tile-masc'); m.style.setProperty('--i', j); vis.appendChild(m); });
      } else if (t.visual === 'avion') {
        vis.innerHTML = rutaAvion();
      } else if (t.visual === 'siglas') {
        ['STB', 'CAS', 'NERS', 'CUMIS', 'CAMPIS', 'CNA'].forEach(function (s, j) { var c = el('span', 'tile-sigla', s); c.style.setProperty('--i', j); vis.appendChild(c); });
      } else if (t.visual === 'anio') {
        vis.appendChild(el('span', 'tile-anio', '1987'));
      } else {
        vis.appendChild(el('span', 'tile-icono', t.icono || '✦'));
      }
      a.appendChild(vis);
      var cuerpo = el('div', 'tile-cuerpo');
      cuerpo.appendChild(el('h3', '', t.titulo || ''));
      if (t.descripcion) cuerpo.appendChild(rico(el('p'), t.descripcion));
      if (t.enlace) cuerpo.appendChild(el('span', 'tile-ir', 'Explorar →'));
      a.appendChild(cuerpo);
      target.appendChild(a);
    });
    return true;
  }

  /* ================== Qué hacemos: ejes en pestañas ================== */
  var EJES = [
    { id: 'formacion', titulo: 'Formación', icono: '🎓', color: '#4BB9E8', foto: 'suturas.jpg',
      descripcion: 'Impulsamos la formación científica, médica y humanística de los estudiantes de Medicina.' },
    { id: 'investigacion', titulo: 'Investigación', icono: '🔬', color: '#99CC0B',
      descripcion: 'Hacemos investigación y acompañamos a los estudiantes que quieren iniciar o participar en proyectos.' },
    { id: 'proyeccion', titulo: 'Proyección social', icono: '🤝', color: '#F4D03A',
      descripcion: 'Llevamos la Medicina a las comunidades mediante brigadas y actividades de proyección social.' },
    { id: 'representacion', titulo: 'Representación estudiantil', icono: '👥', color: '#292960',
      descripcion: 'Somos miembro fundador de ASCEMCOL y hacemos parte de IFMSA. Representamos a los estudiantes de Caldas en sus asambleas y eventos. [Conoce nuestras afiliaciones](/quienes-somos#afiliaciones)' }
  ];
  var FOTO_EJE = { formacion: 'suturas.jpg', investigacion: 'comiteorganizadorcecim2026.jpg', proyeccion: 'ayudahumanitaria.jpg', representacion: 'cna2026.jpg' };
  var ICONO_EJE = { formacion: '🎓', investigacion: '🔬', proyeccion: '🤝', representacion: '👥' };
  var COLOR_EJE = ['#4BB9E8', '#99CC0B', '#F4D03A', '#292960'];
  var ENLACE_EJE = { formacion: '/instruyete', investigacion: '/instruyete#investiga', proyeccion: '#programas', representacion: '/quienes-somos#afiliaciones' };
  var TEXTO_ENLACE = { formacion: 'Recursos en Instrúyete →', investigacion: 'Investiga con ACEMCAL →', proyeccion: 'Ver programas y eventos ↓', representacion: '¿A qué pertenecemos? →' };
  function zonaEjes(target, rows) {
    var lista = rows.length ? orden(rows).map(function (r, i) {
      var id = norm(clean(r.titulo).split(/\s+/)[0]).replace(/[^a-z0-9]/g, '') || 'eje' + i;
      return { id: id, titulo: r.titulo, descripcion: r.descripcion, icono: r.icono || ICONO_EJE[id] || '✦', color: COLOR_EJE[i % 4], foto: r.imagen || FOTO_EJE[id] };
    }) : EJES;
    target.className = 'ejes';
    target.replaceChildren();
    var tabs = el('div', 'ejes-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Ejes de trabajo');
    var paneles = el('div', 'ejes-paneles');
    var botones = [];
    lista.forEach(function (e, i) {
      var b = el('button', 'eje-tab'); b.type = 'button'; b.id = 'tab-' + e.id;
      b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'panel-' + e.id);
      b.style.setProperty('--c', e.color);
      b.appendChild(el('span', 'eje-icono', e.icono)); b.appendChild(el('span', 'eje-nombre', e.titulo));
      tabs.appendChild(b); botones.push(b);
      var p = el('div', 'eje-panel'); p.id = 'panel-' + e.id; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
      p.style.setProperty('--c', e.color);
      var ancla = el('span', 'ancla'); ancla.id = e.id; p.appendChild(ancla);   /* #formacion, #proyeccion… siguen funcionando */
      p.appendChild(el('span', 'eje-panel-icono', e.icono));
      var c = el('div', 'eje-panel-cuerpo');
      c.appendChild(el('h3', '', e.titulo));
      var chips = null;
      String(e.descripcion || '').split(/\r?\n|\s*\|\|\s*/).map(clean).filter(Boolean).forEach(function (l) {
        var m = l.match(/^[-•]\s+(.*)$/);
        if (m) {
          if (!chips) { chips = el('div', 'eje-chips'); c.appendChild(chips); }
          var sig = (m[1].match(/\(([A-ZÁÉÍÓÚÑ]{2,})\)\s*$/) || [])[1];
          var chip = el(sig ? 'a' : 'span', 'eje-chip', plano(m[1]));
          if (sig) chip.href = '#programa-' + norm(sig);
          chips.appendChild(chip);
        } else c.appendChild(rico(el('p'), l));
      });
      if (ENLACE_EJE[e.id]) { var a = el('a', 'boton-pill eje-ir', TEXTO_ENLACE[e.id]); a.href = ENLACE_EJE[e.id]; c.appendChild(a); }
      p.appendChild(c);
      var foto = e.foto || FOTO_EJE[e.id];
      if (foto) {
        p.classList.add('con-foto');
        var fig = el('figure', 'eje-foto'); var fi = el('img'); fi.src = img(foto, 900); fi.alt = 'Foto de ACEMCAL: ' + plano(e.titulo); fi.loading = 'lazy';
        fi.onerror = function () { fig.remove(); p.classList.remove('con-foto'); };
        fig.appendChild(fi); p.appendChild(fig);
      }
      paneles.appendChild(p);
    });
    function activar(i, foco) {
      botones.forEach(function (b, j) {
        var on = i === j;
        b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
        paneles.children[j].hidden = !on;
      });
      if (foco) botones[i].focus();
    }
    botones.forEach(function (b, i) {
      b.addEventListener('click', function () { activar(i); });
      b.addEventListener('keydown', function (ev) {
        var n = botones.length;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { ev.preventDefault(); activar((i + 1) % n, true); }
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { ev.preventDefault(); activar((i - 1 + n) % n, true); }
      });
    });
    target.appendChild(tabs); target.appendChild(paneles);
    var desdeHash = function () {
      var h = decodeURIComponent(location.hash.slice(1));
      var i = lista.map(function (e) { return e.id; }).indexOf(h);
      if (i > -1) { activar(i); return true; }
      return false;
    };
    if (!desdeHash()) activar(0);
    if (!target.dataset.hashOk) { target.dataset.hashOk = '1'; window.addEventListener('hashchange', desdeHash); }
    return true;
  }

  /* ================== Qué hacemos: programas y eventos (tarjetas que se voltean) ================== */
  var PROGRAMAS = [
    ['Programas propios', 'Salud en tu Barrio (STB)', '🏘️', 'stb2026.jpg'],
    ['Programas propios', 'Campamento de Acción en Salud (CAS)', '⛺'],
    ['Programas propios', 'Navidad es Regalar Sonrisas (NERS)', '🎁'],
    ['Programas propios', 'Jornadas de Diagnóstico', '🩺'],
    ['Programas propios', 'Simposios científicos', '🎤'],
    ['Eventos nacionales', 'Campamento Multidisciplinar con Proyección en Investigación y Servicio (CAMPIS)', '🏕️'],
    ['Eventos nacionales', 'Campamento Universitario Multidisciplinario de Investigación y Servicio (CUMIS)', '🧭', 'cumisbarichara2026.jpg'],
    ['Eventos nacionales', 'Convención Nacional de ASCEMCOL (CNA)', '🇨🇴', 'cna2026.jpg'],
    ['Eventos nacionales', 'Reunión del Consejo Directivo de ASCEMCOL (RCD)', '📋'],
    ['Eventos nacionales', 'Congreso Colombiano de Investigación en Enfermedades Raras (CCIER)', '🧬']
  ].map(function (p, i) { return { seccion: p[0], titulo: p[1], icono: p[2], orden: i + 1, descripcion: '', enlace: '', imagen: p[3] || '' }; });
  var cronograma = null;
  document.addEventListener('acemcal:cronograma', function (e) { cronograma = e.detail || []; repintarProximasProgramas(); });
  function proximaDe(clave) {
    if (!cronograma || !clave) return null;
    var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    return cronograma.filter(function (ev) {
      return ev.fin >= hoy && (' ' + norm(ev.actividad).replace(/[^a-z0-9]+/g, ' ') + ' ').indexOf(' ' + clave + ' ') > -1;
    })[0] || null;
  }
  function fechaCorta(d) { return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function repintarProximasProgramas() {
    Array.prototype.forEach.call(document.querySelectorAll('.prog-proxima[data-clave]'), function (n) {
      var ev = proximaDe(n.getAttribute('data-clave'));
      if (!ev) return;
      n.textContent = '';
      n.appendChild(el('strong', '', '📅 Próxima: '));
      n.appendChild(document.createTextNode(ev.actividad + ' · ' + fechaCorta(ev.ini)));
      n.hidden = false;
    });
  }
  function zonaProgramas(target, rows) {
    var lista = orden(rows.length ? rows : PROGRAMAS);
    target.className = 'programas';
    target.replaceChildren();
    var cats = [];
    lista.forEach(function (r) { var s = clean(r.seccion) || 'Programas'; if (cats.indexOf(s) === -1) cats.push(s); });
    if (cats.length > 1) {
      var filtros = el('div', 'filtros'); filtros.setAttribute('role', 'group'); filtros.setAttribute('aria-label', 'Filtrar por tipo');
      ['Todos'].concat(cats).forEach(function (c, i) {
        var b = el('button', 'filtro', c); b.type = 'button'; b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(filtros.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          Array.prototype.forEach.call(grid.children, function (card) { card.hidden = i > 0 && card.getAttribute('data-cat') !== c; });
        });
        filtros.appendChild(b);
      });
      target.appendChild(filtros);
    }
    var grid = el('div', 'prog-grid');
    var paleta = ['#4BB9E8', '#99CC0B', '#F4D03A', '#292960', '#EC8400', '#2D9280'];
    lista.forEach(function (r, i) {
      var t = clean(r.titulo);
      var m = t.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
      var nombre = m ? m[1] : t, sigla = m ? m[2] : '';
      var clave = norm(sigla).replace(/[^a-z0-9]/g, '');
      var cat = clean(r.seccion) || 'Programas';
      var card = el('article', 'prog'); card.setAttribute('data-cat', cat);
      if (clave) card.id = 'programa-' + clave;
      card.style.setProperty('--c', paleta[cats.indexOf(cat) % paleta.length] || paleta[i % 6]);
      var giro = el('button', 'prog-giro'); giro.type = 'button'; giro.setAttribute('aria-expanded', 'false');
      giro.setAttribute('aria-label', (sigla || nombre) + ': ver detalle');
      var frente = el('div', 'prog-cara prog-frente');
      if (r.imagen) { frente.classList.add('con-foto'); frente.style.setProperty('--foto', 'url("' + img(r.imagen, 800) + '")'); }
      frente.appendChild(el('span', 'prog-icono', r.icono || '✦'));
      frente.appendChild(el('span', 'prog-sigla' + (sigla ? '' : ' larga'), sigla || nombre));
      if (sigla) frente.appendChild(el('span', 'prog-nombre', nombre));
      frente.appendChild(el('span', 'prog-cat', cat));
      frente.appendChild(el('span', 'prog-voltear', 'Toca para ver más ↻'));
      var dorso = el('div', 'prog-cara prog-dorso');
      dorso.appendChild(el('span', 'prog-sigla chica', sigla || nombre));
      if (r.descripcion) dorso.appendChild(rico(el('p', 'prog-desc'), r.descripcion));
      else dorso.appendChild(el('p', 'prog-desc', sigla ? nombre + '.' : 'Uno de los espacios donde ACEMCAL forma, investiga y sirve.'));
      var prox = el('p', 'prog-proxima'); prox.hidden = true; if (clave) prox.setAttribute('data-clave', clave);
      dorso.appendChild(prox);
      dorso.appendChild(el('span', 'prog-voltear', '↻ Volver'));
      giro.appendChild(frente); giro.appendChild(dorso);
      giro.addEventListener('click', function () {
        var on = card.classList.toggle('volteada');
        giro.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      card.appendChild(giro);
      var pie = el('div', 'prog-pie');
      if (r.enlace) { pie.appendChild(externo(el('a', 'prog-link', 'Más información →'), r.enlace)); card.appendChild(pie); }
      grid.appendChild(card);
    });
    target.appendChild(grid);
    repintarProximasProgramas();
    return true;
  }

  /* ================== Quiénes somos: línea de tiempo ================== */
  var HISTORIA = [
    { fecha: '1987', titulo: 'Fundación de ACEMCAL', icono: '📍', descripcion: 'Nace la Asociación Científica de Estudiantes de Medicina de la Universidad de Caldas.' },
    { fecha: '1989', titulo: 'Consolidación de ASCEMCOL', icono: '🏛️', descripcion: 'ACEMCAL hizo parte de las asociaciones pioneras en los procesos que dieron origen a la organización nacional.' },
    { fecha: 'Actualidad', titulo: 'Proyección científica y social', icono: '🌱', descripcion: 'La asociación continúa promoviendo formación, investigación, liderazgo y trabajo comunitario.' }
  ];
  function zonaHistoria(target, rows) {
    var lista = rows.length ? orden(rows).map(function (r) {
      var f = clean(r.fecha), t = clean(r.titulo);
      /* «1987 · Fundación de ACEMCAL» → fecha 1987, título «Fundación de ACEMCAL» */
      var m = t.match(/^([^·]+?)\s*·\s*(.+)$/);
      if (m) { if (!f) f = m[1]; t = m[2]; }
      return { fecha: f, titulo: t, icono: r.icono, descripcion: r.descripcion, imagen: r.imagen, enlace: r.enlace };
    }) : HISTORIA;
    target.className = 'linea';
    target.replaceChildren();
    var eje = el('div', 'linea-eje'); eje.setAttribute('aria-hidden', 'true'); eje.appendChild(el('span', 'linea-progreso'));
    target.appendChild(eje);
    var ol = el('ol', 'linea-hitos');
    lista.forEach(function (h, i) {
      var li = el('li', 'hito' + (i % 2 ? ' der' : ''));
      li.appendChild(el('span', 'hito-punto', h.icono || '✦'));
      var caja = el('div', 'hito-caja');
      if (h.fecha) caja.appendChild(el('span', 'hito-fecha', h.fecha));
      caja.appendChild(el('h3', '', h.titulo || ''));
      if (h.imagen) { var im = el('img', 'hito-foto'); im.src = img(h.imagen, 900); im.alt = h.titulo || ''; im.loading = 'lazy'; im.onerror = function () { im.remove(); }; caja.appendChild(im); }
      if (h.descripcion) caja.appendChild(rico(el('p'), h.descripcion));
      if (h.enlace) caja.appendChild(externo(el('a', 'hito-link', 'Ver más →'), h.enlace));
      li.appendChild(caja);
      ol.appendChild(li);
    });
    /* Invitación final: reconstruir la historia con egresados y miembros */
    var inv = el('li', 'hito hito-invita' + (lista.length % 2 ? ' der' : ''));
    inv.appendChild(el('span', 'hito-punto', '✍️'));
    var c = el('div', 'hito-caja');
    c.appendChild(el('span', 'hito-fecha', 'Tu historia'));
    c.appendChild(el('h3', '', '¿Fuiste parte de ACEMCAL? Ayúdanos a reconstruir nuestra historia'));
    c.appendChild(el('p', '', 'Buscamos fotos, actas, fechas y recuerdos de cada generación: la fecha exacta de fundación, quiénes la fundaron, los eventos que organizamos. Si tienes algo, compártelo con nosotros.'));
    var a = el('a', 'boton', 'Compartir un recuerdo');
    a.href = 'mailto:' + CORREO + '?subject=' + encodeURIComponent('Historia de ACEMCAL') +
      '&body=' + encodeURIComponent('Hola, quiero compartir este recuerdo de ACEMCAL:\n\nAño:\nQué pasó:\nPersonas:\n(Si tienes fotos o documentos, adjúntalos)\n');
    c.appendChild(a);
    inv.appendChild(c); ol.appendChild(inv);
    target.appendChild(ol);
    seguirScroll(target);
    return true;
  }
  /* La línea se va llenando y cada hito se enciende al bajar */
  function seguirScroll(cont) {
    if (cont.dataset.siguiendo) return; cont.dataset.siguiendo = '1';
    var raf = 0;
    function medir() {
      raf = 0;
      var r = cont.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.max(0, Math.min(1, (vh * 0.7 - r.top) / Math.max(r.height, 1)));
      cont.style.setProperty('--progreso', quieto() ? 1 : p);
      Array.prototype.forEach.call(cont.querySelectorAll('.hito'), function (h) {
        if (quieto() || h.getBoundingClientRect().top < vh * 0.82) h.classList.add('encendido');
      });
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(medir); }, { passive: true });
    window.addEventListener('resize', medir);
    medir();
  }

  /* ================== Intercambios ================== */
  function bandera(r) { return clean(r.icono) || '🌍'; }
  function zonaPlazas(target, rows) {
    target.className = 'plazas';
    target.replaceChildren();
    if (!rows.length) {
      var v = el('div', 'pasaporte-vacio');
      v.innerHTML = '<div class="pasaporte" aria-hidden="true"><span class="pasaporte-escudo">🌍</span><span class="pasaporte-titulo">PASAPORTE<br>ACEMCAL</span><span class="sello">PRÓXIMA<br>CONVOCATORIA</span></div>';
      var t = el('div', 'pasaporte-texto');
      t.appendChild(el('h3', '', 'La próxima convocatoria de plazas se publicará aquí'));
      t.appendChild(el('p', '', 'Cuando se abran las plazas de intercambio verás aquí cada destino: país, ciudad, tipo de intercambio, especialidad o proyecto, cupos y fechas. Mientras tanto, prepárate: revisa los pasos y resuelve tus dudas más abajo.'));
      var b = el('a', 'boton', 'Cómo aplicar ↓'); b.href = '#aplicar'; t.appendChild(b);
      v.appendChild(t); target.appendChild(v);
      return true;
    }
    var lista = orden(rows);
    var paises = {};
    lista.forEach(function (r) { paises[norm(clean(r.titulo).split(/[·,-]/)[0])] = 1; });
    var resumen = el('p', 'plazas-resumen');
    resumen.appendChild(el('strong', '', lista.length + (lista.length === 1 ? ' plaza' : ' plazas')));
    resumen.appendChild(document.createTextNode(' en ' + Object.keys(paises).length + (Object.keys(paises).length === 1 ? ' país' : ' países')));
    target.appendChild(resumen);
    var barra = el('div', 'plazas-barra');
    var tipos = [];
    lista.forEach(function (r) { var s = clean(r.seccion); if (s && tipos.indexOf(s) === -1) tipos.push(s); });
    var filtros = el('div', 'filtros'), sel = 'Todos';
    if (tipos.length > 1) ['Todos'].concat(tipos).forEach(function (c) {
      var b = el('button', 'filtro', c); b.type = 'button'; b.setAttribute('aria-pressed', c === 'Todos' ? 'true' : 'false');
      b.addEventListener('click', function () { sel = c; Array.prototype.forEach.call(filtros.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); filtrar(); });
      filtros.appendChild(b);
    });
    var buscar = el('input', 'plazas-buscar'); buscar.type = 'search'; buscar.placeholder = 'Busca un país, ciudad o especialidad…';
    buscar.setAttribute('aria-label', 'Buscar plazas');
    buscar.addEventListener('input', filtrar);
    barra.appendChild(filtros); barra.appendChild(buscar); target.appendChild(barra);
    var grid = el('div', 'plazas-grid');
    lista.forEach(function (r) {
      var p = el('article', 'pase'); p.setAttribute('data-tipo', clean(r.seccion)); p.setAttribute('data-texto', norm(plano(r.titulo + ' ' + r.descripcion + ' ' + r.seccion)));
      var izq = el('div', 'pase-izq');
      izq.appendChild(el('span', 'pase-etq', 'Destino'));
      izq.appendChild(el('span', 'pase-bandera', bandera(r)));
      izq.appendChild(el('h3', '', clean(r.titulo)));
      if (r.descripcion) izq.appendChild(rico(el('p', 'pase-desc'), r.descripcion));
      var der = el('div', 'pase-der');
      var de = el('div', 'pase-ruta'); de.appendChild(el('span', 'pase-codigo', 'MZL')); de.appendChild(el('span', 'pase-avion', '✈')); de.appendChild(el('span', 'pase-codigo', '???'));
      der.appendChild(de);
      if (r.seccion) { der.appendChild(el('span', 'pase-etq', 'Tipo')); der.appendChild(el('strong', 'pase-dato', clean(r.seccion))); }
      if (r.fecha) { der.appendChild(el('span', 'pase-etq', 'Periodo')); der.appendChild(el('strong', 'pase-dato', clean(r.fecha))); }
      if (r.enlace) der.appendChild(externo(el('a', 'pase-boton', 'Ver plaza →'), r.enlace));
      p.appendChild(izq); p.appendChild(der);
      grid.appendChild(p);
    });
    var nada = el('p', 'texto plazas-nada', 'No hay plazas con ese filtro. Prueba con otra búsqueda.'); nada.hidden = true;
    target.appendChild(grid); target.appendChild(nada);
    function filtrar() {
      var q = norm(buscar.value), n = 0;
      Array.prototype.forEach.call(grid.children, function (p) {
        var ok = (sel === 'Todos' || p.getAttribute('data-tipo') === sel) && (!q || p.getAttribute('data-texto').indexOf(q) > -1);
        p.hidden = !ok; if (ok) n++;
      });
      nada.hidden = n > 0;
    }
    return true;
  }
  function zonaIntercambistas(target, rows) {
    target.className = 'viajeros';
    target.replaceChildren();
    if (!rows.length) {
      var v = el('div', 'viajeros-vacio');
      var pol = el('div', 'polaroids'); pol.setAttribute('aria-hidden', 'true');
      ['🗼', '🗽', '🏯'].forEach(function (e, i) { var p = el('span', 'polaroid p' + i); p.appendChild(el('span', '', e)); pol.appendChild(p); });
      v.appendChild(pol);
      var t = el('div');
      t.appendChild(el('h3', '', '¿Ya te fuiste de intercambio con ACEMCAL?'));
      t.appendChild(el('p', '', 'Queremos que tu historia inspire a quienes vienen detrás: a dónde fuiste, qué aprendiste y una foto tuya en el destino.'));
      var a = el('a', 'boton', 'Cuéntanos tu historia');
      a.href = 'mailto:' + CORREO + '?subject=' + encodeURIComponent('Mi intercambio con ACEMCAL') +
        '&body=' + encodeURIComponent('Nombre:\nDestino (país y ciudad):\nAño:\nTipo (clínico o de investigación):\nMi experiencia en pocas líneas:\n\nAdjunto una foto y autorizo a ACEMCAL a publicarla en su página web.\n');
      t.appendChild(a); v.appendChild(t); target.appendChild(v);
      return true;
    }
    var lista = orden(rows);
    var paises = {};
    lista.forEach(function (r) { var p = norm(clean(r.seccion).split(/[·,-]/)[0]); if (p) paises[p] = 1; });
    var cifras = el('div', 'viajeros-cifras');
    [[lista.length, lista.length === 1 ? 'persona de intercambio' : 'personas de intercambio'], [Object.keys(paises).length, Object.keys(paises).length === 1 ? 'país' : 'países']].forEach(function (c) {
      var d = el('div', 'viajeros-cifra'); d.appendChild(el('strong', '', String(c[0]))); d.appendChild(el('span', '', c[1])); cifras.appendChild(d);
    });
    target.appendChild(cifras);
    var pista = el('div', 'viajeros-pista'); pista.tabIndex = 0; pista.setAttribute('aria-label', 'Historias de intercambio (desliza para ver más)');
    lista.forEach(function (r, i) {
      var c = el('article', 'viajero'); c.style.setProperty('--giro', (i % 2 ? 2 : -2) + 'deg');
      var marco = el('div', 'viajero-foto');
      if (r.imagen) { var im = el('img'); im.src = img(r.imagen, 700); im.alt = 'Foto de ' + clean(r.titulo); im.loading = 'lazy'; im.onerror = function () { im.remove(); marco.appendChild(el('span', 'viajero-ini', bandera(r))); }; marco.appendChild(im); }
      else marco.appendChild(el('span', 'viajero-ini', bandera(r)));
      var sello = el('span', 'viajero-sello'); sello.appendChild(el('span', '', bandera(r) + ' ' + (clean(r.seccion) || 'Intercambio'))); if (r.fecha) sello.appendChild(el('small', '', clean(r.fecha)));
      marco.appendChild(sello);
      c.appendChild(marco);
      c.appendChild(el('h3', '', clean(r.titulo)));
      if (r.descripcion) { var q = el('blockquote'); rico(q, r.descripcion); c.appendChild(q); }
      if (r.enlace) c.appendChild(externo(el('a', 'viajero-link', 'Ver su historia →'), r.enlace));
      pista.appendChild(c);
    });
    var nav = el('div', 'pista-nav');
    [['‹', -1, 'Anterior'], ['›', 1, 'Siguiente']].forEach(function (b) {
      var x = el('button', 'pista-btn', b[0]); x.type = 'button'; x.setAttribute('aria-label', b[2]);
      x.addEventListener('click', function () { pista.scrollBy({ left: b[1] * Math.min(pista.clientWidth * 0.8, 600), behavior: quieto() ? 'auto' : 'smooth' }); });
      nav.appendChild(x);
    });
    target.appendChild(pista); target.appendChild(nav);
    return true;
  }
  var PASOS = [
    ['Infórmate', 'Habla con el oficial local de intercambios profesionales (LEO, de SCOPE) o de investigación (LORE, de SCORE). Ellos te cuentan cómo va la convocatoria.', '💬'],
    ['Revisa tus puntos', 'La participación en ACEMCAL suma puntos, y los puntos cuentan al postularte. Consulta cuántos tienes.', '📈'],
    ['Prepara tus documentos', 'Los requisitos exactos (idioma, certificados, documentos) se publican con cada convocatoria. Empieza con tiempo.', '📑'],
    ['Postúlate', 'Elige tus destinos entre las plazas disponibles y envía tu postulación dentro de las fechas.', '📝'],
    ['¡Prepara la maleta!', 'Si te asignan una plaza, te acompañamos en los preparativos antes del viaje.', '🧳']
  ];
  var PREGUNTAS = [
    ['¿Qué es un intercambio de IFMSA?', 'Es una estancia en otro país para estudiantes de Medicina. A través de ASCEMCOL hacemos parte de IFMSA, la federación internacional que gestiona los intercambios.'],
    ['¿Qué diferencia hay entre SCOPE y SCORE?', '**SCOPE** gestiona los intercambios profesionales (rotaciones clínicas en un servicio hospitalario). **SCORE** gestiona los intercambios de investigación (participación en un proyecto de investigación).'],
    ['¿Quién puede aplicar?', 'Los miembros de ACEMCAL que cumplan los requisitos de cada convocatoria. Los requisitos y fechas se publican con la convocatoria y te los explica tu LEO o LORE.'],
    ['¿Los puntos sirven para algo?', 'Sí: la participación en las actividades de ACEMCAL suma puntos que se tienen en cuenta en las postulaciones. [Consulta tus puntos](/miembros#puntos).']
  ];
  function zonaIntercambios(target, rows) {
    var pasos = rows.filter(function (r) { return /^paso/.test(norm(r.seccion)); });
    var preg = rows.filter(function (r) { return /^pregunta/.test(norm(r.seccion)); });
    pasos = pasos.length ? orden(pasos).map(function (r) { return [r.titulo, r.descripcion, r.icono || '✦']; }) : PASOS;
    preg = preg.length ? orden(preg).map(function (r) { return [r.titulo, r.descripcion]; }) : PREGUNTAS;
    target.className = 'aplicar';
    target.replaceChildren();
    var ol = el('ol', 'pasos');
    pasos.forEach(function (p, i) {
      var li = el('li', 'paso'); li.style.setProperty('--i', i);
      li.appendChild(el('span', 'paso-num', String(i + 1)));
      li.appendChild(el('span', 'paso-icono', p[2]));
      li.appendChild(el('h3', '', p[0]));
      li.appendChild(rico(el('p'), p[1]));
      ol.appendChild(li);
    });
    target.appendChild(ol);
    var h = el('h3', 'preguntas-titulo', 'Preguntas frecuentes'); target.appendChild(h);
    var faq = el('div', 'faq');
    preg.forEach(function (p) {
      var d = el('details', 'faq-item'); var s = el('summary', '', plano(p[0])); d.appendChild(s);
      d.appendChild(rico(el('p'), p[1])); faq.appendChild(d);
    });
    target.appendChild(faq);
    return true;
  }

  /* ================== Espacio de cada comité: publicaciones ================== */
  function zonaComite(target, rows, kind) {
    var clave = kind.replace(/^comite-/, '');
    var i = info(clave);
    target.className = 'publicaciones';
    target.replaceChildren();
    if (!rows.length) {
      var v = el('div', 'pub-vacio');
      v.appendChild(figuraMascota(i, 'pub-vacio-masc'));
      var t = el('div');
      t.appendChild(el('h3', '', (i.mascota ? i.mascota + ' está preparando' : 'Estamos preparando') + ' las publicaciones de ' + i.sigla));
      t.appendChild(el('p', '', 'Aquí encontrarás las campañas, infografías, artículos, videos y materiales del comité. ¿Quieres proponer un tema o sumarte? Escríbenos.'));
      var a = el('a', 'boton', 'Proponer un tema');
      a.href = 'mailto:' + CORREO + '?subject=' + encodeURIComponent('Propuesta para ' + i.sigla);
      t.appendChild(a); v.appendChild(t); target.appendChild(v);
      return true;
    }
    var lista = orden(rows).reverse();   /* lo más nuevo (Orden mayor) primero */
    var tipos = [];
    lista.forEach(function (r) { var s = clean(r.seccion); if (s && tipos.indexOf(s) === -1) tipos.push(s); });
    var grid = el('div', 'pub-grid');
    if (tipos.length > 1) {
      var filtros = el('div', 'filtros');
      ['Todo'].concat(tipos).forEach(function (c, k) {
        var b = el('button', 'filtro', c); b.type = 'button'; b.setAttribute('aria-pressed', k ? 'false' : 'true');
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(filtros.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          Array.prototype.forEach.call(grid.children, function (p) { p.hidden = k > 0 && p.getAttribute('data-tipo') !== c; });
        });
        filtros.appendChild(b);
      });
      target.appendChild(filtros);
    }
    lista.forEach(function (r) {
      var p = el(r.enlace ? 'a' : 'article', 'pub'); p.setAttribute('data-tipo', clean(r.seccion));
      if (r.enlace) externo(p, r.enlace);
      if (r.imagen) { var im = el('img', 'pub-img'); im.src = img(r.imagen, 900); im.alt = clean(r.titulo); im.loading = 'lazy'; im.onerror = function () { im.remove(); }; p.appendChild(im); }
      var c = el('div', 'pub-cuerpo');
      var meta = el('div', 'pub-meta');
      if (r.seccion) meta.appendChild(el('span', 'pub-tipo', (r.icono ? r.icono + ' ' : '') + clean(r.seccion)));
      if (r.fecha) meta.appendChild(el('span', 'pub-fecha', clean(r.fecha)));
      c.appendChild(meta);
      c.appendChild(el('h3', '', clean(r.titulo)));
      if (r.descripcion) c.appendChild(rico(el('p'), r.descripcion));
      if (r.enlace) c.appendChild(el('span', 'pub-ir', /drive\.google|docs\.google|\.pdf/i.test(r.enlace) ? 'Ver documento →' : 'Abrir →'));
      p.appendChild(c); grid.appendChild(p);
    });
    target.appendChild(grid);
    return true;
  }

  /* Registro de zonas para tarjetas.js */
  window.ACEMCAL_ZONAS = {
    'descubre': zonaDescubre, 'que-hacemos': zonaEjes, 'programas': zonaProgramas, 'historia': zonaHistoria,
    'plazas': zonaPlazas, 'intercambistas': zonaIntercambistas, 'intercambios': zonaIntercambios, 'comite-*': zonaComite
  };

  /* ================== Selector de comités (mascotas) ================== */
  function selector(cont, actual) {
    cont.replaceChildren();
    COMITES.forEach(function (k, n) {
      var i = info(k);
      var a = el('a', 'elige' + (k === actual ? ' actual' : '')); a.href = '/comite?c=' + k;
      a.style.setProperty('--c', i.color); a.style.setProperty('--i', n);
      if (k === actual) a.setAttribute('aria-current', 'page');
      a.appendChild(figuraMascota(i, 'elige-masc'));
      a.appendChild(el('strong', 'elige-sigla', i.sigla));
      a.appendChild(el('span', 'elige-tema', i.tema || i.mascota || ''));
      a.setAttribute('aria-label', 'Espacio de ' + i.sigla + (i.tema ? ', ' + i.tema : ''));
      cont.appendChild(a);
    });
  }

  /* Botón «Entrar al espacio» dentro de cada tarjeta de comité (app.js las dibuja desde el Sheets) */
  function botonesComites() {
    var cont = document.getElementById('comites');
    if (!cont) return;
    function poner() {
      Array.prototype.forEach.call(cont.querySelectorAll('.comite'), function (c) {
        if (c.querySelector('.comite-entrar')) return;
        var h = c.querySelector('h4'); var k = claveDe(h ? h.textContent : '');
        if (!k) return;
        var i = info(k);
        c.style.setProperty('--c', i.color); c.classList.add('con-espacio');
        var a = el('a', 'comite-entrar', 'Entrar al espacio de ' + i.sigla + ' →'); a.href = '/comite?c=' + k;
        (c.querySelector('.comite-cuerpo') || c).appendChild(a);
      });
    }
    poner();
    if (window.MutationObserver) new MutationObserver(poner).observe(cont, { childList: true, subtree: true });
  }

  /* ================== Página /comite?c=<clave> ================== */
  function paginaComite() {
    var raiz = document.getElementById('espacio-comite');
    if (!raiz) return;
    var clave = norm((location.search.match(/[?&]c=([^&#]+)/) || [])[1] || '').replace(/[^a-z]/g, '');
    if (COMITES.indexOf(clave) === -1 && clave !== 'decos') {
      document.body.classList.add('sin-comite');
      selector(document.getElementById('comite-otros'), '');
      return;
    }
    var i = info(clave);
    document.body.style.setProperty('--c', i.color);
    document.title = i.sigla + ' | ACEMCAL';
    var pub = document.getElementById('comite-publicaciones');
    if (pub) pub.setAttribute('data-tarjetas', 'comite-' + clave);   /* tarjetas.js lo lee después */
    var masc = document.getElementById('comite-mascota'); if (masc) masc.appendChild(figuraMascota(i, 'hero-masc'));
    var sig = document.getElementById('comite-sigla'); if (sig) sig.textContent = i.sigla;
    var nom = document.getElementById('comite-nombre'); if (nom) nom.textContent = i.tema || 'Comité de ACEMCAL';
    var saludo = document.getElementById('comite-saludo');
    if (saludo && i.mascota) saludo.textContent = '¡Hola! Soy ' + i.mascota + ' y te doy la bienvenida al espacio de ' + i.sigla + '.';
    selector(document.getElementById('comite-otros'), clave);

    /* Nombre completo, descripción y foto (pestaña de comités) · pilares (pestaña pilares) · líder (pestaña equipo) */
    Promise.all([
      hoja('hojaComites', ['grupo', 'nombre', 'responsable', 'descripcion', 'imagen']),
      hoja('hojaPilares', ['nombre', 'pilar', 'descripcion']),
      hoja('hojaEquipo', ['grupo', 'nombre', 'cargo', 'foto', 'correo', 'agenda'])
    ]).then(function (r) {
      var com = r[0].filter(function (x) { return claveDe(x.nombre) === clave; })[0];
      if (com) {
        /* Si en la pestaña Comités el nombre es solo la sigla («SCORA»), se deja el tema («Salud sexual y reproductiva») */
        var nombreLargo = plano(com.nombre).replace(/\s*\([^)]*\)\s*$/, '');
        if (nom && nombreLargo && norm(nombreLargo) !== norm(i.sigla)) nom.textContent = nombreLargo;
        var d = document.getElementById('comite-desc');
        if (d && com.descripcion) { d.textContent = ''; rico(d, com.descripcion); }
        if (com.imagen) { var h = document.querySelector('.comite-hero'); if (h) { h.style.setProperty('--foto', 'url("' + img(com.imagen, 1600) + '")'); h.classList.add('con-foto'); } }
      }
      var pil = r[1].filter(function (x) { return x.pilar && claveDe(x.nombre) === clave; });
      var cp = document.getElementById('comite-pilares');
      if (cp) {
        if (pil.length) {
          cp.replaceChildren();
          pil.forEach(function (p, n) {
            var c = el('article', 'pilar'); c.style.setProperty('--i', n);
            c.appendChild(el('span', 'pilar-num', String(n + 1).padStart(2, '0')));
            c.appendChild(rico(el('h3'), p.pilar));
            if (p.descripcion) c.appendChild(rico(el('p'), p.descripcion));
            cp.appendChild(c);
          });
        } else { var s = document.getElementById('seccion-pilares'); if (s) s.hidden = true; }
      }
      var lider = r[2].filter(function (x) { return x.nombre && window.ACEMCAL_CARGOS && window.ACEMCAL_CARGOS.de(x.cargo).clave === clave; })[0];
      var cl = document.getElementById('comite-lider');
      if (cl && lider) {
        cl.replaceChildren();
        var f = el('div', 'lider-foto');
        if (lider.foto) { var im = el('img'); im.src = img(lider.foto, 400); im.alt = 'Foto de ' + lider.nombre; im.onerror = function () { im.remove(); f.textContent = lider.nombre.charAt(0); }; f.appendChild(im); }
        else f.textContent = lider.nombre.charAt(0);
        cl.appendChild(f);
        var t = el('div', 'lider-texto');
        t.appendChild(el('span', 'lider-etq', '¿Quién lo lidera?'));
        t.appendChild(el('strong', '', lider.nombre));
        t.appendChild(el('span', 'lider-cargo', lider.cargo));
        var bot = el('div', 'lider-botones');
        if (/@/.test(lider.correo)) { var m = el('a', 'boton-pill', '✉️ Escribir'); m.href = 'mailto:' + lider.correo; bot.appendChild(m); }
        if (/^https?:/i.test(lider.agenda)) { var g = el('a', 'boton-pill', '📅 Agendar'); g.href = lider.agenda; g.target = '_blank'; g.rel = 'noopener'; bot.appendChild(g); }
        t.appendChild(bot); cl.appendChild(t);
        cl.hidden = false;
      }
    });

    /* Próximas actividades del comité (pestaña cronograma, vía proximas.js) */
    function pintarProximas(todas) {
      var cont = document.getElementById('comite-proximas'); if (!cont) return;
      var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
      var C = window.ACEMCAL_CARGOS;
      var lista = (todas || []).filter(function (ev) {
        return ev.fin >= hoy && (ev.k === clave || (C && C.de(ev.comite).clave === clave));
      }).slice(0, 4);
      cont.replaceChildren();
      if (!lista.length) {
        cont.appendChild(el('p', 'comite-sin-act', 'Por ahora no hay actividades de ' + i.sigla + ' en el cronograma. Revisa el calendario completo para ver lo que viene.'));
        return;
      }
      lista.forEach(function (ev) {
        var c = el('article', 'cact');
        var f = el('div', 'cact-fecha');
        f.appendChild(el('strong', '', String(ev.ini.getDate())));
        f.appendChild(el('span', '', ev.ini.toLocaleDateString('es-CO', { month: 'short' }).replace('.', '')));
        c.appendChild(f);
        var t = el('div');
        t.appendChild(el('h3', '', ev.actividad));
        t.appendChild(el('p', '', [ev.hora && '🕒 ' + ev.hora, ev.lugar && '📍 ' + ev.lugar].filter(Boolean).join('  ·  ')));
        if (ev.inscripcion) { var a = el('a', 'boton-pill', '📝 Inscribirme'); a.href = ev.inscripcion; a.target = '_blank'; a.rel = 'noopener'; t.appendChild(a); }
        c.appendChild(t); cont.appendChild(c);
      });
    }
    if (window.ACEMCAL_CRONOGRAMA) pintarProximas(window.ACEMCAL_CRONOGRAMA);
    document.addEventListener('acemcal:cronograma', function (e) { pintarProximas(e.detail); });
  }

  /* ================== Intercambios: contactos LEO y LORE (pestaña equipo) ================== */
  function contactosIntercambios() {
    var cont = document.getElementById('intercambio-contactos');
    if (!cont) return;
    ['scope', 'score'].forEach(function (k) {
      var i = info(k);
      var c = el('a', 'tipo-intercambio'); c.href = '/comite?c=' + k; c.style.setProperty('--c', i.color);
      c.appendChild(figuraMascota(i, 'tipo-masc'));
      var t = el('div');
      t.appendChild(el('span', 'tipo-sigla', i.sigla));
      t.appendChild(el('h3', '', k === 'scope' ? 'Intercambio profesional' : 'Intercambio de investigación'));
      t.appendChild(el('p', '', k === 'scope'
        ? 'Rotación clínica en un servicio hospitalario de otro país, de la mano de SCOPE.'
        : 'Participación en un proyecto de investigación en otro país, de la mano de SCORE.'));
      var who = el('p', 'tipo-quien'); who.setAttribute('data-clave', k); t.appendChild(who);
      t.appendChild(el('span', 'tile-ir', 'Entrar al espacio de ' + i.sigla + ' →'));
      c.appendChild(t); cont.appendChild(c);
    });
    hoja('hojaEquipo', ['grupo', 'nombre', 'cargo', 'foto', 'correo']).then(function (eq) {
      Array.prototype.forEach.call(cont.querySelectorAll('.tipo-quien'), function (p) {
        var k = p.getAttribute('data-clave');
        var o = eq.filter(function (x) { return x.nombre && window.ACEMCAL_CARGOS && window.ACEMCAL_CARGOS.de(x.cargo).clave === k; })[0];
        if (o) p.textContent = 'Te orienta: ' + o.nombre + (o.correo ? ' · ' + o.correo : '');
      });
    });
  }

  /* ================== respaldo de imágenes dentro de los dibujos ==================
     Si un ícono de /iconos/ no está en el repositorio (p. ej. la carpeta no se subió),
     el avión, las nubes, el alfiler y el globo se cargan desde jsDelivr en vez de verse rotos. */
  var CDN3D = 'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/';
  function respaldoDibujos(raiz) {
    Array.prototype.forEach.call((raiz || document).querySelectorAll('svg image'), function (im) {
      var h = im.getAttribute('href') || '';
      var m = h.match(/^\/iconos\/([0-9a-f-]+)\.webp$/);
      if (!m || im.dataset.revisada) return;
      im.dataset.revisada = '1';
      var prueba = new Image();
      prueba.onerror = function () { im.setAttribute('href', CDN3D + m[1] + '.webp'); };
      prueba.src = h;
    });
  }
  window.ACEMCAL_RESPALDO_DIBUJOS = respaldoDibujos;
  if (window.MutationObserver) new MutationObserver(function () { respaldoDibujos(); }).observe(document.documentElement, { childList: true, subtree: true });

  /* ================== arranque ================== */
  /* paginaComite debe correr ANTES que tarjetas.js (pone data-tarjetas="comite-<clave>"): este archivo va antes en el HTML */
  if (document.getElementById('espacio-comite')) paginaComite();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { iniciarResto(); });
  else iniciarResto();
  function iniciarResto() {
    respaldoDibujos();
    var el2 = document.getElementById('elige-comite-lista'); if (el2) selector(el2, '');
    botonesComites();
    contactosIntercambios();
  }
})();
