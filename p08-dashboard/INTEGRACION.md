# Integrar el tablero con tus datos

El tablero separa **qué se muestra** (`config.js`), **de dónde salen los datos** (tu archivo de datos) y **cómo se ve** (`tema.css`). Para un proyecto nuevo cambias los dos primeros y no tocas el resto.

## Pasos
1. Copia la carpeta del paquete a tu proyecto (o los archivos que necesites). Se abre con doble clic en `index.html`; para consultar una API necesitarás servirlo por http(s).
2. **`config.js`:** pon tus widgets, sus zonas (`config.zonas`), los filtros iniciales (`estado`) y los textos propios (`textos`). Está documentado en `CONTRATOS.md`.
3. **Datos:** reemplaza `datos-demo.js` por tu archivo. Cada widget pide una función `DASH.datos.<fuente>(estado)` que devuelve la forma de datos del widget (o una Promesa).
4. **Widgets que no existan en el catálogo:** escríbelos como widgets propios (`widgets/_plantilla.js`), sin editar los del paquete.
5. **Solo el aspecto** (si ya tienes tu propio tablero): enlaza `tema.css` y después `personalizacion.css`, y pon `<html data-tema="…">`.

## El patrón de datos que funcionó

Un **conjunto de filas** ya agregadas (`DASH.dataset`), y una función de datos por widget que aplica los filtros del estado **excluyendo el eje del propio widget**. Así, al elegir una barra, las demás no desaparecen: solo se resalta la elegida (y los otros widgets sí se recalculan).

```js
// 1) tus filas (de una API, un JSON, un Excel convertido…)
DASH.dataset = [
  { region: 'norte', canal: 'web',   mes: 'Ene', ventas: 120 },
  { region: 'norte', canal: 'tienda', mes: 'Ene', ventas: 80 },
  { region: 'sur',   canal: 'web',   mes: 'Ene', ventas: 60 }
]

// 2) qué filtro del estado corresponde a qué campo de las filas
const REGLAS = { region: 'region', canal: 'canal' }

// 3) una función de datos por widget; cada una excluye SU propio filtro
DASH.datos.porCanal = (estado) => {
  const filas = DASH.filtrar(DASH.dataset, estado, REGLAS, 'canal')   // 'canal' = el eje de este widget
  const por = DASH.contar(filas, 'canal', (f) => f.ventas)             // [['web', 180], ['tienda', 80]]
  return { etiquetas: por.map((x) => x[0]), valores: por.map((x) => x[1]), claves: por.map((x) => x[0]), unidad: 'u' }
}
DASH.datos.porMes = (estado) => { /* igual, excluyendo 'mes' */ }
```

En `config.js` cada widget declara su filtro y los filtros que lo repintan:

```js
{ id: 'canales', tipo: 'barras', zona: 'a', titulo: 'Ventas por canal', fuente: 'porCanal', filtro: 'canal', usa: ['region', 'canal', 'mes'] }
```

- `DASH.filtrar(filas, estado, reglas, excluir)` — filas que cumplen los filtros activos (un filtro `''` no filtra).
- `DASH.contar(filas, campo, valor?)` — suma por categoría, en orden de aparición: `[[valor, suma], …]`.
- Un clic en un elemento fija el filtro (`DASH.alternar`); un segundo clic lo quita. Para limpiar todos los filtros: `DASH.set('canal', '')` para cada uno.

## Datos desde una API
Una función de datos puede devolver una Promesa. Si llegan respuestas desordenadas, el núcleo se queda solo con la última.

```js
DASH.datos.porCanal = (estado) => fetch('/api/ventas?region=' + estado.region).then((r) => r.json())
```

## Textos y formato
- Todo texto visible sale de `DASH.t`. Cámbialo por widget (`textos`) o en general (`DASH.config.textos`).
- Números: `DASH.config.locale` (por defecto `es-MX`) y `decimales` en cada widget.

## Actualizar el paquete
Mira `VERSION` y `CAMBIOS.md`. Reemplaza solo los archivos del catálogo; no edites `widgets/*.js` (si necesitas algo distinto, hazlo como widget propio en `widgets/propios/`). `manifiesto.json` lista el orden de carga de los scripts.
