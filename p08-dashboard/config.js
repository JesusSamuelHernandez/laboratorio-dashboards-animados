/* ============================================================
   CONFIGURACIÓN · QUÉ se muestra y cómo se conecta con los filtros.
   Para otro proyecto: copiar este archivo y cambiar títulos, widgets y filtros.

   estado   valores iniciales de los filtros (los lee y escribe DASH.estado)
   locale   (opcional) configuración regional de los números; textos (opcional) sustituye los textos de serie
   alternar (por widget, opcional) en los widgets con filtro: false = el clic solo fija el valor, un segundo clic no lo quita
   tema     (opcional) sustituye variables CSS: { acento:'#7ad0ff', ... }
   widgets  lista en orden; cada uno:
     id       nombre único
     tipo     nombre del widget (barras, anillos, resumen, riego, lista, cabecera)
     zona     contenedor de la cuadrícula: cabecera | kpis | tend | cosecha | mezcla | lateral | tabla | dive | disp | calor
     fuente   función de DASH.datos que le entrega los datos
     usa      filtros que, al cambiar, lo vuelven a pintar
   ============================================================ */
window.DASH = window.DASH || {}
DASH.config = {
  temas: [{ id: 'verde', nombre: 'Verde', color: '#c4ee6a' }, { id: 'naranja', nombre: 'Naranja', color: '#ff9d42' }, { id: 'azul', nombre: 'Azul claro', color: '#2f6bff' }, { id: 'grafito', nombre: 'Grafito', color: '#f2f2f2' }, { id: 'niebla', nombre: 'Niebla', color: '#161c3d' }],
  locale: 'es-MX',                                   // formato de números (por defecto es-MX)
  // Textos del tablero: sustituyen a los de serie (en español). Este ejemplo los deja en inglés para conservar la demo original.
  textos: { periodoItem: 'Next {n} mo', sinValor: 'No demand', valor: 'Value' },
  estado: { campo: 'F03', periodo: 12, metrica: 'toneladas', orden: 'tiempo', capa: 'NDVI', busqueda: '' },
  widgets: [
    { id: 'cabecera', tipo: 'cabecera', zona: 'cabecera', sinVidrio: true, titulo: 'Verdan', punto: true, icono: 'hoja', campana: true, buscador: { filtro: 'busqueda', placeholder: 'Search fields, pivots, crops…' }, usuario: { ini: 'AP', nombre: 'Ana P.', rol: 'Farm manager' },
      selector: { filtro: 'campo', etiqueta: 'Campo', opciones: [['F01', 'Field 01 · Soy'], ['F02', 'Field 02 · Corn'], ['F03', 'Field 03 · Wheat'], ['F04', 'Field 04 · Soy']] } },
    { id: 'personalizar', tipo: 'personalizar', zona: 'personalizar', sinVidrio: true },
    { id: 'kpis', tipo: 'kpi', zona: 'kpis', sinVidrio: true, fuente: 'indicadores', usa: ['campo', 'periodo'] },
    { id: 'tendencia', tipo: 'tendencia', zona: 'tend', titulo: 'Crop Growth Trend', fuente: 'tendencia', usa: ['campo', 'periodo'] },
    { id: 'cosecha', tipo: 'barras', zona: 'cosecha', titulo: 'Harvest Forecast', fuente: 'cosecha', usa: ['campo', 'periodo', 'metrica', 'orden'],
      claves: { periodo: 'periodo', metrica: 'metrica', orden: 'orden' }, decimales: 2, periodos: [3, 6, 12], metricas: [['toneladas', 'Toneladas'], ['hectáreas', 'Hectáreas'], ['ingresos', 'Ingresos']] },
    { id: 'mezcla', tipo: 'anillos', zona: 'mezcla', titulo: 'Crop Mix', subtitulo: 'Planted area this season', fuente: 'mezcla', usa: ['campo'] },
    { id: 'resumen', tipo: 'resumen', zona: 'lateral', titulo: 'Farm Overview', fuente: 'resumen', usa: ['campo', 'periodo'] },
    { id: 'riego', tipo: 'riego', zona: 'lateral', fuente: 'riego', usa: ['campo'] },
    { id: 'mensajes', tipo: 'lista', zona: 'lateral', titulo: 'Recent Messages', fuente: 'mensajes', usa: ['campo'], visibles: 3 },
    { id: 'tabla', tipo: 'tabla', zona: 'tabla', titulo: 'Lot Readiness', subtitulo: 'Coverage per lot · click a row to select its field', fuente: 'tabla', usa: ['campo', 'periodo'], filtro: 'campo', clave: 'campo', alternar: false },
    { id: 'divergente', tipo: 'divergente', zona: 'dive', titulo: 'Yield vs Last Season', fuente: 'divergente', usa: ['campo', 'periodo'], filtro: 'campo', alternar: false, etiquetas: { neg: 'Below last season', pos: 'Above' } },
    { id: 'dispersion', tipo: 'dispersion', zona: 'disp', titulo: 'Water vs Yield', fuente: 'dispersion', usa: ['campo', 'periodo'], filtro: 'campo' },
    { id: 'calor', tipo: 'calor', zona: 'calor', titulo: 'Irrigation Activity', fuente: 'calor', usa: ['campo', 'periodo'] }
  ]
}
