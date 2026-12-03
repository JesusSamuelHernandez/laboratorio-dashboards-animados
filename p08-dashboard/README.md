# P08 · Dashboard «glass» reutilizable

Se abre con **doble clic** en `index.html` (necesita internet solo para GSAP y la fuente Inter).
`ventas.html` es un segundo panel con otro tema y otros datos, hecho con **los mismos widgets**: prueba de que se puede reutilizar.

## Qué archivo toca qué
| Archivo | Qué decide | ¿Se cambia para otro proyecto? |
|---|---|---|
| `config.js` | Qué widgets hay, **en qué zona va cada uno** (`zonas`), títulos, filtros iniciales, textos | **Sí** |
| `datos-demo.js` | De dónde salen los datos | **Sí** (o un adaptador a tu API) |
| `tema.css` (`:root`) | Colores, radios, desenfoque | Solo las variables si quieres otro color |
| `widgets/*.js` | Los widgets del catálogo (nivel A: se adaptan por configuración) | No |
| `widgets/filtros.js`, `widgets/cuadricula.js` | Widgets del catálogo que la demo no usa (selectores y chips de filtros; matriz de 10 × 10). Se cargan con su `<script>` cuando los necesites; míralos en `muestrario.html` | No |
| `widgets/ejemplos/` | Widgets de dominio de ejemplo (nivel B): `resumen`, `riego`, `lista`, `dispersion` | Cópialos y cámbialos |
| `widgets/_plantilla.js` | Punto de partida para escribir un widget propio (nivel C) | Cópiala |
| `CONTRATOS.md`, `INTEGRACION.md`, `CLASES.md`, `CAMBIOS.md`, `VERSION`, `manifiesto.json` | Qué acepta cada widget, cómo conectar tus datos, clases reservadas, cambios, versión y orden de carga | No (léelos) |
| `muestrario.html` | Todos los widgets con datos de ejemplo, vacíos, de 1 y de 40 elementos | No |
| `fuentes.js` | Copia del código para el botón «Descargar ZIP» con doble clic (se genera con `node generar-fuentes.mjs`) | No |
| `nucleo.js` | Estado de filtros, montaje, animaciones | No |

Documentación: **`CONTRATOS.md`** (qué datos y opciones tiene cada widget, zonas y cómo escribir un widget propio) e **`INTEGRACION.md`** (el patrón de datos con `DASH.filtrar` y `DASH.contar`).

## Montar un panel nuevo en 3 pasos
1. **Copia `ventas.html`** (es la plantilla más corta). Deja solo los `<script>` de los widgets que uses; el HTML solo lleva `<div class="app"></div>`: las zonas las crea `DASH.montar` a partir de `config.zonas`.
2. **Escribe tu `config.js`** (mira `ventas-config.js`): `zonas` (dónde va cada cosa), y una entrada por widget con `tipo`, `zona`, `fuente` y `usa` (los filtros que lo repintan). Cambia el color con `tema: { acento, a1…a4, 'acento-glow' }`.
3. **Escribe tus datos** (mira `ventas-datos.js` o `adaptador-ejemplo.js`): una función por `fuente` que reciba el estado de los filtros y devuelva la forma que pide su widget. Puede devolver una Promesa.

## Widgets y la forma de sus datos
| `tipo` | Para qué | Datos |
|---|---|---|
| `barras` | Columnas; periodo, métrica y orden son opcionales (`claves:{periodo,metrica,orden}`); `filtro` para filtrar con clic | `{ etiquetas[], valores[], unidad?, subtitulo?, titulos?[], claves?[] }` |
| `anillos` | Arcos concéntricos + leyenda (cualquier número de elementos); `filtro` opcional | `{ total?, unidadTotal?, items:[{nombre, pct, color, clave?}] }` |
| `resumen` | 4 tarjetas: `area`, `palos`, `linea`, `medidor` | `{ area:{valor,unidad,badge,serie[]}, palos:{valor,max,badge,serie[]}, linea:{…}, medidor:{valor,etiqueta} }` |
| `riego` | Plan con segmentos (progreso por tramos) | `{ plan, titulo, agronomo:{ini,nombre}, total, reg }` |
| `lista` | Lista de avisos/mensajes | `[{ ini, titulo, texto, hace, tono }]` |
| `kpi` | Fila de tarjetas con número animado; variación, icono y mini-línea opcionales | `{ items:[{ etiqueta, valor, dec?, prefijo?, unidad?, delta?, invertir?, sub?, icono?, serie?[] }] }` |
| `tendencia` | Línea grande, varias series, tooltip y leyenda; `curva:'auto'/'suave'/'recta'` (con pocos puntos, recta y marcadores); `filtro` opcional | `{ subtitulo?, unidad?, etiquetas[], titulos?[], claves?[], series:[{ nombre, valores[], color, discontinua? }] }` |
| `tabla` | Filas con barras de progreso, ordenable; `filtro` + `clave` opcionales; ancho por columna | `{ columnas:[{id,titulo,tipo:'id'/'texto'/'barra',ancho?}], filas:[{…}] }` (barra: 0-100 o null) |
| `divergente` | Barras desde un eje central: valor con signo, o dos valores enfrentados (`izq`/`der`); `filtro` opcional | `{ subtitulo?, unidad?, items:[{ nombre, valor }  o  { nombre, izq, der }, clave? ] }` |
| `dispersion` | Nube de puntos con tamaño, grupos y línea de tendencia | `{ ejeX, ejeY, grupos:[{id,nombre,color}], puntos:[{ nombre, x, y, r, grupo, campo? }] }` |
| `calor` | Mapa de calor filas × columnas; escala de color configurable; clic por celda con `filtro` / `filtroColumna` | `{ subtitulo?, unidad?, filas[], columnas[], valores[][], titulosFilas?[], titulosColumnas?[] }` |
| `cabecera` | Marca (`titulo`, `logo`/`icono`), y opcionales: `buscador`, `campana`, `usuario`, `selector:{filtro,opciones}` | solo config |

## Textos, formato y estados vacíos
- Todo texto visible (también `aria-label`, `title` y `placeholder`) sale de `DASH.t(clave)`, en **español por defecto**. Se sustituye por widget (`textos:{…}`) o para todo el tablero (`DASH.config.textos`); admite `{variables}`. Las claves están en `DASH.textos` (`nucleo.js`). La demo las deja en inglés desde `config.js` para conservar su aspecto original.
- Números: `DASH.config.locale` (por defecto `es-MX`); `decimales` en los widgets que lo admiten. Un valor que no es número se muestra «–».
- Ningún widget lanza con datos vacíos: con `items:[]`, `valores:[]`, etc. muestran «Sin datos» (`textos.sinDatos`).
- Los widgets del nivel «núcleo» no tienen claves de filtro por defecto: si no pones `filtro`, no filtran.
- Filtrar con clic: con `filtro:'nombre'` el elemento clicado fija ese filtro y un segundo clic lo quita (`''` = sin filtro; `alternar:false` desactiva el segundo clic). El elemento elegido lleva la clase `fsel` y el resto se atenúa (`hay-sel`). Utilidad: `DASH.alternar(clave, valor)`.

## Filtros (estado compartido)
`DASH.estado` guarda los filtros; `DASH.set('campo', 'F02')` los cambia y repinta solo los widgets cuyo `usa` incluye ese filtro.
Un widget nuevo es un archivo en `widgets/` que registra `DASH.widgets.miTipo = { montar(el, cfg, ctx) { …; return { actualizar(datos) {…} } } }`.

## Temas de color
Incluidos: **Verde** y **Naranja** (oscuros, con foto), **Azul claro** (claro, degradado), **Grafito** (oscuro, plano y monocromo) y **Niebla** (claro y esmerilado, acento azul marino).
`config.js` declara `temas: [{ id, nombre, color }]` y el selector de la cabecera los muestra. Elegir uno pone `<html data-tema="id">` y lo guarda en el navegador (localStorage).
Cada tema es un bloque `:root[data-tema="id"] { … }` al principio de `tema.css` que solo redefine tokens: acento (`--acento`, `--a1…a4`, `--acento-t` para texto), tinta (`--w`, un triplete r,g,b), vidrio, sombras y fondo (`--foto-fondo`, `--foto-filtro`).
Para crear uno nuevo: copia un bloque, cambia los valores y añade su entrada en `temas`. Los widgets no se tocan. Los colores de series en los datos deben ser tokens (`'var(--acento)'`, `'var(--c2)'`), no hex, para que sigan al tema.

## Panel «Personalizar»
El botón flotante de abajo a la derecha abre un panel (widget `personalizar`, ya incluido en `index.html`) con cuatro secciones plegables. Todo se ve en vivo y se recuerda en el navegador:
- **Color de acento:** muestras, HEX/RGB, selector nativo, tono-saturación-claridad y degradado de las barras.
- **Colores complementarios:** secundario (`--c2`), terciario (`--c3`), cuarto a sexto (`--c4…c6`: la paleta de 6 categorías), barras sin resaltar (`--g1…g4`), nivel medio (`--ambar`) y nivel bajo (`--neg`). «Automático» los recalcula desde el acento.
- **Fondo:** **Foto** (elegir una propia, con tinte, tono, saturación y brillo) o **Degradado** (manchas, lineal o radial, con 3 colores, base y ángulo).
- **Cristal:** opacidad (`--vk`) y desenfoque (`--blur`).

Guardar:
- **Descargar ZIP:** baja `dashboard-<tema>.zip` con todo lo necesario para reproducir el aspecto actual en otro proyecto: `index.html` (con el tema y los ajustes incrustados), `tema.css`, `nucleo.js`, `widgets/`, `config.js`, `datos-demo.js`, el fondo (tu foto propia como archivo, o `fondo.jpg`), una copia local de GSAP (`vendor/`), `personalizacion.css` (solo tus ajustes, para usarlos en otro HTML) y un `LEEME.md` con la guía. El panel no viaja en el paquete. Solo la tipografía Inter se sigue pidiendo a Google Fonts.
- **Copiar CSS:** solo las variables, para pegarlas al final de `tema.css` (la foto propia no se incluye: usa el ZIP).
- **Abierto con doble clic:** el navegador no deja leer los archivos con `fetch`, así que el ZIP se arma desde `fuentes.js`. Ese archivo se genera con `node generar-fuentes.mjs` (vuelve a ejecutarlo después de editar cualquier archivo del dashboard). Servido por http(s), como en GitHub Pages, no hace falta.
- **Tipografía del ZIP:** el selector junto a los botones elige Inter (Google Fonts) o la del sistema (el paquete no pide nada a internet). El export quita lo que inyectan herramientas de desarrollo (Live Server, etc.), y si el fondo es un degradado no referencia `fondo.jpg`. `fuentes.js` se regenera solo en cada `vite build`.
- Cambiar de tema en la cabecera reinicia los ajustes (cada tema trae su paleta).
- El tono de la foto sale de `--f-sep`, `--f-sat`, `--f-hue` y `--f-br`; la foto, de `--foto-img`.

## Notas
- **Vidrio y rendimiento:** `backdrop-filter` es lo más pesado. Si en otro equipo va lento, baja `--blur` en `tema.css`.
- **Reducir movimiento:** se respeta; las animaciones se apagan.
- **Fondo:** `fondo.jpg` es una imagen generada para este proyecto (copas de árbol abstractas, sin derechos de terceros). Para usar tu propia foto, elígela en el panel **Personalizar → Fondo** o reemplaza `fondo.jpg`.
- `grafica.html` es el paso 0: la gráfica estática con las medidas exactas de la captura.
