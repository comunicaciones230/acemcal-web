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
Fechas válidas: `17/11/2026`, `2026-11-17` o `17 de noviembre de 2026`. Colores por comité: se editan al inicio de `calendario.js` (o escribe un color `#RRGGBB` en la columna Color).
## Menú
Para agregar páginas o submenús, edita SOLO la lista `MENU` al inicio de `menu.js`.
## Imágenes de los títulos
Pestaña «Tarjetas» del Sheets: Pagina = nombre de la página (actividades, cronograma, comites…), Seccion = `Fondo`, Imagen = archivo o enlace de Drive.
