/* Widget KPI · una fila de tarjetas con número animado, variación y mini-línea.
   Datos: { items:[{ etiqueta, valor, dec, prefijo, unidad, delta?(%), invertir?, sub?, icono?, serie?[] }] }
   - Solo etiqueta y valor son obligatorios: sin delta no hay etiqueta de variación; con menos de 2 puntos en serie no hay mini-línea.
   - delta: variación en %; verde si es positiva, coral si es negativa. Con invertir:true se invierte (p. ej. «gastar menos agua» es bueno).
   - icono: nombre de DASH.ic (opcional).   Config: textos (opcional). Con items:[] muestra «Sin datos». */
(() => {
  const D = window.DASH
  let uid = 0

  D.widgets.kpi = {
    montar(el, cfg) {
      el.classList.add('kpis')
      const rej = D.h('div', 'kpi-rej'); el.appendChild(rej)
      let tarjetas = []

      const crear = (n) => {
        rej.innerHTML = ''
        tarjetas = Array.from({ length: n }, () => {
          const id = 'kg' + (++uid)
          const c = D.h('article', 'vidrio kpi', `
            <div class="fila"><span class="et"></span><span class="ic"></span></div>
            <div class="num"><strong><small class="pre"></small><span class="n">0</span><small class="u"></small></strong><span class="delta"></span></div>
            <p class="sub"></p>
            <div class="mini"><svg viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--a4)" stop-opacity=".5"/><stop offset="1" style="stop-color:var(--a4)" stop-opacity="0"/></linearGradient></defs>
              <path class="rel" fill="url(#${id})"/><path class="linea"/></svg></div>`)
          c.tabIndex = 0; rej.appendChild(c); return c
        })
      }

      return {
        actualizar(d) {
          const items = (d && d.items) || []
          if (D.vacio(el, cfg, !items.length)) return
          if (tarjetas.length !== items.length) crear(items.length)
          items.forEach((it, i) => {
            const c = tarjetas[i], q = (s) => c.querySelector(s)
            q('.et').textContent = it.etiqueta
            q('.ic').innerHTML = it.icono ? (D.ic[it.icono] || '') : ''
            q('.pre').textContent = it.prefijo || ''; q('.u').textContent = it.unidad || ''
            D.animarNumero(q('.n'), it.valor, it.dec || 0, .9)
            const dl = q('.delta'), hayDelta = it.delta != null && isFinite(it.delta), bueno = (it.delta >= 0) !== !!it.invertir
            dl.hidden = !hayDelta
            dl.textContent = hayDelta ? `${it.delta >= 0 ? '▲' : '▼'} ${D.fmt(Math.abs(it.delta), 1)}%` : ''; dl.className = 'delta ' + (hayDelta ? (bueno ? 'up' : 'down') : '')
            q('.sub').textContent = it.sub || ''
            c.setAttribute('aria-label', `${it.etiqueta}: ${(it.prefijo || '')}${D.fmt(it.valor, it.dec || 0)} ${it.unidad || ''}${hayDelta ? ', ' + dl.textContent : ''}`)
            // mini-línea (solo con 2 puntos o más)
            const s = (it.serie || []).filter((v) => isFinite(v)), mini = q('.mini'); mini.hidden = s.length < 2
            if (s.length < 2) return
            const lo = Math.min(...s), hi = Math.max(...s), pad = (hi - lo) * .12 || 1
            const pts = s.map((v, k) => [k / (s.length - 1) * 100, 31 - (v - (lo - pad)) / (hi - lo + pad * 2) * 27])
            const ruta = D.suave(pts)
            q('.linea').setAttribute('d', ruta); q('.rel').setAttribute('d', ruta + 'L100 34L0 34Z')
            D.revelar(q('svg'), 1.1)
          })
        }
      }
    }
  }
})()
