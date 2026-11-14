/* ACEMCAL | Contenido administrable desde Google Sheets (pestaña "Tarjetas")
   Requiere config.js cargado ANTES (define window.ACEMCAL_API).

   Cada fila del Sheets se muestra según su columna "Seccion":
     - Fondo        -> imagen de fondo de la cabecera de esa página (elemento con data-fondo="pagina")
     - Banner...    -> franja ancha con foto y texto encima
     - Galería...   -> mosaico de fotos (con pie de foto opcional)
     - cualquier otro nombre -> tarjetas agrupadas bajo ese título
   La columna "Pagina" decide en cuál zona <div data-tarjetas="..."> aparece. */
(function () {
  'use strict';

  const norm = s => String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim();
  const clean = s => String(s || '').trim();

  function urlImagen(v, ancho) {
    v = clean(v);
    if (!v) return '';
    const m = v.match(/drive\.google\.com\/file\/d\/([\w-]+)/) ||
              v.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
    if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w' + (ancho || 1200);
    if (/^(https?:)?\/\//.test(v) || v[0] === '/') return v;
    return '/imagenes/' + encodeURI(v);
  }

  /* Enlaces internos: "/biblioteca/" o "biblioteca" se convierten en "/biblioteca.html"
     (las páginas son archivos .html, no carpetas). Los enlaces externos no se tocan. */
  function enlace(v) {
    v = clean(v);
    if (!v || /^(https?:|mailto:|tel:|#)/i.test(v)) return v;
    const m = v.match(/^\/?([a-z0-9-]+)\/?$/i);
    return m ? '/' + m[1] + '.html' : v;
  }
  const cssUrl = u => 'url("' + String(u).replace(/"/g, '%22') + '")';

  function make(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  function tipoSeccion(nombre) {
    const n = norm(nombre);
    if (n === 'fondo') return 'fondo';
    if (n.startsWith('banner') || n.startsWith('portada')) return 'banner';
    if (n.startsWith('galeria') || n.startsWith('fotos')) return 'galeria';
    return 'tarjetas';
  }

  function esVisible(r) { return norm(r.visible) !== 'no' && norm(r.visible) !== 'false'; }

  /* ---------- Bloques ---------- */
  function bloqueTarjetas(items, kind) {
    const grid = make('div', kind === 'historia' ? 'linea-tiempo' : 'tarjetas-grid');
    items.forEach(r => {
      const card = make(r.enlace ? 'a' : 'article', 'tarjeta-contenido');
      if (r.enlace) {
        card.href = enlace(r.enlace);
        if (/^https?:/i.test(r.enlace)) { card.target = '_blank'; card.rel = 'noopener noreferrer'; }
      }
      card.appendChild(make('div', 'tarjeta-icono', r.icono || '✦'));
      if (r.fecha) card.appendChild(make('span', 'tarjeta-fecha', r.fecha));
      card.appendChild(make('h3', '', r.titulo || 'Contenido'));
      card.appendChild(make('p', '', r.descripcion || ''));
      if (r.imagen) {
        const img = make('img', 'tarjeta-imagen');
        img.src = urlImagen(r.imagen);
        img.alt = r.titulo || 'Imagen institucional';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        card.insertBefore(img, card.firstChild);
      }
      if (r.enlace) card.appendChild(make('span', 'tarjeta-ir', 'Explorar espacio →'));
      grid.appendChild(card);
    });
    return grid;
  }

  function bloqueBanner(r) {
    const el = make(r.enlace ? 'a' : 'div', 'banner-imagen');
    if (r.enlace) el.href = enlace(r.enlace);
    if (r.imagen) el.style.setProperty('--img', cssUrl(urlImagen(r.imagen, 1600)));
    if (r.titulo) el.appendChild(make('h3', '', r.titulo));
    if (r.descripcion) el.appendChild(make('p', '', r.descripcion));
    return el;
  }

  function bloqueGaleria(items) {
    const grid = make('div', 'galeria-fotos');
    items.forEach(r => {
      if (!r.imagen) return;
      const fig = make('figure', 'foto-item');
      const img = make('img');
      img.src = urlImagen(r.imagen, 900);
      img.alt = r.titulo || 'Fotografía de ACEMCAL';
      img.loading = 'lazy';
      img.onerror = () => fig.remove();
      let marco = fig;
      if (r.enlace) { marco = make('a'); marco.href = enlace(r.enlace); fig.appendChild(marco); }
      marco.appendChild(img);
      if (r.titulo || r.descripcion) {
        const cap = make('figcaption');
        if (r.titulo) cap.appendChild(make('strong', '', r.titulo));
        if (r.descripcion) cap.appendChild(make('span', '', r.descripcion));
        fig.appendChild(cap);
      }
      grid.appendChild(fig);
    });
    return grid;
  }

  /* ---------- Zona completa ---------- */
  function renderZona(target, rows, kind) {
    rows = rows.filter(r => tipoSeccion(r.seccion) !== 'fondo');
    if (!target || !rows.length) return false;

    /* La zona se encarga de su propio diseño: quitamos clases de rejilla del contenedor
       para que no se anide una rejilla dentro de otra (causa de las tarjetas "aplastadas"). */
    target.classList.remove('tarjetas-grid', 'tarjetas-portal', 'linea-tiempo');
    target.classList.add('tarjetas-zona');
    target.replaceChildren();

    const groups = new Map();
    rows.slice()
      .sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0))
      .forEach(r => {
        const k = clean(r.seccion) || 'General';
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(r);
      });

    groups.forEach((items, nombre) => {
      const tipo = tipoSeccion(nombre);
      if (tipo === 'banner') {
        items.forEach(r => target.appendChild(bloqueBanner(r)));
      } else if (tipo === 'galeria') {
        target.appendChild(make('h2', 'tarjetas-subtitulo', nombre));
        target.appendChild(bloqueGaleria(items));
      } else {
        /* Cada grupo es un bloque: los grupos de 1 tarjeta (Identidad, Misión, Visión...)
           quedan lado a lado en la misma fila; los de varias tarjetas ocupan todo el ancho. */
        const n = items.length;
        const bloque = make('div', 'tarjetas-bloque' + (n > 1 ? ' ancho' : ''));
        if (kind !== 'historia') bloque.appendChild(make('h2', 'tarjetas-subtitulo', nombre));
        const grid = bloqueTarjetas(items, kind);
        grid.style.setProperty('--cols', n === 1 ? 1 : n === 2 ? 2 : n === 4 ? 4 : 3);
        bloque.appendChild(grid);
        target.appendChild(bloque);
      }
    });
    return true;
  }

  /* ---------- Cabeceras administrables (texto + fondo) ----------
     Fila de la hoja Tarjetas con Seccion = Fondo y Pagina = nombre de la página:
       Etiqueta    -> línea pequeña superior
       Titulo      -> título grande (h1)
       Descripcion -> párrafo
       Imagen      -> imagen de fondo
       Posicion    -> dónde se ancla la imagen: arriba, abajo, centro, izquierda, derecha
                      (combinables: "arriba derecha") o porcentajes "50% 20%"
       Oscuridad   -> 0 a 100: intensidad del velo oscuro sobre la imagen (por defecto 88) */
  const POS = { arriba: 'top', abajo: 'bottom', centro: 'center', izquierda: 'left', derecha: 'right' };

  function posicionCss(v) {
    const partes = norm(v).split(/[\s,]+/).filter(Boolean)
      .map(p => POS[p] || (/^-?\d+(\.\d+)?%?$/.test(p) ? (p.endsWith('%') ? p : p + '%') : ''))
      .filter(Boolean);
    return partes.length ? partes.slice(0, 2).join(' ') : '';
  }

  function aplicarFondos(fondos, filas) {
    fondos.forEach(el => {
      const clave = norm(el.dataset.fondo);
      const fila = filas
        .filter(r => norm(r.pagina) === clave && tipoSeccion(r.seccion) === 'fondo' && esVisible(r))
        .sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0))[0];
      if (!fila) return;

      /* Textos */
      const poner = (selector, valor) => {
        const nodo = el.querySelector(selector);
        if (nodo && clean(valor)) nodo.textContent = clean(valor);
      };
      poner('.sobrelinea', fila.etiqueta);
      poner('h1', fila.titulo);
      poner('p', fila.descripcion);

      /* Imagen de fondo */
      if (!clean(fila.imagen)) return;
      el.style.setProperty('--fondo', cssUrl(urlImagen(fila.imagen, 1800)));
      const pos = posicionCss(fila.posicion);
      if (pos) el.style.setProperty('--fondo-pos', pos);
      const osc = parseFloat(String(fila.oscuridad || '').replace(',', '.'));
      if (!isNaN(osc)) {
        const a = Math.min(Math.max(osc, 0), 100) / 100;
        el.style.setProperty('--velo-a', a.toFixed(2));
        el.style.setProperty('--velo-b', Math.max(a - 0.33, 0).toFixed(2));
      }
      el.classList.add('con-fondo');
    });
  }

  /* ---------- Arranque ---------- */
  async function init() {
    const zonas = Array.from(document.querySelectorAll('[data-tarjetas]'))
      .filter(el => el !== document.body);
    const fondos = Array.from(document.querySelectorAll('[data-fondo]'));
    if (!zonas.length && !fondos.length) return;

    /* 1) Pintar YA el respaldo de datos.json: la página nunca se queda en "Cargando…" */
    const data = zonas.length
      ? await fetch('/datos.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : {})).catch(() => ({}))
      : {};
    const info = new Map();
    zonas.forEach(target => {
      const page = clean(target.dataset.tarjetas);
      const rows = (data.tarjetasRespaldo && data.tarjetasRespaldo[page]) || [];
      info.set(target, { page, rows, teniaTexto: target.children.length > 0, pintado: renderZona(target, rows, page) });
    });

    /* 2) Consultar Google Sheets (máx. 10 s) y actualizar */
    let todas = null;
    const api = window.ACEMCAL_API || '';
    if (api && !api.includes('PEGA_AQUI')) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 10000);
      try {
        const r = await fetch(api + '?hoja=Tarjetas&v=' + Date.now(), { signal: ctl.signal });
        if (!r.ok) throw Error('API');
        const j = await r.json();
        if (j.ok && Array.isArray(j.filas)) todas = j.filas;
      } catch (e) {
        console.warn('Se muestran los contenidos de respaldo de ACEMCAL.', e);
      } finally {
        clearTimeout(timer);
      }
    }

    if (todas) aplicarFondos(fondos, todas);

    zonas.forEach(target => {
      const s = info.get(target);
      const live = todas ? todas.filter(x => norm(x.pagina) === norm(s.page) && esVisible(x)) : [];
      /* Fotos (Banner/Galería) del Sheets SIEMPRE se suman.
         Tarjetas de texto: si el Sheets trae, reemplazan a las del respaldo; si no, se conservan. */
      const tarjetasSheets = live.filter(r => tipoSeccion(r.seccion) === 'tarjetas');
      const fotosSheets = live.filter(r => ['banner', 'galeria'].includes(tipoSeccion(r.seccion)));
      const filas = (tarjetasSheets.length ? tarjetasSheets : s.rows).concat(fotosSheets);
      if (renderZona(target, filas, s.page)) return;
      if (!s.pintado && s.teniaTexto) {
        target.replaceChildren(make('p', 'texto', 'Pronto compartiremos más contenido aquí.'));
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
