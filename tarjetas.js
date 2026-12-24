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

  /* Ícono de pestaña único en TODAS las páginas (aunque algún HTML conserve el anterior) */
  (function () {
    const cab = document.head;
    cab.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach(l => l.remove());
    [['icon', '/favicon.ico', 'any', ''], ['icon', '/favicon.png', '', 'image/png'],
     ['apple-touch-icon', '/apple-touch-icon.png', '', '']].forEach(([rel, href, sizes, type]) => {
      const l = document.createElement('link');
      l.rel = rel; l.href = href;
      if (sizes) l.setAttribute('sizes', sizes);
      if (type) l.type = type;
      cab.appendChild(l);
    });
  })();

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

  /* Enlaces internos: "biblioteca", "/biblioteca/", "biblioteca.html" o "actividades.html#calendario"
     se convierten en direcciones limpias: "/biblioteca", "/actividades#calendario".
     "index" o "index.html" van a la portada "/". Los enlaces externos no se tocan. */
  /* Páginas que se fusionaron con otra: el enlace va directo a su sección nueva. */
  const MOVIDAS = {
    equipo: '/quienes-somos#equipo', afiliaciones: '/quienes-somos#afiliaciones',
    comites: '/que-hacemos#nuestros-comites', cronograma: '/actividades#calendario',
    biblioteca: '/instruyete#biblioteca', diccionario: '/instruyete#diccionario', conoce: '/instruyete#diccionario',
    preguntas: '/instruyete#preguntas', practica: '/instruyete#preguntas',
    investiga: '/instruyete#investiga', oportunidades: '/instruyete#oportunidades'
  };
  function enlace(v) {
    v = clean(v);
    if (!v || /^(https?:|mailto:|tel:|#)/i.test(v)) return v;
    const m = v.match(/^\/?([a-z0-9-]+)(?:\.html)?\/?(#[\w-]*)?$/i);
    if (!m) return v;
    const slug = m[1].toLowerCase();
    if (MOVIDAS[slug] && !m[2]) return MOVIDAS[slug];
    return (slug === 'index' ? '/' : '/' + slug) + (m[2] || '');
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
    if (n.startsWith('bloque') || n.startsWith('texto')) return 'bloque';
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
      const desc = make('p'); textoEnriquecido(desc, r.descripcion); card.appendChild(desc);
      if (r.imagen) {
        const img = make('img', 'tarjeta-imagen');
        img.src = urlImagen(r.imagen);
        img.alt = r.titulo || 'Imagen institucional';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        card.insertBefore(img, card.firstChild);
      }
      if (r.enlace) card.appendChild(make('span', 'tarjeta-ir',
        /drive\.google|docs\.google|\.pdf(\?|#|$)/i.test(r.enlace) ? 'Ver documento →' : 'Explorar espacio →'));
      grid.appendChild(card);
    });
    return grid;
  }

  /* Texto de una celda del Sheets: **negrita**, *cursiva*, [texto](enlace);
     "||" o Alt+Enter = salto de línea (igual que en las demás hojas del sitio). */
  function textoEnriquecido(padre, texto) {
    String(texto || '').split(/\s*\|\|\s*|\r?\n/).forEach((linea, i) => {
      if (i > 0) padre.appendChild(document.createElement('br'));
      linea.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g).forEach(parte => {
        let m;
        if ((m = parte.match(/^\*\*([^*]+)\*\*$/))) {
          padre.appendChild(make('strong', '', m[1]));
        } else if ((m = parte.match(/^\*([^*]+)\*$/))) {
          padre.appendChild(make('em', '', m[1]));
        } else if ((m = parte.match(/^\[([^\]]+)\]\(([^)]+)\)$/))) {
          const a = make('a', '', m[1]);
          a.href = enlace(m[2]);
          if (/^https?:/i.test(m[2])) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          padre.appendChild(a);
        } else if (parte) {
          padre.appendChild(document.createTextNode(parte));
        }
      });
    });
  }

  /* Bloque de texto (como "Qué hacemos"): título + párrafos y listas con "- " */
  function bloqueTexto(r, i) {
    const colores = ['cielo', 'lima', 'sol'];
    const el = make('div', 'bloque ' + colores[i % 3]);
    const titulo = clean(r.titulo);
    if (titulo) {
      el.id = norm(titulo.split(/\s+/)[0]).replace(/[^a-z0-9]/g, '');   /* "Proyección social" -> #proyeccion */
      el.appendChild(make('h2', '', titulo));
    }
    let lista = null;
    String(r.descripcion || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach(linea => {
      const item = linea.match(/^[-•]\s+(.*)$/);
      if (item) {
        if (!lista) { lista = make('ul'); el.appendChild(lista); }
        const li = make('li'); textoEnriquecido(li, item[1]); lista.appendChild(li);
      } else {
        lista = null;
        const p = make('p'); textoEnriquecido(p, linea); el.appendChild(p);
      }
    });
    return el;
  }

  function bloqueBanner(r) {
    const el = make(r.enlace ? 'a' : 'div', 'banner-imagen');
    if (r.enlace) el.href = enlace(r.enlace);
    if (r.imagen) el.style.setProperty('--img', cssUrl(urlImagen(r.imagen, 1600)));
    if (r.titulo) el.appendChild(make('h3', '', r.titulo));
    if (r.descripcion) { const p = make('p'); textoEnriquecido(p, r.descripcion); el.appendChild(p); }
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
        if (r.descripcion) { const s = make('span'); textoEnriquecido(s, r.descripcion); cap.appendChild(s); }
        fig.appendChild(cap);
      }
      grid.appendChild(fig);
    });
    return grid;
  }

  /* Actualización 32: herramientas compartidas con espacios.js (zonas con diseño propio) */
  window.ACEMCAL_UTIL = { make, urlImagen, enlace, texto: textoEnriquecido, norm, clean, tipoSeccion };

  /* ---------- Zona completa ---------- */
  function renderZona(target, rows, kind) {
    rows = rows.filter(r => tipoSeccion(r.seccion) !== 'fondo');
    /* Zonas con diseño propio (espacios.js): descubre, que-hacemos, programas, historia,
       plazas, intercambistas, intercambios y comite-<clave>. Se dibujan aunque el Sheets venga vacío. */
    const Z = window.ACEMCAL_ZONAS || {};
    const propia = target && (Z[norm(kind)] || (/^comite-/.test(norm(kind)) && Z['comite-*']));
    if (propia) { try { return propia(target, rows, norm(kind)) !== false; } catch (e) { console.error('Zona ' + kind + ':', e); } }
    if (!target || !rows.length) return false;

    /* «Lo que hacemos» de la portada: cuatro recuadros con título y una frase.
       Cada fila del Sheets = un recuadro (Titulo, Descripcion, Enlace → «Ver más»; Orden las ordena). */
    if (kind === 'hacemos') {
      const lista = rows.slice().sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0)).slice(0, 8);
      target.replaceChildren();
      lista.forEach(r => {
        const caja = make('div');
        caja.appendChild(make('dt', '', r.titulo || 'Sin título'));
        const dd = make('dd');
        textoEnriquecido(dd, r.descripcion);
        if (r.enlace) {
          dd.appendChild(document.createTextNode(' '));
          const a = make('a', '', 'Ver más');
          a.href = enlace(r.enlace);
          if (/^https?:/i.test(r.enlace)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          dd.appendChild(a);
        }
        caja.appendChild(dd);
        target.appendChild(caja);
      });
      return true;
    }

    /* «Dona» (página /dona): una tarjeta por medio de pago (Nequi, Daviplata, llave Bre-B, transferencia, pago en línea).
       Titulo = medio · Descripcion = número, llave o datos (botón «Copiar») · Imagen = código QR · Enlace = pago en línea. */
    if (kind === 'dona') {
      const lista = rows.slice().sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0));
      target.replaceChildren();
      lista.forEach(r => {
        const card = make('div', 'dona-medio');
        const cab = make('div', 'dona-cab');
        cab.appendChild(make('span', 'dona-icono', r.icono || '💙'));
        cab.appendChild(make('h3', '', r.titulo || 'Donación'));
        card.appendChild(cab);
        if (r.imagen) {
          const img = make('img', 'dona-qr');
          img.src = urlImagen(r.imagen, 600); img.alt = 'Código QR para donar con ' + (r.titulo || 'este medio'); img.loading = 'lazy';
          img.onerror = () => img.remove();
          card.appendChild(img);
        }
        if (r.descripcion) {
          const d = make('p', 'dona-dato'); textoEnriquecido(d, r.descripcion); card.appendChild(d);
          const plano = clean(r.descripcion).replace(/\*\*?|\|\|/g, ' ').replace(/\s+/g, ' ').trim();
          /* «Copiar» solo si hay un número (celular, cuenta o llave numérica): copia el número sin espacios */
          const num = (plano.match(/\d[\d\s.-]{6,}\d/) || [])[0];
          /* Llave Bre-B: puede ser número, correo o alias (@acemcal): se copia la primera línea tal cual */
          const llave = /llave|bre-?b/i.test(r.titulo || '') ? clean(String(r.descripcion).split(/\|\||\n/)[0]).replace(/\*/g, '') : '';
          const copia = llave || (num ? num.replace(/[\s.-]/g, '') : '');
          if (navigator.clipboard && copia) {
            const b = make('button', 'dona-copiar', 'Copiar'); b.type = 'button';
            b.addEventListener('click', () => {
              navigator.clipboard.writeText(copia).then(() => {
                b.textContent = '¡Copiado!'; b.classList.add('ok');
                setTimeout(() => { b.textContent = 'Copiar'; b.classList.remove('ok'); }, 1800);
              });
            });
            card.appendChild(b);
          }
        }
        if (r.enlace && /^https?:/i.test(r.enlace)) {
          const a = make('a', 'boton dona-pagar', 'Donar en línea →');
          a.href = r.enlace; a.target = '_blank'; a.rel = 'noopener noreferrer';
          card.appendChild(a);
        }
        target.appendChild(card);
      });
      return true;
    }

    /* «¿Qué quieres hacer hoy?» de la portada: una sola fila de accesos directos.
       Cada fila del Sheets = una tarjeta (Titulo, Descripcion, Icono, Enlace; Orden las ordena). */
    if (kind === 'accesos') {
      const lista = rows.slice().sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0)).slice(0, 8);
      target.className = 'accesos' + (lista.length === 2 ? ' dos' : lista.length === 3 ? ' tres' : '');
      target.setAttribute('data-tarjetas', 'accesos');
      target.setAttribute('data-contenido-fijo', '');
      target.replaceChildren();
      lista.forEach(r => {
        const card = make(r.enlace ? 'a' : 'div', 'acceso tarjeta-contenido');
        if (r.enlace) {
          card.href = enlace(r.enlace);
          if (/^https?:/i.test(r.enlace)) { card.target = '_blank'; card.rel = 'noopener noreferrer'; }
        }
        card.appendChild(make('div', 'tarjeta-icono', r.icono || '✦'));
        card.appendChild(make('h3', '', r.titulo || 'Acceso'));
        const desc = make('p'); textoEnriquecido(desc, r.descripcion); card.appendChild(desc);
        if (r.enlace) card.appendChild(make('span', 'tarjeta-ir', 'Entrar →'));
        target.appendChild(card);
      });
      return true;
    }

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
      if (tipo === 'bloque') {
        items.forEach((r, i) => target.appendChild(bloqueTexto(r, i)));
      } else if (tipo === 'banner') {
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

  /* ---------- Fondos de cabecera ---------- */
  /* Foto de fondo POR DEFECTO de cada página (clave = valor de data-fondo).
     Para cambiar la foto de una página, cambia el nombre del archivo (carpeta /imagenes/)
     o quita la línea para que vuelva a verse con las figuritas médicas.
     Si en el Sheets hay una fila «Fondo» para esa página, la del Sheets manda. */
  const FOTO = 'bannerprincipal.jpg';
  /* Todas las fotos van en la carpeta /imagenes/ y se escriben solo con su nombre. */
  const FONDOS_POR_DEFECTO = {
    'que-hacemos': FOTO,
    'actividades': 'actividadmajenodelestres.jpg',
    'participacion': 'actividadmajenodelestres.jpg',
    'instruyete': FOTO,
    'miembros': 'delegacioncumis2025.jpg',
    'portal': 'delegacioncumis2025.jpg',
    'inscripcion': 'delegacioncumis2025.jpg',
    'solicitudes': 'delegacioncumis2025.jpg',
    'contacto': FOTO,
    'dona': FOTO
  };

  function aplicarFondosPorDefecto(fondos) {
    fondos.forEach(el => {
      const img = FONDOS_POR_DEFECTO[norm(el.dataset.fondo)];
      if (!img) return;
      el.style.setProperty('--fondo', cssUrl(urlImagen(img, 1800)));
      el.classList.add('con-fondo');
    });
  }

  function aplicarFondos(fondos, filas) {
    fondos.forEach(el => {
      const clave = norm(el.dataset.fondo);
      const fila = filas
        .filter(r => norm(r.pagina) === clave && tipoSeccion(r.seccion) === 'fondo' && r.imagen && esVisible(r))
        .sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0))[0];
      if (!fila) return;
      el.style.setProperty('--fondo', cssUrl(urlImagen(fila.imagen, 1800)));
      el.classList.add('con-fondo');
    });
  }

  /* ---------- Arranque ---------- */
  async function init() {
    const zonas = Array.from(document.querySelectorAll('[data-tarjetas]'))
      .filter(el => el !== document.body);
    const fondos = Array.from(document.querySelectorAll('[data-fondo]'));
    if (!zonas.length && !fondos.length) return;

    /* 0) Foto de cabecera por defecto, al instante (antes de esperar al Sheets) */
    aplicarFondosPorDefecto(fondos);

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
    if (window.ACEMCAL_TARJETAS) {
      todas = await window.ACEMCAL_TARJETAS();   /* Hoja Maestra (config.js) */
    } else if (api && !api.includes('PEGA_AQUI')) {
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

    let dibujado = false;
    zonas.forEach(target => {
      const s = info.get(target);
      const live = todas ? todas.filter(x => norm(x.pagina) === norm(s.page) && esVisible(x)) : [];
      /* Fotos (Banner/Galería) del Sheets SIEMPRE se suman.
         Tarjetas de texto: si el Sheets trae, reemplazan a las del respaldo; si no, se conservan. */
      const tarjetasSheets = live.filter(r => ['tarjetas', 'bloque'].includes(tipoSeccion(r.seccion)));
      const fotosSheets = live.filter(r => ['banner', 'galeria'].includes(tipoSeccion(r.seccion)));
      const filas = (tarjetasSheets.length ? tarjetasSheets : s.rows).concat(fotosSheets);
      if (renderZona(target, filas, s.page)) { dibujado = true; return; }
      if (!s.pintado && s.teniaTexto && !target.hasAttribute('data-contenido-fijo')) {
        target.replaceChildren(make('p', 'texto', 'Pronto compartiremos más contenido aquí.'));
      }
    });

    if (dibujado && location.hash.length > 1) {
      const destino = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (destino) destino.scrollIntoView();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ACEMCAL | Menú superior desplegable (botón ☰) para tablet y celular.
   Funciona en todas las páginas: toma el <nav aria-label="Principal"> que ya existe. */
(function () {
  'use strict';
  function iniciar() {
    const barra = document.querySelector('header.barra');
    const nav = barra && barra.querySelector('nav');
    const cont = barra && barra.querySelector('.envoltura');
    if (!nav || !cont || barra.querySelector('.menu-boton')) return;

    if (!nav.id) nav.id = 'menu-principal';
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'menu-boton';
    boton.setAttribute('aria-controls', nav.id);
    boton.setAttribute('aria-expanded', 'false');
    boton.innerHTML = '<span class="menu-icono" aria-hidden="true"></span><span class="menu-texto">Menú</span>';
    cont.insertBefore(boton, nav);

    function estado(abierto) {
      barra.classList.toggle('menu-abierto', abierto);
      boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    }
    boton.addEventListener('click', () => estado(!barra.classList.contains('menu-abierto')));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && barra.classList.contains('menu-abierto')) { estado(false); boton.focus(); }
    });
    document.addEventListener('click', e => {
      if (barra.classList.contains('menu-abierto') && !barra.contains(e.target)) estado(false);
    });
    window.matchMedia('(min-width:1241px)').addEventListener('change', e => { if (e.matches) estado(false); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
