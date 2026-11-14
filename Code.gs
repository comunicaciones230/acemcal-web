/**
 * ACEMCAL — Apps Script ligado a una hoja de cálculo de Google.
 * Sirve el contenido de las pestañas como JSON para el sitio web.
 *
 * ATENCIÓN: todo lo que escribas en estas pestañas será público.
 * No pongas datos personales ni información privada.
 */

const ZONA = 'America/Bogota';

// Pestañas y columnas que usa el sitio (el orden de columnas es el de la fila 1).
const HOJAS = {
  Actividades: ['Fecha', 'Actividad', 'Lugar', 'Visible'],
  Recursos:    ['Seccion', 'Categoria', 'Titulo', 'Descripcion', 'Enlace', 'Visible'],
  Diccionario: ['Sigla', 'Termino', 'Definicion', 'Visible'],
  Galeria:     ['Foto', 'Titulo', 'Descripcion', 'Destacada', 'Visible']
};

// Filas de ejemplo (quedan con Visible = NO para que no se publiquen).
const EJEMPLOS = {
  Actividades: ['15/03/2027', 'Ejemplo: Bienvenida a primíparos', 'Facultad de Ciencias para la Salud', 'NO'],
  Recursos:    ['biblioteca', 'Guías de estudio', 'Ejemplo: Guía de anatomía', 'Descripción breve del recurso.', 'https://ejemplo.org/guia.pdf', 'NO'],
  Diccionario: ['PA', 'Presión arterial', 'Fuerza que ejerce la sangre sobre las paredes de las arterias.', 'NO'],
  Galeria:     ['CECIM2026/foto1.jpg', 'Ejemplo: CECIM 2026', 'Sede Manizales.', 'SI', 'NO']
};

/** Se ejecuta cuando el sitio pide ?hoja=NombreDeLaPestaña */
function doGet(e) {
  const hoja = e && e.parameter && e.parameter.hoja;
  if (!hoja || !HOJAS[hoja]) {
    return salida(JSON.stringify({ ok: false, error: 'Hoja no válida' }));
  }
  const cache = CacheService.getScriptCache();
  const clave = 'acemcal_' + hoja;
  const guardado = cache.get(clave);
  if (guardado) return salida(guardado);

  const json = JSON.stringify({ ok: true, hoja: hoja, filas: leerHoja(hoja) });
  try { cache.put(clave, json, 120); } catch (err) { /* demasiado grande para caché: se ignora */ }
  return salida(json);
}

function salida(texto) {
  return ContentService.createTextOutput(texto).setMimeType(ContentService.MimeType.JSON);
}

function normalizar(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function leerHoja(nombre) {
  const hoja = SpreadsheetApp.getActive().getSheetByName(nombre);
  if (!hoja) return [];
  const datos = hoja.getDataRange().getValues();
  if (datos.length < 2) return [];
  const claves = datos[0].map(normalizar);
  const filas = [];
  for (let i = 1; i < datos.length; i++) {
    const fila = {};
    claves.forEach(function (k, j) {
      if (!k) return;
      let v = datos[i][j];
      if (v instanceof Date) v = Utilities.formatDate(v, ZONA, 'dd/MM/yyyy');
      fila[k] = String(v).trim();
    });
    const vacia = Object.keys(fila).every(function (k) { return fila[k] === ''; });
    if (vacia) continue;
    if (normalizar(fila.visible) === 'no') continue;   // Visible = NO → no se publica
    filas.push(fila);
  }
  return filas;
}

/** Ejecuta esta función UNA vez para crear las pestañas con sus encabezados. */
function configurarHojas() {
  const libro = SpreadsheetApp.getActive();
  Object.keys(HOJAS).forEach(function (nombre) {
    let h = libro.getSheetByName(nombre);
    if (!h) h = libro.insertSheet(nombre);
    if (h.getLastRow() === 0) {
      h.getRange(1, 1, 1, HOJAS[nombre].length).setValues([HOJAS[nombre]])
        .setFontWeight('bold').setBackground('#06064F').setFontColor('#FFFFFF');
      h.getRange(2, 1, 1, EJEMPLOS[nombre].length).setValues([EJEMPLOS[nombre]]);
      h.setFrozenRows(1);
    }
  });
  SpreadsheetApp.getUi().alert('Listo: pestañas creadas. Siguiente paso: Implementar → Nueva implementación → Aplicación web.');
}

/** Opcional: fuerza a que los cambios se vean al instante (si no, tardan hasta 2 minutos). */
function limpiarCache() {
  const cache = CacheService.getScriptCache();
  Object.keys(HOJAS).forEach(function (n) { cache.remove('acemcal_' + n); });
}
