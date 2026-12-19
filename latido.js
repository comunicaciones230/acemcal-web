/* ACEMCAL | «Latido» · actualización 31
   Animaciones del sitio. Todo es decorativo: si este archivo falla, la página se ve igual que antes.
   1. Aparición suave de secciones y tarjetas al bajar (todas las páginas).
   2. Cifras que suben solas (portada, sección .cifras).
   3. Cuenta regresiva a la próxima actividad (portada, #cuenta-regresiva; datos de proximas.js).
   4. Desfile de mascotas (portada, #desfile-pista; datos de colores.js).
   5. Tarjetas que se inclinan un poco hacia el cursor (solo con mouse).
   Respeta «Detener animaciones» del botón ♿ (clase a11y-quieto) y la preferencia del sistema
   de reducir movimiento: en ese caso todo aparece quieto y completo desde el inicio. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  function quieto() {
    return raiz.classList.contains('a11y-quieto') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var IO = 'IntersectionObserver' in window;

  /* ---------- 1. APARICIÓN AL BAJAR ---------- */
  var SELECTOR = [
    'main section > .envoltura > h2', '.caja-proximas', '.ig-grid', '.acceso', 'dl.acciones > div',
    '.cifra', '.tarjeta-contenido', '.prox-tarjeta', '.persona-tarjeta', '.desfile-cab',
    /* actualización 32 */
    '.descubre-tile', '.prog', '.elige', '.pase', '.viajero', '.paso', '.pub', '.pilar', '.tipo-intercambio', '.cact', '.faq-item', '.comite'
  ].join(',');
  var vistos = typeof WeakSet === 'function' ? new WeakSet() : null;
  var obsRevelar = IO ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('visto');
      obsRevelar.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;

  function preparar(scope) {
    if (!obsRevelar || quieto()) return;
    var lista = (scope || document).querySelectorAll(SELECTOR);
    var alto = window.innerHeight;
    Array.prototype.forEach.call(lista, function (n, i) {
      if (vistos && vistos.has(n)) return;
      if (vistos) vistos.add(n);
      /* lo que ya está en pantalla al cargar no se esconde: así nada «parpadea» */
      if (n.getBoundingClientRect().top < alto * 0.92) return;
      n.classList.add('revelar');
      /* las tarjetas hermanas entran en cascada */
      var idx = Array.prototype.indexOf.call(n.parentNode.children, n);
      n.style.setProperty('--retraso', Math.min(idx, 6) * 70 + 'ms');
      obsRevelar.observe(n);
    });
  }
  /* Las tarjetas que llegan después desde el Sheets también entran con animación */
  if (window.MutationObserver) {
    var pendiente = null;
    new MutationObserver(function () {
      clearTimeout(pendiente);
      pendiente = setTimeout(function () { preparar(document); }, 120);
    }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
  }

  /* ---------- 2. CIFRAS QUE SUBEN ---------- */
  function escribir(n, v) {
    n.textContent = (n.getAttribute('data-prefijo') || '') + v.toLocaleString('es-CO') + (n.getAttribute('data-sufijo') || '');
  }
  function contar(n) {
    var meta = parseInt(n.getAttribute('data-hasta'), 10);
    if (!(meta >= 0)) return;
    if (quieto() || meta < 2) { escribir(n, meta); return; }
    var dur = 1400, t0 = null;
    function paso(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      escribir(n, Math.round(meta * e));
      if (p < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }
  var cifras = document.querySelectorAll('.cifra-num');
  var obsCifras = IO ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (en) {
      if (!en.isIntersecting || en.target.getAttribute('data-auto') && !en.target.dataset.listo) return;
      obsCifras.unobserve(en.target); contar(en.target);
    });
  }, { threshold: 0.4 }) : null;
  Array.prototype.forEach.call(cifras, function (n) {
    /* Actualización 35: data-desde="1987" → años desde ese año, calculado con la fecha de hoy */
    var desde = parseInt(n.getAttribute('data-desde'), 10);
    if (desde > 1900) { n.setAttribute('data-hasta', new Date().getFullYear() - desde); escribir(n, new Date().getFullYear() - desde); }
    if (n.getAttribute('data-auto')) return;   /* espera al cronograma */
    if (obsCifras && !quieto()) { escribir(n, 0); obsCifras.observe(n); } else contar(n);
  });

  /* Cifra automática: actividades del año en la pestaña «cronograma» */
  function cifrasDelCronograma(todas) {
    var anio = new Date().getFullYear();
    var n = (todas || []).filter(function (e) { return e.ini && e.ini.getFullYear() === anio; }).length;
    Array.prototype.forEach.call(document.querySelectorAll('.cifra-num[data-auto="cronograma-anio"]'), function (c) {
      if (!n) return;
      var caja = c.closest('.cifra'); if (caja) caja.hidden = false;
      c.setAttribute('data-hasta', n); c.dataset.listo = '1';
      if (obsCifras && !quieto()) { escribir(c, 0); obsCifras.observe(c); } else contar(c);
    });
  }

  /* ---------- 3. CUENTA REGRESIVA ---------- */
  var caja = document.getElementById('cuenta-regresiva'), reloj = null;
  /* Hora de la columna «Hora»: «2:00 p. m.», «14:00», «8 am», «7:30-9:00»… Sin hora: 8:00 a. m. */
  function conHora(dia, texto) {
    var d = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 8, 0, 0);
    var t = String(texto || '').toLowerCase().replace(/\s|\./g, '');
    var m = t.match(/(\d{1,2})(?::(\d{2}))?(am|pm)?/);
    if (m) {
      var h = +m[1], mi = +(m[2] || 0);
      if (m[3] === 'pm' && h < 12) h += 12;
      if (m[3] === 'am' && h === 12) h = 0;
      if (h < 24 && mi < 60) d.setHours(h, mi);
    }
    return d;
  }
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function cuentaRegresiva(todas) {
    if (!caja) return;
    var ahora = new Date();
    var prox = (todas || []).map(function (e) { return { ev: e, t: conHora(e.ini, e.hora) }; })
      .filter(function (x) { return x.t > ahora; })
      .sort(function (a, b) { return a.t - b.t; })[0];
    if (!prox) { caja.hidden = true; return; }
    var colores = (window.ACEMCAL_COMITES && window.ACEMCAL_COMITES.colores) || {};
    caja.style.setProperty('--c', colores[prox.ev.k] || '#4BB9E8');
    caja.textContent = '';
    var izq = el('div', 'cr-texto');
    izq.appendChild(el('span', 'cr-etiqueta', 'Próxima actividad'));
    izq.appendChild(el('strong', 'cr-nombre', prox.ev.actividad));
    if (prox.ev.comite) izq.appendChild(el('span', 'cr-comite', prox.ev.comite));
    var der = el('div', 'cr-reloj');
    der.setAttribute('role', 'timer');
    var partes = [['d', 'días'], ['h', 'horas'], ['m', 'min'], ['s', 'seg']].map(function (p) {
      var b = el('span', 'cr-bloque'); var v = el('span', 'cr-valor', '00'); b.appendChild(v); b.appendChild(el('span', 'cr-unidad', p[1]));
      der.appendChild(b); return v;
    });
    caja.appendChild(izq); caja.appendChild(der);
    caja.hidden = false;
    function tic() {
      var r = Math.max(0, prox.t - new Date()), s = Math.floor(r / 1000);
      var vals = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
      vals.forEach(function (v, i) {
        var txt = i === 0 ? String(v) : dos(v);
        if (partes[i].textContent !== txt) {
          partes[i].textContent = txt;
          if (!quieto()) { partes[i].classList.remove('tic'); void partes[i].offsetWidth; partes[i].classList.add('tic'); }
        }
      });
      der.setAttribute('aria-label', 'Faltan ' + vals[0] + ' días, ' + vals[1] + ' horas y ' + vals[2] + ' minutos');
      if (r <= 0) { clearInterval(reloj); cuentaRegresiva(todas); }
    }
    clearInterval(reloj); tic(); reloj = setInterval(tic, 1000);
  }

  function conCronograma(todas) { cifrasDelCronograma(todas); cuentaRegresiva(todas); }
  if (window.ACEMCAL_CRONOGRAMA) conCronograma(window.ACEMCAL_CRONOGRAMA);
  document.addEventListener('acemcal:cronograma', function (e) { conCronograma(e.detail); });

  /* ---------- 4. DESFILE DE MASCOTAS ---------- */
  var SIGLA = { vpi: 'VPI', vpe: 'VPE', scome: 'SCOME', scoph: 'SCOPH', scora: 'SCORA', scorp: 'SCORP', cpedec: 'CPEDEC',
                scope: 'SCOPE', score: 'SCORE', dpm: 'DPM', dsm: 'DSM', cbd: 'CBD' };
  function desfile() {
    var pista = document.getElementById('desfile-pista');
    var C = window.ACEMCAL_CARGOS, CC = window.ACEMCAL_COMITES;
    if (!pista || !C || !C.lista) { var s = document.getElementById('mascotas'); if (s && pista) s.hidden = true; return; }
    var colores = (CC && CC.colores) || {};
    var lista = C.lista.filter(function (r) { return C.conImagen.indexOf(r[0]) > -1 && r[4]; });
    if (!lista.length) { document.getElementById('mascotas').hidden = true; return; }

    var fila = el('ul', 'desfile-fila');
    function ficha(r, copia) {
      var li = el('li', 'mascota');
      if (copia) li.setAttribute('aria-hidden', 'true');
      li.style.setProperty('--c', r[2] || colores[r[0]] || '#292960');
      var b = el('button', 'mascota-boton'); b.type = 'button';
      if (copia) b.tabIndex = -1;
      var sigla = SIGLA[r[0]] || r[0].toUpperCase();
      b.setAttribute('aria-label', r[4] + ', mascota de ' + sigla);
      var globo = el('span', 'mascota-globo', '¡Hola! Soy ' + r[4] + ', de ' + sigla + '.');
      globo.setAttribute('aria-hidden', 'true');
      var aura = el('span', 'mascota-aura'); aura.setAttribute('aria-hidden', 'true');
      var img = el('img'); img.src = (window.ACEMCAL_MASCOTAS && window.ACEMCAL_MASCOTAS.imagen(r[0])) || '/imagenes/mascota-' + r[0] + '.png';
      img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.setAttribute('data-mascota', r[0]);
      img.onerror = function () { li.remove(); };
      b.appendChild(globo); b.appendChild(aura); b.appendChild(img);
      b.appendChild(el('span', 'mascota-nombre', r[4]));
      b.appendChild(el('span', 'mascota-sigla', sigla));
      b.addEventListener('click', function () {
        /* en celular: el toque hace saltar a la mascota */
        li.classList.remove('salta'); void li.offsetWidth; li.classList.add('salta');
      });
      li.appendChild(b);
      return li;
    }
    lista.forEach(function (r) { fila.appendChild(ficha(r, false)); });
    pista.appendChild(fila);
    /* Copia para que el desfile dé la vuelta sin cortes (no la leen los lectores de pantalla) */
    if (!quieto()) {
      var copia = el('ul', 'desfile-fila'); copia.setAttribute('aria-hidden', 'true');
      lista.forEach(function (r) { copia.appendChild(ficha(r, true)); });
      pista.appendChild(copia);
      pista.classList.add('en-marcha');
      pista.style.setProperty('--duracion', lista.length * 3.2 + 's');
    }
  }

  /* ---------- 5. INCLINACIÓN HACIA EL CURSOR ---------- */
  function inclinar() {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.addEventListener('pointermove', function (e) {
      if (quieto()) return;
      var t = e.target.closest && e.target.closest('.acceso, .portada-acceso, dl.acciones > div, .cifra, .descubre-tile, .pase');
      if (!t) return;
      var r = t.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      t.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
      t.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
      t.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%');
      t.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%');
      t.classList.add('inclinada');
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      var t = e.target.closest && e.target.closest('.inclinada');
      if (t && !t.contains(e.relatedTarget)) { t.classList.remove('inclinada'); t.style.removeProperty('--rx'); t.style.removeProperty('--ry'); }
    });
  }

  /* ---------- 6. Animaciones dentro de los dibujos (avión, órbita): se pausan con «Detener animaciones» ---------- */
  function pausarDibujos() {
    Array.prototype.forEach.call(document.querySelectorAll('svg.anim-smil'), function (s) {
      if (!s.pauseAnimations) return;
      if (quieto()) { s.pauseAnimations(); if (s.setCurrentTime) s.setCurrentTime(3.2); } else s.unpauseAnimations();
    });
  }
  if (window.MutationObserver) {
    new MutationObserver(pausarDibujos).observe(raiz, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(function (m) { if (quieto()) pausarDibujos(); }).observe(document.body, { childList: true, subtree: true });
  }
  window.addEventListener('load', pausarDibujos);

  /* ---------- Arranque ---------- */
  raiz.classList.add('con-latido');
  desfile();
  inclinar();
  preparar(document);
})();
