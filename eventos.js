/* ACEMCAL | «Nuestros eventos»: piezas hechas en Canva, con el diseño del sitio (actualización 36)
   Se administra desde la pestaña «Tarjetas» del Sheets, con Pagina = eventos. Una fila = un evento:
     Titulo · Descripcion · Fecha · Imagen (portada) · Icono · Enlace (el de Canva) · Orden · Visible
   Enlaces que reconoce:
     - https://www.canva.com/design/.../view  -> se abre dentro de la página, en una ventana
     - https://algo.my.canva.site, https://canva.link/... u otra dirección -> se abre en otra pestaña
   Sin filas, la sección completa queda oculta. Va ANTES de tarjetas.js. */
(function () {
  'use strict';
  var COLORES = ['var(--cielo)', 'var(--lima)', 'var(--sol)'];

  /* Dirección para insertar un diseño de Canva, o '' si ese enlace no se puede insertar */
  function insertable(v) {
    try {
      var u = new URL(v);
      if (u.protocol !== 'https:' || !/^(www\.)?canva\.com$/i.test(u.hostname)) return '';
      var m = u.pathname.match(/^\/design\/[\w-]+(?:\/[\w-]+)?\/(?:view|watch)\/?$/);
      return m ? 'https://www.canva.com' + u.pathname.replace(/\/$/, '') + '?embed' : '';
    } catch (e) { return ''; }
  }

  var visor = null;
  function abrir(U, r, src) {
    if (!visor) {
      visor = U.make('dialog', 'evento-visor');
      visor.setAttribute('aria-labelledby', 'evento-visor-titulo');
      document.body.appendChild(visor);
      visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
      visor.addEventListener('close', function () { visor.replaceChildren(); });
    }
    var cab = U.make('div', 'evento-visor-cab');
    var h = U.make('h3', '', r.titulo || 'Evento'); h.id = 'evento-visor-titulo';
    var x = U.make('button', 'evento-cerrar', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Cerrar');
    x.addEventListener('click', function () { visor.close(); });
    cab.append(h, x);
    var marco = U.make('div', 'evento-marco');
    marco.appendChild(U.make('p', '', 'Cargando el evento…'));
    var f = U.make('iframe');
    f.title = r.titulo || 'Evento de ACEMCAL'; f.allowFullscreen = true; f.setAttribute('allow', 'fullscreen');
    f.src = src;
    marco.appendChild(f);
    var pie = U.make('div', 'evento-visor-pie');
    var a = U.make('a', '', '¿No carga? Ábrelo en Canva');
    a.href = r.enlace; a.target = '_blank'; a.rel = 'noopener noreferrer';
    pie.appendChild(a);
    visor.replaceChildren(cab, marco, pie);
    visor.showModal();
  }

  function dibujar(zona, filas) {
    var U = window.ACEMCAL_UTIL;
    var seccion = zona.closest('section');
    var lista = filas.filter(function (r) { return U.clean(r.titulo) && U.tipoSeccion(r.seccion) !== 'fondo'; })
      .sort(function (a, b) { return (Number(a.orden) || 0) - (Number(b.orden) || 0); });
    if (seccion) seccion.hidden = !lista.length;
    zona.replaceChildren();
    if (!lista.length) return false;

    var grid = U.make('div', 'eventos-grid');
    lista.forEach(function (r, i) {
      var url = U.clean(r.enlace), externo = /^https?:\/\//i.test(url), src = insertable(url);
      if (!externo && !/^[\/#]?[a-z0-9-]+(\.html)?\/?(#[\w-]*)?$/i.test(url)) url = '';   /* solo web o páginas del sitio */
      var card = U.make('article', 'evento-card');
      card.style.setProperty('--c', COLORES[i % 3]);
      var port = U.make('div', 'evento-portada');
      port.appendChild(U.make('span', 'evento-icono', r.icono || '📣'));
      if (r.imagen) {
        var im = U.make('img');
        im.alt = ''; im.loading = 'lazy';
        im.onerror = function () { im.remove(); };
        im.src = U.urlImagen(r.imagen, 1000);
        port.appendChild(im);
      }
      card.appendChild(port);
      var c = U.make('div', 'evento-cuerpo');
      if (r.fecha) c.appendChild(U.make('span', 'evento-fecha', r.fecha));
      c.appendChild(U.make('h3', '', r.titulo));
      if (r.descripcion) { var p = U.make('p'); U.texto(p, r.descripcion); c.appendChild(p); }
      if (url) {
        var b = U.make('a', 'boton-pill evento-ver', src ? 'Ver evento' : externo ? 'Ver evento ↗' : 'Ver más');
        b.href = U.enlace(url);
        b.setAttribute('aria-label', 'Ver ' + r.titulo + (externo && !src ? ' (abre otra pestaña)' : ''));
        if (externo) { b.target = '_blank'; b.rel = 'noopener noreferrer'; }
        if (src && window.HTMLDialogElement) b.addEventListener('click', function (e) {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault(); abrir(U, r, src);
        });
        c.appendChild(b);
      }
      card.appendChild(c);
      grid.appendChild(card);
    });
    zona.appendChild(grid);
    return true;
  }

  window.ACEMCAL_ZONAS = window.ACEMCAL_ZONAS || {};
  window.ACEMCAL_ZONAS.eventos = dibujar;
})();
