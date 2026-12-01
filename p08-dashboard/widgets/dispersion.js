/* Widget DISPERSIÓN · nube de puntos (x, y) con tamaño y color por grupo, línea de tendencia y tooltip.
   Datos: { subtitulo, ejeX:{titulo,unidad}, ejeY:{titulo,unidad}, grupos:[{ id, nombre, color }],
            puntos:[{ nombre, x, y, r (tamaño relativo), grupo, campo? }] }
   Config: titulo, filtro:'campo' → los puntos con punto.campo igual al filtro se resaltan; clic en un punto cambia el filtro.
   La leyenda activa/desactiva grupos. La línea de tendencia (mínimos cuadrados) se recalcula con los puntos visibles. */
(() => {
  const D = window.DASH

  D.widgets.dispersion = {
    montar(el, cfg, ctx) {
      el.classList.add('disp')
      const filtro = cfg.filtro || 'campo'
      el.innerHTML = `
        <header class="enc">
          <div><h2>${D.esc(cfg.titulo)}</h2><p class="sub"></p></div>
          <div class="ctls"><div class="lt" role="group" aria-label="Grupos"></div>
            <button type="button" class="btn amp" aria-label="${ctx.grande ? 'Cerrar vista ampliada' : 'Ampliar gráfica'}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div>
        </header>
        <div class="lienzo"><svg class="dsvg" role="img"><g class="ejes"></g><line class="reg"/><g class="pts"></g></svg><div class="tt" hidden></div></div>`
      const $ = (s) => el.querySelector(s)
      const svg = $('.dsvg'), lienzo = $('.lienzo'), ejes = $('.ejes'), reg = $('.reg'), pg = $('.pts'), tt = $('.tt'), lt = $('.lt')
      $('.amp').addEventListener('click', () => ctx.ampliar())
      const M = { l: 54, r: 20, t: 14, b: 46 }
      let d = null, pos = []
      const apagados = new Set()

      const leyenda = () => {
        lt.innerHTML = ''
        d.grupos.forEach((g) => {
          const b = D.h('button', 'lt-i', `<i style="background:${g.color}"></i>${D.esc(g.nombre)}`); b.type = 'button'; b.setAttribute('aria-pressed', 'true')
          b.addEventListener('click', () => { apagados.has(g.id) ? apagados.delete(g.id) : apagados.add(g.id); b.setAttribute('aria-pressed', !apagados.has(g.id)); pintar() })
          lt.appendChild(b)
        })
      }

      const pintar = () => {
        if (!d) return
        const W = lienzo.clientWidth, H = lienzo.clientHeight; if (W < 80 || H < 80) return
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H)
        const iw = W - M.l - M.r, ih = H - M.t - M.b
        const ex = D.escala(Math.max(...d.puntos.map((p) => p.x)), 5), ey = D.escala(Math.max(...d.puntos.map((p) => p.y)), 5)
        const X = (v) => M.l + v / ex.tope * iw, Y = (v) => M.t + ih - v / ey.tope * ih
        let h = ''
        ey.ticks.forEach((t) => { const y = Y(t); h += `<line class="gl" x1="${M.l}" x2="${W - M.r}" y1="${y}" y2="${y}"/><text x="${M.l - 10}" y="${y + 4}" text-anchor="end">${D.fmt(t, t % 1 ? 1 : 0)}</text>` })
        ex.ticks.forEach((t) => { const x = X(t); h += `<line class="gl v" x1="${x}" x2="${x}" y1="${M.t}" y2="${M.t + ih}"/><text x="${x}" y="${M.t + ih + 18}" text-anchor="middle">${D.fmt(t, t % 1 ? 1 : 0)}</text>` })
        h += `<text class="tit" x="${M.l + iw / 2}" y="${H - 6}" text-anchor="middle">${D.esc(d.ejeX.titulo)}${d.ejeX.unidad ? ' (' + D.esc(d.ejeX.unidad) + ')' : ''}</text>`
        h += `<text class="tit" transform="translate(14 ${M.t + ih / 2}) rotate(-90)" text-anchor="middle">${D.esc(d.ejeY.titulo)}${d.ejeY.unidad ? ' (' + D.esc(d.ejeY.unidad) + ')' : ''}</text>`
        ejes.innerHTML = h

        const color = Object.fromEntries(d.grupos.map((g) => [g.id, g.color])), nombreG = Object.fromEntries(d.grupos.map((g) => [g.id, g.nombre]))
        const maxR = Math.max(...d.puntos.map((p) => p.r || 1)), sel = ctx.estado[filtro]
        while (pg.children.length < d.puntos.length) { const c = D.svg('circle'); c.style.animationDelay = pg.children.length * 22 + 'ms'; pg.appendChild(c) }
        while (pg.children.length > d.puntos.length) pg.lastChild.remove()
        pos = d.puntos.map((p, i) => {
          const c = pg.children[i], cx = X(p.x), cy = Y(p.y), r = 4.5 + Math.sqrt((p.r || 1) / maxR) * 8, oculto = apagados.has(p.grupo), col = color[p.grupo] || 'var(--acento)'
          c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r); c.style.cx = cx + 'px'; c.style.cy = cy + 'px'; c.style.r = r + 'px'
          c.style.fill = `color-mix(in srgb, ${col} 58%, transparent)`; c.style.stroke = col
          c.classList.toggle('fsel', !!p.campo && p.campo === sel); c.classList.toggle('oculto', oculto); c.dataset.i = i
          return { cx, cy, r, oculto }
        })
        // línea de tendencia con los puntos visibles
        const v = d.puntos.filter((p) => !apagados.has(p.grupo)), n = v.length
        if (n >= 3) {
          const mx = v.reduce((a, p) => a + p.x, 0) / n, my = v.reduce((a, p) => a + p.y, 0) / n
          const sxx = v.reduce((a, p) => a + (p.x - mx) ** 2, 0), b = sxx ? v.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / sxx : 0, a0 = my - b * mx
          const x0 = Math.min(...v.map((p) => p.x)), x1 = Math.max(...v.map((p) => p.x))
          reg.setAttribute('x1', X(x0)); reg.setAttribute('x2', X(x1)); reg.setAttribute('y1', Y(a0 + b * x0)); reg.setAttribute('y2', Y(a0 + b * x1)); reg.style.opacity = 1
        } else reg.style.opacity = 0
      }

      // tooltip y clic
      const mostrar = (i) => {
        const p = d.puntos[i], q = pos[i]; if (!p || q.oculto) return
        tt.innerHTML = `<b>${D.esc(p.nombre)}</b><span>${D.esc((d.grupos.find((g) => g.id === p.grupo) || {}).nombre || '')}</span>
          <span>${D.esc(d.ejeX.titulo)}<em>${D.fmt(p.x, 0)} ${D.esc(d.ejeX.unidad || '')}</em></span><span>${D.esc(d.ejeY.titulo)}<em>${D.fmt(p.y, 1)} ${D.esc(d.ejeY.unidad || '')}</em></span>`
        tt.hidden = false
        const ancho = tt.offsetWidth, izq = q.cx + q.r + 12 + ancho > lienzo.clientWidth
        tt.style.left = (izq ? q.cx - q.r - 12 - ancho : q.cx + q.r + 12) + 'px'; tt.style.top = Math.max(4, q.cy - 28) + 'px'
      }
      pg.addEventListener('pointerover', (e) => { const c = e.target.closest('circle'); if (c) mostrar(+c.dataset.i) })
      pg.addEventListener('pointerleave', () => { tt.hidden = true })
      pg.addEventListener('click', (e) => { const c = e.target.closest('circle'); if (!c) return; const p = d.puntos[+c.dataset.i]; if (p && p.campo) ctx.set(filtro, p.campo) })

      // al redimensionar se apagan las transiciones para que los puntos no «naden»
      let tr; D.medir(lienzo, () => { lienzo.classList.add('rs'); pintar(); clearTimeout(tr); tr = setTimeout(() => lienzo.classList.remove('rs'), 120) })

      return {
        actualizar(datos) {
          const nuevo = !d || d.grupos.length !== datos.grupos.length
          d = datos; $('.sub').textContent = d.subtitulo || ''
          if (nuevo) { apagados.clear(); leyenda() }
          svg.setAttribute('aria-label', `${cfg.titulo}: ${d.puntos.length} puntos, ${d.ejeX.titulo} frente a ${d.ejeY.titulo}`)
          pintar()
        }
      }
    }
  }
})()
