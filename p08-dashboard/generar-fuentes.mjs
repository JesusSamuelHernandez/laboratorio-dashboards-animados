/* Genera fuentes.js y manifiesto.json.
   fuentes.js: el texto de todos los archivos del dashboard, para que el botón «Descargar ZIP» del panel Personalizar
   funcione también cuando index.html se abre con doble clic (el navegador bloquea fetch en file://).

   Uso (en esta carpeta):   node generar-fuentes.mjs
   Vuelve a ejecutarlo después de editar cualquier archivo del dashboard. Con la página servida por http(s) no hace falta. */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = dirname(fileURLToPath(import.meta.url))
const html = readFileSync(resolve(raiz, 'index.html'), 'utf8')
const rutas = [...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map((m) => m[1])
  .filter((r) => !/^(https?:)?\/\//.test(r) && !/personalizar\.js$/.test(r) && !/fuentes\.js$/.test(r))

// Archivos que acompañan al paquete aunque index.html no los cargue (documentación, muestrario, plantilla de widget propio)
const EXTRAS = ['widgets/filtros.js', 'widgets/cuadricula.js', 'VERSION', 'CAMBIOS.md', 'CONTRATOS.md', 'INTEGRACION.md', 'CLASES.md', 'muestrario.html', 'widgets/_plantilla.js']
const version = readFileSync(resolve(raiz, 'VERSION'), 'utf8').trim()
// manifiesto.json: versión, orden de carga (sale de index.html: es la única fuente) y extras
const manifiesto = { version, carga: rutas, extras: EXTRAS }
writeFileSync(resolve(raiz, 'manifiesto.json'), JSON.stringify(manifiesto, null, 2) + '\n')

const salida = {}
for (const r of [...rutas, ...EXTRAS, 'manifiesto.json']) salida[r] = readFileSync(resolve(raiz, r), 'utf8')
salida['fondo.jpg'] = { b64: readFileSync(resolve(raiz, 'fondo.jpg')).toString('base64') }

writeFileSync(resolve(raiz, 'fuentes.js'), '/* Generado por generar-fuentes.mjs: no editar a mano. */\nwindow.DASH_FUENTES = ' + JSON.stringify(salida) + '\n')
console.log(`fuentes.js: ${Object.keys(salida).length} archivos (${Math.round(readFileSync(resolve(raiz, 'fuentes.js')).length / 1024)} KB)`)
