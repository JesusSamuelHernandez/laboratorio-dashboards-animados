/* ============================================================
   DATOS DE EJEMPLO · este es el ÚNICO archivo que se reemplaza al usar otro proyecto.
   Cada función recibe el estado de los filtros y devuelve la forma que espera su widget:

     DASH.datos.cosecha(estado)  → { etiquetas[], valores[], unidad, subtitulo }
     DASH.datos.mezcla(estado)   → { total, unidadTotal, items:[{nombre, pct, color}] }
     DASH.datos.resumen(estado)  → { area, palos, linea, medidor }  (la clave = tipo de gráfico)
     DASH.datos.riego(estado)    → { plan, titulo, agronomo:{ini,nombre}, total, reg }
     DASH.datos.mensajes(estado) → [{ ini, titulo, texto, hace, tono }]
     DASH.datos.indicadores(estado) → { items:[{ etiqueta, valor, dec, prefijo, unidad, delta, invertir, sub, icono, serie[] }] }
     DASH.datos.tendencia(estado)   → { subtitulo, unidad, etiquetas[], titulos[], series:[{ nombre, valores[], color, discontinua? }] }
     DASH.datos.tabla(estado)       → { columnas:[{id,titulo,tipo}], filas:[{ id, nombre, campo, riego, nutri, plagas }] }
     DASH.datos.divergente(estado)  → { subtitulo, unidad, items:[{ nombre, valor, campo }] }
     DASH.datos.dispersion(estado)  → { subtitulo, ejeX, ejeY, grupos[], puntos:[{ nombre, x, y, r, grupo, campo }] }
     DASH.datos.calor(estado)       → { subtitulo, unidad, filas[], columnas[], valores[][] }
     DASH.datos.mapa(estado)     → { campos:[{id,nombre,cultivo,x,y,estado}], calor:{id:{capa:0..1}} }

   Para conectar una API real: sustituye el cuerpo por un fetch y devuelve la misma forma
   (si la función es asíncrona, devuelve una Promesa: el núcleo la espera).
   ============================================================ */
(() => {
  const D = window.DASH
  // generador pseudoaleatorio con semilla: mismos filtros → mismos datos (demo estable)
  const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const sem = (txt) => [...String(txt)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)

  const CAMPOS = [
    { id: 'F01', nombre: 'Field 01', cultivo: 'Soy',   x: .17, y: .24, estado: 'Growing',   f: .8, ha: 420 },
    { id: 'F02', nombre: 'Field 02', cultivo: 'Corn',  x: .50, y: .14, estado: 'Growing',   f: 1.1, ha: 360 },
    { id: 'F03', nombre: 'Field 03', cultivo: 'Wheat', x: .26, y: .60, estado: 'Irrigating', f: 1, ha: 1240 },
    { id: 'F04', nombre: 'Field 04', cultivo: 'Soy',   x: .70, y: .36, estado: 'Resting',   f: .7, ha: 280 }
  ]
  const campo = (e) => CAMPOS.find((c) => c.id === e.campo) || CAMPOS[2]

  D.datos.cosecha = (e) => {
    const c = campo(e), r = rng(sem(c.id)), n = e.periodo || 12
    const PERFIL = [1.9, 2.9, 4.3, 3.4, 1.5, .9, .6, .8, 1.2, 1.7, 1.3, 1.8]
    const M = { toneladas: { k: 1, u: 'k t', t: 'Thousand tons per month' }, 'hectáreas': { k: .46, u: 'k ha', t: 'Thousand hectares per month' }, ingresos: { k: .31, u: '$M', t: 'Revenue per month, $ millions' } }[e.metrica] || { k: 1, u: 'k t', t: 'Thousand tons per month' }
    const MESES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    let items = PERFIL.slice(0, n).map((v, i) => ({ m: MESES[i], v: +(v * c.f * M.k * (.92 + r() * .16)).toFixed(2) }))
    if (e.orden === 'mayor') items = items.slice().sort((a, b) => b.v - a.v)
    return { etiquetas: items.map((x) => x.m), valores: items.map((x) => x.v), unidad: M.u, subtitulo: `${M.t}, next ${n}` }
  }

  D.datos.mezcla = (e) => {
    const c = campo(e), r = rng(sem('mix' + c.id))
    const base = { Soy: [60, 25, 15], Corn: [30, 50, 20], Wheat: [48, 32, 20] }[c.cultivo]
    const j = (v) => Math.max(5, Math.round(v + (r() - .5) * 6))
    let a = j(base[0]), b = j(base[1]), w = 100 - a - b
    const nom = ['Soybean', 'Corn', 'Wheat'], col = ['var(--acento)', 'var(--c2)', 'var(--c3)']
    return { total: c.ha, unidadTotal: 'Hectares', items: [a, b, w].map((p, i) => ({ nombre: nom[i], pct: p, color: col[i] })) }
  }

  D.datos.resumen = (e) => {
    const c = campo(e), r = rng(sem('res' + c.id + e.periodo)), n = 10 + (e.periodo || 12) * 2
    const serie = (ini, fin, ruido) => Array.from({ length: n }, (_, i) => ini + (fin - ini) * (i / (n - 1)) + (r() - .5) * ruido)
    const nd = serie(.52 + r() * .05, .7 + c.f * .08, .03), hu = serie(24 + r() * 6, 29 + r() * 7, 1.6)
    const pivotes = Array.from({ length: 7 }, () => Math.round(r() * 3 + .5))
    const act = pivotes.filter((x) => x >= 2).length
    return {
      area: { valor: +nd[nd.length - 1].toFixed(2), unidad: 'index', badge: nd[nd.length - 1] > .7 ? 'Healthy' : 'Watch', serie: nd },
      palos: { valor: act, max: 4, badge: act >= 3 ? '+1 started' : 'Stable', serie: pivotes },
      linea: { valor: Math.round(hu[hu.length - 1]), unidad: '%', badge: hu[hu.length - 1] >= hu[hu.length - 4] ? 'Rising' : 'Falling', serie: hu },
      medidor: { valor: Math.round(86 + c.f * 6 + r() * 3), etiqueta: 'Today' }
    }
  }

  D.datos.riego = (e) => {
    const c = campo(e), r = rng(sem('rie' + c.id))
    return { plan: 'IR-0' + (310 + Math.round(r() * 9)), titulo: `${c.nombre} · ${c.cultivo} · ${30 + Math.round(r() * 3) * 5} min`, agronomo: { ini: 'ML', nombre: 'Marcos Lima' }, total: 4, reg: 1 + Math.round(r() * 3) }
  }

  D.datos.mensajes = (e) => {
    const c = campo(e)
    return [
      { ini: 'P3', titulo: 'Pivot 3', texto: `Irrigation started on ${c.nombre}`, hace: 'now', tono: 'lima' },
      { ini: 'ML', titulo: 'Marcos Lima', texto: `${c.nombre} looked dry on this morning's walk`, hace: '1h' },
      { ini: 'WS', titulo: 'Weather station', texto: '4 mm of rain expected on Thursday', hace: '3h', tono: 'gris' },
      { ini: 'SY', titulo: 'Silo system', texto: 'HQ silo reached 82% capacity', hace: '5h' },
      { ini: 'DR', titulo: 'Drone survey', texto: `Flight over ${c.nombre} completed`, hace: '1d', tono: 'gris' },
      { ini: 'AP', titulo: 'Ana P.', texto: 'Approved the harvest schedule', hace: '2d' }
    ]
  }

  D.datos.mapa = () => {
    const calor = {}
    CAMPOS.forEach((c) => { const r = rng(sem('map' + c.id)); calor[c.id] = { NDVI: .45 + r() * .5, Moisture: .3 + r() * .6, Yield: .35 + r() * .55, Pivots: c.estado === 'Irrigating' ? .95 : .15 + r() * .3 } })
    return { campos: CAMPOS.map(({ id, nombre, cultivo, x, y, estado }) => ({ id, nombre, cultivo, x, y, estado })), calor }
  }

  /* ---- bloque «cuadro de mando»: indicadores, tendencia, tabla, divergente, dispersión y calor ----
     Los datos de lotes/zonas se siembran SOLO con el periodo (no con el campo): elegir otro campo resalta, no cambia los números. */
  const MES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const LOTES = [['F01', 'A', 'NORTH TERRACE'], ['F01', 'B', 'RIVER BEND'], ['F02', 'A', 'OLD ORCHARD'], ['F02', 'B', 'EAST RIDGE'],
    ['F03', 'A', 'HILL SLOPE'], ['F03', 'B', 'LONG MEADOW'], ['F03', 'C', 'SOUTH FLATS'], ['F04', 'A', 'WINDMILL']]
  const cultivoDe = (id) => CAMPOS.find((c) => c.id === id).cultivo

  D.datos.indicadores = (e) => {
    const c = campo(e), r = rng(sem('kpi' + c.id + e.periodo))
    const serie = (ini, fin, ruido) => Array.from({ length: 16 }, (_, i) => ini + (fin - ini) * (i / 15) + (r() - .5) * ruido)
    const d = (m) => +((r() - .3) * m).toFixed(1)
    return { items: [
      { etiqueta: 'Projected yield', icono: 'hoja', valor: +(c.ha * 3.2 / 1000).toFixed(2), dec: 2, unidad: 'k t', delta: Math.abs(d(9)) + 1.2, sub: 'vs last season', serie: serie(2, 4, .5) },
      { etiqueta: 'Water used', icono: 'gota', valor: Math.round(c.ha * 1.85), unidad: 'ML', delta: -Math.abs(d(8)) - 1, invertir: true, sub: 'vs plan', serie: serie(70, 52, 8) },
      { etiqueta: 'Revenue forecast', icono: 'moneda', prefijo: '$', valor: +(c.ha * 2.4 / 1000).toFixed(2), dec: 2, unidad: 'M', delta: Math.abs(d(10)) + 2, sub: 'next harvest', serie: serie(1, 3, .5) },
      { etiqueta: 'Active pivots', icono: 'medidor', valor: 3 + Math.round(r() * 3), unidad: '/ 8', delta: d(12), sub: 'running now', serie: serie(2, 5, 2) },
      { etiqueta: 'Field health', icono: 'cuadro', valor: Math.round(84 + c.f * 6 + r() * 3), unidad: '%', delta: d(6), sub: 'NDVI-based score', serie: serie(78, 90, 4) }
    ] }
  }

  D.datos.tendencia = (e) => {
    const c = campo(e), r = rng(sem('tend' + c.id + e.periodo)), p = e.periodo || 12, n = p * 4 + 1
    const A = 66 + c.f * 20, sig = (t) => 1 / (1 + Math.exp(-(t - .5) * 8))
    const gen = (k, desf, ruido) => Array.from({ length: n }, (_, i) => Math.max(0, +(A * k * sig(i / (n - 1) * p / 12 + desf) / sig(1 + desf) + (r() - .5) * ruido).toFixed(1)))
    const mes = (i) => Math.floor(i / 4.345) % 12
    return { subtitulo: `Biomass index per week, ${p} months`, unidad: 'pts',
      etiquetas: Array.from({ length: n }, (_, i) => (i === 0 || mes(i) !== mes(i - 1) ? MES[mes(i)] : '')),
      titulos: Array.from({ length: n }, (_, i) => `${MES[mes(i)]} · week ${i % 4 + 1}`),
      series: [
        { nombre: 'This season', color: 'var(--acento)', valores: gen(1, 0, 2.2) },
        { nombre: 'Last season', color: 'var(--c3)', valores: gen(.86, -.05, 2.6) },
        { nombre: 'Target', color: 'var(--ambar)', discontinua: true, valores: gen(1.06, .03, 0) }
      ] }
  }

  D.datos.tabla = (e) => {
    const r = rng(sem('tabla' + e.periodo))
    const v = (b) => Math.round(Math.min(98, Math.max(32, b + (r() - .5) * 40)))
    return {
      columnas: [{ id: 'id', titulo: 'LOT', tipo: 'id' }, { id: 'nombre', titulo: 'Field · crop', tipo: 'texto' },
        { id: 'riego', titulo: 'Irrigation coverage', tipo: 'barra' }, { id: 'nutri', titulo: 'Nutrient level', tipo: 'barra' }, { id: 'plagas', titulo: 'Pest control', tipo: 'barra' }],
      filas: LOTES.map(([cid, l, nom], i) => ({ id: `${cid}-${l}`, campo: cid, nombre: `${nom} · ${cultivoDe(cid).toUpperCase()}`, riego: v(76), nutri: v(70), plagas: i % 3 === 2 ? null : v(66) }))
    }
  }

  D.datos.divergente = (e) => {
    const r = rng(sem('div' + e.periodo))
    const items = LOTES.map(([cid, l]) => ({ nombre: `${cid}-${l}`, campo: cid, valor: +((r() - .42) * 32).toFixed(1) })).sort((a, b) => b.valor - a.valor)
    return { subtitulo: 'Yield change per lot, %', unidad: '%', items }
  }

  D.datos.dispersion = (e) => {
    const r = rng(sem('disp' + e.periodo)), Z = { F01: 5, F02: 6, F03: 8, F04: 4 }, puntos = []
    CAMPOS.forEach((c) => { for (let k = 1; k <= Z[c.id]; k++) { const x = 150 + r() * 300 * (.85 + c.f * .15), y = Math.max(1.2, 1.3 + x * .0125 * c.f + (r() - .5) * 1.8); puntos.push({ nombre: `${c.id}-Z${k}`, campo: c.id, grupo: c.cultivo, x: Math.round(x), y: +y.toFixed(1), r: 8 + r() * 30 }) } })
    return { subtitulo: 'Each dot is a management zone · size = area', ejeX: { titulo: 'Water applied', unidad: 'mm' }, ejeY: { titulo: 'Yield', unidad: 't/ha' },
      grupos: [{ id: 'Soy', nombre: 'Soybean', color: 'var(--acento)' }, { id: 'Corn', nombre: 'Corn', color: 'var(--c2)' }, { id: 'Wheat', nombre: 'Wheat', color: 'var(--c3)' }], puntos }
  }

  D.datos.calor = (e) => {
    const c = campo(e), r = rng(sem('calor' + c.id + e.periodo)), n = (e.periodo || 12) * 2
    const dias = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], pd = [.9, 1, 1, .95, .8, .45, .3]
    return { subtitulo: `Irrigation hours per weekday, last ${n} weeks`, unidad: 'h', nombreValor: 'Irrigation', filas: dias, columnas: Array.from({ length: n }, (_, i) => 'W' + (i + 1)),
      valores: dias.map((_, d) => Array.from({ length: n }, (_, i) => +Math.max(0, 10 * pd[d] * c.f * (.35 + .5 * Math.sin(i / n * Math.PI * 1.4 + .3)) + (r() - .5) * 3).toFixed(1))) }
  }
})()
