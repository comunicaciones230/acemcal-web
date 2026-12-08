/* ACEMCAL | Íconos propios (actualización 33) y 3D (actualización 32d)
   Cambia cada emoji de la web (también los que se escriben en el Sheets: Icono, títulos, textos)
   por su versión en 3D (Microsoft Fluent Emoji, licencia MIT), y las banderas por su imagen real
   (flag-icons, licencia MIT): en Windows los emojis de banderas se ven como dos letras.
   - Los íconos más usados están en /imagenes/iconos/ (código del emoji + .webp).
   - Cualquier otro emoji se busca en jsDelivr; si no existe, se deja el emoji tal cual.
   Para agregar un ícono local: copia su .webp en /imagenes/iconos/ y su código en LOCALES. */
(function () {
  'use strict';
  var LOCALES = new Set(["1f30e","1f1e7-1f1f7", "1f1e8-1f1f4", "1f308", "1f30d", "1f30e", "1f30f", "1f310", "1f319", "1f31f", "1f331", "1f34e", "1f36a", "1f381", "1f389", "1f38a", "1f392", "1f393", "1f3a4", "1f3a5", "1f3a8", "1f3ab", "1f3af", "1f3b5", "1f3c3", "1f3c5", "1f3c6", "1f3d5-fe0f", "1f3d8-fe0f", "1f3db-fe0f", "1f3e0", "1f3e2", "1f3e5", "1f3e6", "1f3eb", "1f3ef", "1f409", "1f419", "1f427", "1f428", "1f430", "1f43a", "1f43c", "1f43e", "1f441-fe0f", "1f442", "1f446", "1f44f", "1f464", "1f465", "1f468-200d-2695-fe0f", "1f469-200d-2695-fe0f", "1f489", "1f48a", "1f499", "1f49a", "1f49b", "1f49c", "1f4a1", "1f4aa", "1f4ac", "1f4b0", "1f4b3", "1f4bb", "1f4c1", "1f4c2", "1f4c4", "1f4c5", "1f4c6", "1f4c8", "1f4ca", "1f4cb", "1f4cc", "1f4cd", "1f4d1", "1f4d6", "1f4da", "1f4dc", "1f4dd", "1f4de", "1f4e2", "1f4e3", "1f4e7", "1f4f0", "1f4f1", "1f4f8", "1f4f9", "1f50a", "1f50d", "1f50e", "1f514", "1f517", "1f525", "1f52c", "1f52d", "1f552", "1f5a4", "1f5a5-fe0f", "1f5c2-fe0f", "1f5d3-fe0f", "1f5e3-fe0f", "1f5f3-fe0f", "1f5fa-fe0f", "1f5fc", "1f5fd", "1f64c", "1f64f", "1f680", "1f691", "1f6b4", "1f6df", "1f6eb", "1f90d", "1f91d", "1f947", "1f981", "1f989", "1f99c", "1f9ab", "1f9d1-200d-1f680", "1f9d1-200d-2695-fe0f", "1f9d8", "1f9e0", "1f9e1", "1f9e9", "1f9ea", "1f9ec", "1f9ed", "1f9f3", "1f9fe", "1fa79", "1fa7a", "1fac0", "1faf6", "23f0", "23f9-fe0f", "2600-fe0f", "2601-fe0f", "267f", "2696-fe0f", "26a0-fe0f", "26fa", "2705", "2708-fe0f", "2709-fe0f", "270d-fe0f", "2728", "2753", "2757", "2764-fe0f", "2b50", "a9-fe0f"]);
  /* ÍCONOS PROPIOS DE ACEMCAL · actualización 33 (carpetas /imagenes/iconos/acemcal2/ —el set principal— y /acemcal/).
     Mandan sobre los 3D: código del emoji (sin fe0f) → carpeta/nombre del archivo .webp.
     Para cambiar un ícono, reemplaza su archivo con el mismo nombre; para sumar un emoji, agrega su código aquí. */
  var PROPIOS = {"1f9f3": "acemcal/maleta", "1f389": "acemcal/celebracion", "1f38a": "acemcal/celebracion", "1f382": "acemcal/torta", "1f4dc": "acemcal/diploma", "1f3db": "acemcal/institucion", "1f3eb": "acemcal/institucion", "1f3c5": "acemcal/medalla", "1f947": "acemcal/medalla", "1f396": "acemcal/medalla", "2b50": "acemcal/estrella", "1f31f": "acemcal/estrella", "1f6a7": "acemcal/en-construccion", "1faf6": "acemcal/corazon-mano", "1f49d": "acemcal/corazon-mano", "1f393": "acemcal2/graduacion", "1f52c": "acemcal2/microscopio", "1fac0": "acemcal2/corazon-anatomico", "1f4da": "acemcal2/libros", "1f4d6": "acemcal2/libros", "1f4d5": "acemcal2/libros", "1f4d7": "acemcal2/libros", "1f4d8": "acemcal2/libros", "1f4d9": "acemcal2/libros", "1fa7a": "acemcal2/estetoscopio", "1f4bb": "acemcal2/portatil", "1f5a5": "acemcal2/portatil", "1f381": "acemcal2/regalo", "1f3c6": "acemcal2/trofeo", "1f30d": "acemcal2/globo", "1f30e": "acemcal2/globo", "1f30f": "acemcal2/globo", "1f310": "acemcal2/globo", "1f4c5": "acemcal2/calendario", "1f4c6": "acemcal2/calendario", "1f5d3": "acemcal2/calendario", "1f4cc": "acemcal2/chinche", "1f4cb": "acemcal2/portapapeles", "1f4dd": "acemcal2/portapapeles", "1f4a1": "acemcal2/idea", "1f9ec": "acemcal2/adn", "1f48a": "acemcal2/capsula", "1f489": "acemcal2/jeringa", "1f4e3": "acemcal2/megafono", "1f4e2": "acemcal2/megafono", "1f5d2": "acemcal2/nota", "1f4ac": "acemcal2/conversacion", "1f5e8": "acemcal2/conversacion", "26a0": "acemcal2/advertencia", "2757": "acemcal2/advertencia", "1f9e9": "acemcal2/rompecabezas", "1f4c8": "acemcal2/grafica", "1f4ca": "acemcal2/grafica", "1f3af": "acemcal2/diana", "1f3ac": "acemcal2/video", "1f3a5": "acemcal2/video", "1f4f9": "acemcal2/video", "1f4c1": "acemcal2/carpeta", "1f4c2": "acemcal2/carpeta", "1f5c2": "acemcal2/carpeta", "1f4c4": "acemcal2/documento", "1f4c3": "acemcal2/documento", "1f4d1": "acemcal2/documento", "2709": "acemcal2/correo", "1f4e7": "acemcal2/correo", "1f4e9": "acemcal2/correo", "1f4e8": "acemcal2/correo", "1f4e5": "acemcal2/descargar", "1f4e4": "acemcal2/subir", "1f4f7": "acemcal2/camara", "1f4f8": "acemcal2/camara", "1f3a4": "acemcal2/microfono", "1f399": "acemcal2/microfono", "1f331": "acemcal2/planta", "1fab4": "acemcal2/planta", "1f33f": "acemcal2/planta", "1f333": "acemcal2/arbol", "1f332": "acemcal2/arbol", "1f91d": "acemcal2/apreton", "2764": "acemcal2/corazon", "1f499": "acemcal2/corazon", "1f49a": "acemcal2/corazon", "1f49b": "acemcal2/corazon", "1f9e1": "acemcal2/corazon", "1f49c": "acemcal2/corazon", "1f5a4": "acemcal2/corazon", "1f90d": "acemcal2/corazon", "1fa77": "acemcal2/corazon", "1f496": "acemcal2/corazon", "1f497": "acemcal2/corazon", "1f465": "acemcal2/grupo", "1f46a": "acemcal2/grupo", "1f464": "acemcal2/persona", "1f4cd": "acemcal2/ubicacion", "1f5fa": "acemcal2/mapa", "1f9ea": "acemcal2/laboratorio", "2697": "acemcal2/laboratorio", "269b": "acemcal2/atomo", "2699": "acemcal2/engranaje", "1fac1": "acemcal2/pulmones", "1f9e0": "acemcal2/cerebro", "1f3e5": "acemcal2/hospital", "1f6a8": "acemcal2/sirena", "26d1": "acemcal2/botiquin"};
  var CDN = 'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/';
  var BANDERAS = 'https://cdn.jsdelivr.net/npm/flag-icons@7.6.0/flags/4x3/';
  var RE;
  try {
    RE = new RegExp('[\\u{1F1E6}-\\u{1F1FF}]{2}|(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)(?:\\uFE0F)?(?:[\\u{1F3FB}-\\u{1F3FF}])?(?:\\u200D(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F?))*', 'gu');
  } catch (e) { return; }   /* navegador muy viejo: se quedan los emojis */
  var SALTAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1, OPTION: 1, TITLE: 1, NOSCRIPT: 1 };

  function codigo(e) { return Array.from(e).map(function (c) { return c.codePointAt(0).toString(16); }).join('-'); }

  function imagen(e) {
    var im = document.createElement('img');
    im.alt = e; im.draggable = false; im.decoding = 'async'; im.loading = 'lazy';
    var cps = Array.from(e).map(function (c) { return c.codePointAt(0); });
    if (cps.length === 2 && cps[0] >= 0x1F1E6 && cps[0] <= 0x1F1FF) {
      var cc = String.fromCharCode(cps[0] - 0x1F1E6 + 97, cps[1] - 0x1F1E6 + 97);
      im.className = 'e3d bandera';
      im.src = BANDERAS + cc + '.svg';
      im.onerror = function () { var s = document.createElement('span'); s.className = 'bandera-texto'; s.textContent = cc.toUpperCase(); im.replaceWith(s); };
      return im;
    }
    im.className = 'e3d';
    var c = codigo(e), sin = c.replace(/-fe0f/g, ''), con = /fe0f/.test(c) ? c : c + '-fe0f';
    var lista = [];
    if (PROPIOS[sin]) { im.className = 'e3d propio'; lista.push('/imagenes/iconos/' + PROPIOS[sin] + '.webp'); }
    [c, sin, con].forEach(function (x) { if (LOCALES.has(x) && lista.indexOf('/imagenes/iconos/' + x + '.webp') < 0) lista.push('/imagenes/iconos/' + x + '.webp'); });
    [c, sin, con].forEach(function (x) { if (lista.indexOf(CDN + x + '.webp') < 0) lista.push(CDN + x + '.webp'); });
    im.src = lista.shift();
    im.onerror = function () { if (lista.length) im.src = lista.shift(); else im.replaceWith(document.createTextNode(e)); };
    return im;
  }

  function convertir(nodo) {
    var t = nodo.nodeValue;
    RE.lastIndex = 0;
    if (!RE.test(t)) return;
    RE.lastIndex = 0;
    var frag = document.createDocumentFragment(), ultimo = 0, m;
    while ((m = RE.exec(t))) {
      if (m.index > ultimo) frag.appendChild(document.createTextNode(t.slice(ultimo, m.index)));
      frag.appendChild(imagen(m[0]));
      ultimo = m.index + m[0].length;
    }
    if (ultimo < t.length) frag.appendChild(document.createTextNode(t.slice(ultimo)));
    nodo.parentNode.replaceChild(frag, nodo);
  }

  function recorrer(raiz) {
    if (!raiz || raiz.nodeType !== 1 && raiz.nodeType !== 11) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || SALTAR[p.nodeName] || p.closest('svg, [contenteditable="true"], .sin-iconos')) return NodeFilter.FILTER_REJECT;
        return /[\u2190-\u2BFF\uD83C-\uD83E]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var nodos = [], n;
    while ((n = w.nextNode())) nodos.push(n);
    nodos.forEach(convertir);
  }

  function iniciar() {
    recorrer(document.body);
    if (!window.MutationObserver) return;
    var cola = [], espera = null;
    new MutationObserver(function (muts) {
      muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 || n.nodeType === 3) cola.push(n); }); });
      if (espera) return;
      espera = setTimeout(function () {
        espera = null;
        var lote = cola.splice(0);
        lote.forEach(function (n) {
          if (!n.isConnected) return;
          if (n.nodeType === 3) { if (n.parentNode && !SALTAR[n.parentNode.nodeName] && !n.parentNode.closest('svg')) convertir(n); }
          else recorrer(n);
        });
      }, 30);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
