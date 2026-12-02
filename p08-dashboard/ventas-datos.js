/* Datos del ejemplo de ventas. Fíjate: devuelven EXACTAMENTE las mismas formas que datos-demo.js,
   y una de las funciones es asíncrona (Promesa) para mostrar cómo sería una API real. */
(() => {
  const D = window.DASH
  const K = { norte: 1, centro: 1.35, sur: .8 }
  const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const sem = (t) => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)
  const MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

  D.datos.ventas = (e) => {
    const r = rng(sem(e.region)), k = K[e.region] || 1, n = e.periodo || 6, u = e.metrica === 'unidades'
    let it = MES.slice(0, n).map((m, i) => ({ m, v: +((u ? 4200 : 3.1) * k * (.7 + .5 * Math.abs(Math.sin(i * .7 + 1)) + r() * .2)).toFixed(u ? 0 : 2) }))
    if (e.orden === 'mayor') it = it.sort((a, b) => b.v - a.v)
    return { etiquetas: it.map((x) => x.m), valores: it.map((x) => x.v), unidad: u ? 'u' : '$M', subtitulo: u ? `Unidades vendidas por mes, próximos ${n}` : `Ingresos por mes, millones de $, próximos ${n}` }
  }
  D.datos.canales = (e) => {
    const r = rng(sem('c' + e.region)), a = 40 + Math.round(r() * 15), b = 25 + Math.round(r() * 10)
    return { total: Math.round(18000 * (K[e.region] || 1)), unidadTotal: 'Pedidos', items: [{ nombre: 'En línea', pct: a, color: '#7ad0ff' }, { nombre: 'Tiendas', pct: b, color: '#3e7fe0' }, { nombre: 'Socios', pct: 100 - a - b, color: '#f4f6f1' }] }
  }
  // asíncrona a propósito: simula la respuesta de una API
  D.datos.kpis = (e) => new Promise((ok) => setTimeout(() => {
    const r = rng(sem('k' + e.region + e.periodo)), n = 10 + (e.periodo || 6) * 2, s = (a, b, z) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1) + (r() - .5) * z)
    const t = s(38, 46 + r() * 8, 2), c = s(2.1, 2.6 + r() * .6, .25)
    ok({ area: { valor: Math.round(t[n - 1]), unidad: '$', badge: 'Sube 6 %', serie: t }, palos: { valor: 4 + Math.round(r() * 2), max: 8, badge: 'Todas abiertas', serie: Array.from({ length: 7 }, () => Math.round(3 + r() * 5)) },
      linea: { valor: +c[n - 1].toFixed(1), unidad: '%', badge: 'Subiendo', serie: c }, medidor: { valor: 88 + Math.round(r() * 8), etiqueta: 'Este mes' } })
  }, 350))
  D.datos.avisos = (e) => [
    { ini: 'ST', titulo: 'Inventario', texto: `Inventario bajo en la bodega ${e.region}`, hace: 'ahora', tono: 'lima' },
    { ini: 'PR', titulo: 'Promoción', texto: 'La campaña de primavera empieza el lunes', hace: '2 h' },
    { ini: 'FN', titulo: 'Finanzas', texto: 'Cierre mensual completado', hace: '5 h', tono: 'gris' },
    { ini: 'LR', titulo: 'Luis R.', texto: 'Aprobó la nueva lista de precios', hace: '1 d' }
  ]
})()
