/* ACEMCAL | Mascotas de temporada · actualización 34
   Cambia la imagen (y si se quiere, el nombre) de cualquier mascota entre dos fechas, desde el Sheets,
   sin tocar el código: Navidad, Halloween, cumpleaños de la asociación, una campaña…

   En la pestaña «Tarjetas», una fila por cambio:
     Pagina      = mascotas
     Seccion     = la clave de la mascota: scome, scope, score, scora, scoph, scorp, cpedec, dpm, dsm, cbd, vpi, vpe…
     Imagen      = la imagen de temporada (enlace de Drive o archivo en /imagenes/)
     Fecha       = cuándo se ve. Ejemplos:
                     01/12 - 06/01              (todos los años, del 1 de diciembre al 6 de enero)
                     01/12/2026 - 06/01/2027    (solo esas fechas)
                     octubre                    (todo octubre, todos los años)
                     (vacía)                    (siempre: cambia la imagen oficial)
     Titulo      = (opcional) otro nombre mientras dure, p. ej. «Vicsowa navideño»
     Visible     = NO para apagarla sin borrarla
   Si dos filas coinciden, gana la de Orden mayor.

   Funciona en el desfile de la portada, las tarjetas del equipo, «Elige tu comité» y la página de cada comité.
   La imagen de temporada solo reemplaza a la oficial si de verdad carga (nunca deja una mascota rota).
   Va en el HTML justo después de colores.js. */
(function () {
  'use strict';
  var C = window.ACEMCAL_CARGOS;
  if (!C) return;

  /* Respaldo: se usa si el Sheets no trae ninguna fila para esa mascota */
  var RESPALDO = [
    { seccion: 'score', imagen: 'mascota-score-navidad.webp', fecha: '01/12 - 06/01', titulo: '', orden: '0' }
  ];
  var CLAVE_CACHE = 'acemcal-mascotas-v1';
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  function norm(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function url(v) {
    v = String(v || '').trim(); if (!v) return '';
    var m = v.match(/drive\.google\.com\/file\/d\/([\w-]+)/) || v.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
    if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w600';
    if (/^(https?:)?\/\//.test(v) || v.charAt(0) === '/') return v;
    return '/imagenes/' + encodeURI(v);
  }

  /* ---------- ¿La fila está activa hoy? ---------- */
  function parte(t) {
    t = norm(t);
    var m = t.match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?$/);
    if (m) return { d: +m[1], m: +m[2], y: m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : null };
    for (var i = 0; i < 12; i++) if (t === MESES[i] || t === MESES[i].slice(0, 3)) return { mes: i + 1 };
    return null;
  }
  function activa(fecha, hoy) {
    var t = String(fecha || '').trim();
    if (!t) return true;
    var pz = t.split(/\s+(?:-|–|—|a|al|hasta)\s+/i);
    if (pz.length === 1) pz = [t, t];
    var a = parte(pz[0]), b = parte(pz[1]);
    if (!a || !b) return false;
    if (a.mes) a = { d: 1, m: a.mes, y: null };
    if (b.mes) b = { d: new Date(2001, b.mes, 0).getDate(), m: b.mes, y: null };
    var k = function (y, m, d) { return y * 10000 + m * 100 + d; };
    var hy = hoy.getFullYear(), h = k(hy, hoy.getMonth() + 1, hoy.getDate());
    if (a.y && b.y) return h >= k(a.y, a.m, a.d) && h <= k(b.y, b.m, b.d);
    /* Todos los años: si el rango cruza el año (dic → ene), se mira el rango que contiene a hoy */
    var ini = k(hy, a.m, a.d), fin = k(hy, b.m, b.d);
    if (fin >= ini) return h >= ini && h <= fin;
    return h >= ini || h <= fin;
  }

  /* ---------- Overrides activos: { clave: { imagen, nombre } } ---------- */
  var activos = {};
  var nombresOriginales = {};
  (C.lista || []).forEach(function (r) { nombresOriginales[r[0]] = r[4]; });

  function calcular(filas) {
    var hoy = new Date(), out = {}, ord = {};
    (filas || []).forEach(function (r) {
      var k = norm(r.seccion).replace(/[^a-z-]/g, '');
      if (!k || !r.imagen || !activa(r.fecha, hoy)) return;
      var o = Number(r.orden) || 0;
      if (out[k] && ord[k] > o) return;
      out[k] = { imagen: url(r.imagen), nombre: String(r.titulo || '').trim() };
      ord[k] = o;
    });
    return out;
  }

  /* Aplicar a colores.js: lo que se dibuje desde ahora ya sale con la mascota de temporada */
  var imagenDeOriginal = C.imagenDe;
  C.imagenDe = function (r) {
    var x = r[5] || '', otra = x.split(':')[1];
    var k = otra && /^imagen:/.test(x) ? otra : r[0];
    if (activos[k] && !/^insignia/.test(x) && x !== 'logo') return activos[k].imagen;
    return imagenDeOriginal.call(this, r);
  };
  function aplicarNombres() {
    (C.lista || []).forEach(function (r) {
      var n = activos[r[0]] && activos[r[0]].nombre;
      r[4] = n || nombresOriginales[r[0]];
    });
  }
  window.ACEMCAL_MASCOTAS = {
    imagen: function (k) { return activos[k] ? activos[k].imagen : ''; },
    nombre: function (k) { return activos[k] && activos[k].nombre ? activos[k].nombre : (nombresOriginales[k] || ''); }
  };

  /* ---------- Cambiar lo que ya está dibujado en la página ---------- */
  function cambiarEnPagina(nuevos, viejos) {
    Array.prototype.forEach.call(document.querySelectorAll('img'), function (im) {
      var src = im.getAttribute('src') || '';
      var m = src.match(/mascota-([a-z-]+?)(?:-[a-z]+)?\.(?:png|webp)/) || [];
      var k = im.getAttribute('data-mascota') || m[1];
      if (!k) return;
      if (!im.getAttribute('data-mascota')) im.setAttribute('data-mascota', k);
      var dest = nuevos[k] ? nuevos[k].imagen : '/imagenes/mascota-' + k + '.png';
      if (src !== dest && (nuevos[k] || viejos[k])) im.src = dest;
    });
    /* Nombres en el desfile, los saludos y los títulos */
    var cambios = [];
    Object.keys(nombresOriginales).forEach(function (k) {
      var antes = (viejos[k] && viejos[k].nombre) || nombresOriginales[k];
      var ahora = (nuevos[k] && nuevos[k].nombre) || nombresOriginales[k];
      if (antes && ahora && antes !== ahora) cambios.push([antes, ahora]);
    });
    if (!cambios.length) return;
    Array.prototype.forEach.call(document.querySelectorAll('.mascota-nombre, .mascota-globo, .comite-saludo, .elige-tema, .pub-vacio h3'), function (n) {
      cambios.forEach(function (c) { if (n.textContent.indexOf(c[0]) > -1 && n.textContent.indexOf(c[1]) < 0) n.textContent = n.textContent.split(c[0]).join(c[1]); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.persona-mascota[title], .mascota-boton[aria-label]'), function (n) {
      cambios.forEach(function (c) {
        ['title', 'aria-label'].forEach(function (a) { var v = n.getAttribute(a); if (v && v.indexOf(c[0]) > -1 && v.indexOf(c[1]) < 0) n.setAttribute(a, v.split(c[0]).join(c[1])); });
      });
    });
  }

  /* Solo se activa una imagen que carga de verdad */
  function verificar(lista) {
    var claves = Object.keys(lista);
    return Promise.all(claves.map(function (k) {
      return new Promise(function (ok) {
        var im = new Image();
        im.onload = function () { ok(true); }; im.onerror = function () { ok(false); };
        im.src = lista[k].imagen;
      });
    })).then(function (res) {
      var out = {};
      claves.forEach(function (k, i) { if (res[i]) out[k] = lista[k]; });
      return out;
    });
  }

  function guardar(filas) { try { localStorage.setItem(CLAVE_CACHE, JSON.stringify(filas)); } catch (e) {} }
  function leerCache() { try { return JSON.parse(localStorage.getItem(CLAVE_CACHE)) || null; } catch (e) { return null; } }

  /* 1) Al instante: lo que se guardó en la visita anterior (ya verificado) */
  var cache = leerCache();
  if (cache) { activos = calcular(cache); aplicarNombres(); }

  /* 2) Luego: el Sheets (o el respaldo), verificado, y se actualiza la página */
  function desdeSheets() {
    if (window.ACEMCAL_TARJETAS) return window.ACEMCAL_TARJETAS().then(function (f) {   /* Hoja Maestra (config.js) */
      return f && f.filter(function (r) { return norm(r.pagina) === 'mascotas'; });
    });
    var api = window.ACEMCAL_API || '';
    if (!api || api.indexOf('PEGA_AQUI') > -1) return Promise.resolve(null);
    return fetch(api + '?hoja=Tarjetas&v=' + Date.now())
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.ok || !Array.isArray(j.filas)) return null;
        return j.filas.filter(function (r) {
          return norm(r.pagina) === 'mascotas' && norm(r.visible) !== 'no' && norm(r.visible) !== 'false';
        });
      })
      .catch(function () { return null; });
  }
  desdeSheets().then(function (filas) {
    filas = filas || [];
    var conFila = {};
    filas.forEach(function (r) { conFila[norm(r.seccion)] = 1; });
    var todas = filas.concat(RESPALDO.filter(function (r) { return !conFila[r.seccion]; }));
    var candidatos = calcular(todas);
    return verificar(candidatos).then(function (buenos) {
      var buenasFilas = todas.filter(function (r) {
        var k = norm(r.seccion).replace(/[^a-z-]/g, '');
        return !candidatos[k] || buenos[k];
      });
      var viejos = activos;
      activos = buenos;
      aplicarNombres();
      guardar(buenasFilas);
      /* Cada pasada cambia solo de lo que había a lo que hay (nunca dos veces lo mismo) */
      var previo = viejos;
      var arranque = function () { cambiarEnPagina(activos, previo); previo = activos; };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranque); else arranque();
      /* Lo que se dibuje un poco después (equipo desde el Sheets) también */
      setTimeout(arranque, 1500); setTimeout(arranque, 4000);
    });
  });
})();
