/* Lee datos.json y actualiza: correo, teléfono, ubicación, año del pie,
   cronograma y galería de actividades, y la lista de siglas.
   Si algo falla, cada página sigue mostrando los textos que ya trae. */
(function () {
  function norm(t) {
    return (t || '').toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  // Una actividad es "próxima" si su Tipo está vacío o empieza por "próxima"
  function esProxima(a) {
    var t = norm(a.tipo);
    return t === '' || t.indexOf('proxim') === 0;
  }

  function texto(selector, valor) {
    if (!valor) return;
    document.querySelectorAll(selector).forEach(function (el) { el.textContent = valor; });
  }

  function leerCSV(t) {
    var filas = [], fila = [], actual = '', comillas = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (comillas) {
        if (c === '"') { if (t[i + 1] === '"') { actual += '"'; i++; } else { comillas = false; } }
        else { actual += c; }
      } else if (c === '"') { comillas = true; }
      else if (c === ',') { fila.push(actual); actual = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && t[i + 1] === '\n') i++;
        fila.push(actual); filas.push(fila); fila = []; actual = '';
      } else { actual += c; }
    }
    if (actual !== '' || fila.length) { fila.push(actual); filas.push(fila); }
    return filas;
  }

  // Lista desde una hoja de Google (si hay enlace); si falla o está vacía, usa el respaldo de datos.json
  function obtenerLista(hoja, respaldo, columnas) {
    respaldo = respaldo || [];
    if (!hoja) return Promise.resolve(respaldo);
    return fetch(hoja)
      .then(function (r) { return r.text(); })
      .then(function (csv) {
        var lista = leerCSV(csv).slice(1)
          .filter(function (f) { return f.some(function (x) { return x.trim() !== ''; }); })
          .map(function (f) {
            var o = {};
            columnas.forEach(function (c, i) { o[c] = (f[i] || '').trim(); });
            return o;
          });
        return lista.length ? lista : respaldo;
      })
      .catch(function () { return respaldo; });
  }

  // Nombre de archivo (carpeta imagenes/), enlace completo o enlace de Google Drive
  function urlImagen(v) {
    v = (v || '').trim();
    if (!v) return '';
    var m = v.match(/drive\.google\.com\/file\/d\/([\w-]+)/) ||
            v.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
    if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1200';
    if (/^(https?:)?\/\//.test(v) || v.charAt(0) === '/') return v;
    return 'imagenes/' + v;
  }

  function celda(tr, valor) {
    var td = document.createElement('td');
    td.textContent = valor || '';
    tr.appendChild(td);
  }

  function tarjeta(a) {
    var fig = document.createElement('figure');
    fig.className = 'tarjeta-actividad';
    if (a.imagen) {
      var img = document.createElement('img');
      img.src = urlImagen(a.imagen);
      img.alt = a.actividad || 'Foto de una actividad de ACEMCAL';
      img.loading = 'lazy';
      img.onerror = function () { img.remove(); };
      fig.appendChild(img);
    }
    var cap = document.createElement('figcaption');
    if (a.actividad) {
      var h = document.createElement('h4'); h.textContent = a.actividad; cap.appendChild(h);
    }
    var meta = [a.fecha, a.lugar].filter(Boolean).join(' · ');
    if (meta) {
      var m = document.createElement('p'); m.className = 'meta'; m.textContent = meta; cap.appendChild(m);
    }
    if (a.descripcion) {
      var p = document.createElement('p'); p.className = 'desc'; p.textContent = a.descripcion; cap.appendChild(p);
    }
    fig.appendChild(cap);
    return fig;
  }

  function pintarActividades(lista) {
    if (!lista || !lista.length) return;
    var proximas = lista.filter(esProxima);
    var realizadas = lista.filter(function (a) { return !esProxima(a); });

    // Cronograma: solo lo que viene
    var cuerpo = document.getElementById('cronograma');
    if (cuerpo && proximas.length) {
      cuerpo.textContent = '';
      proximas.forEach(function (a) {
        var tr = document.createElement('tr');
        celda(tr, a.fecha); celda(tr, a.actividad); celda(tr, a.lugar);
        cuerpo.appendChild(tr);
      });
    }

    // Eventos, participación y proyección: lo ya realizado, agrupado por su Tipo
    var galeria = document.getElementById('galeria');
    if (galeria && realizadas.length) {
      galeria.textContent = '';
      var orden = [], grupos = {};
      realizadas.forEach(function (a) {
        var clave = a.tipo.trim();
        if (!grupos[clave]) { grupos[clave] = []; orden.push(clave); }
        grupos[clave].push(a);
      });
      orden.forEach(function (clave) {
        var titulo = document.createElement('h3');
        titulo.className = 'grupo-titulo';
        titulo.textContent = clave;
        galeria.appendChild(titulo);
        var fila = document.createElement('div');
        fila.className = 'galeria';
        grupos[clave].forEach(function (a) { fila.appendChild(tarjeta(a)); });
        galeria.appendChild(fila);
      });
    }
  }

  function pintarSiglas(lista) {
    var cont = document.getElementById('entradas-siglas');
    if (!cont || !lista || !lista.length) return;
    cont.textContent = '';
    lista.forEach(function (s) {
      var div = document.createElement('div'); div.className = 'termino';
      var h = document.createElement('h3');
      h.textContent = (s.sigla ? s.sigla + ' — ' : '') + (s.nombre || '');
      if (s.categoria) {
        var tag = document.createElement('span'); tag.className = 'estado'; tag.textContent = s.categoria;
        h.appendChild(document.createTextNode(' ')); h.appendChild(tag);
      }
      div.appendChild(h);
      if (s.descripcion) { var p = document.createElement('p'); p.textContent = s.descripcion; div.appendChild(p); }
      cont.appendChild(div);
    });
  }

  // Buscador de siglas (ignora mayúsculas y tildes)
  function activarFiltro() {
    var filtro = document.getElementById('filtro-siglas');
    if (!filtro) return;
    var vacio = document.getElementById('sin-resultados-siglas');
    filtro.addEventListener('input', function () {
      var q = norm(filtro.value.trim()), visibles = 0;
      document.querySelectorAll('#entradas-siglas .termino').forEach(function (e) {
        var ok = norm(e.textContent).indexOf(q) !== -1;
        e.hidden = !ok;
        if (ok) visibles++;
      });
      if (vacio) vacio.hidden = visibles !== 0;
    });
  }

  texto('[data-dato="anio"]', String(new Date().getFullYear()));
  activarFiltro();

  fetch('datos.json', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      texto('[data-dato="correo"]', d.correo);
      document.querySelectorAll('a[data-dato="correo"]').forEach(function (a) {
        if (d.correo) a.href = 'mailto:' + d.correo;
      });

      texto('[data-dato="telefono"]', d.telefono);
      document.querySelectorAll('a[data-dato="telefono"]').forEach(function (a) {
        if (!d.telefono) return;
        var num = d.telefono.replace(/\D/g, '');
        a.href = 'tel:' + (d.telefono.trim().charAt(0) === '+' ? '+' + num : '+57' + num);
      });

      texto('[data-dato="ubicacion"]', d.ubicacion);
      texto('[data-dato="direccion"]', d.direccion);

      if (document.getElementById('cronograma') || document.getElementById('galeria')) {
        obtenerLista(d.hojaActividades, d.actividades, ['fecha', 'actividad', 'lugar', 'descripcion', 'imagen', 'tipo'])
          .then(pintarActividades);
      }
      if (document.getElementById('entradas-siglas')) {
        obtenerLista(d.hojaSiglas, d.siglas, ['sigla', 'nombre', 'descripcion', 'categoria'])
          .then(pintarSiglas);
      }
    })
    .catch(function () { /* se quedan los textos que ya trae la página */ });
})();
