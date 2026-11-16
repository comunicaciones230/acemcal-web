/* ACEMCAL — script compartido
   1) Menú, submenú de Instrúyete y pie de página: se definen UNA sola vez aquí.
   2) Contenido dinámico: se lee desde Google Sheets a través de Apps Script (ver config.js). */
(function () {
  'use strict';

  /* ========== 1. MENÚS (editar solo aquí) ========== */
  const NAV = [
    ['Inicio', 'index'],
    ['Quiénes somos', 'quienes-somos'],
    ['Qué hacemos', 'que-hacemos'],
    ['Afiliaciones', 'afiliaciones'],
    ['Actividades', 'actividades'],
    ['Instrúyete', 'instruyete'],
    ['Contacto', 'contacto']
  ];
  const SUBNAV = [
    ['Inicio', 'instruyete'],
    ['Biblioteca', 'biblioteca'],
    ['Diccionario', 'diccionario'],
    ['Preguntas', 'preguntas'],
    ['Investiga', 'investiga'],
    ['Práctica', 'practica'],
    ['Oportunidades', 'oportunidades']
  ];
  const PIE = '© 2026 ACEMCAL, Asociación Científica de Estudiantes de Medicina de la Universidad de Caldas. Ciencia médica con calidad humana.';
  const COLORES = ['#4BB9E8', '#99CC0B', '#F4D03A'];

  /* ========== Utilidades ========== */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  function el(tag, cls, texto) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  function enlaceSeguro(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '';   // bloquea javascript:, data:, etc.
    return u;                                         // ruta relativa del propio sitio
  }
  function rutaImagen(u) {
    u = String(u || '').trim();
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '';
    return encodeURI(u);
  }

  const pagina = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  const enInstruyete = SUBNAV.some(x => x[1] === pagina);

  /* ========== Cabecera, submenú y pie ========== */
  function pintarCabecera() {
    const cab = $('#cabecera');
    if (!cab) return;
    const activo = enInstruyete ? 'instruyete' : pagina;
    const env = el('div', 'envoltura');
    const marca = el('a', 'marca');
    marca.href = 'index.html';
    const img = document.createElement('img');
    img.src = 'logo.png';
    img.alt = 'Logo de ACEMCAL';
    marca.append(img, 'ACEMCAL');
    const nav = el('nav');
    nav.setAttribute('aria-label', 'Principal');
    NAV.forEach(([texto, slug]) => {
      const a = el('a', '', texto);
      a.href = slug + '.html';
      if (slug === activo) a.setAttribute('aria-current', 'page');
      nav.append(a);
    });
    env.append(marca, nav);
    cab.textContent = '';
    cab.append(env);
  }

  function pintarSubmenu() {
    const sub = $('#subnav');
    if (!sub) return;
    sub.textContent = '';
    SUBNAV.forEach(([texto, slug]) => {
      const a = el('a', '', texto);
      a.href = slug + '.html';
      if (slug === pagina) a.setAttribute('aria-current', 'page');
      sub.append(a);
    });
  }

  function pintarPie() {
    const pie = $('#pie');
    if (!pie) return;
    const env = el('div', 'envoltura');
    const franja = el('div', 'franja');
    franja.setAttribute('aria-hidden', 'true');
    COLORES.forEach(c => { const s = document.createElement('span'); s.style.background = c; franja.append(s); });
    env.append(el('p', '', PIE), franja);
    pie.textContent = '';
    pie.append(env);
  }

  /* ========== 2. DATOS DESDE GOOGLE SHEETS ========== */
  const API = String(window.ACEMCAL_API || '').trim();
  const apiActiva = /^https:\/\/script\.google\.com\//.test(API);
  const memo = {};

  function cargarHoja(nombre) {
    if (!apiActiva) return Promise.resolve([]);
    if (memo[nombre]) return memo[nombre];
    const clave = 'acemcal:' + nombre;
    memo[nombre] = fetch(API + (API.indexOf('?') > -1 ? '&' : '?') + 'hoja=' + encodeURIComponent(nombre))
      .then(r => r.json())
      .then(j => {
        if (!j || !j.ok) throw new Error('Respuesta no válida');
        try { localStorage.setItem(clave, JSON.stringify(j.filas)); } catch (e) { /* sin almacenamiento */ }
        return j.filas;
      })
      .catch(() => {                       // si falla la red, usa la última copia guardada
        try { return JSON.parse(localStorage.getItem(clave)) || []; } catch (e) { return []; }
      });
    return memo[nombre];
  }

  /* Tarjetas de recursos: <div class="lista-recursos" data-recursos="biblioteca"> dentro de <section hidden> */
  function pintarRecursos() {
    $$('[data-recursos]').forEach(cont => {
      const seccion = norm(cont.dataset.recursos);
      cargarHoja('Recursos').then(filas => {
        const mias = filas.filter(f => norm(f.seccion) === seccion && f.titulo);
        if (!mias.length) return;
        cont.textContent = '';
        mias.forEach(f => {
          const t = el('div', 'recurso');
          t.append(el('h3', '', f.titulo));
          if (f.descripcion) t.append(el('p', '', f.descripcion));
          if (f.categoria) t.append(el('span', 'estado', f.categoria));
          const href = enlaceSeguro(f.enlace);
          if (href) {
            const a = el('a', '', 'Abrir recurso →');
            a.href = href; a.target = '_blank'; a.rel = 'noopener';
            const p = el('p'); p.style.marginTop = '.7rem';
            p.append(a); t.append(p);
          }
          cont.append(t);
        });
        const sec = cont.closest('section');
        if (sec) sec.hidden = false;
      });
    });
  }

  /* Tabla de actividades: <tbody id="filas-actividades"> */
  function pintarActividades() {
    const tbody = $('#filas-actividades');
    if (!tbody) return;
    cargarHoja('Actividades').then(filas => {
      const act = filas.filter(f => f.actividad);
      if (!act.length) return;                    // se conserva la fila "Por definir"
      tbody.textContent = '';
      act.forEach(f => {
        const tr = document.createElement('tr');
        [f.fecha || 'Por definir', f.actividad, f.lugar || 'Por definir'].forEach(v => {
          const td = document.createElement('td'); td.textContent = v; tr.append(td);
        });
        tbody.append(tr);
      });
    });
  }

  /* Diccionario: conserva las entradas del HTML y suma las de la hoja */
  function pintarDiccionario() {
    const lista = $('#entradas-diccionario');
    const filtro = $('#filtro-diccionario');
    if (!lista || !filtro) return;
    const sin = $('#sin-resultados');
    const aplicar = () => {
      const q = norm(filtro.value);
      let visibles = 0;
      $$('.termino', lista).forEach(e => {
        const ok = norm(e.textContent).includes(q);
        e.hidden = !ok;
        if (ok) visibles++;
      });
      if (sin) sin.hidden = visibles !== 0;
    };
    filtro.addEventListener('input', aplicar);
    cargarHoja('Diccionario').then(filas => {
      const existentes = new Set($$('.termino h3', lista).map(h => norm(h.textContent)));
      filas.filter(f => f.termino || f.sigla).forEach(f => {
        const titulo = f.sigla && f.termino ? f.sigla + ' — ' + f.termino : (f.sigla || f.termino);
        if (existentes.has(norm(titulo))) return;
        existentes.add(norm(titulo));
        const d = el('div', 'termino');
        d.append(el('h3', '', titulo));
        if (f.definicion) d.append(el('p', '', f.definicion));
        lista.append(d);
      });
      aplicar();
    });
  }

  /* Galería: <div class="galeria" data-galeria> dentro de <section hidden> */
  function abrirVisor(src, texto) {
    let d = $('#visor');
    if (!d) {
      d = el('dialog', 'visor');
      d.id = 'visor';
      const i = document.createElement('img');
      const p = el('p');
      const b = el('button', '', 'Cerrar');
      b.type = 'button';
      b.addEventListener('click', () => d.close());
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
      d.append(i, p, b);
      document.body.append(d);
    }
    const img = $('img', d);
    img.src = src; img.alt = texto || '';
    $('p', d).textContent = texto || '';
    if (d.showModal) d.showModal();
  }

  function pintarGaleria() {
    const gal = $('[data-galeria]');
    if (!gal) return;
    cargarHoja('Galeria').then(filas => {
      const fotos = filas.filter(f => rutaImagen(f.foto));
      if (!fotos.length) return;
      gal.textContent = '';
      fotos.forEach(f => {
        const fig = el('figure', norm(f.destacada) === 'si' ? 'destacada' : '');
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.src = rutaImagen(f.foto);
        img.alt = f.titulo || 'Fotografía de actividades de ACEMCAL';
        img.addEventListener('click', () => abrirVisor(img.src, [f.titulo, f.descripcion].filter(Boolean).join(' — ')));
        const cap = el('figcaption');
        if (f.titulo) cap.append(el('strong', '', f.titulo));
        if (f.descripcion) cap.append(document.createTextNode(f.descripcion));
        fig.append(img, cap);
        gal.append(fig);
      });
      const sec = gal.closest('section');
      if (sec) sec.hidden = false;
    });
  }

  /* ========== Arranque ========== */
  pintarCabecera();
  pintarSubmenu();
  pintarPie();
  pintarRecursos();
  pintarActividades();
  pintarDiccionario();
  pintarGaleria();
})();
