/**
 * ACEMCAL — Apps Script de la hoja de Actividades.
 * Convierte NEGRITAS y CURSIVAS de las celdas en **texto** y *texto*,
 * que app.js ya sabe mostrar. Columnas (fila 1):
 * Fecha | Actividad | Lugar | Descripcion | Imagen | Tipo | Visible
 * Todo lo que escribas aquí es público.
 */
const HOJA = 'Actividades';

function doGet() {
  const json = JSON.stringify({ ok: true, filas: leerHoja() });
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function norm(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function marcar(rich) {
  if (!rich) return '';
  return rich.getRuns().map(function (r) {
    const t = r.getText(), s = r.getTextStyle();
    if (!t.trim()) return t;
    const m = t.match(/^(\s*)([\s\S]*?)(\s*)$/);
    let x = m[2];
    if (s.isItalic()) x = '*' + x + '*';
    if (s.isBold()) x = '**' + x + '**';
    return m[1] + x + m[3];
  }).join('');
}

function leerHoja() {
  const h = SpreadsheetApp.getActive().getSheetByName(HOJA);
  if (!h || h.getLastRow() < 2) return [];
  const rango = h.getDataRange();
  const rich = rango.getRichTextValues();
  const vals = rango.getDisplayValues();
  const claves = vals[0].map(norm);
  const filas = [];
  for (let i = 1; i < vals.length; i++) {
    const f = {};
    claves.forEach(function (k, j) {
      if (k) f[k] = (k === 'actividad' || k === 'descripcion') ? marcar(rich[i][j]).trim() : String(vals[i][j]).trim();
    });
    if (Object.keys(f).every(function (k) { return f[k] === ''; })) continue;
    if (norm(f.visible) === 'no') continue;
    filas.push(f);
  }
  return filas;
}
