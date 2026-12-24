/* Lee datos.json y actualiza: correo, teléfono, ubicación, año del pie,
   cronograma y galería de actividades, y la lista de siglas.
   Si algo falla, cada página sigue mostrando los textos que ya trae. */
(function () {
  function norm(t) {
    return (t || '').toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  var MESES = {
    enero: 1, ene: 1, febrero: 2, feb: 2, marzo: 3, mar: 3,
    abril: 4, abr: 4, mayo: 5, may: 5, junio: 6, jun: 6,
    julio: 7, jul: 7, agosto: 8, ago: 8, septiembre: 9,
    setiembre: 9, sept: 9, sep: 9, set: 9, octubre: 10, oct: 10,
    noviembre: 11, nov: 11, diciembre: 12, dic: 12
  };

  function claveFecha(texto) {
    var t = norm(texto), m, y = 0, mes = 0, dia = 0;

    if ((m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) {
      y = +m[1]; mes = +m[2]; dia = +m[3];
    } else if ((m = t.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/))) {
      dia = +m[1]; mes = +m[2]; y = +m[3];
    } else {
      m = t.match(/\b(19|20)\d{2}\b/);
      if (m) {
        y = +m[0];
        t = t.replace(m[0], ' ');
      }

      var palabras = t.split(/[^a-z0-9]+/);
      for (var i = 0; i < palabras.length; i++) {
        if (MESES[palabras[i]]) {
          mes = MESES[palabras[i]];
          break;
        }
      }

      m = t.match(/\b([0-3]?\d)\b/);
      if (m && +m[1] >= 1 && +m[1] <= 31) dia = +m[1];
    }

    if (!y) return 0;

    return y * 10000 +
      (mes >= 1 && mes <= 12 ? mes : 0) * 100 +
      (dia >= 1 && dia <= 31 ? dia : 0);
  }

  /* Las próximas actividades ahora salen del cronograma (proximas.js).
     En la hoja de actividades solo se ignoran las filas marcadas «Próxima». */
  function esProxima(a) {
    return norm(a.tipo).indexOf('proxim') === 0;
  }

  function texto(selector, valor) {
    if (!valor) return;
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = valor;
    });
  }

  function leerCSV(t) {
    var filas = [], fila = [], actual = '', comillas = false;

    for (var i = 0; i < t.length; i++) {
      var c = t[i];

      if (comillas) {
        if (c === '"') {
          if (t[i + 1] === '"') {
            actual += '"';
            i++;
          } else {
            comillas = false;
          }
        } else {
          actual += c;
        }
      } else if (c === '"') {
        comillas = true;
      } else if (c === ',') {
        fila.push(actual);
        actual = '';
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && t[i + 1] === '\n') i++;
        fila.push(actual);
        filas.push(fila);
        fila = [];
        actual = '';
      } else {
        actual += c;
      }
    }

    if (actual !== '' || fila.length) {
      fila.push(actual);
      filas.push(fila);
    }

    return filas;
  }

  function obtenerLista(hoja, respaldo, columnas) {
    respaldo = respaldo || [];
    if (!hoja) return Promise.resolve(respaldo);

    return fetch(hoja + (hoja.indexOf('?') > -1 ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('No se pudo leer la hoja de cálculo');
        return r.text();
      })
      .then(function (csv) {
        var lista = leerCSV(csv).slice(1)
          .filter(function (f) {
            return f.some(function (x) {
              return x.trim() !== '';
            });
          })
          .map(function (f) {
            var o = {};
            columnas.forEach(function (c, i) {
              o[c] = (f[i] || '').trim();
            });
            return o;
          });

        return lista.length ? lista : respaldo;
      })
      .catch(function () {
        return respaldo;
      });
  }

  function urlImagen(v) {
    v = (v || '').trim();
    if (!v) return '';

    var m = v.match(/drive\.google\.com\/file\/d\/([\w-]+)/) ||
      v.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);

    if (m) {
      return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1200';
    }

    if (/^(https?:)?\/\//.test(v) || v.charAt(0) === '/') return v;

    return 'imagenes/' + encodeURI(v);
  }

  function enriquecido(contenedor, t) {
    String(t || '').split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).forEach(function (p) {
      if (!p) return;

      var el;

      if (p.length > 4 && p.slice(0, 2) === '**' && p.slice(-2) === '**') {
        el = document.createElement('strong');
        el.textContent = p.slice(2, -2);
        contenedor.appendChild(el);
      } else if (p.length > 2 && p.charAt(0) === '*' && p.charAt(p.length - 1) === '*') {
        el = document.createElement('em');
        el.textContent = p.slice(1, -1);
        contenedor.appendChild(el);
      } else {
        contenedor.appendChild(document.createTextNode(p));
      }
    });
  }

  /* TARJETAS DE ACTIVIDADES CON DESCRIPCIÓN DESPLEGABLE */
  function tarjeta(a) {
    var fig = document.createElement('figure');
    fig.className = 'tarjeta-actividad';

    var descripcion = null;
    var img = null;

    if (a.imagen) {
      img = document.createElement('img');
      img.src = urlImagen(a.imagen);
      img.alt = a.actividad || 'Foto de una actividad de ACEMCAL';
      img.loading = 'lazy';

      img.onerror = function () {
        img.remove();
      };

      fig.appendChild(img);
    }

    var cap = document.createElement('figcaption');

    if (a.actividad) {
      var h = document.createElement('h4');
      enriquecido(h, a.actividad);
      cap.appendChild(h);
    }

    var meta = [a.fecha, a.lugar].filter(Boolean).join(' · ');

    if (meta) {
      var m = document.createElement('p');
      m.className = 'meta';
      m.textContent = meta;
      cap.appendChild(m);
    }

    fig.appendChild(cap);

    // La descripción se crea oculta.
    // Al hacer clic en la imagen aparece; al repetir el clic desaparece.
    if (a.descripcion && img) {
      descripcion = document.createElement('div');
      descripcion.className = 'desc';
      descripcion.hidden = true;
      descripcion.style.display = 'none';
      descripcion.style.whiteSpace = 'pre-line';

      enriquecido(descripcion, a.descripcion);
      fig.appendChild(descripcion);

      img.style.cursor = 'pointer';
      img.setAttribute('role', 'button');
      img.setAttribute('tabindex', '0');
      img.setAttribute('aria-expanded', 'false');
      img.setAttribute(
        'aria-label',
        'Mostrar descripción de ' + (a.actividad || 'la actividad')
      );

      function alternarDescripcion() {
        var mostrar = descripcion.hidden;

        descripcion.hidden = !mostrar;
        descripcion.style.display = mostrar ? 'block' : 'none';

        img.setAttribute('aria-expanded', mostrar ? 'true' : 'false');
        img.setAttribute(
          'aria-label',
          (mostrar ? 'Ocultar' : 'Mostrar') +
          ' descripción de ' + (a.actividad || 'la actividad')
        );
      }

      img.addEventListener('click', alternarDescripcion);

      img.addEventListener('keydown', function (evento) {
        if (evento.key === 'Enter' || evento.key === ' ') {
          evento.preventDefault();
          alternarDescripcion();
        }
      });
    }

    return fig;
  }

  function limpiar(a) {
    var o = {
      fecha: '',
      actividad: '',
      lugar: '',
      descripcion: '',
      imagen: '',
      tipo: ''
    };

    Object.keys(a || {}).forEach(function (k) {
      var c = norm(k);

      if (c === 'foto') c = 'imagen';

      if (c in o) {
        o[c] = String(a[k] == null ? '' : a[k]).trim();
      }
    });

    o.descripcion = o.descripcion
      .replace(/\r\n?/g, '\n')
      .replace(/\|\|/g, '\n');

    return o;
  }

  function pintarActividades(lista) {
    if (!lista || !lista.length) return;

    lista = lista.map(limpiar);

    lista.forEach(function (a, i) {
      a.orden = i;
      a.clave = claveFecha(a.fecha);
    });

    var realizadas = lista.filter(function (a) {
      return !esProxima(a);
    }).sort(function (a, b) {
      return b.clave === a.clave
        ? b.orden - a.orden
        : b.clave - a.clave;
    });

    // Galería: actividades realizadas.
    var galeria = document.getElementById('galeria');

    if (galeria && realizadas.length) {
      galeria.textContent = '';

      var orden = [];
      var grupos = {};

      realizadas.forEach(function (a) {
        var clave = a.tipo.trim() || 'Participación';

        if (!grupos[clave]) {
          grupos[clave] = [];
          orden.push(clave);
        }

        grupos[clave].push(a);
      });

      var recientes = {};

      orden.forEach(function (clave) {
        recientes[clave] = Math.max.apply(
          null,
          grupos[clave].map(function (a) {
            return a.clave;
          })
        );
      });

      orden = orden.slice().sort(function (x, y) {
        return recientes[y] - recientes[x];
      });

      orden.forEach(function (clave) {
        var titulo = document.createElement('h3');
        titulo.className = 'grupo-titulo';
        titulo.textContent = clave;
        galeria.appendChild(titulo);

        var fila = document.createElement('div');
        fila.className = 'galeria';

        grupos[clave].forEach(function (a) {
          fila.appendChild(tarjeta(a));
        });

        galeria.appendChild(fila);
      });
    }
  }

  /* EQUIPO Y COMITÉS (columnas en este orden: ver README) */
  function agrupar(lista) {
    var orden = [], grupos = {};
    lista.forEach(function (x) {
      var k = x.grupo || '';
      if (!grupos[k]) { grupos[k] = []; orden.push(k); }
      grupos[k].push(x);
    });
    return { orden: orden, grupos: grupos };
  }

  function iniciales(n) {
    var p = String(n || '').replace(/\*/g, '').trim().split(/\s+/).filter(Boolean);
    return ((p[0] || '').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase();
  }

  function foto(src, clase, alt, nombre) {
    var u = urlImagen(src);
    if (!u) return null;
    var i = document.createElement('img');
    i.className = clase; i.alt = alt; i.loading = 'lazy';
    var probado = false;
    i.onerror = function () {
      /* si era un archivo local, probar también en la raíz del sitio */
      if (!probado && u.indexOf('imagenes/') === 0) {
        probado = true;
        i.src = u.slice('imagenes/'.length);
        return;
      }
      if (clase === 'persona-foto') {
        var ph = document.createElement('div');
        ph.className = 'persona-foto persona-inicial';
        ph.textContent = iniciales(nombre);
        if (i.parentNode) i.parentNode.replaceChild(ph, i);
      } else {
        i.remove();
      }
    };
    i.src = u;
    return i;
  }

  /* PERFILES («Conóceme»): pestaña «perfiles» del Sheets.
     Columnas, en este orden: Nombre | Apodo | Cómo me describiría | Cualidades | Hobbies | Dato curioso | Biografía | Enlace.
     Se une con la pestaña del equipo por el NOMBRE (sin importar mayúsculas, tildes ni **negritas**). */
  function nombreClave(n) {
    return norm(String(n || '').replace(/\*/g, '')).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function buscarPerfil(nombre, perfiles) {
    var k = nombreClave(nombre);
    if (!k) return null;

    var i, exacto = null, parcial = null;

    for (i = 0; i < perfiles.length; i++) {
      if (perfiles[i].clave === k) { exacto = perfiles[i]; break; }
    }
    if (exacto) return exacto;

    /* Plan B: todas las palabras del nombre más corto están en el más largo
       (por ejemplo «Fabián Ríos» y «Fabián Andrés Ríos Gómez»). Solo si hay un único candidato. */
    var pk = k.split(' '), candidatos = [];
    perfiles.forEach(function (p) {
      var pp = p.clave.split(' ');
      var corto = pk.length <= pp.length ? pk : pp;
      var largo = pk.length <= pp.length ? pp : pk;
      if (corto.length >= 2 && corto.every(function (w) { return largo.indexOf(w) !== -1; })) candidatos.push(p);
    });
    parcial = candidatos.length === 1 ? candidatos[0] : null;
    return parcial;
  }

  /* Convierte correos y enlaces de un texto en enlaces de verdad (el resto se escribe tal cual). */
  function conEnlaces(padre, texto) {
    String(texto || '').split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:\/\/[^\s)<]+)/).forEach(function (parte, i) {
      if (!parte) return;
      if (i % 2 === 1) {
        var a = document.createElement('a');
        var esCorreo = parte.indexOf('@') > -1 && !/^https?:/i.test(parte);
        a.href = esCorreo ? 'mailto:' + parte : parte;
        if (!esCorreo) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        a.textContent = parte.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
        padre.appendChild(a);
      } else {
        enriquecido(padre, parte);
      }
    });
  }

  /* Ficha desplegable: lista de campos {etiqueta, valor, tipo}
     tipo: 'texto' (párrafo) · 'etiquetas' (chips separados por coma) · 'lista' (una línea = un punto) · 'enlace' (botón) */
  function panelCampos(campos) {
    var panel = document.createElement('div');
    panel.className = 'persona-perfil';

    campos.forEach(function (c) {
      var valor = String(c.valor || '').replace(/\r\n?/g, '\n').replace(/\|\|/g, '\n').trim();
      if (!valor) return;

      var bloque = document.createElement('div');
      bloque.className = 'perfil-campo';
      var t = document.createElement('span');
      t.className = 'perfil-etiqueta';
      t.textContent = c.etiqueta;
      bloque.appendChild(t);

      if (c.tipo === 'etiquetas') {
        var fila = document.createElement('div');
        fila.className = 'perfil-chips';
        valor.split(/[,;\n]+/).forEach(function (x) {
          x = x.trim();
          if (!x) return;
          var chip = document.createElement('span');
          chip.className = 'perfil-chip';
          chip.textContent = x;
          fila.appendChild(chip);
        });
        bloque.appendChild(fila);
      } else if (c.tipo === 'lista') {
        var ul = document.createElement('ul');
        ul.className = 'perfil-lista';
        valor.split(/\n+/).forEach(function (x) {
          x = x.replace(/^[-•]\s*/, '').trim();
          if (!x) return;
          var li = document.createElement('li');
          conEnlaces(li, x);
          ul.appendChild(li);
        });
        bloque.appendChild(ul);
      } else if (c.tipo === 'enlace') {
        if (!/^https?:\/\//i.test(valor)) return;
        var a = document.createElement('a');
        a.className = 'boton-pill perfil-enlace';
        a.href = valor; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = c.texto || 'Abrir →';
        bloque.removeChild(t);
        bloque.appendChild(a);
      } else {
        var p = document.createElement('p');
        p.style.whiteSpace = 'pre-line';
        conEnlaces(p, valor);
        bloque.appendChild(p);
      }
      panel.appendChild(bloque);
    });

    return panel.childNodes.length ? panel : null;
  }

  /* VENTANA DE PERFIL (actualización 37): foto, nombre y cargo a un lado; biografía y contacto al otro.
     Estilos en perfiles.css. Se cierra con el botón, con Esc o tocando afuera. */
  var ventanaPerfil = null;
  function abrirPerfil(p, panel, color, mascota) {
    var nuevo = function (t, cl, tx) { var e = document.createElement(t); if (cl) e.className = cl; if (tx) e.textContent = tx; return e; };
    var v = ventanaPerfil;
    if (!v) {
      v = ventanaPerfil = nuevo('dialog', 'ventana-perfil');
      v.setAttribute('aria-labelledby', 'ventana-perfil-nombre');
      v.addEventListener('click', function (e) { if (e.target === v) v.close(); });
      v.addEventListener('close', function () { document.documentElement.classList.remove('perfil-abierto'); });
      document.body.appendChild(v);
    }
    v.textContent = '';
    v.style.setProperty('--rol', color || '#292960');

    var caja = nuevo('div', 'vp-caja'), lado = nuevo('div', 'vp-lado'), info = nuevo('div', 'vp-info');
    var marco = nuevo('div', 'vp-foto');
    var im = foto(p.foto, 'persona-foto', 'Foto de ' + String(p.nombre).replace(/\*/g, ''), p.nombre);
    if (im) im.loading = 'eager';
    marco.appendChild(im || nuevo('div', 'persona-foto persona-inicial', iniciales(p.nombre)));
    if (mascota) { var mk = mascota.cloneNode(); mk.className = 'vp-mascota'; mk.alt = ''; marco.appendChild(mk); }
    lado.appendChild(marco);
    var n = nuevo('h3'); n.id = 'ventana-perfil-nombre'; enriquecido(n, p.nombre); lado.appendChild(n);
    if (p.cargo) { var g = nuevo('p', 'vp-cargo'); enriquecido(g, p.cargo); lado.appendChild(g); }

    info.appendChild(panel);
    var pie = nuevo('div', 'vp-botones');
    if (p.correo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.correo)) {
      var co = nuevo('a', 'vp-boton claro', '✉️ Escríbeme'); co.href = 'mailto:' + p.correo; pie.appendChild(co);
    }
    if (p.agenda && /^https?:\/\//i.test(p.agenda)) {
      var ag = nuevo('a', 'vp-boton lima', '📅 Agenda una reunión'); ag.href = p.agenda; ag.target = '_blank'; ag.rel = 'noopener noreferrer'; pie.appendChild(ag);
    }
    var x = nuevo('button', 'vp-boton', 'Cerrar'); x.type = 'button';
    x.addEventListener('click', function () { v.close(); });
    pie.appendChild(x);
    info.appendChild(pie);
    caja.appendChild(lado); caja.appendChild(info); v.appendChild(caja);
    document.documentElement.classList.add('perfil-abierto');
    v.showModal();
    v.scrollTop = 0;
  }

  function fichaPerfil(perfil) {
    return panelCampos([
      { etiqueta: 'Sobre mí', valor: perfil.biografia },
      { etiqueta: 'Apodo', valor: perfil.apodo },
      { etiqueta: '¿Cómo me describiría?', valor: perfil.descripcion },
      { etiqueta: 'Cualidades', valor: perfil.cualidades, tipo: 'etiquetas' },
      { etiqueta: 'Hobbies', valor: perfil.hobbies, tipo: 'etiquetas' },
      { etiqueta: 'Dato curioso', valor: perfil.dato },
      { etiqueta: 'Mi página', valor: perfil.enlace, tipo: 'enlace', texto: 'Mi página →' }
    ]);
  }

  var contadorPerfil = 0;

  /* contenedor: donde se agregan botón y ficha · marca: elemento que recibe la clase «abierto» (por defecto, el contenedor) */
  function botonConoceme(contenedor, panel, etiqueta, marca) {
    etiqueta = etiqueta || 'Conóceme';
    marca = marca || contenedor;
    var id = 'perfil-' + (++contadorPerfil);
    panel.id = id;
    panel.hidden = true;

    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'persona-conoce';
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', id);
    b.textContent = etiqueta + ' ▾';

    b.addEventListener('click', function () {
      var abrir = panel.hidden;
      panel.hidden = !abrir;
      marca.classList.toggle('con-perfil-abierto', abrir);
      b.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      b.textContent = abrir ? 'Cerrar ▴' : etiqueta + ' ▾';
    });

    contenedor.appendChild(b);
    contenedor.appendChild(panel);
  }

  /* PRONUNCIACIÓN del cargo (botón 🔊 debajo del cargo).
     · Si la columna I (Pronunciación) de la pestaña Equipo trae una grabación (archivo de /imagenes/ o enlace
       de Google Drive), se reproduce esa grabación.
     · Si no, la voz del navegador lee el cargo completo. */
  var audioActual = null;
  function urlAudio(v) {
    v = String(v || '').trim();
    var m = v.match(/drive\.google\.com\/file\/d\/([\w-]+)/) || v.match(/[?&]id=([\w-]+)/);
    if (m && /drive\.google/.test(v)) return 'https://drive.google.com/uc?export=download&id=' + m[1];
    if (/^https?:\/\//i.test(v) || v.charAt(0) === '/') return v;
    return v ? '/imagenes/' + encodeURI(v) : '';
  }
  function botonVoz(p) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'persona-voz';
    var cargo = String(p.cargo || '').replace(/\*/g, '');
    /* Sigla al final del cargo, p. ej. «(LPO)», y su pronunciación (colores.js → ACEMCAL_PRONUNCIACION) */
    var ms = cargo.match(/\(([A-ZÁÉÍÓÚ]{2,})\)\s*$/);
    var sigla = ms ? ms[1].toUpperCase() : '';
    var PRON = window.ACEMCAL_PRONUNCIACION || {};
    var pron = PRON[sigla];
    b.setAttribute('aria-label', 'Escuchar la pronunciación de ' + cargo);
    b.title = pron ? sigla + ' se pronuncia «' + pron.leer + '» · AFI ' + pron.afi + (pron.otra ? ' (también «' + pron.otra + '»)' : '') : 'Escuchar el cargo';
    var ic = document.createElement('span'); ic.setAttribute('aria-hidden', 'true'); ic.textContent = '🔊';
    b.appendChild(ic);
    if (pron) {
      var fon = document.createElement('span'); fon.className = 'afi'; fon.lang = 'es-fonipa'; fon.textContent = pron.afi;
      b.appendChild(document.createTextNode(' ')); b.appendChild(fon);
      b.classList.add('con-pronunciacion');
    } else b.appendChild(document.createTextNode(' Escuchar'));
    var audioUrl = urlAudio(p.audio);
    b.addEventListener('click', function () {
      if (audioActual) { audioActual.pause(); audioActual = null; }
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      b.classList.add('sonando');
      var fin = function () { b.classList.remove('sonando'); };
      if (audioUrl) {
        audioActual = new Audio(audioUrl);
        audioActual.onended = fin; audioActual.onerror = function () { fin(); hablar(); };
        audioActual.play().catch(function () { fin(); hablar(); });
      } else hablar();
      function hablar() {
        if (!window.speechSynthesis) { fin(); return; }
        /* El cargo completo y luego la sigla tal como se dice: «… Salud Pública. ele pe o» */
        var texto = ms ? cargo.slice(0, ms.index).trim() + '. ' + (pron ? pron.voz : sigla.split('').join(' ')) : cargo;
        /* Palabras con pronunciación propia dentro del cargo (p. ej. ASCEMCOL → «as cem col») */
        Object.keys(PRON).forEach(function (k) {
          if (k !== sigla) texto = texto.replace(new RegExp('\\b' + k + '\\b', 'g'), PRON[k].voz);
        });
        var u = new SpeechSynthesisUtterance(texto);
        u.lang = 'es-CO'; u.rate = 0.95; u.onend = fin; u.onerror = fin;
        var voces = window.speechSynthesis.getVoices();
        var es = voces.filter(function (v) { return /^es/i.test(v.lang); });
        if (es.length) u.voice = es.filter(function (v) { return /CO|419|MX|US/i.test(v.lang); })[0] || es[0];
        window.speechSynthesis.speak(u);
      }
    });
    return b;
  }

  function pintarEquipo(lista, perfilesCrudos) {
    var cont = document.getElementById('equipo-lista');
    lista = (lista || []).filter(function (x) { return x.nombre; });
    if (!cont || !lista.length) return;

    var perfiles = (perfilesCrudos || [])
      .filter(function (x) { return x.nombre; })
      .map(function (x) { x.clave = nombreClave(x.nombre); return x; });

    cont.textContent = '';
    var g = agrupar(lista);
    g.orden.forEach(function (k) {
      if (k) { var h = document.createElement('h3'); h.className = 'grupo-titulo'; h.textContent = k; cont.appendChild(h); }
      var fila = document.createElement('div'); fila.className = 'equipo-grid';
      g.grupos[k].forEach(function (p) {
        var c = document.createElement('figure'); c.className = 'persona persona-tarjeta';

        /* Color y mascota del cargo (colores.js → ACEMCAL_CARGOS). La pestaña Equipo puede
           cambiarlos: columna G = Mascota (emoji, imagen o enlace de Drive), H = Color (#RRGGBB). */
        var rol = window.ACEMCAL_CARGOS ? window.ACEMCAL_CARGOS.de(p.cargo) : { color: '', mascota: '' };
        var color = /^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color : rol.color;
        if (color) c.style.setProperty('--rol', color);
        if (rol.clave) c.setAttribute('data-cargo', rol.clave);
        var banda = document.createElement('div'); banda.className = 'persona-banda'; banda.setAttribute('aria-hidden', 'true');
        c.appendChild(banda);
        /* Mascota: 1) la de la columna G del Sheets (emoji, imagen o enlace); 2) la imagen
           /imagenes/mascota-<cargo>.png; 3) el emoji de colores.js (solo si el cargo no tiene imagen). */
        var propia = (p.mascota || '').trim();
        var esImg = function (v) { return /\.(png|jpe?g|webp|gif|svg)$/i.test(v) || /^https?:\/\//i.test(v); };
        var imgMasc = propia && esImg(propia) ? propia : (propia ? '' : (rol.imagen || ''));
        /* El emoji solo se usa cuando el cargo NO tiene imagen. Si la imagen no carga, la esquina queda limpia
           (los emojis se ven distintos en cada computador y no deben reemplazar a los dibujos oficiales). */
        var emoji = imgMasc ? '' : (propia && !esImg(propia) ? propia : (rol.mascota || ''));
        if (emoji || imgMasc) {
          var mk = document.createElement('span'); mk.className = 'persona-mascota';
          if (rol.esLogo) { mk.title = 'ACEMCAL · Junta directiva'; mk.classList.add('es-logo'); }
          else if (rol.esInsignia) { mk.title = 'Insignia de ' + String(p.cargo || '').replace(/\*/g, ''); mk.classList.add('es-insignia'); }
          else if (rol.nombre) { mk.title = rol.nombre + (rol.clave ? ' · mascota de ' + rol.clave.toUpperCase() : ''); }
          mk.setAttribute('aria-hidden', 'true');
          if (emoji) mk.textContent = emoji;
          if (imgMasc) {
            var mi = new Image(); mi.alt = '';
            mi.onload = function () { mk.classList.add('con-imagen'); mk.appendChild(mi); };
            mi.onerror = (function (caja) { return function () { caja.remove(); }; })(mk);
            /* Ruta absoluta (/imagenes/...) para que funcione desde cualquier página */
            mi.src = /^(https?:)?\/\//.test(imgMasc) || imgMasc.charAt(0) === '/' ? urlImagen(imgMasc) : '/imagenes/' + encodeURI(imgMasc);
          }
          c.appendChild(mk);
        }

        var im = foto(p.foto, 'persona-foto', p.nombre || 'Integrante de ACEMCAL', p.nombre);
        if (im) c.appendChild(im);
        else {
          var ini = document.createElement('div'); ini.className = 'persona-foto persona-inicial';
          ini.textContent = iniciales(p.nombre); c.appendChild(ini);
        }
        var cap = document.createElement('figcaption');
        var n = document.createElement('h4'); enriquecido(n, p.nombre); cap.appendChild(n);
        if (p.cargo) {
          var r = document.createElement('p'); r.className = 'meta'; enriquecido(r, p.cargo); cap.appendChild(r);
          cap.appendChild(botonVoz(p));
        }
        if (p.correo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.correo)) {
          var m = document.createElement('p'); m.className = 'correo';
          var al = document.createElement('a'); al.href = 'mailto:' + p.correo;
          al.textContent = p.correo.replace('@', '@\u200b');   /* si no cabe, corta justo después de la @ */
          m.appendChild(al); cap.appendChild(m);
        }
        c.appendChild(cap);

        var perfil = buscarPerfil(p.nombre, perfiles);
        var panel = perfil ? fichaPerfil(perfil) : null;
        /* BOTONES: todas las tarjetas tienen los mismos dos, siempre abajo y centrados.
           · «Conóceme»: se despliega si la persona tiene perfil (pestaña perfiles); si no, queda gris e inactivo.
           · «Agenda una reunión»: verde si hay enlace en la columna F (Agenda); si no, gris «Agenda próximamente». */
        var acciones = document.createElement('div'); acciones.className = 'persona-acciones';
        c.appendChild(acciones);
        var quien = String(p.nombre || '').replace(/\*/g, '');
        if (panel) {
          /* Actualización 37: el perfil se abre en una ventana (foto grande + biografía) */
          var bc = document.createElement('button');
          bc.type = 'button'; bc.className = 'persona-conoce';
          bc.setAttribute('aria-haspopup', 'dialog');
          bc.setAttribute('aria-label', 'Conóceme: ' + quien);
          bc.textContent = 'Conóceme';
          bc.addEventListener('click', function () { abrirPerfil(p, panel, color, c.querySelector('.persona-mascota img')); });
          acciones.appendChild(bc);
        } else {
          var cn = document.createElement('button');
          cn.type = 'button'; cn.className = 'persona-conoce inactivo'; cn.disabled = true;
          cn.textContent = 'Conóceme'; cn.title = 'Perfil próximamente';
          acciones.appendChild(cn);
        }
        if (p.agenda && /^https?:\/\//i.test(p.agenda)) {
          var ag = document.createElement('a');
          ag.className = 'persona-agenda';
          ag.href = p.agenda; ag.target = '_blank'; ag.rel = 'noopener noreferrer';
          ag.textContent = '📅 Agenda una reunión';
          ag.setAttribute('aria-label', 'Agenda una reunión con ' + quien);
          acciones.appendChild(ag);
        } else {
          var ai = document.createElement('span');
          ai.className = 'persona-agenda inactivo'; ai.setAttribute('aria-disabled', 'true');
          ai.textContent = '📅 Agenda próximamente'; ai.title = 'Esta persona aún no tiene agenda de citas';
          acciones.appendChild(ai);
        }

        fila.appendChild(c);
      });
      cont.appendChild(fila);
    });
    igualarTarjetas();
    cont.querySelectorAll('img').forEach(function (i) { i.addEventListener('load', igualarLuego); i.addEventListener('error', igualarLuego); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(igualarLuego);
  }

  /* Todas las tarjetas del equipo del mismo alto: el de la más alta (sin contar las que tienen
     «Conóceme» abierto, que crecen solas). Se recalcula al cargar fotos y al cambiar el tamaño. */
  function igualarTarjetas() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('#equipo-lista .persona-tarjeta'));
    if (!cards.length) return;
    cards.forEach(function (c) { c.style.minHeight = ''; });
    var alto = 0;
    cards.forEach(function (c) { if (!c.classList.contains('con-perfil-abierto')) alto = Math.max(alto, c.offsetHeight); });
    cards.forEach(function (c) { c.style.minHeight = alto + 'px'; });
  }
  var esperaIgualar;
  function igualarLuego() { clearTimeout(esperaIgualar); esperaIgualar = setTimeout(igualarTarjetas, 120); }
  window.addEventListener('resize', igualarLuego);

  /* PILARES de cada comité: pestaña «Pilares» del Sheets (la llena cada comité local).
     Columnas, en este orden: Comité | Pilar | Descripción. UNA FILA POR PILAR (un comité puede tener varias).
     Se une con la pestaña de comités por el NOMBRE o la SIGLA (SCOPE, SCORA, DSM...).
     «¿A quién puedes contactar?» sale solo: es el correo del Local que aparece en la pestaña Equipo,
     buscado por el cargo que va después del guion en «Responsable» (p. ej. «Darcy Solarte - LORA» → LORA). */
  function pilaresDe(nombre, grupos) {
    var k = nombreClave(nombre);
    if (!k) return [];
    if (grupos[k]) return grupos[k];

    /* Plan B: todas las palabras del más corto están en el más largo. Solo si hay un único candidato. */
    var pk = k.split(' '), hallados = [];
    Object.keys(grupos).forEach(function (g) {
      var pp = g.split(' ');
      var corto = pk.length <= pp.length ? pk : pp;
      var largo = pk.length <= pp.length ? pp : pk;
      if (corto.length && corto.every(function (w) { return largo.indexOf(w) !== -1; })) hallados.push(g);
    });
    return hallados.length === 1 ? grupos[hallados[0]] : [];
  }

  function localDe(responsable, equipo) {
    var texto = String(responsable || '').replace(/\*/g, '').trim();
    if (!texto) return null;
    var partes = texto.split(/\s+[-–—]\s+/);
    var cargo = partes.length > 1 ? nombreClave(partes[partes.length - 1]) : '';
    var nombre = nombreClave(partes[0]);
    var i, porNombre = null;
    /* El cargo puede estar escrito completo con la sigla al final, p. ej.
       «Oficial Local de Salud Pública (LPO)» o «Vicepresidente de Asuntos Internos (VPI)»: también vale la sigla. */
    var sigla = function (c) { var m = String(c || '').match(/\(([^)]+)\)\s*$/); return m ? nombreClave(m[1]) : ''; };
    for (i = 0; i < equipo.length; i++) {
      if (cargo && (nombreClave(equipo[i].cargo) === cargo || sigla(equipo[i].cargo) === cargo)) return equipo[i];
      if (!porNombre && nombre && nombreClave(equipo[i].nombre) === nombre) porNombre = equipo[i];
    }
    return porNombre;
  }

  function campoPanel(etiqueta) {
    var bloque = document.createElement('div'); bloque.className = 'perfil-campo';
    var t = document.createElement('span'); t.className = 'perfil-etiqueta'; t.textContent = etiqueta;
    bloque.appendChild(t);
    return bloque;
  }

  function fichaPilares(pilares, local) {
    var panel = document.createElement('div');
    panel.className = 'persona-perfil';

    if (pilares.length) {
      var b1 = campoPanel('¿Qué hacemos?');
      var ul = document.createElement('ul'); ul.className = 'perfil-lista pilares-lista';
      pilares.forEach(function (p) {
        var li = document.createElement('li');
        var t = document.createElement('strong'); enriquecido(t, p.pilar); li.appendChild(t);
        if (p.descripcion) { var d = document.createElement('span'); d.className = 'pilar-desc'; enriquecido(d, p.descripcion); li.appendChild(d); }
        ul.appendChild(li);
      });
      b1.appendChild(ul); panel.appendChild(b1);
    }

    if (local && local.correo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(local.correo)) {
      var b2 = campoPanel('¿A quién puedes contactar?');
      var quien = document.createElement('p');
      quien.textContent = [local.nombre, local.cargo].filter(Boolean).join(' · ');
      b2.appendChild(quien);
      var m = document.createElement('p'); m.className = 'correo';
      var al = document.createElement('a'); al.href = 'mailto:' + local.correo; al.textContent = local.correo;
      m.appendChild(al); b2.appendChild(m);
      panel.appendChild(b2);
    }

    return panel.childNodes.length ? panel : null;
  }

  function pintarComites(lista, pilaresCrudos, equipoCrudo) {
    var cont = document.getElementById('comites');
    lista = (lista || []).filter(function (x) { return x.nombre; });
    if (!cont || !lista.length) return;

    var grupos = {};
    (pilaresCrudos || []).forEach(function (x) {
      if (!x.nombre || !x.pilar) return;
      var k = nombreClave(x.nombre);
      (grupos[k] = grupos[k] || []).push(x);
    });
    var equipo = equipoCrudo || [];

    cont.textContent = '';
    var g = agrupar(lista);
    g.orden.forEach(function (k) {
      if (k) { var h = document.createElement('h3'); h.className = 'grupo-titulo'; h.textContent = k; cont.appendChild(h); }
      var fila = document.createElement('div'); fila.className = 'comites-grid';
      g.grupos[k].forEach(function (c) {
        var t = document.createElement('article'); t.className = 'comite';
        var im = foto(c.imagen, 'comite-img', c.nombre || 'Comité de ACEMCAL');
        if (im) t.appendChild(im);
        var cuerpo = document.createElement('div'); cuerpo.className = 'comite-cuerpo';
        var n = document.createElement('h4'); enriquecido(n, c.nombre); cuerpo.appendChild(n);
        if (c.responsable) { var r = document.createElement('p'); r.className = 'meta'; enriquecido(r, c.responsable); cuerpo.appendChild(r); }
        if (c.descripcion) { var p = document.createElement('p'); p.className = 'desc'; enriquecido(p, c.descripcion.replace(/\|\|/g, '\n')); cuerpo.appendChild(p); }

        var pilares = pilaresDe(c.nombre, grupos);
        var panel = fichaPilares(pilares, localDe(c.responsable, equipo));
        if (panel) botonConoceme(cuerpo, panel, pilares.length ? 'Conoce los pilares' : 'Contacto', t);

        t.appendChild(cuerpo); fila.appendChild(t);
      });
      cont.appendChild(fila);
    });
  }

  function pintarSiglas(lista) {
    var cont = document.getElementById('entradas-siglas');

    if (!cont || !lista || !lista.length) return;

    cont.textContent = '';

    lista.forEach(function (s) {
      var div = document.createElement('div');
      div.className = 'termino';

      var h = document.createElement('h3');
      h.textContent = (s.sigla ? s.sigla + ' — ' : '') + (s.nombre || '');

      if (s.categoria) {
        var tag = document.createElement('span');
        tag.className = 'estado';
        tag.textContent = s.categoria;

        h.appendChild(document.createTextNode(' '));
        h.appendChild(tag);
      }

      div.appendChild(h);

      if (s.descripcion) {
        var p = document.createElement('p');
        enriquecido(p, s.descripcion);
        div.appendChild(p);
      }

      cont.appendChild(div);
    });
  }

  /* DICCIONARIO (Instrúyete): un solo buscador para los términos médicos y las siglas
     de ACEMCAL/ASCEMCOL. El panel está recogido; se abre solo si se entra por #diccionario
     o si alguien escribe en el buscador. */
  function filtrarDiccionario() {
    var filtro = document.getElementById('filtro-diccionario');
    if (!filtro) return;
    var q = norm(filtro.value.trim());
    var total = 0;
    document.querySelectorAll('.diccionario .dic-grupo').forEach(function (g) {
      var visibles = 0;
      g.querySelectorAll('.termino').forEach(function (e) {
        var ok = !q || norm(e.textContent).indexOf(q) !== -1;
        e.hidden = !ok;
        if (ok) visibles++;
      });
      g.hidden = visibles === 0;
      total += visibles;
    });
    var vacio = document.getElementById('sin-resultados');
    if (vacio) vacio.hidden = total !== 0;
  }

  function contarDiccionario() {
    var c = document.querySelector('[data-dic-cuenta]');
    if (!c) return;
    var n = document.querySelectorAll('.diccionario .termino').length;
    c.textContent = n ? '· ' + n + ' entradas' : '';
  }

  function activarFiltro() {
    var filtro = document.getElementById('filtro-diccionario');
    var panel = document.getElementById('diccionario-panel');
    if (!filtro || !panel) return;
    filtro.addEventListener('input', filtrarDiccionario);
    function abrirSiHash() {
      if (location.hash === '#diccionario') panel.open = true;
    }
    abrirSiHash();
    window.addEventListener('hashchange', abrirSiHash);
    contarDiccionario();
  }

  texto('[data-dato="anio"]', String(new Date().getFullYear()));
  activarFiltro();

  fetch('datos.json', { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('No se pudo cargar datos.json');
      return r.json();
    })
    .then(function (d) {
      texto('[data-dato="correo"]', d.correo);

      document.querySelectorAll('a[data-dato="correo"]').forEach(function (a) {
        if (d.correo) a.href = 'mailto:' + d.correo;
      });

      texto('[data-dato="correo2"]', d.correoSecundario);

      document.querySelectorAll('a[data-dato="correo2"]').forEach(function (a) {
        if (d.correoSecundario) a.href = 'mailto:' + d.correoSecundario;
      });

      texto('[data-dato="telefono"]', d.telefono);

      document.querySelectorAll('a[data-dato="telefono"]').forEach(function (a) {
        if (!d.telefono) return;

        var num = d.telefono.replace(/\D/g, '');

        a.href = 'tel:' +
          (d.telefono.trim().charAt(0) === '+' ? '+' + num : '+57' + num);
      });

      texto('[data-dato="ubicacion"]', d.ubicacion);
      texto('[data-dato="direccion"]', d.direccion);

      if (document.getElementById('galeria')) {
        obtenerLista(
          d.hojaActividades,
          d.actividades,
          ['fecha', 'actividad', 'lugar', 'descripcion', 'imagen', 'tipo']
        ).then(pintarActividades);
      }

      if (document.getElementById('equipo-lista')) {
        Promise.all([
          obtenerLista(d.hojaEquipo, d.equipo, ['grupo', 'nombre', 'cargo', 'foto', 'correo', 'agenda', 'mascota', 'color', 'audio']),
          obtenerLista(d.hojaPerfiles, d.perfiles, ['nombre', 'apodo', 'descripcion', 'cualidades', 'hobbies', 'dato', 'biografia', 'enlace'])
        ]).then(function (r) { pintarEquipo(r[0], r[1]); });
      }

      if (document.getElementById('comites')) {
        Promise.all([
          obtenerLista(d.hojaComites, d.comites, ['grupo', 'nombre', 'responsable', 'descripcion', 'imagen']),
          obtenerLista(d.hojaPilares, d.pilares, ['nombre', 'pilar', 'descripcion']),
          obtenerLista(d.hojaEquipo, d.equipo, ['grupo', 'nombre', 'cargo', 'foto', 'correo'])
        ]).then(function (r) { pintarComites(r[0], r[1], r[2]); });
      }

      if (document.getElementById('entradas-siglas')) {
        obtenerLista(
          d.hojaSiglas,
          d.siglas,
          ['sigla', 'nombre', 'descripcion', 'categoria']
        ).then(function (l) { pintarSiglas(l); contarDiccionario(); filtrarDiccionario(); });
      }
    })
    .catch(function (error) {
      console.error('Error al cargar los datos de ACEMCAL:', error);
    });
})();
