# Contratos de los widgets

Qué recibe cada widget, qué opciones acepta y cómo se comporta. Para ver todos funcionando (también con datos vacíos, de un elemento y de 40) abre `muestrario.html`.

## Niveles

| Nivel | Widgets | Qué se promete |
|---|---|---|
| **A · Núcleo** | `kpi`, `barras`, `tendencia` (alias `lineas`), `tabla`, `calor`, `divergente`, `anillos`, `cuadricula`, `filtros`, `cabecera` | Se adaptan **solo con configuración**: textos, nombres de filtro, formato, datos opcionales, estado vacío y filtro por clic. Están en `widgets/`. |
| **B · Ejemplos** | `resumen`, `riego`, `lista`, `dispersion` | Ejemplos de dominio (agricultura). No se promete que se adapten; cópialos y cámbialos. Están en `widgets/ejemplos/`. |
| **C · Propios** | los tuyos | Los escribes en `widgets/propios/` a partir de `widgets/_plantilla.js`, **sin editar** los de los niveles A y B. |

## Reglas comunes (nivel A)

- Un widget **nunca lanza** con datos vacíos (`items: []`, `valores: []`…): muestra «Sin datos» (`textos.sinDatos`).
- Los campos que no son esenciales son **opcionales**.
- **Sin filtros por defecto.** Un widget solo lee o escribe un filtro si se le da su nombre (`filtro`, `claves`…). Si no, no filtra.
- **Filtrar con clic:** con `filtro: 'nombre'`, el elemento clicado fija ese filtro; un segundo clic lo quita (`''` = sin filtro). `alternar: false` desactiva el segundo clic. El elegido recibe la clase `fsel` y el contenedor `hay-sel` (el resto se atenúa). El valor del filtro es `clave` del elemento o, si no hay, su nombre.
- **Textos:** todo texto visible (también `aria-label`, `title`, `placeholder`) sale de `DASH.t(clave)`. Se cambia por widget con `textos: { clave: '…' }` o para todo el tablero con `DASH.config.textos`. Las claves están en `DASH.textos` (`nucleo.js`) y admiten `{variables}`.
- **Números:** `DASH.config.locale` (por defecto `es-MX`) y `decimales` en los widgets que lo admiten. Lo que no es número se muestra «–».

## Colores de categorías y series
Para distinguir categorías o series usa los tokens del tema, no colores fijos: `var(--acento)`, `var(--c2)`, `var(--c3)`, `var(--c4)`, `var(--c5)`, `var(--c6)` (los seis se distinguen entre sí en cada tema). Así cambian solos con el tema y con el panel Personalizar. `--ambar` (nivel medio) y `--neg` (nivel bajo) son colores con significado: no los uses como categorías.

## Entrada de `config.widgets`

| Campo | Para qué |
|---|---|
| `id` | nombre único |
| `tipo` | el widget (`DASH.widgets[tipo]`) |
| `zona` | nombre de una zona de `config.zonas` |
| `fuente` | función de `DASH.datos` que entrega los datos |
| `usa` | filtros que, al cambiar, vuelven a pintar el widget (sin `usa` se repinta con cualquier filtro) |
| `sinVidrio` | `true` = sin tarjeta de vidrio |
| `titulo`, `subtitulo`, `textos` | opcionales; el resto de campos son las opciones de cada widget |

## `config.zonas`, `config.columnas`, `config.puntos`

```js
columnas: 12,                       // número de columnas, o un CSS: 'minmax(0,1fr) minmax(0,1.5fr) minmax(300px,1fr)'
puntos: { medio: 1180, chico: 720 },// anchos (px) de las pantallas mediana y pequeña
zonas: {
  cabecera:     { arriba: true },                      // encima de la cuadrícula, a todo el ancho
  kpis:         { col: '1 / -1', fila: 1 },            // grid-column / grid-row
  lateral:      { col: '9 / 13', fila: '2 / 4' },
  cosecha:      { col: '1 / 6',  fila: 3, medio: 'mitad' }, // en pantalla mediana ocupa media fila
  personalizar: { flotante: true }                     // fuera del flujo (la coloca el CSS del widget)
}
```
`DASH.montar` crea los contenedores `.z-<nombre>` si la página no los trae, escribe las reglas en `<style id="dash-zonas">` y marca con `zona-multi` las zonas que tienen más de un widget (en pantalla mediana se reparten en dos columnas; el último crece). Añadir una zona no deja huecos: la fila nueva se ocupa sola.

**Pantalla mediana** (≤ `puntos.medio`): cada zona a todo el ancho, salvo las que tienen `medio: 'mitad'`. **Pequeña** (≤ `puntos.chico`): una sola columna.

---

# Nivel A

## `kpi` · tarjetas con número animado
- **Datos:** `{ items: [{ etiqueta, valor, dec?, prefijo?, unidad?, delta?, invertir?, sub?, icono?, serie?[] }] }`
- **Opcional:** `delta` (sin él no hay variación), `serie` (con menos de 2 puntos no hay mini-línea), `icono`, `sub`.
- **Zona sugerida:** a todo el ancho, `sinVidrio: true`.
- **Vacío:** `items: []` → «Sin datos». **Filtros:** no filtra.
```json
{ "items": [{ "etiqueta": "Ventas", "valor": 1280, "unidad": "u" }] }
```

## `barras` · columnas
- **Datos:** `{ etiquetas[], valores[], unidad?, subtitulo?, titulos?[], claves?[] }` — `titulos` = nombre completo para tooltip y aria; `claves` = valor del filtro por columna (por defecto la etiqueta).
- **Config:** `titulo`, `decimales?` (0 si los valores son enteros, si no 2), `textos?`,
  `claves: { periodo?, metrica?, orden? }` — nombre del filtro de cada control; **un control sin clave no se dibuja**,
  `periodos: [3, 6, 12]` (con `claves.periodo`), `metricas: [[id, etiqueta]]` (con `claves.metrica`), `filtro?` (clic en una columna).
- **Textos:** `periodoItem` (por defecto `{n}`; p. ej. `'Próximos {n} meses'`), `periodo`, `ajustes`, `metrica`, `orden`, `cronologico`, `mayorMenor`.
- **Vacío:** `valores: []` → «Sin datos».
```json
{ "etiquetas": ["Ene", "Feb"], "valores": [12, 18], "unidad": "u" }
```

## `tendencia` · líneas
- **Datos:** `{ subtitulo?, unidad?, etiquetas[], titulos?[], claves?[], series: [{ nombre, valores[], color, discontinua?, area? }] }` — `etiquetas[i] = ''` = sin marca en el eje.
- **Config:** `titulo`, `decimales?` (1), `curva: 'auto' | 'suave' | 'recta'` (auto: **recta con marcadores si hay 6 puntos o menos** —una curva suave con pocos puntos inventa trayectorias—, suave si no), `filtro?` (clic en un punto).
- **Interacción:** cursor con tooltip; la leyenda enciende y apaga series; con `filtro`, un clic en un punto lo elige (línea punteada y marcadores resaltados; pon el filtro en `usa`). El widget también se registra como `lineas`.
- **Vacío:** `series: []` → «Sin datos».

## `tabla` · filas con barras de progreso, ordenable
- **Datos:** `{ columnas: [{ id, titulo, tipo: 'id'|'texto'|'barra', ancho? }], filas: [{ …una clave por columna… }] }` — en una columna `barra` el valor es 0–100 o `null` (muestra `textos.sinValor`). `ancho`: `'33%'` o píxeles.
- **Config:** `titulo`, `subtitulo?`, `umbrales: [medio, alto]` (`[60, 80]`), `vacio?`, `filtro?` + `clave?` (por defecto la misma): clic en una fila fija `fila[clave]`.
- **Vacío:** `filas: []` → «Sin datos».

## `calor` · mapa de calor
- **Datos:** `{ subtitulo?, unidad?, nombreValor?, filas[], columnas[], valores[][], max?, titulosFilas?[], titulosColumnas?[], clavesFilas?[], clavesColumnas?[] }`
- **Config:** `titulo`, `decimales?` (1), `cadaEtiqueta?`, `anchoEtiqueta?` (46 px), `escala?: [color, color, …]` (2 a 4 colores CSS, de menor a mayor; una gama = 2 colores; por defecto transparente → `--c2` → `--c-alto`), `filtro?` (fila) y `filtroColumna?` (columna): clic en una celda.
- Se reconstruye si cambian las dimensiones **o los nombres**.
- **Vacío:** sin filas o sin columnas → «Sin datos».

## `divergente` · barras desde un eje central
- **Datos (dos modos por fila):** `{ nombre, valor }` (negativo a la izquierda, positivo a la derecha) o `{ nombre, izq, der }` (barras enfrentadas, cada lado con su cifra). `{ subtitulo?, unidad?, items: [...], clave? }`.
- **Config:** `titulo`, `decimales?` (1), `etiquetas?: { izq|neg, der|pos }` (leyenda), `colores?: { izq, der }`, `filtro?`.
- **Vacío:** `items: []` → «Sin datos».

## `anillos` · arcos concéntricos
- **Datos:** `{ total?, unidadTotal?, items: [{ nombre, pct, color, clave? }] }` — cualquier número de elementos: los radios se calculan.
- **Config:** `titulo`, `subtitulo?`, `filtro?` (clic en la leyenda).
- **Vacío:** `items: []` → «Sin datos».

## `cuadricula` · matriz de cuadros (10 × 10)
- **Datos:** `{ subtitulo?, items: [{ nombre, valor | pct, color?, clave? }] }` — `valor` es la parte de cada categoría; no hace falta que sumen 100.
- **Reparto:** por el **método del resto mayor**: los cuadros suman siempre `lado²` (100) aunque haya decimales. La utilidad `DASH.repartir(partes, total)` queda pública.
- **Config:** `titulo`, `lado?` (10), `decimales?` (0), `colores?` (para los items sin color), `filtro?` (clic en un cuadro o en la leyenda; segundo clic lo quita).
- **Vacío:** `items: []` o todo en cero → «Sin datos».

## `filtros` · selectores, chips y «Limpiar filtros»
- **Datos:** ninguno (lee y escribe `DASH.estado`); opcionalmente la función de datos puede devolver `{ controles: [...] }` para opciones dinámicas.
- **Config:** `controles: [{ filtro, etiqueta, opciones?: [[valor, nombre]] }]` — con `opciones` se dibuja un selector (si no traen la opción `''` se añade «Todos»); sin `opciones` solo aporta el chip y el «limpiar» (útil para un filtro que fijan otros widgets al hacer clic). `chips: true` (por defecto) y `limpiar: true` (por defecto) se pueden apagar. Pon los filtros de `controles` en `usa`.
- **Textos:** `limpiarFiltros`, `todos`, `quitarFiltro` (`'Quitar filtro {nombre}'`).
- **Zona sugerida:** `{ arriba: true }` o a todo el ancho de la cuadrícula, con `sinVidrio: true`.

## `cabecera` · barra superior
- **Config (todo opcional):** `titulo`, `punto: true`, `logo: 'url'` o `icono: 'nombre de DASH.ic'`, `alt`, `buscador: { filtro, placeholder? }`, `campana: true`, `usuario: { ini, nombre, rol? }`, `selector: { filtro, etiqueta, opciones: [[id, nombre]] }`.
- Sin `buscador`, `campana` ni `usuario` no se dibujan. El selector de tema aparece si `config.temas` existe.
- **Zona:** `{ arriba: true }`, `sinVidrio: true`. Sin datos (no usa `fuente`).

---

# Nivel B (ejemplos de dominio)
`resumen` (4 tarjetas: área, palos, línea, medidor), `riego` (plan con segmentos), `lista` (avisos con «Ver todo») y `dispersion` (nube de puntos con grupos). Su forma de datos está en el encabezado de cada archivo de `widgets/ejemplos/`. `dispersion` usa por defecto el filtro `campo`; los demás conservan textos de dominio agrícola. Se entregan como punto de partida.

---

# Nivel C · widgets propios

1. Copia `widgets/_plantilla.js` a `widgets/propios/<nombre>.js` (en tu proyecto) y cambia el tipo registrado.
2. Cárgalo con un `<script>` después de `nucleo.js` y antes de `config.js`; regístralo en `config.js` como cualquier widget.
3. **Contrato:** `DASH.widgets.<tipo> = { montar(el, cfg, ctx) { …; return { actualizar(datos, primera) { … } } } }`
   - `el` contenedor ya con clases `w w-<tipo> vidrio`; `cfg` la entrada de `config.widgets`.
   - `ctx = { estado, set(k, v), cfg, grande, ampliar(), cerrar, datos() }`. `grande` es `true` en la vista ampliada (el mismo `montar` se vuelve a llamar con otro contenedor).
   - `actualizar` se llama al iniciar y cuando cambia un filtro de `cfg.usa`. Los datos pueden ser una Promesa; si llegan respuestas desordenadas solo cuenta la última.
4. **Utilidades públicas** (estables; no copies su código): `DASH.h` (crear elemento), `DASH.esc` (escapar HTML), `DASH.fmt` (número con locale), `DASH.t` (texto), `DASH.vacio` (estado vacío), `DASH.alternar` (filtro con segundo clic), `DASH.escala` (eje «bonito»), `DASH.medir` (observar tamaño), `DASH.svg`, `DASH.suave`, `DASH.trazar`, `DASH.revelar`, `DASH.ic` (iconos), `DASH.animarNumero`, `DASH.desplegable`, `DASH.ampliar`, `DASH.on`, `DASH.set`, `DASH.estado`.
5. Tus clases CSS llevan el prefijo `dsh-` (o uno tuyo) para no chocar con las del tema (ver `CLASES.md`). Nunca edites los widgets del catálogo: si necesitas algo distinto, es un widget propio.
