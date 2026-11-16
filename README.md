# acemcal-web

## Equipo y Comités (hojas de Google)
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
## Menú
Para agregar páginas o submenús, edita SOLO la lista `MENU` al inicio de `menu.js`.
## Imágenes de los títulos
Pestaña «Tarjetas» del Sheets: Pagina = nombre de la página (actividades, cronograma, comites…), Seccion = `Fondo`, Imagen = archivo o enlace de Drive.
