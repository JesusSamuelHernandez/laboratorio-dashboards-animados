/* Datos del ejemplo de ventas. Fíjate: devuelven EXACTAMENTE las mismas formas que datos-demo.js,
   y una de las funciones es asíncrona (Promesa) para mostrar cómo sería una API real. */
(() => {
  const D = window.DASH
  const K = { norte: 1, centro: 1.35, sur: .8 }
  const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const sem = (t) => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)
  const MES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

  D.datos.ventas = (e) => {
    const r = rng(sem(e.region)), k = K[e.region] || 1, n = e.periodo || 6, u = e.metrica === 'unidades'
    let it = MES.slice(0, n).map((m, i) => ({ m, v: +((u ? 4200 : 3.1) * k * (.7 + .5 * Math.abs(Math.sin(i * .7 + 1)) + r() * .2)).toFixed(u ? 0 : 2) }))
    if (e.orden === 'mayor') it = it.sort((a, b) => b.v - a.v)
    return { etiquetas: it.map((x) => x.m), valores: it.map((x) => x.v), unidad: u ? 'u' : '$M', subtitulo: u ? `Units sold per month, next ${n}` : `Revenue per month, $ millions, next ${n}` }
  }
  D.datos.canales = (e) => {
    const r = rng(sem('c' + e.region)), a = 40 + Math.round(r() * 15), b = 25 + Math.round(r() * 10)
    return { total: Math.round(18000 * (K[e.region] || 1)), unidadTotal: 'Orders', items: [{ nombre: 'Online', pct: a, color: '#7ad0ff' }, { nombre: 'Retail', pct: b, color: '#3e7fe0' }, { nombre: 'Partners', pct: 100 - a - b, color: '#f4f6f1' }] }
  }
  // asíncrona a propósito: simula la respuesta de una API
  D.datos.kpis = (e) => new Promise((ok) => setTimeout(() => {
    const r = rng(sem('k' + e.region + e.periodo)), n = 10 + (e.periodo || 6) * 2, s = (a, b, z) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1) + (r() - .5) * z)
    const t = s(38, 46 + r() * 8, 2), c = s(2.1, 2.6 + r() * .6, .25)
    ok({ area: { valor: Math.round(t[n - 1]), unidad: '$', badge: 'Up 6%', serie: t }, palos: { valor: 4 + Math.round(r() * 2), max: 8, badge: 'All open', serie: Array.from({ length: 7 }, () => Math.round(3 + r() * 5)) },
      linea: { valor: +c[n - 1].toFixed(1), unidad: '%', badge: 'Rising', serie: c }, medidor: { valor: 88 + Math.round(r() * 8), etiqueta: 'This month' } })
  }, 350))
  D.datos.avisos = (e) => [
    { ini: 'ST', titulo: 'Stock', texto: `Low stock in ${e.region} warehouse`, hace: 'now', tono: 'lima' },
    { ini: 'PR', titulo: 'Promo', texto: 'Spring campaign starts Monday', hace: '2h' },
    { ini: 'FN', titulo: 'Finance', texto: 'Monthly close completed', hace: '5h', tono: 'gris' },
    { ini: 'LR', titulo: 'Luis R.', texto: 'Approved the new price list', hace: '1d' }
  ]
})()
