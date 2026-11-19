/**
 * ACEMCAL | Solicitud de certificados y avales
 * Aplicación web NUEVA e independiente (no toca la de puntos ni la de inscripción).
 * Se crea desde la hoja de Google institucional: Extensiones > Apps Script.
 */
const ZONA = 'America/Bogota';
const CORREO_ACEMCAL = 'acemcal@ucaldas.edu.co';
const ID_LIBRO = ''; // Déjalo vacío si el script se creó desde la hoja
const HOJA_SOL = 'Solicitudes', HOJA_CFG = 'Configuracion', HOJA_FES = 'Festivos';
const ENCABEZADOS = ['ID', 'Fecha de solicitud', 'Nombre completo', 'Código SIA', 'Semestre', 'Correo', 'Teléfono',
  'Tipo de documento', 'Fecha requerida', 'Detalle', 'Estado', 'Observaciones'];
const TIPOS_BASE = [
  ['Certificado de pertenencia a ACEMCAL', 3, 'Constancia de que eres miembro de la asociación.', 'Sí'],
  ['Certificado de participación en actividad', 5, 'Indica la actividad y la fecha en el detalle.', 'Sí'],
  ['Aval institucional', 10, 'Para eventos, ponencias o proyectos. Explica el propósito.', 'Sí'],
  ['Otro documento', 5, 'Describe con claridad lo que necesitas.', 'Sí']
];
const FESTIVOS_BASE = ['2026-12-08', '2026-12-25', '2027-01-01', '2027-01-11'];

function salida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function libro_() { return ID_LIBRO ? SpreadsheetApp.openById(ID_LIBRO) : SpreadsheetApp.getActive(); }
function esc_(t) { return String(t).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }
// Evita que un texto que empiece por = + - @ se ejecute como fórmula en la hoja.
function seguro_(t) { t = String(t == null ? '' : t).trim(); return /^[=+\-@]/.test(t) ? "'" + t : t; }

// Crea las pestañas Solicitudes, Configuracion y Festivos si aún no existen. Ejecútala una vez a mano.
function configurar() { preparar_(); }
function preparar_() {
  const l = libro_();
  let s = l.getSheetByName(HOJA_SOL);
  if (!s) {
    s = l.insertSheet(HOJA_SOL);
    s.getRange(1, 1, 1, ENCABEZADOS.length).setValues([ENCABEZADOS]).setFontWeight('bold').setBackground('#06064F').setFontColor('#FFFFFF');
    s.setFrozenRows(1);
    s.getRange('K2:K1000').setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(['Recibida', 'En trámite', 'Entregada', 'Rechazada'], true).build());
  }
  let c = l.getSheetByName(HOJA_CFG);
  if (!c) {
    c = l.insertSheet(HOJA_CFG);
    c.getRange(1, 1, 1, 4).setValues([['Tipo de documento', 'Días hábiles mínimos', 'Indicación', 'Activo (Sí/No)']])
      .setFontWeight('bold').setBackground('#06064F').setFontColor('#FFFFFF');
    c.getRange(2, 1, TIPOS_BASE.length, 4).setValues(TIPOS_BASE);
    c.setFrozenRows(1); c.setColumnWidth(1, 300); c.setColumnWidth(3, 420);
  }
  let f = l.getSheetByName(HOJA_FES);
  if (!f) {
    f = l.insertSheet(HOJA_FES);
    f.getRange(1, 1).setValue('Festivos (no cuentan como días hábiles) · formato AAAA-MM-DD')
      .setFontWeight('bold').setBackground('#06064F').setFontColor('#FFFFFF');
    f.getRange(2, 1, FESTIVOS_BASE.length, 1).setNumberFormat('@').setValues(FESTIVOS_BASE.map(x => [x]));
    f.setColumnWidth(1, 420);
  }
  return { s: s, c: c };
}

function festivos_() {
  const h = libro_().getSheetByName(HOJA_FES), o = {};
  if (!h || h.getLastRow() < 2) return o;
  h.getRange(2, 1, h.getLastRow() - 1, 1).getValues().forEach(r => {
    const v = r[0];
    if (v instanceof Date) o[Utilities.formatDate(v, ZONA, 'yyyy-MM-dd')] = 1;
    else if (v) o[String(v).trim()] = 1;
  });
  return o;
}

// Primera fecha posible: cuenta solo lunes a viernes que no sean festivos, desde mañana.
function fechaMinima_(dias, fest) {
  const d = new Date(); let n = 0, k = '';
  while (n < dias) {
    d.setDate(d.getDate() + 1);
    k = Utilities.formatDate(d, ZONA, 'yyyy-MM-dd');
    if (Number(Utilities.formatDate(d, ZONA, 'u')) < 6 && !fest[k]) n++;
  }
  return Utilities.formatDate(d, ZONA, 'yyyy-MM-dd');
}

function tipos_() {
  const { c } = preparar_(), fest = festivos_();
  return c.getDataRange().getValues().slice(1)
    .filter(r => r[0] && String(r[3]).trim().toLowerCase() !== 'no')
    .map(r => { const dias = Number(r[1]) || 0; return { tipo: String(r[0]).trim(), dias: dias, nota: String(r[2] || '').trim(), minima: fechaMinima_(dias, fest) }; });
}

// El sitio pide aquí la lista de documentos y sus fechas mínimas.
function doGet() { return salida({ ok: true, tipos: tipos_() }); }

function plantilla_(titulo, cuerpo) {
  return '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #E3EAF2;border-radius:10px;overflow:hidden;color:#1B1B3A">' +
    '<div style="background:#06064F;color:#fff;padding:18px 22px;font-size:18px;font-weight:bold">' + titulo + '</div>' +
    '<div style="height:5px;background:linear-gradient(90deg,#4BB9E8 40%,#99CC0B 40% 70%,#F4D03A 70%)"></div>' +
    '<div style="padding:20px 22px;line-height:1.55;font-size:15px">' + cuerpo + '</div></div>';
}

// Recibe la solicitud que envía la página (JSON enviado como texto plano, igual que la inscripción).
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return salida({ ok: false, mensaje: 'No se entendió la solicitud.' }); }
  if (d.web) return salida({ ok: true }); // campo trampa: un robot lo llenó
  const t = tipos_().find(x => x.tipo === String(d.tipo || '').trim());
  if (!t) return salida({ ok: false, mensaje: 'Selecciona un documento válido.' });
  const nombre = String(d.nombre || '').trim(), codigo = String(d.codigo || '').trim(), correo = String(d.correo || '').trim();
  const fecha = String(d.fecha || '').trim(), detalle = String(d.detalle || '').trim();
  if (nombre.split(/\s+/).length < 2) return salida({ ok: false, mensaje: 'Escribe tu nombre completo (nombre y apellido).' });
  if (!/^\d{4,15}$/.test(codigo)) return salida({ ok: false, mensaje: 'Escribe tu código SIA, solo con números.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return salida({ ok: false, mensaje: 'Escribe un correo válido.' });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return salida({ ok: false, mensaje: 'Escoge la fecha en que necesitas el documento.' });
  if (fecha < t.minima) return salida({ ok: false, mensaje: 'Este documento requiere mínimo ' + t.dias + ' días hábiles de anticipación. La primera fecha disponible es ' + t.minima.split('-').reverse().join('/') + '.' });
  if (detalle.length < 10) return salida({ ok: false, mensaje: 'Cuéntanos con un poco más de detalle para qué lo necesitas.' });
  if (!d.acepto) return salida({ ok: false, mensaje: 'Debes autorizar el tratamiento de tus datos.' });

  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  let id;
  try {
    const { s } = preparar_();
    id = 'SOL-' + ('000' + s.getLastRow()).slice(-4);
    s.appendRow([id, new Date(), seguro_(nombre).slice(0, 120), codigo, seguro_(d.semestre).slice(0, 20), correo.slice(0, 120),
      seguro_(d.telefono).slice(0, 25), t.tipo, fecha, seguro_(detalle).slice(0, 800), 'Recibida', '']);
  } finally { lock.releaseLock(); }

  const fechaTxt = fecha.split('-').reverse().join('/');
  const filas = [['Código', id], ['Nombre', nombre], ['Código SIA', codigo], ['Semestre', d.semestre || '—'], ['Correo', correo],
    ['Teléfono', d.telefono || '—'], ['Documento', t.tipo], ['Fecha requerida', fechaTxt], ['Detalle', detalle]]
    .map(f => '<tr><td style="padding:3px 14px 3px 0;vertical-align:top"><b>' + f[0] + '</b></td><td>' + esc_(f[1]) + '</td></tr>').join('');
  try {
    MailApp.sendEmail({ to: CORREO_ACEMCAL, replyTo: correo, name: 'Solicitudes ACEMCAL',
      subject: 'Nueva solicitud ' + id + ' · ' + t.tipo,
      htmlBody: plantilla_('Nueva solicitud de documento', '<p>Se recibió una solicitud desde la página web.</p><table>' + filas +
        '</table><p>Al responder este correo, su respuesta llegará directamente al solicitante.</p>') });
    MailApp.sendEmail({ to: correo, name: 'ACEMCAL', subject: 'Recibimos tu solicitud ' + id,
      htmlBody: plantilla_('Solicitud recibida', '<p>Cordial saludo, ' + esc_(nombre) + '.</p><p>La Asociación Científica de Estudiantes de Medicina de la Universidad de Caldas (ACEMCAL) recibió su solicitud de <b>' +
        esc_(t.tipo) + '</b>, con código <b>' + id + '</b>, requerida para el <b>' + fechaTxt + '</b>.</p><p>Le informaremos por este medio cuando el documento esté listo.</p><p>Ciencia médica con calidad humana.<br><b>ACEMCAL</b></p>') });
  } catch (err) { /* la solicitud ya quedó guardada en la hoja aunque falle el correo */ }
  return salida({ ok: true, id: id });
}
