/* ACEMCAL | Tarjetas administrables desde Google Sheets
   Requiere: config.js cargado ANTES (define window.ACEMCAL_API).
   Uso en cada página: <body data-tarjetas="inicio"> y un <div data-tarjetas="inicio"></div> */
(function () {
  'use strict';

  const norm = s => String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim();
  const clean = s => String(s || '').trim();

  function urlImagen(v) {
    v = clean(v);
    if (!v) return '';
    const m = v.match(/drive\.google\.com\/file\/d\/([\w-]+)/) ||
              v.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
    if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1200';
    if (/^(https?:)?\/\//.test(v) || v[0] === '/') return v;
    return '/imagenes/' + encodeURI(v);
  }

  function make(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  function renderCards(target, rows, kind) {
    if (!target || !rows || !rows.length) return;
    target.replaceChildren();

    const groups = new Map();
    rows.slice()
      .sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0))
      .forEach(r => {
        const k = clean(r.seccion) || 'General';
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(r);
      });

    groups.forEach((items, group) => {
      if (kind !== 'historia') {
        target.appendChild(make('h2', 'tarjetas-subtitulo', group));
      }
      const grid = make('div', kind === 'historia' ? 'linea-tiempo' : 'tarjetas-grid');

      items.forEach(r => {
        const card = make(r.enlace ? 'a' : 'article', 'tarjeta-contenido');
        if (r.enlace) {
          card.href = r.enlace;
          if (/^https?:/i.test(r.enlace)) {
            card.target = '_blank';
            card.rel = 'noopener noreferrer';
          }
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

      target.appendChild(grid);
    });
  }

  async function init() {
    const page = document.body.dataset.tarjetas;
    if (!page) return;

    /* CORRECCIÓN: excluir el <body>, que también tiene data-tarjetas.
       Antes se tomaba el body y replaceChildren() borraba toda la página. */
    const target = document.querySelector('[data-tarjetas]:not(body)');
    if (!target || target === document.body) return;

    const data = await fetch('/datos.json', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : {}))
      .catch(() => ({}));

    let rows = (data.tarjetasRespaldo && data.tarjetasRespaldo[page]) || [];

    const api = window.ACEMCAL_API || '';
    if (api && !api.includes('PEGA_AQUI')) {
      try {
        const r = await fetch(api + '?hoja=Tarjetas&v=' + Date.now());
        if (!r.ok) throw Error('API');
        const j = await r.json();
        if (j.ok && Array.isArray(j.filas)) {
          const live = j.filas.filter(x =>
            norm(x.pagina) === norm(page) && norm(x.visible) !== 'no');
          if (live.length) rows = live;
        }
      } catch (e) {
        console.warn('Se muestran los contenidos de respaldo de ACEMCAL.', e);
      }
    }

    renderCards(target, rows, page);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
