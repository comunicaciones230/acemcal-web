/* ACEMCAL | Íconos sobrios de un solo color
   Cambia cada emoji de la web (también los que se escriben en el Sheets: Icono, títulos, textos)
   por su versión plana, sin color ni efecto 3D (Noto Emoji de Google, licencia OFL).
   Las banderas conservan su imagen real (flag-icons, licencia MIT): en Windows se ven como dos letras.
   Para cambiar el color de los íconos, cambia COLOR. */
(function () {
  'use strict';
  var COLOR = '#292960';
  var FUENTE = 'https://fonts.googleapis.com/css2?family=Noto+Emoji:wght@400&display=swap';
  var BANDERAS = 'https://cdn.jsdelivr.net/npm/flag-icons@7.6.0/flags/4x3/';
  var RE;
  try {
    RE = new RegExp('[\\u{1F1E6}-\\u{1F1FF}]{2}|(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)(?:\\uFE0F)?(?:[\\u{1F3FB}-\\u{1F3FF}])?(?:\\u200D(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F?))*', 'gu');
  } catch (e) { return; }   /* navegador muy viejo: se quedan los emojis */
  var SALTAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1, OPTION: 1, TITLE: 1, NOSCRIPT: 1 };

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
    var ic = document.createElement('span');
    ic.className = 'icono-plano sin-iconos';   /* sin-iconos: para no volver a convertirlo */
    ic.textContent = e.replace(/\uFE0F/g, '');
    return ic;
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

  function estilos() {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FUENTE; document.head.appendChild(l);
    var s = document.createElement('style');
    s.textContent = '.icono-plano{font-family:"Noto Emoji",sans-serif;font-variant-emoji:text;font-weight:400;font-style:normal;line-height:1;color:' + COLOR + '}' +
      /* sobre fondos oscuros el ícono toma el color del texto */
      'a[aria-current="page"] .icono-plano,button .icono-plano,.boton .icono-plano{color:inherit}' +
      '.acceso-icono.c1,.acceso-icono.c2,.acceso-icono.c3,.acceso-icono.c4{background:#ecedf6}';
    document.head.appendChild(s);
  }

  function iniciar() {
    estilos();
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
