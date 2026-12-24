/* API institucional de ACEMCAL */
window.ACEMCAL_API = "https://script.google.com/macros/s/AKfycbw1APWdNgN--ru2hHpyyokD_HFooKpkJnZAPci32WvINnIX0IJlSJYD_Hs4s9EwiRZ2WA/exec";

/* Aplicación de consulta de puntos (Apps Script). Pega entre las comillas la URL /exec de ESA aplicación. */
window.ACEMCAL_PUNTOS = "https://script.google.com/macros/s/AKfycbwRUX-xO2GQ4VbBPfZs0Xy7So7erEeOwKwTC8iqB-16yuyW_i_dr925k-z6hLXisAMJ9g/exec";

/* Formulario de inscripción de nuevos miembros. Por defecto usa la misma aplicación de Apps Script de los puntos. */
window.ACEMCAL_INSCRIPCION = window.ACEMCAL_PUNTOS;

/* Solicitud de certificados y avales (Apps Script). Pega entre las comillas la URL /exec de ESA aplicación. */
window.ACEMCAL_SOLICITUDES = "https://script.google.com/macros/s/AKfycbxZK13MNx_nRhBmycALQnkhG-wYBe3r1AQCjdSUQSb-ZLjkUIPmW8vxbt2PvtNwUTWJLw/exec";

/* TARJETAS (24-dic-2026): se leen de la pestaña «Tarjetas» de la HOJA MAESTRA, publicada como CSV.
   La API de arriba (ACEMCAL_API) está unida a una copia vieja de la hoja: solo se usa de respaldo si Google no responde.
   Devuelve una promesa con las filas visibles, o null. La usan tarjetas.js y mascotas.js. */
window.ACEMCAL_HOJA_TARJETAS = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTwKcvb4R2uWl4CC9f-TRHadkjAbFacb5PTg8puwhjLIfMFCX6NzUTSQfnyqAeNqBG50nOyj96wwaUu/pub?gid=1925322790&single=true&output=csv";
window.ACEMCAL_TARJETAS = (function () {
  var pedido = null;
  function norm(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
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
  function pedir(url, ms) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, ms);
    return fetch(url, { signal: ctl.signal }).then(function (r) { if (!r.ok) throw Error('HTTP ' + r.status); return r.text(); })
      .finally(function () { clearTimeout(t); });
  }
  function visibles(filas) { return filas.filter(function (r) { var v = norm(r.visible); return r.pagina && v !== 'no' && v !== 'false'; }); }
  function maestra() {
    return pedir(window.ACEMCAL_HOJA_TARJETAS + '&t=' + Date.now(), 7000).then(function (txt) {
      var m = leerCSV(txt), claves = (m[0] || []).map(norm);
      if (claves.indexOf('pagina') < 0 || claves.indexOf('titulo') < 0) throw Error('La pestaña Tarjetas no tiene los encabezados esperados');
      return visibles(m.slice(1).map(function (f) {
        var o = {}; claves.forEach(function (k, i) { if (k) o[k] = String(f[i] || '').trim(); }); return o;
      }));
    });
  }
  function respaldo() {
    return pedir(window.ACEMCAL_API + '?hoja=Tarjetas&v=' + Date.now(), 8000).then(function (t) {
      var j = JSON.parse(t); return j.ok && Array.isArray(j.filas) ? visibles(j.filas) : null;
    });
  }
  return function () {
    if (!pedido) pedido = maestra().catch(function (e) { console.warn('Hoja Maestra:', e); return respaldo(); }).catch(function () { return null; });
    return pedido;
  };
})();
