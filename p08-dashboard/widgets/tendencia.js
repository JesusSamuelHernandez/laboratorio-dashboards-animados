/* Widget TENDENCIA · gráfica de líneas grande con varias series, cursor con tooltip y leyenda que activa/desactiva series.
   Datos: { subtitulo, unidad, etiquetas[] (marcas del eje; '' = sin marca), titulos[] (opcional, título del tooltip),
            series:[{ nombre, valores[], color (CSS), discontinua?, area? }] }
   Config: titulo
   Se dibuja a tamaño real (SVG sin deformar) y se redibuja al cambiar el tamaño del contenedor. */
(() => {
  const D = window.DASH
  let uid = 0

  D.widgets.tendencia = {
    montar(el, cfg, ctx) {
      el.classList.add('tend')
      const id = 'ta' + (++uid)
      el.innerHTML = `
        <header class="enc">
          <div><h2>${D.esc(cfg.titulo)}</h2><p class="sub"></p></div>
          <div class="ctls"><div class="lt" role="group" aria-label="Series"></div>
            <button type="button" class="btn amp" aria-label="${ctx.grande ? 'Cerrar vista ampliada' : 'Ampliar gráfica'}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div>
        </header>
        <div class="lienzo"><svg class="tsvg" role="img"></svg><div class="tt" hidden></div></div>`
      const $ = (s) => el.querySelector(s)
      const svg = $('.tsvg'), lienzo = $('.lienzo'), tt = $('.tt'), lt = $('.lt')
      $('.amp').addEventListener('click', () => ctx.ampliar())

      const M = { l: 48, r: 18, t: 14, b: 30 }
      let d = null, geo = null
      const apagadas = new Set()

      const leyenda = () => {
        lt.innerHTML = ''
        d.series.forEach((s, i) => {
          const b = D.h('button', 'lt-i', `<i style="background:${s.color}"></i>${D.esc(s.nombre)}`); b.type = 'button'
          b.setAttribute('aria-pressed', !apagadas.has(i))
          b.addEventListener('click', () => { apagadas.has(i) ? apagadas.delete(i) : apagadas.add(i); b.setAttribute('aria-pressed', !apagadas.has(i)); pintar(false) })
          lt.appendChild(b)
        })
      }

      const pintar = (anim) => {
        if (!d) return
        const W = lienzo.clientWidth, H = lienzo.clientHeight
        if (W < 60 || H < 60) return
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H)
        const vis = d.series.map((s, i) => ({ s, i })).filter((o) => !apagadas.has(o.i))
        const max = Math.max(1, ...vis.flatMap((o) => o.s.valores)), esc = D.escala(max, 5)
        const n = d.etiquetas.length, iw = W - M.l - M.r, ih = H - M.t - M.b
        const X = (i) => M.l + (n > 1 ? i / (n - 1) : .5) * iw, Y = (v) => M.t + ih - v / esc.tope * ih

        let h = ''
        esc.ticks.forEach((t) => { const y = Y(t); h += `<line class="gl" x1="${M.l}" x2="${W - M.r}" y1="${y}" y2="${y}"/><text x="${M.l - 10}" y="${y + 4}" text-anchor="end">${D.fmt(t, t % 1 ? 1 : 0)}</text>` })
        let ult = -99
        d.etiquetas.forEach((t, i) => { if (t && X(i) - ult >= 54) { ult = X(i); h += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${D.esc(t)}</text>` } })
        let primera = true
        vis.forEach(({ s }) => {
          const pts = s.valores.map((v, i) => [X(i), Y(v)]), ruta = D.suave(pts)
          if (primera && s.area !== false) {
            h += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${s.color}" stop-opacity=".34"/><stop offset="1" style="stop-color:${s.color}" stop-opacity="0"/></linearGradient></defs>`
            h += `<path class="area" d="${ruta}L${X(n - 1)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="url(#${id})"/>`
          }
          primera = false
          h += `<path class="ln${s.discontinua ? ' disc' : ''}" d="${ruta}" style="stroke:${s.color}"/>`
        })
        h += `<line class="vl" y1="${M.t}" y2="${M.t + ih}"/>` + vis.map(({ s }) => `<circle class="hp" r="5" style="fill:${s.color}"/>`).join('')
        svg.innerHTML = h
        svg.classList.toggle('anim', !!anim && !D.reduce)
        if (anim) svg.querySelectorAll('.ln:not(.disc)').forEach((p, k) => setTimeout(() => D.trazar(p, 1.2), k * 120))
        geo = { X, Y, n, iw, vis, W }
      }

      // cursor: línea vertical + puntos + tooltip
      const vl = () => svg.querySelector('.vl'), pts = () => svg.querySelectorAll('.hp')
      const ocultar = () => { tt.hidden = true; const l = vl(); if (l) l.style.opacity = 0; pts().forEach((p) => { p.style.opacity = 0 }) }
      lienzo.addEventListener('pointermove', (e) => {
        if (!geo || !geo.vis.length) return
        const r = lienzo.getBoundingClientRect(), i = Math.max(0, Math.min(geo.n - 1, Math.round((e.clientX - r.left - M.l) / geo.iw * (geo.n - 1))))
        const x = geo.X(i), l = vl(); l.setAttribute('x1', x); l.setAttribute('x2', x); l.style.opacity = 1
        pts().forEach((p, k) => { p.setAttribute('cx', x); p.setAttribute('cy', geo.Y(geo.vis[k].s.valores[i])); p.style.opacity = 1 })
        tt.innerHTML = `<b>${D.esc((d.titulos && d.titulos[i]) || d.etiquetas[i] || '')}</b>` + geo.vis.map(({ s }) => `<span><i style="background:${s.color}"></i>${D.esc(s.nombre)}<em>${D.fmt(s.valores[i], 1)} ${D.esc(d.unidad || '')}</em></span>`).join('')
        tt.hidden = false
        const ancho = tt.offsetWidth, izq = x + 16 + ancho > geo.W - 4
        tt.style.left = (izq ? x - 16 - ancho : x + 16) + 'px'; tt.style.top = (M.t + 6) + 'px'
      })
      lienzo.addEventListener('pointerleave', ocultar)
      D.medir(lienzo, () => pintar(false))

      return {
        actualizar(datos) {
          const cambioSeries = !d || d.series.length !== datos.series.length
          d = datos; $('.sub').textContent = d.subtitulo || ''
          if (cambioSeries) { apagadas.clear(); leyenda() }
          svg.setAttribute('aria-label', `${cfg.titulo}. ` + d.series.map((s) => `${s.nombre}: ${D.fmt(s.valores[s.valores.length - 1], 1)} ${d.unidad || ''}`).join('; '))
          pintar(true)
        }
      }
    }
  }
})()
