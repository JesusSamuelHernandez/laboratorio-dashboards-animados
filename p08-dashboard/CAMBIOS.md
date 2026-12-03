# Cambios

Versión actual: ver el archivo `VERSION`. Al actualizar el paquete en otro proyecto, revisa esta lista y reemplaza **solo** los archivos del catálogo (`tema.css`, `nucleo.js`, `widgets/*.js`, `widgets/ejemplos/`); tu `config.js`, tus datos y `widgets/propios/` no se tocan.

## 1.2.0
- **Paleta de 6 colores por tema:** además del acento, `--c2` y `--c3`, cada tema trae `--c4`, `--c5` y `--c6` (distintos entre sí y con buen contraste en ese tema). En el panel Personalizar aparecen como «Cuarto», «Quinto» y «Sexto»: se pueden cambiar a mano o dejar que se calculen desde el acento (botón «Automático»). Se exportan como cualquier otra variable.
- `cuadricula` usa por defecto esos seis colores.

## 1.1.0
- Nuevos widgets del catálogo: **`filtros`** (selectores, chips de filtros activos y «Limpiar filtros») y **`cuadricula`** (matriz 10 × 10 con reparto por resto mayor; utilidad pública `DASH.repartir`). El ZIP los incluye en `widgets/`; para usarlos, añade su `<script>` y declara el widget en `config.js`.
- `tendencia` marca el punto elegido por el filtro y se registra también como `lineas`.
- Textos nuevos: `todos`, `limpiarFiltros`, `quitarFiltro` (ahora con `{nombre}`).

## 1.0.0
Primera versión pensada para adoptarse en otros proyectos.

**Exportación (panel Personalizar → Descargar ZIP)**
- El `index.html` exportado ya no arrastra el script de Live Server ni comentarios inyectados por herramientas de desarrollo.
- Si el fondo es un degradado, `tema.css` no referencia `fondo.jpg`.
- Selector de tipografía (Inter de Google Fonts o la del sistema).
- El paquete incluye ahora `CONTRATOS.md`, `INTEGRACION.md`, `CLASES.md`, `CAMBIOS.md`, `VERSION`, `manifiesto.json`, `muestrario.html` y `widgets/_plantilla.js`.

**Núcleo**
- `DASH.t` / `DASH.textos`: todos los textos visibles en español, sobrescribibles por widget (`cfg.textos`) o para todo el tablero (`DASH.config.textos`).
- `DASH.alternar`, `DASH.vacio`; `DASH.fmt` con `DASH.config.locale` (`es-MX` por defecto).
- `DASH.desplegable` vive ahora en `nucleo.js` (antes dentro de `barras.js`): ningún widget depende de otro.
- Zonas por configuración (`config.zonas`, `config.columnas`, `config.puntos`): `tema.css` ya no lleva posiciones y `DASH.montar` crea los contenedores y las reglas de adaptación, sin `!important`.
- Apilamiento: la tarjeta con un menú abierto se sube sobre las demás (`.w:has(.menu.abierto)`).

**Widgets del catálogo**
- Sin claves de filtro fijas (`campo`, `periodo`, `metrica`, `busqueda`): cada widget recibe el nombre del filtro por configuración y, sin él, no filtra.
- Filtro por clic con segundo clic para quitarlo en `barras`, `anillos`, `calor`, `tabla`, `divergente` y `tendencia`.
- Campos opcionales y estado vacío «Sin datos» en todos.
- `kpi`: sin `delta` ni `serie` no hay etiqueta ni mini-línea. `anillos`: cualquier número de elementos. `calor`: escala de color configurable, títulos largos, clic por celda. `divergente`: modo de dos valores. `tabla`: ancho por columna. `cabecera`: logo/título configurables; buscador, campana y usuario opcionales. `tendencia`: curva recta con pocos puntos.
- Se separaron los widgets de dominio agrícola en `widgets/ejemplos/` (`resumen`, `riego`, `lista`, `dispersion`).
- Se eliminó el widget `mapa`.

**Demo**
- Demo y ejemplo de ventas en español.
