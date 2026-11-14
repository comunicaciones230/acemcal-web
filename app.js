:root {
  --marino: #06064F;
  --cielo: #4BB9E8;
  --lima: #99CC0B;
  --sol: #F4D03A;
  --blanco: #FFFFFF;
  --bruma: #EEF7FC;
  --texto: #1B1B3A;
  --suave: #545578;
  --borde: #E3EAF2;
  --sombra: 0 5px 18px rgba(6, 6, 79, 0.07);
  --sombra-hover: 0 10px 25px rgba(6, 6, 79, 0.12);
  --radio: 12px;
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  font-family: "Public Sans", system-ui, sans-serif;
  font-size: 1.05rem;
  line-height: 1.65;
  color: var(--texto);
  background: var(--blanco);
  overflow-wrap: break-word;
}

h1, h2, h3 {
  font-family: "Poppins", system-ui, sans-serif;
  line-height: 1.2;
  margin: 0;
  color: var(--marino);
}

h4 {
  font-family: "Poppins", system-ui, sans-serif;
  color: var(--marino);
  line-height: 1.3;
}

a {
  color: inherit;
}

a:focus-visible,
button:focus-visible,
.boton:focus-visible {
  outline: 3px solid var(--cielo);
  outline-offset: 3px;
}

img {
  max-width: 100%;
}

.envoltura {
  width: min(1040px, 100% - 2.5rem);
  margin-inline: auto;
}

/* ========================================
   ENCABEZADO Y NAVEGACIÓN
======================================== */

header.barra {
  padding: 1rem 0;
  border-bottom: 1px solid #E3E6F0;
  background: var(--blanco);
}

.barra .envoltura {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.marca {
  display: flex;
  align-items: center;
  gap: .7rem;
  text-decoration: none;
  font-family: "Poppins", sans-serif;
  font-weight: 700;
  font-size: 1.3rem;
  color: var(--marino);
  flex-shrink: 0;
}

.marca img {
  width: 44px;
  height: 44px;
  object-fit: contain;
}

nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .3rem 1.2rem;
}

nav a {
  text-decoration: none;
  color: var(--suave);
  font-weight: 500;
  font-size: .98rem;
  transition: color .2s ease;
}

nav a:hover,
nav a[aria-current="page"] {
  color: var(--marino);
  text-decoration: underline;
  text-decoration-color: var(--cielo);
  text-decoration-thickness: 3px;
  text-underline-offset: 6px;
}

/* ========================================
   PORTADA PRINCIPAL
======================================== */

.portada {
  padding: clamp(2.5rem, 7vw, 5rem) 0 0;
}

.portada .envoltura {
  display: grid;
  grid-template-columns: 1.2fr .8fr;
  gap: 2rem;
  align-items: center;
}

.portada h1 {
  font-size: clamp(2.2rem, 5.6vw, 3.8rem);
  font-weight: 700;
  max-width: 14ch;
}

.portada p {
  max-width: 46ch;
  margin: 1.3rem 0 0;
  color: var(--suave);
  font-size: 1.15rem;
}

.portada img {
  width: 100%;
  max-width: 380px;
  justify-self: center;
  height: auto;
  object-fit: contain;
}

/* ========================================
   BOTONES
======================================== */

.boton {
  display: inline-block;
  margin: 1.8rem 1rem 0 0;
  padding: .85rem 1.6rem;
  background: var(--marino);
  color: #fff;
  text-decoration: none;
  font-weight: 500;
  border-radius: 6px;
  transition: background .2s ease, transform .2s ease;
}

.boton:hover {
  background: #12127A;
  transform: translateY(-2px);
}

.boton.claro {
  background: transparent;
  color: var(--marino);
  box-shadow: inset 0 0 0 2px var(--marino);
}

.boton.claro:hover {
  background: var(--bruma);
}

/* ========================================
   LÍNEA ELECTROCARDIOGRÁFICA
======================================== */

.pulso {
  display: block;
  width: 100%;
  height: 90px;
  margin-top: 2.5rem;
}

.pulso path {
  fill: none;
  stroke: url(#colores);
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1800;
  stroke-dashoffset: 1800;
  animation: trazo 3.2s ease-out .3s forwards;
}

@keyframes trazo {
  to {
    stroke-dashoffset: 0;
  }
}

/* ========================================
   TÍTULOS Y SECCIONES
======================================== */

.titulo-pagina {
  padding: clamp(2.5rem, 6vw, 4rem) 0 1.5rem;
  border-bottom: 6px solid var(--cielo);
}

.titulo-pagina h1 {
  font-size: clamp(2rem, 5vw, 3rem);
}

.titulo-pagina p {
  margin: .8rem 0 0;
  color: var(--suave);
  max-width: 56ch;
}

section {
  padding: clamp(2.5rem, 6vw, 4.5rem) 0;
}

section.fondo {
  background: var(--bruma);
}

h2 {
  font-size: clamp(1.5rem, 3.6vw, 2rem);
  margin-bottom: 1.2rem;
}

.texto {
  max-width: 62ch;
}

.texto p {
  margin: 0 0 1rem;
}

.lema {
  font-family: "Poppins", sans-serif;
  font-weight: 600;
  font-size: clamp(1.4rem, 3.5vw, 2rem);
  color: var(--marino);
  border-left: 8px solid var(--lima);
  padding: .4rem 0 .4rem 1.1rem;
  margin: 2rem 0 0;
}

/* ========================================
   TARJETAS: LO QUE HACEMOS
======================================== */

dl.acciones {
  margin: 2rem 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem;
  align-items: stretch;
}

dl.acciones > div {
  min-width: 0;
  min-height: 190px;
  padding: 1.8rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  background: var(--blanco);
  border: 1px solid var(--borde);
  border-top: 5px solid var(--cielo);
  border-radius: var(--radio);
  box-shadow: var(--sombra);
  transition: transform .2s ease, box-shadow .2s ease;
}

dl.acciones > div:nth-child(2) {
  border-top-color: var(--lima);
}

dl.acciones > div:nth-child(3) {
  border-top-color: var(--sol);
}

dl.acciones > div:nth-child(4) {
  border-top-color: var(--cielo);
}

dl.acciones > div:hover {
  transform: translateY(-4px);
  box-shadow: var(--sombra-hover);
}

dl.acciones dt {
  width: 100%;
  margin: 0 0 .8rem;
  font-family: "Poppins", sans-serif;
  font-weight: 600;
  font-size: 1.15rem;
  line-height: 1.35;
  color: var(--marino);
  text-align: left;
}

dl.acciones dd {
  width: 100%;
  margin: 0;
  color: var(--suave);
  font-size: .98rem;
  line-height: 1.6;
  text-align: left;
}

dl.acciones dd a {
  display: inline-block;
  margin-top: .5rem;
  color: var(--marino);
  font-weight: 600;
  text-underline-offset: 4px;
  text-decoration-color: var(--lima);
}

/* ========================================
   BLOQUES DE CONTENIDO
======================================== */

.bloque {
  margin-bottom: 2.6rem;
  max-width: 66ch;
}

.bloque:last-child {
  margin-bottom: 0;
}

.bloque h2 {
  margin-bottom: .6rem;
}

.bloque p {
  margin: 0 0 .8rem;
  color: var(--texto);
}

.bloque ul {
  margin: .4rem 0 0;
  padding-left: 1.2rem;
}

.bloque li {
  margin-bottom: .5rem;
}

.bloque.cielo h2 {
  border-left: 6px solid var(--cielo);
  padding-left: .8rem;
}

.bloque.lima h2 {
  border-left: 6px solid var(--lima);
  padding-left: .8rem;
}

.bloque.sol h2 {
  border-left: 6px solid var(--sol);
  padding-left: .8rem;
}

/* ========================================
   TABLAS
======================================== */

.tabla-caja {
  width: 100%;
  overflow-x: auto;
  border-radius: 8px;
}

table {
  border-collapse: collapse;
  width: 100%;
  min-width: 520px;
}

th,
td {
  text-align: left;
  padding: .8rem 1rem;
  border-bottom: 1px solid #D5DCEA;
}

th {
  background: var(--marino);
  color: #fff;
  font-family: "Poppins", sans-serif;
  font-weight: 600;
  font-size: .95rem;
}

/* ========================================
   DATOS Y CONTACTO
======================================== */

.datos {
  margin: 0;
  display: grid;
  gap: 1.4rem 3rem;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
}

.datos dt {
  font-family: "Poppins", sans-serif;
  font-weight: 600;
  color: var(--marino);
  margin-bottom: .25rem;
}

.datos dd {
  margin: 0;
  color: var(--texto);
}

.datos a {
  font-weight: 500;
  color: var(--marino);
  text-underline-offset: 4px;
  text-decoration-color: var(--lima);
  text-decoration-thickness: 3px;
}

/* ========================================
   PIE DE PÁGINA
======================================== */

footer {
  background: var(--marino);
  color: #CFD3EE;
  padding: 2rem 0 1.4rem;
  font-size: .95rem;
  border-top: 6px solid var(--cielo);
}

footer p {
  margin: 0 0 .8rem;
}

footer .franja {
  display: flex;
  width: 100%;
  height: 4px;
}

footer .franja span {
  flex: 1;
}

/* ========================================
   GALERÍA DE ACTIVIDADES
======================================== */

.galeria {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 1.4rem;
  align-items: start; /* cada tarjeta mide lo suyo: al abrir una, las vecinas no se estiran */
}

.galeria > .texto {
  grid-column: 1 / -1;
}

.tarjeta-actividad {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-self: start;
  text-align: center;
  background: #fff;
  border: 1px solid #DCE5EF;
  border-top: 5px solid var(--cielo);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: var(--sombra);
  transition: transform .2s ease, box-shadow .2s ease;
}

.tarjeta-actividad:hover {
  transform: translateY(-3px);
  box-shadow: var(--sombra-hover);
}

.tarjeta-actividad:nth-child(3n+2) {
  border-top-color: var(--lima);
}

.tarjeta-actividad:nth-child(3n+3) {
  border-top-color: var(--sol);
}

.tarjeta-actividad img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  background: var(--bruma);
}

.tarjeta-actividad figcaption {
  padding: 1rem 1.1rem 1.2rem;
}

.tarjeta-actividad h4 {
  font-size: 1.1rem;
  margin: 0 0 .3rem;
}

.tarjeta-actividad .meta {
  margin: 0 0 .6rem;
  color: var(--suave);
  font-size: .9rem;
}

.tarjeta-actividad .desc {
  margin: 0;
  white-space: pre-line;
}

.grupo-titulo {
  font-family: "Poppins", sans-serif;
  font-size: 1.3rem;
  margin: 2.2rem 0 1rem;
  color: var(--marino);
  border-left: 6px solid var(--lima);
  padding-left: .8rem;
}

.grupo-titulo:first-child {
  margin-top: 0;
}

/* ========================================
   ELEMENTOS DESPLEGABLES
   Compatibilidad visual con details/summary
======================================== */

details {
  width: 100%;
  min-width: 0;
}

details summary {
  cursor: pointer;
  list-style: none;
}

details summary::-webkit-details-marker {
  display: none;
}

details[open] {
  min-width: 0;
}

details > *:not(summary) {
  max-width: 100%;
}

/* ========================================
   RESPONSIVE: TABLETAS
======================================== */

@media (max-width: 760px) {
  .barra .envoltura {
    justify-content: center;
  }

  nav {
    justify-content: center;
  }

  .portada .envoltura {
    grid-template-columns: 1fr;
  }

  .portada img {
    max-width: 260px;
    order: -1;
  }

  dl.acciones {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  dl.acciones > div {
    padding: 1.3rem;
    min-height: 180px;
  }
}

/* ========================================
   RESPONSIVE: CELULARES
======================================== */

@media (max-width: 520px) {
  body {
    font-size: 1rem;
  }

  .envoltura {
    width: min(100% - 2rem, 1040px);
  }

  .barra .envoltura {
    flex-direction: column;
    align-items: center;
  }

  nav {
    width: 100%;
    justify-content: center;
    gap: .5rem 1rem;
  }

  nav a {
    font-size: .9rem;
  }

  .portada {
    padding-top: 2rem;
  }

  .portada h1 {
    font-size: clamp(2rem, 9vw, 2.8rem);
  }

  .portada p {
    font-size: 1.05rem;
  }

  .boton {
    margin-right: .4rem;
    padding: .75rem 1rem;
  }

  .pulso {
    height: 65px;
    margin-top: 2rem;
  }

  dl.acciones {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  dl.acciones > div {
    min-height: 150px;
    padding: 1.4rem;
  }

  .galeria {
    grid-template-columns: 1fr;
  }

  .datos {
    grid-template-columns: 1fr;
  }

  th,
  td {
    padding: .65rem .8rem;
  }
}

/* ========================================
   ACCESIBILIDAD Y MOVIMIENTO
======================================== */

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  .pulso path {
    animation: none;
    stroke-dashoffset: 0;
  }

  dl.acciones > div,
  .tarjeta-actividad,
  .boton {
    transition: none;
  }
}
