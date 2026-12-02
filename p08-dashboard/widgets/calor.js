/* Widget CALOR · mapa de calor: cuadrícula filas × columnas donde el color indica la intensidad.
   Datos: { subtitulo?, unidad?, nombreValor?, filas:[nombre], columnas:[nombre], valores:[fila][columna] (números ≥ 0), max?,
            titulosFilas?[], titulosColumnas?[] (nombre completo para tooltip y aria-label cuando las etiquetas van abreviadas),
            clavesFilas?[], clavesColumnas?[] (valor del filtro; por defecto el nombre) }
   Config: titulo, textos?, cadaEtiqueta:n (una etiqueta de columna cada n; por defecto se calcula), anchoEtiqueta:px (46 por defecto),
           decimales? (1 por defecto),
           escala:[color, color, …]  de 2 a 4 colores CSS (de menor a mayor intensidad); una gama = 2 colores. Por defecto: transparente → --c2 → --c-alto,
           filtro? (fila) y filtroColumna? (columna): al hacer clic en una celda se fijan esos filtros; un segundo clic los quita (alternar:false lo desactiva).
   Con filas o columnas vacías muestra «Sin datos». */
(() => {
  const D = window.DASH
  const ESCALA = ['rgba(var(--w),.05)', 'var(--c2)', 'var(--c-alto)']

  // interpolación por tramos entre los colores de la escala (t de 0 a 1)
  const color = (t, E) => {
    if (!(t > 0)) return E[0]
    const tramos = E.length - 1, x = Math.min(t, 1) * tramos, i = Math.min(Math.floor(x), tramos - 1), f = x - i
    return `color-mix(in srgb, ${E[i + 1]} ${(f * 100).toFixed(0)}%, ${E[i]})`
  }

  D.widgets.calor = {
    montar(el, cfg, ctx) {
      el.classList.add('calor')
      const E = cfg.escala && cfg.escala.length > 1 ? cfg.escala : ESCALA, dec = cfg.decimales != null ? cfg.decimales : 1
      el.innerHTML = `
        <header class="enc">
          <div><h2>${D.esc(cfg.titulo)}</h2><p class="sub"></p></div>
          <div class="ctls"><button type="button" class="btn amp" aria-label="${D.esc(ctx.grande ? D.t('cerrarAmpliada', null, cfg) : D.t('ampliar', null, cfg))}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div>
        </header>
        <div class="cl-cuerpo"><div class="cl-rej" role="grid"></div><div class="tt" hidden></div></div>
        <div class="cl-esc"><span class="lo">0</span><i></i><span class="hi"></span></div>`
      el.querySelector('.cl-esc i').style.background = `linear-gradient(90deg, ${E.join(', ')})`
      const $ = (s) => el.querySelector(s), rej = $('.cl-rej'), tt = $('.tt'), cuerpo = $('.cl-cuerpo')
      $('.amp').addEventListener('click', () => ctx.ampliar())
      let d = null, forma = ''
      const nomF = (r) => (d.titulosFilas && d.titulosFilas[r]) || d.filas[r], nomC = (i) => (d.titulosColumnas && d.titulosColumnas[i]) || d.columnas[i]
      const claveF = (r) => (d.clavesFilas ? d.clavesFilas[r] : d.filas[r]), claveC = (i) => (d.clavesColumnas ? d.clavesColumnas[i] : d.columnas[i])

      const construir = () => {
        const nC = d.columnas.length, cada = cfg.cadaEtiqueta || (nC > 16 ? 4 : nC > 10 ? 2 : 1)
        rej.style.gridTemplateColumns = `${cfg.anchoEtiqueta || 46}px repeat(${nC}, minmax(0,1fr))`
        let h = '<span></span>' + d.columnas.map((c, i) => `<span class="cl-ec">${i % cada === 0 ? D.esc(c) : ''}</span>`).join('')
        d.filas.forEach((f, r) => {
          h += `<span class="cl-ef" title="${D.esc(nomF(r))}">${D.esc(f)}</span>`
          d.columnas.forEach((c, i) => { h += `<i class="cl-c" role="gridcell" data-r="${r}" data-c="${i}" style="animation-delay:${(r * 18 + i * 14)}ms"></i>` })
        })
        rej.innerHTML = h
      }

      rej.addEventListener('pointerover', (e) => {
        const c = e.target.closest('.cl-c'); if (!c) return
        const r = +c.dataset.r, i = +c.dataset.c
        tt.innerHTML = `<b>${D.esc(nomF(r))} · ${D.esc(nomC(i))}</b><span>${D.esc(d.nombreValor || D.t('valor', null, cfg))}<em>${D.fmt(d.valores[r][i], dec)} ${D.esc(d.unidad || '')}</em></span>`
        tt.hidden = false
        const a = c.getBoundingClientRect(), b = cuerpo.getBoundingClientRect(), ancho = tt.offsetWidth
        const x = a.left - b.left + a.width / 2 - ancho / 2
        tt.style.left = Math.max(0, Math.min(b.width - ancho, x)) + 'px'; tt.style.top = (a.top - b.top - tt.offsetHeight - 8) + 'px'
      })
      rej.addEventListener('pointerleave', () => { tt.hidden = true })
      const marcar = (c) => {
        if (!c || !d || (!cfg.filtro && !cfg.filtroColumna)) return
        const poner = cfg.alternar === false ? ctx.set : D.alternar
        if (cfg.filtro) poner(cfg.filtro, claveF(+c.dataset.r)); if (cfg.filtroColumna) poner(cfg.filtroColumna, claveC(+c.dataset.c))
      }
      rej.addEventListener('click', (e) => marcar(e.target.closest('.cl-c')))
      rej.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const c = e.target.closest('.cl-c'); if (c) { e.preventDefault(); marcar(c) } } })

      return {
        actualizar(datos) {
          d = datos || {}; $('.sub').textContent = d.subtitulo || ''
          d.filas = d.filas || []; d.columnas = d.columnas || []; d.valores = d.valores || []
          if (D.vacio(el, cfg, !d.filas.length || !d.columnas.length)) { rej.innerHTML = ''; forma = ''; return }
          const num = d.valores.flat().filter(isFinite), max = d.max || Math.max(...num, 1e-6)
          // se reconstruye si cambia la cantidad O los nombres (los filtros pueden reordenar)
          const f = JSON.stringify([d.filas, d.columnas, d.titulosFilas || 0])
          if (f !== forma) { forma = f; construir() }
          const fs = cfg.filtro ? ctx.estado[cfg.filtro] : '', cs = cfg.filtroColumna ? ctx.estado[cfg.filtroColumna] : ''
          rej.querySelectorAll('.cl-c').forEach((c) => {
            const r = +c.dataset.r, i = +c.dataset.c, raw = d.valores[r] && d.valores[r][i], v = isFinite(raw) ? +raw : 0
            c.style.background = color(v / max, E); c.setAttribute('aria-label', `${nomF(r)}, ${nomC(i)}: ${D.fmt(raw, dec)} ${d.unidad || ''}`.trim())
            c.tabIndex = cfg.filtro || cfg.filtroColumna ? 0 : -1
            c.classList.toggle('fsel', !!((fs && claveF(r) === fs) || (cs && claveC(i) === cs)))
          })
          rej.classList.toggle('hay-sel', !!(fs || cs))
          $('.cl-esc .hi').textContent = `${D.fmt(max, dec)} ${d.unidad || ''}`.trim()
        }
      }
    }
  }
})()
