/* Ejemplo de OTRO proyecto (ventas): solo cambia esta configuración y ventas-datos.js; los widgets y el tema son los mismos. */
window.DASH = window.DASH || {}
DASH.config = {
  tema: { acento: '#7ad0ff', 'acento-2': '#3aa0e0', 'acento-glow': 'rgba(110,200,255,.45)', a1: '#d6f1ff', a2: '#a9e0ff', a3: '#6cc4f5', a4: '#3aa0e0' },
  textos: { periodoItem: 'Próximos {n} meses' },
  estado: { region: 'norte', periodo: 6, metrica: 'ingresos', orden: 'tiempo' },
  widgets: [
    { id: 'cabecera', tipo: 'cabecera', zona: 'cabecera', sinVidrio: true, titulo: 'Ventas', punto: true, icono: 'hoja', campana: true, buscador: { filtro: 'busqueda', placeholder: 'Buscar…' }, usuario: { ini: 'LR', nombre: 'Luis R.', rol: 'Líder de ventas' } },
    { id: 'canales', tipo: 'anillos', zona: 'mezcla', titulo: 'Canales', subtitulo: 'Participación de los pedidos', fuente: 'canales', usa: ['region'] },
    { id: 'ventas', tipo: 'barras', zona: 'cosecha', titulo: 'Ventas mensuales', fuente: 'ventas', usa: ['region', 'periodo', 'metrica', 'orden'],
      claves: { periodo: 'periodo', metrica: 'metrica', orden: 'orden' }, decimales: 2, periodos: [3, 6, 12], metricas: [['ingresos', 'Ingresos'], ['unidades', 'Unidades']] },
    { id: 'kpis', tipo: 'resumen', zona: 'lateral', titulo: 'Resumen de ventas', fuente: 'kpis', usa: ['region', 'periodo'],
      etiquetas: { area: 'Ticket promedio', palos: 'Tiendas abiertas', linea: 'Conversión', medidor: 'Satisfacción' }, iconos: { area: 'barras', palos: 'cuadro', linea: 'medidor', medidor: 'hoja' } },
    { id: 'avisos', tipo: 'lista', zona: 'lateral', titulo: 'Avisos', fuente: 'avisos', usa: ['region'], visibles: 3 }
  ]
}
