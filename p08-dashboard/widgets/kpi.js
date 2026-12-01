/* Widget KPI · una fila de tarjetas con número animado, variación y mini-línea.
   Datos: { items:[{ etiqueta, valor, dec, prefijo, unidad, delta(%), invertir, sub, icono, serie[] }] }
   - delta: variación en %; verde si es positiva, coral si es negativa. Con invertir:true se invierte (p. ej. «gastar menos agua» es bueno).
   - icono: nombre de DASH.ic.   Config: (nada obligatorio) */
(() => {
  const D = window.DASH
  let uid = 0

  D.widgets.kpi = {
    montar(el) {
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
          if (tarjetas.length !== d.items.length) crear(d.items.length)
          d.items.forEach((it, i) => {
            const c = tarjetas[i], q = (s) => c.querySelector(s)
            q('.et').textContent = it.etiqueta
            q('.ic').innerHTML = D.ic[it.icono] || D.ic.barras
            q('.pre').textContent = it.prefijo || ''; q('.u').textContent = it.unidad || ''
            D.animarNumero(q('.n'), it.valor, it.dec || 0, .9)
            const dl = q('.delta'), bueno = (it.delta >= 0) !== !!it.invertir
            dl.textContent = `${it.delta >= 0 ? '▲' : '▼'} ${Math.abs(it.delta).toFixed(1)}%`; dl.className = 'delta ' + (bueno ? 'up' : 'down')
            q('.sub').textContent = it.sub || ''
            c.setAttribute('aria-label', `${it.etiqueta}: ${(it.prefijo || '')}${D.fmt(it.valor, it.dec || 0)} ${it.unidad || ''}, ${dl.textContent}`)
            // mini-línea
            const s = it.serie || [], lo = Math.min(...s), hi = Math.max(...s), pad = (hi - lo) * .12 || 1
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
