/* ============================================================
   CONFIGURACIÓN · QUÉ se muestra y cómo se conecta con los filtros.
   Para otro proyecto: copiar este archivo y cambiar títulos, widgets y filtros.

   estado   valores iniciales de los filtros (los lee y escribe DASH.estado)
   locale   (opcional) configuración regional de los números; textos (opcional) sustituye los textos de serie
   alternar (por widget, opcional) en los widgets con filtro: false = el clic solo fija el valor, un segundo clic no lo quita
   tema     (opcional) sustituye variables CSS: { acento:'#7ad0ff', ... }
   widgets  lista en orden; cada uno:
     id       nombre único
     tipo     nombre del widget (kpi, barras, tendencia, anillos, tabla, divergente, calor, cabecera; de ejemplo: resumen, riego, lista, dispersion)
     zona     nombre de una zona definida en `zonas` (más abajo)
     fuente   función de DASH.datos que le entrega los datos
     usa      filtros que, al cambiar, lo vuelven a pintar
   ============================================================ */
window.DASH = window.DASH || {}
DASH.config = {
  temas: [{ id: 'verde', nombre: 'Verde', color: '#c4ee6a' }, { id: 'naranja', nombre: 'Naranja', color: '#ff9d42' }, { id: 'azul', nombre: 'Azul claro', color: '#2f6bff' }, { id: 'grafito', nombre: 'Grafito', color: '#f2f2f2' }, { id: 'niebla', nombre: 'Niebla', color: '#161c3d' }],
  locale: 'es-MX',                                   // formato de números (por defecto es-MX)
  // Textos del tablero: sustituyen a los de serie (que ya están en español). Aquí solo se personaliza el selector de periodo.
  textos: { periodoItem: 'Próximos {n} meses' },
  // Dónde va cada widget (la posición ya no está en tema.css). Una columna = 1/12 del ancho; medio:'mitad' = ocupa media fila en pantallas medianas.
  zonas: {
    cabecera: { arriba: true }, personalizar: { flotante: true },
    kpis: { col: '1 / -1', fila: 1 }, tend: { col: '1 / 9', fila: 2 }, lateral: { col: '9 / 13', fila: '2 / 4' },
    cosecha: { col: '1 / 6', fila: 3, medio: 'mitad' }, mezcla: { col: '6 / 9', fila: 3, medio: 'mitad' },
    tabla: { col: '1 / 8', fila: 4 }, dive: { col: '8 / 13', fila: 4, medio: 'mitad' }, disp: { col: '1 / 6', fila: 5, medio: 'mitad' }, calor: { col: '6 / 13', fila: 5 }
  },
  estado: { campo: 'F03', periodo: 12, metrica: 'toneladas', orden: 'tiempo', busqueda: '' },
  widgets: [
    { id: 'cabecera', tipo: 'cabecera', zona: 'cabecera', sinVidrio: true, titulo: 'Verdan', punto: true, icono: 'hoja', campana: true, buscador: { filtro: 'busqueda', placeholder: 'Buscar campos, pivotes, cultivos…' }, usuario: { ini: 'AP', nombre: 'Ana P.', rol: 'Gerente agrícola' },
      selector: { filtro: 'campo', etiqueta: 'Campo', opciones: [['F01', 'Campo 01 · Soya'], ['F02', 'Campo 02 · Maíz'], ['F03', 'Campo 03 · Trigo'], ['F04', 'Campo 04 · Soya']] } },
    { id: 'personalizar', tipo: 'personalizar', zona: 'personalizar', sinVidrio: true },
    { id: 'kpis', tipo: 'kpi', zona: 'kpis', sinVidrio: true, fuente: 'indicadores', usa: ['campo', 'periodo'] },
    { id: 'tendencia', tipo: 'tendencia', zona: 'tend', titulo: 'Tendencia de crecimiento', fuente: 'tendencia', usa: ['campo', 'periodo'] },
    { id: 'cosecha', tipo: 'barras', zona: 'cosecha', titulo: 'Cosecha estimada', fuente: 'cosecha', usa: ['campo', 'periodo', 'metrica', 'orden'],
      claves: { periodo: 'periodo', metrica: 'metrica', orden: 'orden' }, decimales: 2, periodos: [3, 6, 12], metricas: [['toneladas', 'Toneladas'], ['hectáreas', 'Hectáreas'], ['ingresos', 'Ingresos']] },
    { id: 'mezcla', tipo: 'anillos', zona: 'mezcla', titulo: 'Mezcla de cultivos', subtitulo: 'Superficie sembrada esta temporada', fuente: 'mezcla', usa: ['campo'] },
    { id: 'resumen', tipo: 'resumen', zona: 'lateral', titulo: 'Resumen del campo', fuente: 'resumen', usa: ['campo', 'periodo'] },
    { id: 'riego', tipo: 'riego', zona: 'lateral', fuente: 'riego', usa: ['campo'] },
    { id: 'mensajes', tipo: 'lista', zona: 'lateral', titulo: 'Mensajes recientes', fuente: 'mensajes', usa: ['campo'], visibles: 3 },
    { id: 'tabla', tipo: 'tabla', zona: 'tabla', titulo: 'Preparación de lotes', subtitulo: 'Cobertura por lote · clic en una fila para elegir su campo', fuente: 'tabla', usa: ['campo', 'periodo'], filtro: 'campo', clave: 'campo', alternar: false },
    { id: 'divergente', tipo: 'divergente', zona: 'dive', titulo: 'Rendimiento vs. temporada anterior', fuente: 'divergente', usa: ['campo', 'periodo'], filtro: 'campo', alternar: false, etiquetas: { neg: 'Por debajo de la temporada anterior', pos: 'Por encima' } },
    { id: 'dispersion', tipo: 'dispersion', zona: 'disp', titulo: 'Agua vs. rendimiento', fuente: 'dispersion', usa: ['campo', 'periodo'], filtro: 'campo' },
    { id: 'calor', tipo: 'calor', zona: 'calor', titulo: 'Actividad de riego', fuente: 'calor', usa: ['campo', 'periodo'] }
  ]
}
