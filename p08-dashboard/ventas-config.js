/* Ejemplo de OTRO proyecto (ventas): solo cambia esta configuración y ventas-datos.js; los widgets y el tema son los mismos. */
window.DASH = window.DASH || {}
DASH.config = {
  tema: { acento: '#7ad0ff', 'acento-2': '#3aa0e0', 'acento-glow': 'rgba(110,200,255,.45)', a1: '#d6f1ff', a2: '#a9e0ff', a3: '#6cc4f5', a4: '#3aa0e0' },
  estado: { region: 'norte', periodo: 6, metrica: 'ingresos', orden: 'tiempo' },
  widgets: [
    { id: 'cabecera', tipo: 'cabecera', zona: 'cabecera', sinVidrio: true, marca: 'Ventas', usuario: { ini: 'LR', nombre: 'Luis R.', rol: 'Sales lead' } },
    { id: 'canales', tipo: 'anillos', zona: 'mezcla', titulo: 'Channels', subtitulo: 'Share of orders', fuente: 'canales', usa: ['region'] },
    { id: 'ventas', tipo: 'barras', zona: 'cosecha', titulo: 'Monthly Sales', fuente: 'ventas', usa: ['region', 'periodo', 'metrica', 'orden'],
      periodos: [3, 6, 12], metricas: [['ingresos', 'Ingresos'], ['unidades', 'Unidades']] },
    { id: 'kpis', tipo: 'resumen', zona: 'lateral', titulo: 'Sales Overview', fuente: 'kpis', usa: ['region', 'periodo'],
      etiquetas: { area: 'Avg. ticket', palos: 'Stores open', linea: 'Conversion', medidor: 'Satisfaction' }, iconos: { area: 'barras', palos: 'cuadro', linea: 'medidor', medidor: 'hoja' } },
    { id: 'avisos', tipo: 'lista', zona: 'lateral', titulo: 'Alerts', fuente: 'avisos', usa: ['region'], visibles: 3 }
  ]
}
