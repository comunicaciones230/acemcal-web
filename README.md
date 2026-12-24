# acemcal-web

## Equipo y Comités (hojas de Google) — el equipo ahora se ve en Quiénes somos (#equipo)
Crea una pestaña por página, publícala (Archivo → Compartir → Publicar en la web → CSV) y pega su enlace en `datos.json`.
El ORDEN de columnas (fila 1 = encabezados, no se lee) debe ser:
- **hojaEquipo**: Grupo | Nombre | Cargo | Foto  (Grupo: "Junta directiva" o "Consejo directivo")
- **hojaComites**: Grupo | Nombre | Responsable | Descripcion | Imagen  (Grupo: "Comités" o "Divisiones")
Foto/Imagen: nombre de archivo en `imagenes/` o enlace de Google Drive. En textos puedes usar **negrita** y *cursiva*; `||` = salto de línea.

## Cronograma (calendario) · actualización 16
Crea en el mismo Google Sheets una pestaña llamada `cronograma`, publícala (Archivo → Compartir → Publicar en la web → esa pestaña → CSV) y pega el enlace en `datos.json`, en `"hojaCronograma"`.
Encabezados de la fila 1 (el orden no importa): **Fecha | Fecha fin (opcional) | Hora | Actividad | Comité | Lugar | Descripción | Imagen | Color (opcional)**.
Fechas válidas: `17/11/2026`, `2026-11-17` o `17 de noviembre de 2026`. Colores por comité: se editan SOLO en `colores.js` (o escribe un color `#RRGGBB` en la columna Color). Los usan el calendario y la lista de próximas actividades.

## Página Actividades · actualización 17
- **Próximas actividades** (arriba) se llena sola con la pestaña `cronograma`: muestra lo que tenga fecha de hoy en adelante, ordenado por fecha. Lo que ya pasó desaparece de ahí sin borrarlo de la hoja.
- **Participación y proyección** (abajo) sigue leyendo la hoja de actividades (`hojaActividades`, con foto y descripción). Columna Tipo: `Participación` o `Proyección`; si queda vacía se toma como Participación. Las filas con Tipo `Próxima` ya no se muestran: esas actividades se escriben en `cronograma`.
- Archivos: `proximas.js` (lista de próximas), `colores.js` (colores por comité), `app.js` (participación y proyección).
## Perfiles «Conóceme» (página Equipo) · actualización 18
Crea en el mismo Google Sheets una pestaña llamada `perfiles`, publícala (Archivo → Compartir → Publicar en la web → esa pestaña → CSV) y pega su enlace en `datos.json`, en `"hojaPerfiles"`.
Columnas, en este ORDEN (fila 1 = encabezados, no se lee): **Nombre | Apodo | Cómo me describiría | Cualidades | Hobbies | Dato curioso**.
- La persona se une con la pestaña del equipo por el **Nombre** (no importan mayúsculas, tildes ni negritas).
- En Cualidades y Hobbies se separa con comas: `Responsable, empática, puntual`.
- Solo aparece el botón «Conóceme» en quienes tienen al menos una casilla llena; las casillas vacías no se muestran.
- `||` = salto de línea.
## Actividades, Participación y portada · actualización 19
- **Actividades** (`actividades.html`) = próximas actividades + calendario mensual, ambos desde la pestaña `cronograma`. La página `cronograma.html` ya no es una página: solo redirige a `actividades.html#calendario` (para que los enlaces viejos sigan funcionando).
- **Participación y proyección** (`participacion.html`) es una página aparte con la galería de la hoja de actividades. Sus tarjetas administrables usan Pagina = `participacion` en la pestaña «Tarjetas».
- **Agéndate** (portada): muestra las próximas 3 actividades del cronograma, con botones a Actividades y al calendario.
- **¿Qué quieres hacer hoy?** (portada) se administra en la pestaña «Tarjetas» con Pagina = `accesos`: una fila por tarjeta (Seccion = `Accesos`; Orden, Titulo, Descripcion, Icono, Enlace, Visible). Si no hay filas, se queda lo escrito en `index.html`. Enlaces: `actividades.html`, `participacion`, `https://...`.
- **Lo que hacemos** (portada) también se administra en «Tarjetas» con Pagina = `hacemos`: una fila por recuadro (Seccion = `Hacemos`; Orden, Titulo, Descripcion, Enlace → botón «Ver más»). Hasta 8.
## Afiliaciones y pilares de los comités · actualización 20
- **Afiliaciones ya no es página aparte**: está al final de **Quiénes somos** (`quienes-somos.html#afiliaciones`). Sus tarjetas y la imagen «Tejiendo red» siguen saliendo de la pestaña «Tarjetas» con Pagina = `afiliaciones`; no hay que cambiar nada en el Sheets. `afiliaciones.html` solo redirige.
- **Comités: desplegable «Conoce los pilares»**. Crea en el Sheets una pestaña `pilares`, publícala como CSV y pega el enlace en `datos.json` → `"hojaPilares"`. Columnas, en este orden: **Comité | A quién contactar | Qué hacemos | Small working groups | Grupos nacionales | Convocatorias | Más información (enlace)**. Cada comité local llena su fila; el botón aparece solo en los comités con al menos una casilla llena.
  - Se une con la pestaña de comités por el nombre o la sigla (SCOPE, SCORA, DSM…).
  - Small working groups y Grupos nacionales: separados por comas. A quién contactar y Convocatorias: una por línea (en la misma celda, Alt+Enter o `||`). Los correos y enlaces se vuelven clicables.
## Qué hacemos + Comités · actualización 21
- **Comités ya no es página aparte**: está dentro de **Qué hacemos** (`que-hacemos.html#nuestros-comites`), debajo de los cuatro bloques (Formación, Investigación, Proyección social, Representación estudiantil). `comites.html` solo redirige.
- Todo se administra igual que antes: bloques en «Tarjetas» con Pagina = `que-hacemos`; imágenes/tarjetas de comités con Pagina = `comites`; lista de comités en su pestaña; pilares en la pestaña `pilares`.
- Si en «Tarjetas» tenías una fila **Fondo** para la página `comites`, cámbiala a `que-hacemos` (la foto de cabecera ahora es la de esa página).
## Signos de interrogación y revisión de textos · actualización 22
- Los títulos que son preguntas llevan ¿ ?: «¿Qué hacemos?», «¿Quiénes somos?» (título de la pestaña y tarjeta), «¿Dónde estamos?», «¿Cómo se incorporará el contenido?» y las etiquetas de las fichas («¿Cómo me describiría?», «¿A quién puedes contactar?», «¿Qué hacemos?»). Los nombres del menú se dejan sin signos (Quiénes somos, Qué hacemos), como es costumbre en los menús.
- Se corrigió la redacción de la descripción de IFMSA en `datos.json` (la versión que se ve es la de la pestaña de siglas del Sheets: allí también hay que corregirla).
## Botón «Agenda una reunión» (página Equipo) · actualización 23
- En la pestaña del **equipo** (`hojaEquipo`) se agrega la columna **F = Agenda**: Grupo | Nombre | Cargo | Foto | Correo | **Agenda**.
- En Agenda va el enlace de la agenda de citas de Google Calendar de cada persona (por ejemplo `https://calendar.app.google/...`).
- El botón aparece debajo de «Conóceme» solo en quienes tienen el enlace; si la casilla está vacía, no se muestra.
- Cada integrante crea su propia agenda de citas desde su cuenta (Crear → Agenda de citas) y comparte el enlace.
## Direcciones sin «.html» · actualización 24
- Ahora las páginas se ven como **acemcal.org/equipo**, **acemcal.org/actividades#calendario**, etc. Los archivos siguen llamándose `equipo.html`: GitHub Pages los abre igual con o sin la extensión.
- Los enlaces viejos con `.html` (compartidos por WhatsApp, en Google o escritos en el Sheets) **siguen funcionando**; al abrirlos, la barra del navegador se limpia sola (lo hace `menu.js`).
- En la columna Enlace de la pestaña «Tarjetas» se puede escribir `equipo`, `/equipo`, `equipo.html` o `actividades#calendario`: todo termina en la dirección limpia. `index` = portada.
- En `menu.js` las páginas se escriben así: `['Equipo', '/equipo']`.
- **Portal**: el inicio de sesión con Google sigue volviendo a `/portal.html` (la dirección ya autorizada en Supabase), así que no hay que cambiar nada allí.
- Nuevos: `sitemap.xml` (lista de páginas para Google) y `robots.txt`. En Google Search Console → Sitemaps, envía `https://acemcal.org/sitemap.xml`. Cada página trae su etiqueta `canonical` con la dirección limpia.
- Si se crea una página nueva, agrégala también a `sitemap.xml`.
- **Negritas**: dentro de los párrafos ahora usan la misma letra del texto (Public Sans, grosor 600) en vez de Poppins. Las que hacen de mini-título (pie de foto, nombre del pilar, actividad del calendario) siguen en Poppins. Tipografía del sitio: Poppins en títulos y Public Sans en el texto.
- Se eliminó `site.js`: ninguna página lo usaba (tenía un menú antiguo).
## Reorganización: Instrúyete en una página, Equipo en Quiénes somos · actualización 25
**Páginas del sitio (11):** Inicio · Quiénes somos · Qué hacemos · Actividades · Participación y proyección · Instrúyete · Miembros · Portal · Inscripción · Solicitudes · Contacto (+ Política de privacidad).
Las páginas viejas (`equipo`, `biblioteca`, `diccionario`, `conoce`, `preguntas`, `practica`, `investiga`, `oportunidades`, `comites`, `afiliaciones`, `cronograma`) son archivos mínimos que redirigen a su sección nueva, para no romper enlaces viejos ni los de Google. No tienen contenido: no hay que editarlas.

**Quiénes somos** (`/quienes-somos`), en este orden:
1. `#identidad`: Pagina = `institucional` (Identidad, Misión, Visión, Principios).
2. `#trayectoria`: Pagina = `historia`.
3. `#normativa` **¿Qué nos rige?** (nuevo): Pagina = `normativa`. Una fila por documento (Estatutos de ACEMCAL; Estatutos y reglamentos de ASCEMCOL…). En **Enlace** pega el PDF de Google Drive (compartido como «Cualquier persona con el enlace → Lector»): la tarjeta mostrará «Ver documento →». Mientras no haya filas, salen las dos tarjetas de respaldo de `datos.json`, sin enlace.
4. `#afiliaciones` **¿A qué pertenecemos?**: Pagina = `afiliaciones` (igual que antes).
5. `#equipo` **Nuestro equipo**: pestaña del equipo + «Conóceme» + «Agenda una reunión» (igual que antes). Fotos/tarjetas extra con Pagina = `equipo`.

**Instrúyete** (`/instruyete`): secciones `#biblioteca`, `#diccionario`, `#preguntas` (Preguntas y práctica), `#investiga`, `#oportunidades`.
- Cada sección conserva su zona del Sheets: Pagina = `biblioteca`, `diccionario`, `conoce`, `preguntas`, `practica`, `investiga`, `oportunidades`. Cuando una sección recibe tarjetas desde el Sheets, su lista provisional de temas («Próximamente») desaparece sola.
- **Diccionario**: está recogido (se abre con un clic, o solo si se entra por `/instruyete#diccionario`). Un solo buscador para los términos médicos (escritos en `instruyete.html`) y las siglas de ACEMCAL/ASCEMCOL (pestaña de siglas, `hojaSiglas`). Antes el buscador del diccionario médico no funcionaba.
- Las filas del Sheets con Pagina = `instruyete` (hoy, la galería de fotos de actividades) se muestran al final de la página, antes de «¿Quieres aportar?».
- En la columna Enlace se puede seguir escribiendo `biblioteca`, `equipo`, `conoce`…: el sitio los lleva directo a su sección nueva.

**Pautas para publicar en Instrúyete** (antes eran avisos visibles en las páginas):
- Recursos: título, descripción y enlace; solo materiales de acceso legal, con autoría citada y enlace verificado.
- Preguntas: respuesta correcta, explicación de cada opción y bibliografía.
- Oportunidades: entidad organizadora, fechas de apertura y cierre, requisitos, modalidad, enlace oficial y fecha de actualización.

**Depuración**
- Se eliminaron 8 imágenes de la raíz: 7 eran copias exactas de fotos que ya están en `imagenes/` y `fondo-iconos.png` no se usaba. `consejodirectivo.jpeg` pasó a `imagenes/`. **Todas las fotos van en `imagenes/`** y en el Sheets se escriben solo con su nombre.
- Las fotos de más de 400 KB se redujeron a 1600 px y se les quitaron los metadatos (incluida la ubicación GPS del celular): de 26,6 MB a 3,8 MB, **con el mismo nombre de archivo**. Antes de subir fotos nuevas, conviene reducirlas igual (o subirlas a Drive).
- `instruyete.css` se unió a `styles.css`. En `datos.json` se quitó la lista `afiliaciones`, que no se usaba.
## Equipo primero y nueva zona de miembros · actualización 26
- **Quiénes somos** empieza ahora por **Nuestro equipo** (`#equipo`), justo debajo de la cabecera; después vienen Identidad, Trayectoria, ¿Qué nos rige? y ¿A qué pertenecemos? El menú sigue el mismo orden.
- **Zona de miembros** (Miembros, Portal, Inscripción y Solicitudes): las cuatro páginas comparten la misma cabecera con foto, las mismas pestañas centradas (👤 Mi portal · ⭐ Consultar puntos · ✍️ Inscribirme · 📄 Solicitar documentos) y un fondo limpio para que los recuadros resalten. Todo va centrado y dentro de recuadros con la franja de colores del logo.
  - `/miembros` es la puerta de entrada: cuatro accesos y, debajo, la consulta de puntos (`/miembros#puntos`).
  - **Portal**: recuadro de entrada con el logo y botón «Entrar con Google»; al entrar, un saludo con las iniciales de la persona, sus puntos en grande, sus membresías y el detalle de puntos (en celular, cada fila se ve como una tarjetita). Se agregó `tarjetas.js` al portal para que tenga la foto de cabecera y el menú de celular, como las demás páginas.
  - La foto de cabecera de estas cuatro páginas es `delegacioncumis2025.jpg`; se cambia con una fila «Fondo» en el Sheets (Pagina = miembros, portal, inscripcion o solicitudes).
- No cambió nada de la lógica: el portal (Supabase), la consulta de puntos y los formularios (Apps Script) funcionan igual.
## Tarjetas del equipo con color y mascota por cargo · actualización 27
- Cada integrante tiene una tarjeta **del mismo tamaño** (todas miden lo que la más alta; si alguien abre «Conóceme», solo esa crece), con una **franja del color de su cargo** con las figuritas de las páginas, la foto encima y su **mascota** flotando sobre la esquina superior derecha, saliéndose un poco de la tarjeta (al pasar el cursor, saluda inclinándose). Quien no tiene foto muestra sus iniciales.
- Colores y mascotas se editan en **`colores.js`** (`ACEMCAL_CARGOS`). Toda la **junta directiva** usa el azul ASCEMCOL «Space Cadet» (`#292960`); cada cargo del **consejo** usa el color oficial de su comité o división (la misma lista que el calendario, tomada del manual de colores de ASCEMCOL).
- **Mascotas oficiales** (en `colores.js`, con su nombre, que aparece al pasar el cursor): VPI Lobito 🐺 · VPE VPExplorer (astronauta) 🧑‍🚀 · SCOME Minshi (panda) 🐼 · SCOPH Ibanasca (capibara) · SCORA Cora 🐰 · SCORP Makuna (tucán) · CPEDEC Scio 🦁 · SCOPE Pingüi 🐧 · SCORE Vicsowa (búho) 🦉 · DPM Doctopus 🐙 · DSM Sam (koala) 🐨 (con imagen) · CBD Heiko 🐉. Presidencia, Tesorería (local y nacional), Secretaría General y Fiscalía llevan su **insignia**; NPM lleva a Doctopus, como LPM. Un cargo nuevo sin imagen puede llevar el logo de ACEMCAL (`'logo'` en `colores.js`). DECOS: por definir.
- **Imágenes de las mascotas** (ya cargadas: VPI, VPE, SCOME, SCOPH, SCORA, SCORP, CPEDEC, SCOPE, SCORE, DPM, CBD y DSM: todas tienen imagen; `mascota-arepito.png`, de ASCEMCOL, está lista por si se usa para la junta): guarda cada dibujo en `imagenes/mascota-<clave>.png` (por ejemplo `mascota-score.png`, `mascota-cbd.png`), directamente en la carpeta `imagenes`, sin subcarpetas y agrega la clave a `conImagen` en `colores.js`. La imagen reemplaza al emoji.
- En la pestaña **Equipo** del Sheets se pueden agregar dos columnas opcionales: **G = Mascota** (un emoji, o el nombre de una imagen de `imagenes/`, o un enlace de Drive) y **H = Color** (`#RRGGBB`). Si están vacías, se usan las de `colores.js`.
## Cargos completos en el equipo · actualización 27
- En la pestaña Equipo, cada cargo va con su nombre completo y la sigla entre paréntesis, p. ej. «Oficial Local de Salud Pública (LPO)». La web toma el color y la mascota de la sigla.
- La página de Comités encuentra el correo de cada oficial (en «¿A quién puedes contactar?») por la sigla entre paréntesis o por el nombre, aunque en Comités esté escrito un poco distinto («Johan Herrera Hernandez» / «Johan Herrera»).
## Botones del equipo y pronunciación · actualización 27
- Todas las tarjetas tienen los mismos botones, abajo y centrados: **Conóceme** (se despliega si la persona tiene fila en la pestaña `perfiles`; si no, queda gris) y **Agenda una reunión** (verde si hay enlace en la columna F; si no, gris «Agenda próximamente»).
- **🔊 Escuchar** (debajo del cargo): si la columna **I · Pronunciación** de la pestaña Equipo trae una grabación (un archivo subido a `imagenes/`, p. ej. `voz-lora.mp3`, o un enlace de Google Drive compartido como «Cualquier persona con el enlace»), se reproduce. Si no, la voz del navegador lee el cargo completo y la sigla como se dice en la asociación. El botón muestra la pronunciación en el **Alfabeto Fonético Internacional** (p. ej. «🔊 /ˌe.le.peˈo/»; al pasar el cursor, «ele-pe-o»). ASCEMCOL se dice /as.semˈkol/. Se edita en `colores.js` → `ACEMCAL_PRONUNCIACION`.
## Aviso de cookies · actualización 29
- La web **no usa cookies de publicidad ni de seguimiento**. Solo se guarda la sesión del portal de miembros (Supabase) y si la persona ya cerró el aviso. Google Fonts, las imágenes de Drive y los formularios de Apps Script pueden usar cookies propias de Google.
- En todas las páginas sale una franja abajo que **informa** (no bloquea) con el botón «Entendido»; al pulsarlo no vuelve a salir. Está en `menu.js`, al final. Si se cambia el texto de forma importante, sube `VERSION` a `'2'` para que vuelva a mostrarse a todos.
- La política de privacidad tiene la sección **8. Cookies y almacenamiento** (`/politica-privacidad#cookies`), y el pie de todas las páginas, el enlace «Privacidad y cookies».
- **Si algún día se agrega Google Analytics, Meta Pixel u otra herramienta de estadísticas o publicidad**, el aviso debe cambiar a uno que pida permiso ANTES de cargarla.
## Página «Dona» · actualización 29
- Nueva página **/dona** (botón verde «Dona» al final del menú): para qué se usan las donaciones y cómo donar.
- Los medios de pago salen de la pestaña **Tarjetas** con **Pagina = dona** (filas 26 a 30, de plantilla, ocultas con Visible = NO): Nequi, Daviplata, Llave Bre-B, Transferencia bancaria y Pago en línea.
  - **Descripcion**: número, llave o datos de la cuenta (`||` = salto de línea). Si trae un número, aparece el botón «Copiar» (en la llave Bre-B copia la primera línea, aunque sea un correo o un @alias).
  - **Imagen**: código QR (archivo en `imagenes/` o enlace de Drive), opcional.
  - **Enlace**: enlace de pago en línea (Wompi, PayU, Vaki…); aparece el botón «Donar en línea».
  - Cambia **Visible** a **SI** en cada medio cuando tenga sus datos reales.
- Mientras no haya ningún medio visible, la página muestra «Muy pronto podrás donar desde aquí» con el correo de contacto.
## Política de tratamiento de datos · actualización 29
- `/politica-privacidad` es ahora la **política de tratamiento de datos personales** que exige la Ley 1581 de 2012 y el Decreto 1377 de 2013: responsable y contacto, área que atiende (Secretaría General), datos y finalidades de cada servicio de la web, datos sensibles y menores, autorización, proveedores (Google y Supabase, con servidores fuera de Colombia), plazos de conservación, derechos, procedimiento con plazos legales, seguridad, cookies y vigencia. Está alineada con el «Manual de protección de datos personales de ACEMCAL».
- Las casillas de autorización de **Inscripción** y **Solicitudes** enlazan a la política.
- **Portal**: el texto de autorización menciona los proveedores, y `versionConsentimiento` en `portal-config.js` pasó a `'2026-2'`: cada miembro vuelve a aceptar la política la próxima vez que entra. Súbela otra vez cada vez que la política cambie en algo importante.
- Si cambia la política, actualiza también su fecha de vigencia (punto 13 y el subtítulo de la página).
## Menú
Para agregar páginas o submenús, edita SOLO la lista `MENU` al inicio de `menu.js`.
## Imágenes de los títulos
Pestaña «Tarjetas» del Sheets: Pagina = nombre de la página (actividades, cronograma, comites…), Seccion = `Fondo`, Imagen = archivo o enlace de Drive.

## Accesibilidad · actualización 30
- **Botón ♿** (abajo a la izquierda, en todas las páginas). Abre un panel con: tamaño de letra (100 a 150 %), alto contraste, resaltar enlaces, letra más legible, cursor grande, detener animaciones y **leer la página en voz alta** (usa la voz del navegador; si se selecciona un texto, lee solo ese texto). Cada visitante elige; se guarda en su navegador.
- **Saltar al contenido**: enlace oculto que aparece al pulsar Tab, para teclado y lectores de pantalla.
- **Página nueva `/accesibilidad`** (`accesibilidad.html`): apoyos para personas ciegas o con baja visión y para personas sordas o con baja audición (todo por escrito, Centro de Relevo para LSC), cómo pedir un apoyo para una actividad (correo con asunto «Accesibilidad») y referentes legales.
- Enlace «Accesibilidad» en el pie de todas las páginas y tarjeta nueva en Contacto.
- Todo vive en `menu.js` (al final) y `styles.css` (bloque «ACCESIBILIDAD · actualización 30»). No hay que tocar el Sheets.
- Para que la web siga siendo accesible: toda imagen nueva del Sheets debe tener **Título** (se usa como descripción), los videos deben llevar subtítulos y los PDF importantes, una versión en texto.
## Latido: portada animada · actualización 31
- **Archivo nuevo `latido.js`** (va en todas las páginas con contenido) y bloque **«LATIDO · actualización 31»** al final de `styles.css`. Si `latido.js` falla, la página se ve igual que antes: todo es decorativo.
- **Portada:**
  - El título y los botones entran suaves; el logo **late** como un corazón; una **chispa de luz recorre la línea del electrocardiograma** sin parar.
  - **ACEMCAL en cifras** (debajo de la portada): los números suben solos al aparecer. Se editan en `index.html` (`data-hasta="196"`). La cifra de **actividades del año** se calcula sola con la pestaña `cronograma` (si no hay ninguna, no se muestra). Si una cifra no está confirmada, borra su bloque `<div class="cifra">…</div>`.
  - **Cuenta regresiva** dentro de «Agéndate»: días, horas, minutos y segundos para la próxima actividad del cronograma, con el color de su comité. Toma la hora de la columna **Hora** (`2:00 p. m.`, `14:00`, `8 am`); si no hay hora, cuenta hasta las 8:00 a. m. de ese día.
  - **Desfile de mascotas**: las mascotas de los comités pasan en fila; al pasar el cursor (o tocarlas en el celular) saltan y saludan («¡Hola! Soy Cora, de SCORA.»). Salen solas de `colores.js` (`ACEMCAL_CARGOS` → `conImagen`): **una mascota nueva con imagen en `imagenes/mascota-<clave>.png` aparece sola en el desfile**.
- **Todas las páginas:** las secciones y tarjetas aparecen suavemente al bajar (también las que llegan del Sheets), y las tarjetas se inclinan un poco hacia el cursor (solo con mouse).
- **Accesibilidad:** con «Detener animaciones» (botón ♿) o con «reducir movimiento» del celular o computador, todo queda quieto: las cifras muestran su número final, el desfile se vuelve una cuadrícula y no hay chispa ni latido.
- `proximas.js` ahora comparte el cronograma con `latido.js` (`window.ACEMCAL_CRONOGRAMA` y el evento `acemcal:cronograma`). Nada cambió en el Sheets.
## Espacios dinámicos · actualización 32
Todo lo nuevo se administra en la pestaña **«Tarjetas»** del Sheets, con nuevos valores en la columna **Pagina**. No hay que crear pestañas nuevas ni publicar CSV. Columnas de siempre: Pagina | Seccion | Orden | Titulo | Descripcion | Imagen | Icono | Enlace | Fecha | Visible. Archivo nuevo: **`espacios.js`**; estilos en el bloque «ESPACIOS DINÁMICOS · actualización 32» de `styles.css`. Si el Sheets no trae filas, cada espacio muestra un contenido de respaldo o una invitación, nunca un hueco.

**Portada**
- Se quitó **«Presentación»** (Pagina = `inicio`): repetía «¿Qué quieres hacer hoy?». Esas filas ya no se muestran (se pueden dejar en Visible = NO).
- **«Lo que hacemos»** se cambió por **«Descubre ACEMCAL»**: un mosaico animado hacia los espacios (comités, intercambios, programas, historia). Opcional: Pagina = `descubre` (Titulo, Descripcion, Icono, Enlace, Imagen, Orden) para cambiar los recuadros. Las filas con Pagina = `hacemos` ya no se usan en la portada.

**Qué hacemos** (`/que-hacemos`)
- **Nuestros ejes** (`#ejes`): los cuatro bloques ahora son pestañas. Siguen saliendo de Pagina = `que-hacemos` (Seccion = Bloque). En la Descripcion, cada línea que empieza con `- ` sale como etiqueta; si lleva la sigla entre paréntesis, p. ej. `- Salud en tu Barrio (STB)`, la etiqueta lleva a su tarjeta en Programas. Los enlaces viejos `#formacion`, `#proyeccion`… abren su pestaña.
- **Programas y eventos** (`#programas`): tarjetas que se voltean, con filtro por tipo. Pagina = `programas`: Seccion = categoría (`Programas propios`, `Eventos nacionales`…), Titulo = `Nombre (SIGLA)`, Descripcion = qué es (sale al voltear), Icono, Imagen (foto del frente), Enlace, Orden. Mientras no haya filas, salen los 10 de siempre (STB, CAS, NERS, Jornadas, Simposios, CAMPIS, CUMIS, CNA, RCD, CCIER) **sin descripción: hay que escribírsela en el Sheets**. Si el cronograma tiene una actividad con la sigla en el nombre (p. ej. «CUMIS Barichara»), la tarjeta muestra su próxima fecha.
- **Elige tu comité** (`#elige-comite`): las mascotas llevan al espacio de cada comité. Además, cada tarjeta de comité tiene el botón «Entrar al espacio de …».

**Espacio de cada comité** (`/comite?c=scora`; claves: `scome`, `scope`, `score`, `scora`, `scoph`, `scorp`, `cpedec`, `dpm`, `dsm`, `cbd`)
- Se arma solo con lo que ya existe: color y mascota (`colores.js`), nombre, descripción y foto de cabecera (pestaña de comités), pilares (pestaña `pilares`), quién lo lidera con botones Escribir y Agendar (pestaña Equipo, por la sigla del cargo) y sus próximas actividades (pestaña `cronograma`, columna Comité).
- **Publicaciones del comité**: Pagina = `comite-scora` (o la clave del comité). Una fila por publicación: Seccion = tipo (`Campaña`, `Infografía`, `Artículo`, `Video`…), Titulo, Descripcion, Imagen, Enlace (Instagram, Drive, PDF…), Fecha, Icono. Orden mayor = más reciente (sale primero). Con varios tipos aparece un filtro.
- Para que cada comité publique lo suyo sin tocar lo demás, la Secretaría puede darle a cada oficial acceso de edición a la hoja (o recibir el material por correo y cargarlo).
- `/comite` sin `?c=` muestra el selector de comités.

**Intercambios** (`/intercambios`, en el menú dentro de «Qué hacemos»)
- **Tipos**: SCOPE y SCORE con sus mascotas; «Te orienta» sale de la pestaña Equipo (LEO y LORE).
- **Plazas disponibles**: Pagina = `plazas`. Una fila por plaza: Titulo = `País · Ciudad`, Icono = bandera (🇧🇷), Seccion = `SCOPE` o `SCORE`, Descripcion = especialidad o proyecto, cupos y requisitos, Fecha = periodo, Enlace = más información. Con buscador y filtro. Sin filas: aviso de próxima convocatoria.
- **Historias de intercambio**: Pagina = `intercambistas`. Titulo = nombre, Seccion = destino `País · Ciudad`, Icono = bandera, Fecha = año, Descripcion = testimonio, Imagen = foto, Enlace (opcional). **Solo con autorización escrita de la persona** para publicar su nombre, foto y testimonio (Ley 1581; el botón «Cuéntanos tu historia» ya pide esa autorización en el correo).
- **¿Cómo aplicar?**: Pagina = `intercambios`, Seccion = `Pasos` (Titulo, Descripcion, Icono, Orden) o `Preguntas` (Titulo = pregunta, Descripcion = respuesta). Sin filas salen 5 pasos y 4 preguntas generales: **revísalos con SCOPE y SCORE** y ajústalos en el Sheets.

**Quiénes somos · Trayectoria**: línea de tiempo que se llena al bajar. Sigue saliendo de Pagina = `historia` (Fecha = año, Titulo, Descripcion, Icono, Imagen opcional, Enlace). Un título como «1987 · Fundación de ACEMCAL» se separa solo en año y título. Al final, una invitación a egresados y miembros a compartir recuerdos (correo con asunto «Historia de ACEMCAL»), para reconstruir la historia (fecha exacta de fundación, fundadores, eventos). **Cada hito nuevo es una fila más** (CNA, CUMIS, simposios, brigadas…).

`sitemap.xml` incluye `/intercambios` y los 10 espacios de comité. `tarjetas.js` ahora deja que `espacios.js` dibuje estas zonas (`window.ACEMCAL_ZONAS`).
## Fotos reales, íconos 3D y ruta del avión · actualización 32d
- **Íconos 3D:** `iconos.js` (en todas las páginas) cambia cada emoji de la web por su versión en 3D (Microsoft Fluent Emoji, licencia MIT), también los que se escriben en el Sheets (columna Icono, títulos, textos). Los más usados están en `iconos/` (150 archivos de unos 5 KB); cualquier otro emoji se carga de jsDelivr y, si no existe, se deja el emoji normal. **En el Sheets se sigue escribiendo un emoji común:** la web lo convierte sola.
- **Banderas reales:** un emoji de bandera (🇧🇷) se muestra como la imagen de la bandera (flag-icons, MIT). En Windows los emojis de banderas salían como dos letras.
- **Fotos reales** en los espacios grandes: mosaico «Descubre ACEMCAL» (Salud en tu Barrio, asamblea 2024), los cuatro ejes de Qué hacemos (suturas, comité CECIM, ayuda humanitaria, CNA) y las tarjetas de STB, CUMIS y CNA. Se cambian desde el Sheets con la columna Imagen (Pagina = `que-hacemos`, `programas` o `descubre`).
- **Avión:** ahora va dentro del mismo dibujo que la línea y sigue el arco exacto, con estela, nubes y alfiler de destino (portada), y la órbita del globo 3D de las Américas (Intercambios). Se detiene con ♿ «Detener animaciones».
- **Fotos más livianas:** las 11 fotos de más de 400 KB se redujeron a 1600 px y se les quitaron los metadatos (incluida la ubicación GPS del celular): de 29 MB a 4,6 MB, con el mismo nombre de archivo.
- La web carga recursos de cdn.jsdelivr.net (íconos que no están en el repositorio y banderas). jsDelivr no usa cookies; si algún día se quiere evitar, basta copiar los íconos a `iconos/`.
## Íconos propios de ACEMCAL · actualización 33
- **Set principal (realista): `iconos/acemcal2/`**, 48 íconos (WebP de 256 px, fondo transparente, unos 14 KB cada uno). **Complemento: `iconos/acemcal/`**, 9 íconos de la primera hoja que el set principal no tiene. Los dos mandan sobre los íconos 3D: `iconos.js` los usa en toda la web, también para los emojis escritos en el Sheets.
- En el Sheets se sigue escribiendo el emoji; la web lo cambia por el ícono:

| Archivo (acemcal2) | Emojis | Archivo (acemcal2) | Emojis |
| --- | --- | --- | --- |
| graduacion | 🎓 | megafono | 📣 📢 |
| microscopio | 🔬 | nota | 🗒️ |
| corazon-anatomico | 🫀 | conversacion | 💬 🗨️ |
| libros | 📚 📖 | advertencia | ⚠️ ❗ |
| estetoscopio | 🩺 | rompecabezas | 🧩 |
| portatil | 💻 🖥️ | grafica | 📈 📊 |
| regalo | 🎁 | diana | 🎯 |
| trofeo | 🏆 | video | 🎬 🎥 📹 |
| globo | 🌍 🌎 🌏 🌐 | carpeta | 📁 📂 🗂️ |
| calendario | 📅 📆 🗓️ | documento | 📄 📃 📑 |
| chinche | 📌 | correo | ✉️ 📧 📩 📨 |
| portapapeles | 📋 📝 | descargar | 📥 |
| idea | 💡 | subir | 📤 |
| adn | 🧬 | camara | 📷 📸 |
| capsula | 💊 | microfono | 🎤 🎙️ |
| jeringa | 💉 | planta | 🌱 🪴 🌿 |
| arbol | 🌳 🌲 | apreton | 🤝 |
| corazon | ❤️ 💙 💚 💛 🧡 💜 🖤 🤍 | grupo | 👥 👪 |
| persona | 👤 | ubicacion | 📍 |
| mapa | 🗺️ | laboratorio | 🧪 ⚗️ |
| atomo | ⚛️ | engranaje | ⚙️ |
| pulmones | 🫁 | cerebro | 🧠 |
| hospital | 🏥 | sirena | 🚨 |
| botiquin | ⛑️ | avion-papel | (sin emoji: disponible para usar como imagen) |

| Archivo (acemcal) | Emojis |
| --- | --- |
| maleta | 🧳 |
| celebracion | 🎉 🎊 |
| torta | 🎂 |
| diploma | 📜 |
| institucion | 🏛️ 🏫 |
| medalla | 🏅 🥇 🎖️ |
| estrella | ⭐ 🌟 |
| en-construccion | 🚧 |
| corazon-mano | 🫶 💝 |

- **Cambiar un ícono:** se reemplaza su archivo con el mismo nombre. **Agregar uno:** se sube a la carpeta y se anota su emoji en `PROPIOS`, al inicio de `iconos.js` (`"código": "carpeta/nombre"`).
- Los emojis sin ícono propio siguen en 3D (Fluent). En los textos por defecto: Representación estudiantil usa 👥, «Revisa tus puntos» 📈, «Postúlate» 📝 y la RCD 📋.
## Mascotas de temporada · actualización 34
- La mascota de SCORE se llama **Vicsowa** (antes figuraba como «Búho»).
- **Archivo nuevo `mascotas.js`** (va justo después de `colores.js`): cambia la imagen, y si se quiere el nombre, de cualquier mascota entre dos fechas, **desde la pestaña «Tarjetas»**:
  - Pagina = `mascotas`
  - Seccion = clave de la mascota: `scome`, `scope`, `score`, `scora`, `scoph`, `scorp`, `cpedec`, `dpm`, `dsm`, `cbd`, `vpi`, `vpe`
  - Imagen = la imagen de temporada (enlace de Drive o archivo en `imagenes/`), con fondo transparente
  - Fecha = `01/12 - 06/01` (todos los años), `01/12/2026 - 06/01/2027` (solo esas fechas), `octubre` (todo el mes) o vacía (siempre)
  - Titulo = otro nombre mientras dure (opcional) · Visible = `NO` para apagarla · si dos filas coinciden, gana la de Orden mayor
- Cambia en el desfile de la portada, las tarjetas del equipo, «Elige tu comité» y el espacio de cada comité. La imagen solo reemplaza a la oficial si carga de verdad: una imagen mal enlazada no deja la mascota rota.
- Respaldo ya incluido: **Vicsowa navideño** (`imagenes/mascota-score-navidad.webp`) del 1 de diciembre al 6 de enero, aunque el Sheets no tenga la fila. Si se agrega una fila para `score` en el Sheets, la del Sheets manda.

## Cifras centradas, temporada decembrina y «Recap» del año · actualización 35
- **ACEMCAL en cifras**: nueva tarjeta **«39 años construyendo salud, desde 1987»**. El número se calcula solo (`data-desde="1987"` en `index.html`, lo lee `latido.js`) y sube cada 1 de enero. La fila de cifras ahora es flexible: en el celular queda en 2 × 2 y, si alguna tarjeta se oculta, la que quede sola se ve centrada.
- **Fechas de temporada** (sin tocar el Sheets): Navidad (25 dic, «Regalemos sonrisas»), Año Viejo (31 dic) y Año Nuevo (1 ene) salen solas en «Agéndate», en «Próximas actividades» y en el calendario, desde 40 días antes. Si el cronograma ya trae una actividad ese día con ese nombre, manda la del Sheets. No aparecen en los filtros del calendario.
- **Recap del año** (`proximas.js`): cuando el cronograma no tiene actividades futuras (vacaciones, empalme), aparece «Así fue nuestro AÑO» con todas las actividades ya realizadas, mes por mes y con el color de cada comité. En la portada muestra 2 por mes con «+ N más»; en Actividades, todas. En el celular los meses se deslizan de lado. **En cuanto se cargue en el Sheets una actividad con fecha futura, el recap desaparece solo.**
- Los filtros por comité del calendario quedan centrados.
- Versiones de `styles.css`, `proximas.js`, `calendario.js` y `latido.js` cambiadas a `?v=20261219a` en todas las páginas, para que nadie vea la versión vieja guardada en caché.

## Eventos hechos en Canva · actualización 36
- **Sección nueva «Nuestros eventos»** en Actividades (`/actividades#eventos`; archivos `eventos.js` y `eventos.css`). Reúne lo que se diseña en Canva, con las tarjetas y los colores del sitio.
- Se administra en la pestaña «Tarjetas»: Pagina = `eventos`, y luego Titulo, Descripcion, Fecha, Imagen (portada), Enlace (el de Canva), Orden y Visible.
- Enlace de un diseño (`https://www.canva.com/design/…/view`): se abre dentro de la página. Sitio publicado (`….my.canva.site`) o enlace corto (`canva.link`): se abre en otra pestaña.
- **Sin filas, la sección no se ve.** Aparece sola con la primera.
- **No conectar `acemcal.org` ni `www` a Canva:** cambia los registros DNS y tumba la página (pasó el 24 de diciembre de 2026). Para Canva, usar su dirección gratuita o un subdominio.

## Perfil en ventana · actualización 37
- En «Nuestro equipo», **Conóceme** abre una ventana: foto grande, nombre, cargo y mascota a un lado; biografía, contacto y agenda al otro. Estilos en `perfiles.css`; el color es el del cargo.
- La pestaña `perfiles` admite dos columnas nuevas y opcionales, en este orden: **G = Biografía** (texto largo; `||` = salto de línea) y **H = Enlace** (página personal en Canva, LinkedIn…; botón «Mi página»).
- La foto, el correo y la agenda siguen saliendo de la pestaña del equipo. Conviene una foto cuadrada de 800 px o más.

## Tarjetas desde la Hoja Maestra · actualización 38
- La web leía la pestaña «Tarjetas» de una **copia vieja** de la hoja (la unida al Apps Script de `ACEMCAL_API`). Ahora lee la de «ACEMCAL - Hoja Maestra (Web)», publicada como CSV (`config.js` → `ACEMCAL_HOJA_TARJETAS`). La API queda solo de respaldo.
- Los cambios pueden tardar unos 5 minutos en verse (demora de Google).
- `/acemcal-40-aniversario`: página propia de un evento de Canva. Para otro evento, se copia el archivo y se cambian título, enlace e imagen.

## Publicaciones, orden de Actividades y botones · actualización 39
- **Actividades:** Próximas → Nuestros eventos → Calendario → ¿Cómo inscribirme?
- **Página nueva `/publicaciones`:** archivo de Instagram con buscador y filtros por año, comité y tipo (`publicaciones.js`, `publicaciones.css`). Se llena **solo** desde la pestaña «Publicaciones IG»: Fecha | Enlace | Imagen | Texto | Comité | Tipo | Activo. La pestaña «Instagram» es aparte y alimenta el celular de la portada. Solo salen las filas con Activo = Sí. Sin imagen, la tarjeta usa el color del comité. Los filtros aparecen solo cuando hay más de una opción.
- La portada muestra las 9 más recientes de la pestaña «Instagram» y enlaza al archivo.
- **Tamaño de las publicaciones: 1080 × 1350 px.** Con esa medida se ven completas en la portada y en `/publicaciones`; las de otra medida salen enteras, con borde azul.

## Publicaciones con Canva y color de los botones · actualización 41
- **Botones de sección (subnav):** azul = la página donde estás; blanco = las demás.
- **Publicaciones IG → columna Enlace:** además de Instagram, admite el **enlace público de Canva** (Compartir → Enlace público → `…/view` o `…/watch`). La tarjeta muestra la portada que entrega Canva y, al tocarla, se abre el diseño completo; no se suben imágenes. Debe ser la dirección completa `canva.com/design/…`; los cortos `canva.link/…` no se pueden insertar.
- Un enlace de **edición** (`…/edit`) no se muestra nunca, para que nadie llegue al original.
- Si la fila tiene Imagen, se usa la imagen.

## Material de enseñanza en Instrúyete · actualización 42
- En «Publicaciones IG», las filas con **Tipo = Enseñanza** salen en **Instrúyete → Biblioteca** y no en `/publicaciones`. El «Próximamente» de esa sección se quita solo cuando hay al menos una fila activa.

## Estilo limpio · actualización 43
- **Colores:** azul marino y blanco como base, celeste de acento. El verde queda para «Dona» y los colores de comité solo identifican comités.
- **Íconos:** `iconos.js` cambia cada emoji (también los del Sheets) por un ícono de línea del mismo juego. Se sigue escribiendo el emoji como siempre; la lista está en `MAPA`.
- **Portada:** el recap muestra solo el resumen; el detalle por meses sigue en Actividades. Las tarjetas de «¿Qué quieres hacer hoy?» llevan foto (se cambia en `styles.css`, bloque «Actualización 43»).
- **Para volver al estilo anterior:** borrar el bloque «Actualización 43» al final de `styles.css`.

## Pie de página completo y toques de color · actualización 44
- **Pie:** se arma una sola vez en `menu.js` (lista `COLUMNAS`) y sale en todas las páginas. El dibujo es propio (ver actualización 45).
- **Color:** celeste, verde y amarillo de la marca en pequeños detalles (iconos, cifras, fechas). Están al final de `styles.css`, en «Toques de color de la marca».

## Todo en su lugar · actualización 45
- Encabezados centrados en todas las páginas, espacio entre líneas y textos, y últimas filas de tarjetas al centro.
- **Dibujo del pie:** paisaje propio de Manizales (nevado, catedral, cafetales y cable aéreo). No se usa la gráfica de las asambleas de IFMSA, que es propia de cada evento.

## Ilustración del pie · actualización 46
- `imagenes/pie-manizales.jpg` (724 × 965 px). Se le quitaron los adornos que repetían la gráfica de la asamblea de IFMSA en Kazajistán.

## Ilustración dorada del pie · actualización 47
- `imagenes/pie-manizales-oro.jpg` (690 × 920 px), con el fondo igualado al azul de la web. La anterior sigue en `imagenes/pie-manizales.jpg`.

## Marco de café y descripción · actualización 48
- `imagenes/pie-manizales-cafe.jpg` (690 × 930 px), con marco de rombos, granos y flores de café. La descripción se cambia en `menu.js` (`PIE_DIBUJO`).
