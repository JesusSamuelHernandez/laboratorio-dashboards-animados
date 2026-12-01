/* Widget TABLA · filas con columnas de texto y columnas de BARRA de progreso (porcentaje), ordenable por columna.
   Datos: { columnas:[{ id, titulo, tipo:'id'|'texto'|'barra' }], filas:[{ ...una clave por columna..., campo? }] }
          en una columna 'barra' el valor es 0-100 o null (se muestra «sin demanda»).
   Config: titulo, subtitulo, umbrales:[medio, alto] (por defecto [60,80]), vacio:'texto si es null',
           filtro:'campo' + clave:'campo' → al hacer clic en una fila se cambia ese filtro con fila[clave].
   Color de la barra: ≥ alto → acento, ≥ medio → ámbar, menor → coral. */
(() => {
  const D = window.DASH

  D.widgets.tabla = {
    montar(el, cfg, ctx) {
      el.classList.add('tabla')
      el.innerHTML = `
        <header class="enc">
          <div><h2>${D.esc(cfg.titulo)}</h2><p class="sub">${D.esc(cfg.subtitulo || '')}</p></div>
          <div class="ctls"><button type="button" class="btn amp" aria-label="${ctx.grande ? 'Cerrar vista ampliada' : 'Ampliar tabla'}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div>
        </header>
        <div class="tabla-caja"><table><thead></thead><tbody></tbody></table></div>`
      const $ = (s) => el.querySelector(s)
      const thead = $('thead'), tbody = $('tbody'), U = cfg.umbrales || [60, 80], vacio = cfg.vacio || 'No demand'
      const filtro = cfg.filtro || 'campo', clave = cfg.clave || 'campo'
      const clase = (v) => (v >= U[1] ? 'ok' : v >= U[0] ? 'medio' : 'bajo')
      $('.amp').addEventListener('click', () => ctx.ampliar())
      let d = null, ord = { id: null, dir: -1 }

      const ordenadas = () => {
        const f = d.filas.slice()
        if (!ord.id) return f
        return f.sort((a, b) => {
          const x = a[ord.id], y = b[ord.id]
          if (x == null && y == null) return 0
          if (x == null) return 1; if (y == null) return -1   // los vacíos siempre al final
          return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * ord.dir
        })
      }

      const pintar = () => {
        if (!d) return
        thead.innerHTML = '<tr>' + d.columnas.map((c) => {
          const act = ord.id === c.id, ordenable = c.tipo !== 'id'
          const aria = act ? (ord.dir > 0 ? 'ascending' : 'descending') : 'none'
          return `<th scope="col" class="c-${c.tipo}" aria-sort="${aria}">${ordenable ? `<button type="button" class="th${act ? ' on' : ''}" data-c="${D.esc(c.id)}">${D.esc(c.titulo)}${D.ic.orden}</button>` : D.esc(c.titulo)}</th>`
        }).join('') + '</tr>'
        const sel = ctx.estado[filtro]
        tbody.innerHTML = ordenadas().map((f) => `<tr tabindex="0" data-k="${D.esc(f[clave])}" class="${f[clave] === sel ? 'fsel' : ''}">` + d.columnas.map((c) => {
          const v = f[c.id]
          if (c.tipo !== 'barra') return `<td class="c-${c.tipo}">${D.esc(v)}</td>`
          if (v == null) return `<td class="c-barra"><span class="vacio">${D.esc(vacio)}</span></td>`
          const k = clase(v)
          return `<td class="c-barra"><div class="v ${k}">${Math.round(v)} %</div><div class="tp" role="img" aria-label="${Math.round(v)} %"><i class="tb ${k}" data-w="${v}"></i></div></td>`
        }).join('') + '</tr>').join('')
        void tbody.offsetWidth
        requestAnimationFrame(() => tbody.querySelectorAll('.tb').forEach((b, i) => { b.style.transitionDelay = (i % 12) * 25 + 'ms'; b.style.width = b.dataset.w + '%' }))
      }

      thead.addEventListener('click', (e) => {
        const b = e.target.closest('.th'); if (!b) return
        const c = b.dataset.c
        ord = ord.id === c ? (ord.dir === -1 ? { id: c, dir: 1 } : { id: null, dir: -1 }) : { id: c, dir: -1 }
        pintar()
      })
      const elegir = (tr) => { if (tr && tr.dataset.k) ctx.set(filtro, tr.dataset.k) }
      tbody.addEventListener('click', (e) => elegir(e.target.closest('tr')))
      tbody.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(e.target.closest('tr')) } })

      return { actualizar(datos) { d = datos; pintar() } }
    }
  }
})()
