/* Widget CALOR · mapa de calor: cuadrícula filas × columnas donde el color indica la intensidad.
   Datos: { subtitulo, unidad, filas:[nombre], columnas:[nombre], valores:[fila][columna] (números ≥ 0), max? }
   Config: titulo, cadaEtiqueta:n (mostrar una etiqueta de columna cada n; por defecto se calcula)
   Escala de color: transparente → color secundario (--c2) → acento claro (--a1). Todo sale de tokens del tema. */
(() => {
  const D = window.DASH

  const color = (t) => (t <= 0 ? 'rgba(var(--w),.05)'
    : t < .5 ? `color-mix(in srgb, var(--c2) ${(t * 200).toFixed(0)}%, rgba(var(--w),.05))`
      : `color-mix(in srgb, var(--c-alto) ${((t - .5) * 200).toFixed(0)}%, var(--c2))`)

  D.widgets.calor = {
    montar(el, cfg, ctx) {
      el.classList.add('calor')
      el.innerHTML = `
        <header class="enc">
          <div><h2>${D.esc(cfg.titulo)}</h2><p class="sub"></p></div>
          <div class="ctls"><button type="button" class="btn amp" aria-label="${ctx.grande ? 'Cerrar vista ampliada' : 'Ampliar gráfica'}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div>
        </header>
        <div class="cl-cuerpo"><div class="cl-rej" role="grid"></div><div class="tt" hidden></div></div>
        <div class="cl-esc"><span class="lo">0</span><i></i><span class="hi"></span></div>`
      const $ = (s) => el.querySelector(s), rej = $('.cl-rej'), tt = $('.tt'), cuerpo = $('.cl-cuerpo')
      $('.amp').addEventListener('click', () => ctx.ampliar())
      let d = null, forma = ''

      const construir = () => {
        const nC = d.columnas.length, cada = cfg.cadaEtiqueta || (nC > 16 ? 4 : nC > 10 ? 2 : 1)
        rej.style.gridTemplateColumns = `46px repeat(${nC}, minmax(0,1fr))`
        let h = '<span></span>' + d.columnas.map((c, i) => `<span class="cl-ec">${i % cada === 0 ? D.esc(c) : ''}</span>`).join('')
        d.filas.forEach((f, r) => {
          h += `<span class="cl-ef">${D.esc(f)}</span>`
          d.columnas.forEach((c, i) => { h += `<i class="cl-c" role="gridcell" data-r="${r}" data-c="${i}" style="animation-delay:${(r * 18 + i * 14)}ms"></i>` })
        })
        rej.innerHTML = h
      }

      rej.addEventListener('pointerover', (e) => {
        const c = e.target.closest('.cl-c'); if (!c) return
        const r = +c.dataset.r, i = +c.dataset.c
        tt.innerHTML = `<b>${D.esc(d.filas[r])} · ${D.esc(d.columnas[i])}</b><span>${D.esc(d.nombreValor || 'Value')}<em>${D.fmt(d.valores[r][i], 1)} ${D.esc(d.unidad || '')}</em></span>`
        tt.hidden = false
        const a = c.getBoundingClientRect(), b = cuerpo.getBoundingClientRect(), ancho = tt.offsetWidth
        const x = a.left - b.left + a.width / 2 - ancho / 2
        tt.style.left = Math.max(0, Math.min(b.width - ancho, x)) + 'px'; tt.style.top = (a.top - b.top - tt.offsetHeight - 8) + 'px'
      })
      rej.addEventListener('pointerleave', () => { tt.hidden = true })

      return {
        actualizar(datos) {
          d = datos; $('.sub').textContent = d.subtitulo || ''
          const max = d.max || Math.max(...d.valores.flat(), 1e-6)
          const f = d.filas.length + 'x' + d.columnas.length
          if (f !== forma) { forma = f; construir() }
          rej.querySelectorAll('.cl-c').forEach((c) => {
            const v = d.valores[+c.dataset.r][+c.dataset.c]
            c.style.background = color(v / max); c.setAttribute('aria-label', `${d.filas[+c.dataset.r]}, ${d.columnas[+c.dataset.c]}: ${D.fmt(v, 1)} ${d.unidad || ''}`)
          })
          $('.cl-esc .hi').textContent = `${D.fmt(max, 1)} ${d.unidad || ''}`
        }
      }
    }
  }
})()
