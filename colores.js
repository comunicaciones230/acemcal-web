/* ACEMCAL | Colores oficiales por comité.
   ÚNICO lugar donde se editan. Lo usan el calendario (actividades.html)
   y la lista de «Próximas actividades» (actividades.html).
   También se puede escribir un color #RRGGBB en la columna «Color» del Sheets.
   Desde la actualización 27 también los usan las tarjetas del EQUIPO (Quiénes somos). */
window.ACEMCAL_COMITES = {
  colores: {
    'ascemcol': '#292960',
    'acemcal':  '#292960',
    'scope':    '#197FC0',   /* CPRII-SCOPE */
    'score':    '#354091',
    'scome':    '#5E8EAB',   /* CPEM-SCOME */
    'cpedec':   '#CFAA04',   /* CPEDEC / OLEDEC */
    'oledec':   '#CFAA04',
    'scoph':    '#EC8400',   /* CPAIS-SCOPH */
    'scora':    '#BD1C1E',
    'scorp':    '#4C9334',
    'cbd':      '#181611',
    'decos':    '#78763B',
    'dpm':      '#2D9280',
    'dsm':      '#9932CC'
  },
  alias: { 'cepedec': 'cpedec',   /* por si en el Sheets quedó escrito «CEPEDEC» */
           'cpriiscope': 'scope', 'cpemscome': 'scome', 'cpaisscoph': 'scoph' },
  base: '#4BB9E8'
};

/* ===== EQUIPO: color y mascota de cada cargo · actualización 27 =====
   Cada tarjeta del equipo toma el color de su cargo (franja de arriba) y su mascota (esquina).
   - Los cargos del consejo usan el color de su comité (lista de arriba).
   - Toda la JUNTA DIRECTIVA usa el azul ASCEMCOL «Space Cadet» (#292960), el color oficial de la
     ASCEMCOL según su manual de marca. Los comités y divisiones usan su color oficial (lista de arriba).
   - En la pestaña Equipo del Sheets se puede escribir otra mascota (columna G: un emoji o un
     archivo de imagen de /imagenes/ o enlace de Drive) y otro color (columna H: #RRGGBB). */
var AZUL_ASCEMCOL = '#292960';   /* Space Cadet: color oficial de la ASCEMCOL */
window.ACEMCAL_CARGOS = {
  lista: [
    /* [clave, palabras que se buscan en el cargo, color, emoji, nombre de la mascota]
       La imagen de cada mascota va en /imagenes/mascota-<clave>.png (fondo transparente, ~200 px)
       y su clave se anota en «conImagen» (abajo). Mientras no tenga imagen, se muestra el emoji.
       Si no hay emoji ni imagen, la esquina queda vacía.
       Junta: Presidencia, Tesorería (local y nacional), Secretaría General y Fiscalía llevan su insignia; NPM lleva
       a Doctopus, como LPM; Fiscalía, su insignia. El logo de ACEMCAL ('logo') queda para cargos nuevos sin imagen. */
    ['vpi',          ['asuntos internos', 'vpi'],          AZUL_ASCEMCOL, '🐺', 'Lobito'],
    ['vpe',          ['asuntos externos', 'vpe'],          AZUL_ASCEMCOL, '🧑‍🚀', 'VPExplorer'],
    /* Presidencia va después de VPI y VPE: «vicepresidente» también contiene «presidente» */
    ['presidencia',  ['presiden'],                         AZUL_ASCEMCOL, '', 'Insignia', 'insignia'],
    ['secretaria',   ['secretar'],                         AZUL_ASCEMCOL, '', 'Insignia', 'insignia'],
    ['tesoreria-nal',['tesorero nacional', 'tesorera nacional', 'tesorero ascemcol', 'tesorera ascemcol'], AZUL_ASCEMCOL, '', 'Insignia', 'insignia:tesoreria'],
    ['tesoreria',    ['tesorer'],                          AZUL_ASCEMCOL, '', 'Insignia', 'insignia'],
    ['fiscalia',     ['fiscal'],                           AZUL_ASCEMCOL, '', 'Insignia', 'insignia'],
    ['npm',          ['npm'],                              AZUL_ASCEMCOL, '🐙', 'Doctopus', 'imagen:dpm'],
    ['scome',        ['lome', 'scome'],                    null, '🐼', 'Minshi'],
    ['scoph',        ['lpo', 'scoph'],                     null, '🦫', 'Ibanasca'],   /* capibara (no hay emoji) */
    ['scora',        ['lora', 'scora'],                    null, '🐰', 'Cora'],
    ['scorp',        ['lorp', 'scorp'],                    null, '🦜', 'Makuna'],      /* tucán (no hay emoji) */
    ['cpedec',       ['oledec', 'cpedec', 'cepedec'],      null, '🦁', 'Scio'],
    ['scope',        ['leo', 'scope'],                     null, '🐧', 'Pingüi'],
    ['score',        ['lore', 'score'],                    null, '🦉', 'Vicsowa'],
    ['dpm',          ['lpm', 'dpm'],                       null, '🐙', 'Doctopus'],
    ['dsm',          ['lsm', 'dsm'],                       null, '🐨', 'Sam'],
    ['cbd',          ['locb', 'cbd'],                      null, '🐉', 'Heiko'],
    ['decos',        ['decos'],                            null, '', '']
  ],
  /* Cargos que YA tienen su imagen en /imagenes/ (mascota-<clave>.png) (p. ej. ['score', 'cbd']) */
  conImagen: ['vpi', 'vpe', 'scome', 'scoph', 'scora', 'scorp', 'cpedec', 'scope', 'score', 'dpm', 'cbd', 'dsm'],
  /* Imagen de la esquina. Sexto dato: 'logo' = logo de ACEMCAL; 'insignia' = insignia propia;
     'insignia:otra' o 'imagen:otra' = usa la imagen de otro cargo (p. ej. Tesorería Nacional → tesoreria). */
  imagenDe: function (r) {
    var x = r[5] || '';
    if (x === 'logo') return '/logo.png';
    var otra = x.split(':')[1];
    if (otra) return 'mascota-' + otra + '.png';
    if (x === 'insignia' || this.conImagen.indexOf(r[0]) > -1) return 'mascota-' + r[0] + '.png';
    return '';
  },
  /* Devuelve { clave, color, mascota, nombre, imagen } para un texto de cargo, p. ej. «Vicepresidente de Asuntos Internos (VPI)» */
  de: function (cargo) {
    var t = ' ' + String(cargo || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
    var colores = (window.ACEMCAL_COMITES && window.ACEMCAL_COMITES.colores) || {};
    for (var i = 0; i < this.lista.length; i++) {
      var r = this.lista[i];
      var ok = r[1].some(function (p) { return p.length <= 4 ? t.indexOf(' ' + p + ' ') > -1 : t.indexOf(p) > -1; });
      if (ok) return { clave: r[0], color: r[2] || colores[r[0]] || '#292960', mascota: r[3],
                       nombre: r[4], esLogo: r[5] === 'logo', esInsignia: /^insignia/.test(r[5] || ''),
                       imagen: this.imagenDe(r) };
    }
    return { clave: '', color: (window.ACEMCAL_COMITES && window.ACEMCAL_COMITES.base) || '#4BB9E8', mascota: '', nombre: '', imagen: '' };
  }
};

/* ===== PRONUNCIACIÓN de las siglas (botón 🔊 del equipo) =====
   afi:   transcripción en el Alfabeto Fonético Internacional (español de Colombia: «v» = [b], seseo, ɾ = r simple,
          ˈ = sílaba tónica, ˌ = acento secundario, . = separación de sílabas). Es lo que muestra el botón.
   leer:  cómo se lee en letras (aparece al pasar el cursor).
   voz:   lo que dice la voz automática del navegador.
   otra:  otra forma válida (opcional). */
window.ACEMCAL_PRONUNCIACION = {
  'VPI':      { afi: '/be.peˈi/',         leer: 've-pe-í',      voz: 've pe í' },
  'VPE':      { afi: '/be.peˈe/',         leer: 've-pe-é',      voz: 've pe é' },
  'NPM':      { afi: '/ˌe.ne.peˈe.me/',   leer: 'ene-pe-eme',   voz: 'ene pe eme' },
  'LSM':      { afi: '/ˌe.leˌe.seˈe.me/', leer: 'ele-ese-eme',  voz: 'ele ese eme' },
  'LPO':      { afi: '/ˌe.le.peˈo/',      leer: 'ele-pe-o',     voz: 'ele pe o' },
  'LOME':     { afi: '/ˈlo.me/',          leer: 'lo-me',        voz: 'lome',   otra: 'lo-mi /ˈlo.mi/' },
  'LOCB':     { afi: '/lokˈbi/',          leer: 'lok-bi',       voz: 'loc bi', otra: 'lok-bee' },
  'LEO':      { afi: '/ˈle.o/',           leer: 'le-o',         voz: 'leo' },
  'LORE':     { afi: '/ˈlo.ɾe/',          leer: 'lo-re',        voz: 'lore',   otra: 'lo-ri /ˈlo.ɾi/' },
  'OLEDEC':   { afi: '/o.leˈdek/',        leer: 'o-le-dec',     voz: 'oledec' },
  'LORA':     { afi: '/ˈlo.ɾa/',          leer: 'lo-ra',        voz: 'lora' },
  'LORP':     { afi: '/ˈloɾp/',           leer: 'lor-p',        voz: 'lor pe' },
  'LPM':      { afi: '/ˌe.le.peˈe.me/',   leer: 'ele-pe-eme',   voz: 'ele pe eme' },
  /* Palabras que aparecen DENTRO de los cargos y la voz debe decir de cierta forma */
  'ASCEMCOL': { afi: '/as.semˈkol/',      leer: 'as-cem-col',   voz: 'as cem col' }
};
