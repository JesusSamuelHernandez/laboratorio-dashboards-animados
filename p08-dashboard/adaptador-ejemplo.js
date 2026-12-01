/* ============================================================
   ADAPTADOR DE EJEMPLO · cómo conectar datos reales (no se carga en ningún HTML; sirve de plantilla).
   Idea: cada función de DASH.datos recibe el estado de los filtros y devuelve (o promete) la forma que pide su widget.
   El núcleo espera las Promesas y descarta respuestas viejas si el usuario cambia de filtro rápido.
   ============================================================ */
(() => {
  const D = window.DASH
  const API = 'https://tu-servidor.example/api'            // ← cambia esto

  // 1) pide a la API con los filtros del estado
  const pedir = (ruta, params) => fetch(`${API}/${ruta}?` + new URLSearchParams(params)).then((r) => { if (!r.ok) throw new Error(ruta + ' ' + r.status); return r.json() })

  // 2) transforma la respuesta a la forma del widget
  D.datos.cosecha = (e) =>
    pedir('ventas-mensuales', { region: e.campo, meses: e.periodo }).then((filas) => ({
      etiquetas: filas.map((f) => f.mes),
      valores: filas.map((f) => f.total),
      unidad: 'k',
      subtitulo: `Total por mes, próximos ${e.periodo}`
    }))

  // Los demás widgets se conectan igual: devolver { total, items:[…] } (anillos), [{ini,titulo,texto,hace}] (lista), etc.
  // Las formas exactas están documentadas al inicio de cada archivo de widgets/ y en datos-demo.js.
})()
