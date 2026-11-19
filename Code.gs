/**
 * ACEMCAL | Motor público de contenidos
 * Vincular este proyecto a la hoja de cálculo institucional.
 * IMPORTANTE: solo publicar aquí información aprobada para difusión pública.
 */
const ZONA = 'America/Bogota';
const HOJAS = {
  Actividades: ['Fecha','Actividad','Lugar','Descripcion','Imagen','Tipo','Visible'],
  Recursos: ['Seccion','Categoria','Titulo','Descripcion','Enlace','Visible'],
  Diccionario: ['Sigla','Termino','Definicion','Categoria','Visible'],
  Galeria: ['Foto','Titulo','Descripcion','Destacada','Visible'],
  Equipo: ['Grupo','Nombre','Cargo','Foto','Correo','Orden','Visible'],
  Comites: ['Grupo','Nombre','Responsable','Descripcion','Imagen','Orden','Visible'],
  Tarjetas: ['Pagina','Seccion','Orden','Titulo','Descripcion','Imagen','Icono','Enlace','Fecha','Visible']
};
const EJEMPLOS = {
  Actividades: [['15/03/2027','Ejemplo: Bienvenida a primíparos','Facultad de Ciencias para la Salud','','','','NO']],
  Recursos: [['biblioteca','Guías de estudio','Ejemplo: Guía de anatomía','Descripción breve del recurso.','https://ejemplo.org/guia.pdf','NO']],
  Diccionario: [['PA','Presión arterial','Fuerza que ejerce la sangre sobre las paredes de las arterias.','Fisiología','NO']],
  Galeria: [['CECIM2026/foto1.jpg','Ejemplo: CECIM 2026','Sede Manizales.','SI','NO']],
  Equipo: [['Junta Directiva','Nombre de ejemplo','Cargo','/logo.png','','1','NO']],
  Comites: [['Comités','Nombre del comité','Responsable','Descripción del área de trabajo.','','1','NO']],
  Tarjetas: [
    ['institucional','Identidad','1','Quiénes somos','ACEMCAL es una organización estudiantil, académica y científica, sin ánimo de lucro, autónoma, democrática y no partidista, reconocida por la Universidad de Caldas.','', '🏛️','','','SI'],
    ['institucional','Misión','2','Nuestra misión','Acompañar a los estudiantes de Medicina de la Universidad de Caldas durante su proceso de formación, promoviendo competencias investigativas, conocimientos médicos y habilidades prácticas, humanísticas y de liderazgo para el ejercicio de una medicina científica y con vocación social.','','🎯','','','SI'],
    ['institucional','Visión','3','Nuestra visión','Ser una asociación reconocida en los ámbitos regional, nacional e internacional por promover la formación investigativa, la producción científica, la capacitación del talento humano en salud y la asistencia comunitaria.','','🔭','','','SI'],
    ['institucional','Principios','4','Autonomía','Actuamos con independencia en nuestras decisiones y procesos organizativos.','','🧭','','','SI'],
    ['institucional','Principios','5','Democracia','Promovemos la participación, la deliberación y la construcción colectiva.','','⚖️','','','SI'],
    ['institucional','Principios','6','Rigor científico','Fomentamos el pensamiento crítico, la investigación y el conocimiento sustentado en evidencia.','','🔬','','','SI'],
    ['institucional','Principios','7','Humanismo y responsabilidad social','Reconocemos la dignidad de las personas y el compromiso de la medicina con las comunidades.','','🤝','','','SI'],
    ['historia','Trayectoria','1','1987 · Fundación de ACEMCAL','Nace la Asociación Científica de Estudiantes de Medicina de la Universidad de Caldas.','','📍','','1987','SI'],
    ['historia','Trayectoria','2','1989 · Consolidación de ASCEMCOL','ACEMCAL hizo parte de las asociaciones pioneras en los procesos que dieron origen a la organización nacional.','','🏛️','','1989','SI'],
    ['historia','Trayectoria','3','Actualidad · Proyección científica y social','La asociación continúa promoviendo formación, investigación, liderazgo y trabajo comunitario.','','🌱','','Actualidad','SI'],
    ['instruyete','Espacios académicos','1','Biblioteca académica','Libros, apuntes, guías, artículos científicos y materiales de apoyo.','','📚','/biblioteca/','','SI'],
    ['instruyete','Espacios académicos','2','Diccionario médico','Siglas, abreviaturas, conceptos y términos de la formación médica.','','🔎','/diccionario/','','SI'],
    ['instruyete','Espacios académicos','3','Conoce ACEMCAL y ASCEMCOL','Recursos para comprender nuestra asociación y el movimiento científico estudiantil.','','🧭','/conoce/','','SI'],
    ['instruyete','Espacios académicos','4','Pon a prueba tus conocimientos','Bancos de preguntas, cuestionarios y casos para fortalecer el razonamiento.','','🧠','/preguntas/','','SI'],
    ['instruyete','Espacios académicos','5','Investiga con ACEMCAL','Proyectos, semilleros, convocatorias y oportunidades de investigación.','','🔬','/investiga/','','SI'],
    ['instruyete','Espacios académicos','6','Aprende en la práctica','Materiales para conectar las ciencias básicas con la clínica.','','🩺','/practica/','','SI'],
    ['instruyete','Espacios académicos','7','Oportunidades académicas','Cursos, congresos, becas y convocatorias de interés.','','🌱','/oportunidades/','','SI'],
    ['afiliaciones','Vínculos institucionales','1','ASCEMCOL','ACEMCAL hizo parte de las asociaciones pioneras que participaron en los procesos que dieron origen a la organización nacional de sociedades científicas de estudiantes de Medicina.','','🇨🇴','','','SI'],
    ['afiliaciones','Vínculos institucionales','2','FMCI','ACEMCAL mantiene su afiliación a la FMCI.','','🌎','','','SI']
  ]
};
function doGet(e) {
  const nombre = e && e.parameter && e.parameter.hoja;
  if (!nombre || !Object.prototype.hasOwnProperty.call(HOJAS,nombre)) return salida({ok:false,error:'Hoja no válida'});
  const cache=CacheService.getScriptCache(), key='acemcal_v2_'+nombre, cached=cache.get(key);
  if (cached) return salida(JSON.parse(cached));
  const resultado={ok:true,hoja:nombre,filas:leerHoja(nombre)};
  try { cache.put(key,JSON.stringify(resultado),60); } catch(err) {}
  return salida(resultado);
}
function salida(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function normalizar(t) { return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(); }
function leerHoja(nombre) {
  const h=SpreadsheetApp.getActive().getSheetByName(nombre); if(!h || h.getLastRow()<2) return [];
  const values=h.getDataRange().getValues(), keys=values[0].map(normalizar), out=[];
  for(let i=1;i<values.length;i++) {
    const row={}; keys.forEach((k,j)=>{ if(!k)return; let v=values[i][j]; if(v instanceof Date)v=Utilities.formatDate(v,ZONA,'dd/MM/yyyy'); row[k]=String(v==null?'':v).trim(); });
    if(Object.values(row).every(v=>v===''))continue;
    if(normalizar(row.visible)==='no' || normalizar(row.visible)==='false')continue;
    out.push(row);
  }
  return out;
}
function configurarHojas() {
  const ss=SpreadsheetApp.getActive();
  Object.keys(HOJAS).forEach(nombre=>{
    let h=ss.getSheetByName(nombre); if(!h)h=ss.insertSheet(nombre);
    if(h.getLastRow()===0) {
      h.getRange(1,1,1,HOJAS[nombre].length).setValues([HOJAS[nombre]]).setFontWeight('bold').setBackground('#06064F').setFontColor('#FFFFFF');
      const ejemplos=EJEMPLOS[nombre]||[]; if(ejemplos.length)h.getRange(2,1,ejemplos.length,HOJAS[nombre].length).setValues(ejemplos);
      h.setFrozenRows(1); h.autoResizeColumns(1,HOJAS[nombre].length); h.getRange(1,1,Math.max(2,h.getMaxRows()),HOJAS[nombre].length).setVerticalAlignment('middle');
      if(nombre==='Tarjetas')h.setColumnWidth(5,480);
    }
  });
  SpreadsheetApp.getUi().alert('Estructura ACEMCAL creada. Revisa la pestaña Tarjetas y luego implementa la aplicación web.');
}
function limpiarCache() { const c=CacheService.getScriptCache(); Object.keys(HOJAS).forEach(n=>c.remove('acemcal_v2_'+n)); }
function onEdit(e) { limpiarCache(); }
