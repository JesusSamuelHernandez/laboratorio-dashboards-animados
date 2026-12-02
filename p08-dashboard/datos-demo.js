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

   Para conectar una API real: sustituye el cuerpo por un fetch y devuelve la misma forma
   (si la función es asíncrona, devuelve una Promesa: el núcleo la espera).
   ============================================================ */
(() => {
  const D = window.DASH
  // generador pseudoaleatorio con semilla: mismos filtros → mismos datos (demo estable)
  const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const sem = (txt) => [...String(txt)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)

  const CAMPOS = [
    { id: 'F01', nombre: 'Campo 01', cultivo: 'Soya',  x: .17, y: .24, estado: 'Creciendo', f: .8, ha: 420 },
    { id: 'F02', nombre: 'Campo 02', cultivo: 'Maíz',  x: .50, y: .14, estado: 'Creciendo', f: 1.1, ha: 360 },
    { id: 'F03', nombre: 'Campo 03', cultivo: 'Trigo', x: .26, y: .60, estado: 'Regando',   f: 1, ha: 1240 },
    { id: 'F04', nombre: 'Campo 04', cultivo: 'Soya',  x: .70, y: .36, estado: 'En descanso', f: .7, ha: 280 }
  ]
  const campo = (e) => CAMPOS.find((c) => c.id === e.campo) || CAMPOS[2]

  D.datos.cosecha = (e) => {
    const c = campo(e), r = rng(sem(c.id)), n = e.periodo || 12
    const PERFIL = [1.9, 2.9, 4.3, 3.4, 1.5, .9, .6, .8, 1.2, 1.7, 1.3, 1.8]
    const M = { toneladas: { k: 1, u: 'mil t', t: 'Miles de t por mes' }, 'hectáreas': { k: .46, u: 'mil ha', t: 'Miles de ha por mes' }, ingresos: { k: .31, u: '$M', t: 'Ingresos por mes, millones de $' } }[e.metrica] || { k: 1, u: 'mil t', t: 'Miles de t por mes' }
    const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    let items = PERFIL.slice(0, n).map((v, i) => ({ m: MESES[i], v: +(v * c.f * M.k * (.92 + r() * .16)).toFixed(2) }))
    if (e.orden === 'mayor') items = items.slice().sort((a, b) => b.v - a.v)
    return { etiquetas: items.map((x) => x.m), valores: items.map((x) => x.v), unidad: M.u, subtitulo: `${M.t}, próximos ${n}` }
  }

  D.datos.mezcla = (e) => {
    const c = campo(e), r = rng(sem('mix' + c.id))
    const base = { Soya: [60, 25, 15], 'Maíz': [30, 50, 20], Trigo: [48, 32, 20] }[c.cultivo]
    const j = (v) => Math.max(5, Math.round(v + (r() - .5) * 6))
    let a = j(base[0]), b = j(base[1]), w = 100 - a - b
    const nom = ['Soya', 'Maíz', 'Trigo'], col = ['var(--acento)', 'var(--c2)', 'var(--c3)']
    return { total: c.ha, unidadTotal: 'Hectáreas', items: [a, b, w].map((p, i) => ({ nombre: nom[i], pct: p, color: col[i] })) }
  }

  D.datos.resumen = (e) => {
    const c = campo(e), r = rng(sem('res' + c.id + e.periodo)), n = 10 + (e.periodo || 12) * 2
    const serie = (ini, fin, ruido) => Array.from({ length: n }, (_, i) => ini + (fin - ini) * (i / (n - 1)) + (r() - .5) * ruido)
    const nd = serie(.52 + r() * .05, .7 + c.f * .08, .03), hu = serie(24 + r() * 6, 29 + r() * 7, 1.6)
    const pivotes = Array.from({ length: 7 }, () => Math.round(r() * 3 + .5))
    const act = pivotes.filter((x) => x >= 2).length
    return {
      area: { valor: +nd[nd.length - 1].toFixed(2), unidad: 'índice', badge: nd[nd.length - 1] > .7 ? 'Saludable' : 'Atención', serie: nd },
      palos: { valor: act, max: 4, badge: act >= 3 ? '+1 iniciado' : 'Estable', serie: pivotes },
      linea: { valor: Math.round(hu[hu.length - 1]), unidad: '%', badge: hu[hu.length - 1] >= hu[hu.length - 4] ? 'Subiendo' : 'Bajando', serie: hu },
      medidor: { valor: Math.round(86 + c.f * 6 + r() * 3), etiqueta: 'Hoy' }
    }
  }

  D.datos.riego = (e) => {
    const c = campo(e), r = rng(sem('rie' + c.id))
    return { plan: 'IR-0' + (310 + Math.round(r() * 9)), titulo: `${c.nombre} · ${c.cultivo} · ${30 + Math.round(r() * 3) * 5} min`, agronomo: { ini: 'ML', nombre: 'Marcos Lima' }, total: 4, reg: 1 + Math.round(r() * 3) }
  }

  D.datos.mensajes = (e) => {
    const c = campo(e)
    return [
      { ini: 'P3', titulo: 'Pivote 3', texto: `Riego iniciado en ${c.nombre}`, hace: 'ahora', tono: 'lima' },
      { ini: 'ML', titulo: 'Marcos Lima', texto: `${c.nombre} se veía seco en el recorrido de esta mañana`, hace: '1 h' },
      { ini: 'EM', titulo: 'Estación meteorológica', texto: 'Se esperan 4 mm de lluvia el jueves', hace: '3 h', tono: 'gris' },
      { ini: 'SS', titulo: 'Sistema de silos', texto: 'El silo central llegó al 82 % de su capacidad', hace: '5 h' },
      { ini: 'DR', titulo: 'Vuelo de dron', texto: `Vuelo sobre ${c.nombre} completado`, hace: '1 d', tono: 'gris' },
      { ini: 'AP', titulo: 'Ana P.', texto: 'Aprobó el calendario de cosecha', hace: '2 d' }
    ]
  }

  /* ---- bloque «cuadro de mando»: indicadores, tendencia, tabla, divergente, dispersión y calor ----
     Los datos de lotes/zonas se siembran SOLO con el periodo (no con el campo): elegir otro campo resalta, no cambia los números. */
  const MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const LOTES = [['F01', 'A', 'TERRAZA NORTE'], ['F01', 'B', 'CODO DEL RÍO'], ['F02', 'A', 'HUERTO VIEJO'], ['F02', 'B', 'LOMA ESTE'],
    ['F03', 'A', 'FALDA DEL CERRO'], ['F03', 'B', 'PRADO LARGO'], ['F03', 'C', 'LLANOS DEL SUR'], ['F04', 'A', 'MOLINO']]
  const cultivoDe = (id) => CAMPOS.find((c) => c.id === id).cultivo

  D.datos.indicadores = (e) => {
    const c = campo(e), r = rng(sem('kpi' + c.id + e.periodo))
    const serie = (ini, fin, ruido) => Array.from({ length: 16 }, (_, i) => ini + (fin - ini) * (i / 15) + (r() - .5) * ruido)
    const d = (m) => +((r() - .3) * m).toFixed(1)
    return { items: [
      { etiqueta: 'Rendimiento proyectado', icono: 'hoja', valor: +(c.ha * 3.2 / 1000).toFixed(2), dec: 2, unidad: 'mil t', delta: Math.abs(d(9)) + 1.2, sub: 'vs. temporada anterior', serie: serie(2, 4, .5) },
      { etiqueta: 'Agua utilizada', icono: 'gota', valor: Math.round(c.ha * 1.85), unidad: 'ML', delta: -Math.abs(d(8)) - 1, invertir: true, sub: 'vs. plan', serie: serie(70, 52, 8) },
      { etiqueta: 'Ingresos proyectados', icono: 'moneda', prefijo: '$', valor: +(c.ha * 2.4 / 1000).toFixed(2), dec: 2, unidad: 'M', delta: Math.abs(d(10)) + 2, sub: 'próxima cosecha', serie: serie(1, 3, .5) },
      { etiqueta: 'Pivotes activos', icono: 'medidor', valor: 3 + Math.round(r() * 3), unidad: '/ 8', delta: d(12), sub: 'operando ahora', serie: serie(2, 5, 2) },
      { etiqueta: 'Salud del campo', icono: 'cuadro', valor: Math.round(84 + c.f * 6 + r() * 3), unidad: '%', delta: d(6), sub: 'índice basado en NDVI', serie: serie(78, 90, 4) }
    ] }
  }

  D.datos.tendencia = (e) => {
    const c = campo(e), r = rng(sem('tend' + c.id + e.periodo)), p = e.periodo || 12, n = p * 4 + 1
    const A = 66 + c.f * 20, sig = (t) => 1 / (1 + Math.exp(-(t - .5) * 8))
    const gen = (k, desf, ruido) => Array.from({ length: n }, (_, i) => Math.max(0, +(A * k * sig(i / (n - 1) * p / 12 + desf) / sig(1 + desf) + (r() - .5) * ruido).toFixed(1)))
    const mes = (i) => Math.floor(i / 4.345) % 12
    return { subtitulo: `Índice de biomasa por semana, ${p} meses`, unidad: 'pts',
      etiquetas: Array.from({ length: n }, (_, i) => (i === 0 || mes(i) !== mes(i - 1) ? MES[mes(i)] : '')),
      titulos: Array.from({ length: n }, (_, i) => `${MES[mes(i)]} · semana ${i % 4 + 1}`),
      series: [
        { nombre: 'Esta temporada', color: 'var(--acento)', valores: gen(1, 0, 2.2) },
        { nombre: 'Temporada anterior', color: 'var(--c3)', valores: gen(.86, -.05, 2.6) },
        { nombre: 'Meta', color: 'var(--ambar)', discontinua: true, valores: gen(1.06, .03, 0) }
      ] }
  }

  D.datos.tabla = (e) => {
    const r = rng(sem('tabla' + e.periodo))
    const v = (b) => Math.round(Math.min(98, Math.max(32, b + (r() - .5) * 40)))
    return {
      columnas: [{ id: 'id', titulo: 'LOTE', tipo: 'id' }, { id: 'nombre', titulo: 'Campo · cultivo', tipo: 'texto', ancho: '33%' },
        { id: 'riego', titulo: 'Cobertura de riego', tipo: 'barra' }, { id: 'nutri', titulo: 'Nivel de nutrientes', tipo: 'barra' }, { id: 'plagas', titulo: 'Control de plagas', tipo: 'barra' }],
      filas: LOTES.map(([cid, l, nom], i) => ({ id: `${cid}-${l}`, campo: cid, nombre: `${nom} · ${cultivoDe(cid).toUpperCase()}`, riego: v(76), nutri: v(70), plagas: i % 3 === 2 ? null : v(66) }))
    }
  }

  D.datos.divergente = (e) => {
    const r = rng(sem('div' + e.periodo))
    const items = LOTES.map(([cid, l]) => ({ nombre: `${cid}-${l}`, campo: cid, valor: +((r() - .42) * 32).toFixed(1) })).sort((a, b) => b.valor - a.valor)
    return { subtitulo: 'Cambio de rendimiento por lote, %', unidad: '%', items }
  }

  D.datos.dispersion = (e) => {
    const r = rng(sem('disp' + e.periodo)), Z = { F01: 5, F02: 6, F03: 8, F04: 4 }, puntos = []
    CAMPOS.forEach((c) => { for (let k = 1; k <= Z[c.id]; k++) { const x = 150 + r() * 300 * (.85 + c.f * .15), y = Math.max(1.2, 1.3 + x * .0125 * c.f + (r() - .5) * 1.8); puntos.push({ nombre: `${c.id}-Z${k}`, campo: c.id, grupo: c.cultivo, x: Math.round(x), y: +y.toFixed(1), r: 8 + r() * 30 }) } })
    return { subtitulo: 'Cada punto es una zona de manejo · tamaño = superficie', ejeX: { titulo: 'Agua aplicada', unidad: 'mm' }, ejeY: { titulo: 'Rendimiento', unidad: 't/ha' },
      grupos: [{ id: 'Soya', nombre: 'Soya', color: 'var(--acento)' }, { id: 'Maíz', nombre: 'Maíz', color: 'var(--c2)' }, { id: 'Trigo', nombre: 'Trigo', color: 'var(--c3)' }], puntos }
  }

  D.datos.calor = (e) => {
    const c = campo(e), r = rng(sem('calor' + c.id + e.periodo)), n = (e.periodo || 12) * 2
    const dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], pd = [.9, 1, 1, .95, .8, .45, .3]
    return { subtitulo: `Horas de riego por día de la semana, últimas ${n} semanas`, unidad: 'h', nombreValor: 'Riego', filas: dias, columnas: Array.from({ length: n }, (_, i) => 'S' + (i + 1)),
      valores: dias.map((_, d) => Array.from({ length: n }, (_, i) => +Math.max(0, 10 * pd[d] * c.f * (.35 + .5 * Math.sin(i / n * Math.PI * 1.4 + .3)) + (r() - .5) * 3).toFixed(1))) }
  }
})()
