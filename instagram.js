/* ACEMCAL | Celular de Instagram en la portada.
   Lee la pestaña «Instagram» del Google Sheets (datos.json → "hojaInstagram").
   Columnas: Fecha | Enlace | Imagen | Texto | Activo  (se muestra solo si Activo = Sí).
   Imagen: archivo en imagenes/ (o en la raíz del sitio) o enlace de Google Drive.
   Botón «Ir a nuestro Instagram»: se activa al escribir el enlace del perfil en datos.json → "instagramPerfil". */
(function () {
  'use strict';
  var feed = document.getElementById('ig-feed');
  if (!feed) return;

  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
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

  function fecha(texto) {
    var m = String(texto || '').match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/), y, d;
    if (m) { y = +m[3]; if (y < 100) y += 2000; d = new Date(y, +m[2] - 1, +m[1], 12); return isNaN(d) ? null : d; }
    m = String(texto || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) { d = new Date(+m[1], +m[2] - 1, +m[3], 12); return isNaN(d) ? null : d; }
    return null;
  }

  /* Solo enlaces de Instagram (sin los parámetros de rastreo) */
  function enlaceIG(v) {
    v = String(v || '').trim();
    if (!/^https:\/\/(www\.)?instagram\.com\/\S+$/i.test(v)) return '';
    return v.split('?')[0];
  }

  function fuentesImagen(v) {
    v = String(v || '').trim(); if (!v) return [];
    var m = v.match(/drive\.google\.com\/file\/d\/([\w-]+)/) || v.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
    if (m) return ['https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1080'];
    if (/^(https?:)?\/\//.test(v) || v.charAt(0) === '/') return [v];
    return ['imagenes/' + encodeURI(v), encodeURI(v)];   /* primero imagenes/, luego la raíz del sitio */
  }

  function procesar(csv) {
    var filas = leerCSV(csv).filter(function (f) { return f.some(function (x) { return x.trim(); }); });
    if (!filas.length) return [];
    var enc = filas[0].map(function (h) { return norm(h).replace(/[^a-z]/g, ''); });
    var col = function (n, def) { var i = enc.indexOf(n); return i > -1 ? i : def; };
    var cF = col('fecha', 0), cE = col('enlace', 1), cI = col('imagen', 2), cT = col('texto', 3), cA = col('activo', 4);
    var out = [];
    filas.slice(1).forEach(function (f, i) {
      var activo = norm(f[cA]).replace(/[^a-z0-9]/g, '');
      if (['si', 's', 'x', 'yes', 'true', '1'].indexOf(activo) < 0) return;
      var imgs = fuentesImagen(f[cI]); if (!imgs.length) return;
      out.push({ id: i, fecha: fecha(f[cF]), enlace: enlaceIG(f[cE]), imgs: imgs, texto: String(f[cT] || '').trim() });
    });
    return out.sort(function (a, b) { return (b.fecha ? +b.fecha : 0) - (a.fecha ? +a.fecha : 0) || a.id - b.id; });
  }

  function imagen(p) {
    var img = el('img'), n = 0;
    img.alt = p.texto || 'Publicación de ACEMCAL'; img.loading = 'lazy'; img.decoding = 'async';
    img.onerror = function () { n++; if (n < p.imgs.length) img.src = p.imgs[n]; else { img.onerror = null; img.removeAttribute('src'); img.parentNode && img.parentNode.classList.add('ig-sin-foto'); } };
    img.src = p.imgs[0];
    return img;
  }

  function pintar(posts) {
    feed.textContent = '';
    if (!posts.length) { feed.appendChild(el('p', 'ig-vacio', 'Pronto compartiremos aquí nuestras novedades.')); return; }
    posts.forEach(function (p) {
      var card = el('article', 'ig-post');
      var marco = el(p.enlace ? 'a' : 'div', 'ig-foto');
      if (p.enlace) { marco.href = p.enlace; marco.target = '_blank'; marco.rel = 'noopener'; marco.setAttribute('aria-label', 'Ver publicación en Instagram'); }
      marco.appendChild(imagen(p));
      card.appendChild(marco);
      if (p.texto) card.appendChild(el('p', 'ig-texto-post', p.texto));
      var pie = el('div', 'ig-pie');
      if (p.fecha) pie.appendChild(el('span', '', p.fecha.getDate() + ' ' + MESES[p.fecha.getMonth()] + ' ' + p.fecha.getFullYear()));
      if (p.enlace) { var a = el('a', '', 'Ver en Instagram'); a.href = p.enlace; a.target = '_blank'; a.rel = 'noopener'; pie.appendChild(a); }
      if (pie.childNodes.length) card.appendChild(pie);
      feed.appendChild(card);
    });
  }

  fetch('datos.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('datos.json'); return r.json(); })
    .then(function (d) {
      var perfil = String(d.instagramPerfil || '').trim(), btn = document.getElementById('ig-seguir');
      if (btn && /^https:\/\/(www\.)?instagram\.com\/\S+$/i.test(perfil)) { btn.href = perfil; btn.hidden = false; }
      if (!d.hojaInstagram) throw new Error('sin hoja');
      return fetch(d.hojaInstagram, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('csv'); return r.text(); });
    })
    .then(function (csv) { pintar(procesar(csv).slice(0, 9));   /* las 9 más recientes; todas están en /publicaciones */ })
    .catch(function () { pintar([]); });
})();
