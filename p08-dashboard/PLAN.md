# P08 · Dashboard «glass» · Plan de implementación

Objetivo: recrear el dashboard de las referencias (`legacy/dashboard_01`) y dejarlo **reutilizable**: para usarlo con los datos de otro proyecto solo se cambian 2 archivos (datos y configuración), no el código de los widgets.

## Reglas de diseño (para que no se complique)
1. **HTML autocontenido, sin Vite ni módulos ES.** Chrome bloquea `type="module"` al abrir con doble clic, así que todo son `<script>` clásicos que cuelgan de un solo objeto global `DASH`.
2. **Los datos nunca se escriben dentro de un widget.** Un widget recibe `(contenedor, config, datos)` y dibuja. De dónde salen los datos lo decide el adaptador.
3. **Un paso = una entrega que se puede abrir y probar.** No se empieza el siguiente sin comparar el anterior con la referencia.
4. **Todo lo visual sale de tokens** (colores, radios, desenfoque) en un solo bloque CSS: cambiar de verde neón a otro color es cambiar 5 variables.

## Estructura de archivos (objetivo)
```
p08-dashboard/
  grafica.html            ← paso 0 (ya hecho): una gráfica, medidas de la captura
  index.html              ← dashboard completo (pasos 7+)
  tema.css                ← tokens + vidrio + controles
  nucleo.js               ← estado (filtros), eventos, utilidades, animación de valores
  widgets/                ← un archivo por tipo: barras.js, anillos.js, kpi.js, lista.js, ...
  config.js               ← QUÉ se muestra: lista de widgets, títulos, filtros, posición
  datos-demo.js           ← DE DÓNDE salen los datos (ejemplo). Se sustituye por el adaptador real
  fondo.jpg
```

## Contrato de datos (lo que hace reutilizable el panel)
```js
// config.js
DASH.config = {
  tema: { acento: '#c4ee6a', fondo: 'fondo.jpg' },
  filtros: { periodo: ['3 mo', '6 mo', '12 mo'], metrica: ['toneladas', 'hectáreas'] },
  widgets: [{ id: 'cosecha', tipo: 'barras', titulo: 'Harvest Forecast', subtitulo: '…', fuente: 'cosecha', usa: ['periodo', 'metrica'] }]
}
// datos-demo.js (o adaptador a una API)  →  siempre devuelve esta forma
DASH.datos.cosecha = ({ periodo, metrica }) => ({ unidad: 'k t', etiquetas: ['Jan', …], valores: [1.9, 2.9, …] })
```
Para otro proyecto: se redefine `config.js` (qué widgets) y se reemplaza `datos-demo.js` por un adaptador que haga `fetch` y devuelva la misma forma. Los widgets no se tocan.

## Pasos

| # | Entrega | Qué incluye | Cómo se verifica |
|---|---|---|---|
| 0 | **Gráfica estática** ✅ | Barras con vidrio, verde neón, medidas de la captura, fondo | Comparación lado a lado con la captura |
| 1 | **Fondo y tema** ✅ | Foto nueva recortada, tokens en `tema.css`, componente `.vidrio` reutilizable, viñeta | Captura de la página vacía con 1 tarjeta |
| 2 | **Núcleo** ✅ | `nucleo.js`: estado de filtros, evento `cambio`, función que anima números/valores con GSAP | Cambiar un filtro por consola y ver el evento |
| 3 | **Selectores interactivos de la gráfica** ✅ | Menú «Next 12 mo» (3 / 6 / 12 meses) con lista de vidrio y teclado; botón de ajustes (métrica y orden); botón ampliar (vista grande con animación); las barras **se animan** al cambiar de dato; eje Y calculado de los datos, no fijo | Probar con ratón y teclado, capturas de cada estado |
| 4 | **Widget de barras desacoplado** ✅ | La gráfica pasa a `widgets/barras.js` y se alimenta solo de `config` + `datos-demo` | La misma gráfica funciona con otro juego de datos sin tocar el widget |
| 5 | **Anillos «Crop Mix»** ✅ | Arcos concéntricos con brillo y leyenda con %, cambia con filtros | Comparar con la imagen 05 |
| 6 | **Tarjetas pequeñas** ✅ | KPI con mini-línea, indicador de pivotes, humedad, medidor circular 92 %, plan de riego en segmentos, lista de mensajes | Comparar con la imagen 01 |
| 7 | **Dashboard completo** ✅ | Cuadrícula, barra lateral, buscador, encabezado, fichas flotantes sobre la foto | Captura completa vs. referencia |
| 8 | **Animación del conjunto** ✅ | Entrada escalonada, transiciones al filtrar, hover; pausa si la pestaña no se ve; respeta «reducir movimiento» | Medir cuadros por segundo; probar con filtros rápidos |
| 9 | **Adaptador y guía** ✅ | `README` de 3 pasos para otro proyecto, un adaptador de ejemplo (`fetch` + transformación) y una plantilla vacía de `config.js` | Montar un segundo ejemplo con datos distintos en < 15 min |
| 10 | **Pulido** ✅ | Responsive (móvil), accesibilidad (teclado, contraste), rendimiento del vidrio | Revisión en 3 anchos |

## Riesgos conocidos
- **`backdrop-filter`** (el vidrio) es lo más pesado: con muchas tarjetas puede bajar los cuadros por segundo. Se mide en el paso 8 y, si hace falta, se reduce el desenfoque o se usa una versión pre-desenfocada de la foto.
- **La foto:** debe ser de buena resolución para que se vea nítida fuera de las tarjetas.
- **Iconos y fuentes** de la referencia son aproximaciones (Inter + SVG propios).

## Estado final
Los 11 pasos están hechos. Resultados de la verificación (Chrome, ventana de 1440 × 900): sin errores en consola; unos 60 cuadros por segundo en reposo y ~59 mientras se cambian filtros; sin desborde horizontal en 390 y 900 px de ancho; selector de periodo operable con teclado.
Cómo reutilizarlo: ver `README.md`. Prueba de reutilización: `ventas.html` (otro tema, otros datos, mismos widgets, una fuente de datos asíncrona).
Pendiente conocido: los iconos y la fuente son aproximaciones; el mapa es la foto de fondo con marcadores (no hay mapa real); `ventas.html` no tiene selector de región (el filtro existe en el estado).
