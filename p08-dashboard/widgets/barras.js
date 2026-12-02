/* Widget BARRAS · gráfica de columnas con selector de periodo, ajustes (métrica / orden) y vista ampliada.
   Datos: { etiquetas[], valores[], unidad?, subtitulo?, titulos?[] (nombre completo para tooltip y aria-label), claves?[] (valor del filtro por columna) }
   Config: titulo, textos?, decimales? (por defecto 0 si los valores son enteros, si no 2),
           claves:{ periodo?, metrica?, orden? } → nombres de los filtros de cada control; un control sin clave no se dibuja,
           periodos[] (con claves.periodo), metricas[[id, etiqueta]] (con claves.metrica),
           filtro?: nombre del filtro que se fija al hacer clic en una columna (segundo clic lo quita; alternar:false lo desactiva).
   Con valores:[] muestra «Sin datos». */
(() => {
  const D = window.DASH

  D.widgets.barras = {
    montar(el, cfg, ctx) {
      el.classList.add('barras')
      const K = cfg.claves || {}, filtro = cfg.filtro
      el.innerHTML = `
        <header class="enc">
          <div><h2>${cfg.titulo}</h2><p class="sub"></p></div>
          <div class="ctls">
            ${K.periodo ? `<div class="sel per"><button type="button" class="btn" aria-haspopup="listbox" aria-expanded="false"><span class="txt"></span>${D.ic.chevron}</button><div class="menu" role="listbox" aria-label="${D.esc(D.t('periodo', null, cfg))}"></div></div>` : ''}
            ${K.metrica || K.orden ? `<div class="sel aj"><button type="button" class="btn" aria-haspopup="true" aria-expanded="false" aria-label="${D.esc(D.t('ajustes', null, cfg))}">${D.ic.ajustes}</button><div class="menu" aria-label="${D.esc(D.t('ajustesMenu', null, cfg))}"></div></div>` : ''}
            <button type="button" class="btn amp" aria-label="${D.esc(ctx.grande ? D.t('cerrarAmpliada', null, cfg) : D.t('ampliar', null, cfg))}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button>
          </div>
        </header>
        <div class="graf"><div class="ejey"></div><div class="cols"><div class="base"></div></div></div>`
      const $ = (s) => el.querySelector(s)
      const txt = $('.per .txt'), menuP = $('.per .menu'), menuA = $('.aj .menu'), ejey = $('.ejey'), cols = $('.cols')
      const etq = (p) => D.t('periodoItem', { n: p }, cfg)

      // --- selector de periodo (solo si hay clave de filtro) ---
      let dp = null
      if (K.periodo) {
        ;(cfg.periodos || [3, 6, 12]).forEach((p) => {
          const b = D.h('button', null, etq(p)); b.type = 'button'; b.setAttribute('role', 'option'); b.dataset.p = p
          b.addEventListener('click', () => { ctx.set(K.periodo, p); dp.cerrar(); $('.per .btn').focus() })
          menuP.appendChild(b)
        })
        dp = D.desplegable($('.per .btn'), menuP)
      }

      // --- ajustes: métrica y orden ---
      const grupo = (titulo, clave, opciones) => {
        menuA.appendChild(D.h('h4', null, titulo))
        opciones.forEach(([id, nombre]) => {
          const b = D.h('button', 'opc', nombre); b.type = 'button'; b.dataset.k = clave; b.dataset.v = id
          b.addEventListener('click', () => { ctx.set(clave, id); da.cerrar(); $('.aj .btn').focus() })
          menuA.appendChild(b)
        })
      }
      let da = null
      if (menuA) {
        if (K.metrica && cfg.metricas) grupo(D.t('metrica', null, cfg), K.metrica, cfg.metricas)
        if (K.orden) grupo(D.t('orden', null, cfg), K.orden, [['tiempo', D.t('cronologico', null, cfg)], ['mayor', D.t('mayorMenor', null, cfg)]])
        da = D.desplegable($('.aj .btn'), menuA)
      }
      $('.amp').addEventListener('click', () => ctx.ampliar())

      let hover = -1, mayor = 0, valores = [], unidad = '', claves = []
      const elegir = (i) => { if (!filtro || i < 0) return; const k = claves[i]; cfg.alternar === false ? ctx.set(filtro, k) : D.alternar(filtro, k) }
      const pintarOn = () => [...cols.querySelectorAll('.col')].forEach((c, i) => c.classList.toggle('on', i === (hover >= 0 ? hover : mayor)))
      cols.addEventListener('pointerleave', () => { hover = -1; pintarOn() })

      return {
        actualizar(d) {
          d = d || {}; d.etiquetas = d.etiquetas || []
          const e = ctx.estado
          $('.sub').textContent = d.subtitulo || ''
          if (K.periodo) { txt.textContent = etq(e[K.periodo]); menuP.querySelectorAll('[role="option"]').forEach((b) => b.setAttribute('aria-selected', +b.dataset.p === +e[K.periodo])) }
          if (menuA) menuA.querySelectorAll('.opc').forEach((b) => b.classList.toggle('sel', e[b.dataset.k] === b.dataset.v))

          valores = (d.valores || []).map((v) => (isFinite(v) ? +v : 0)); unidad = d.unidad || ''
          if (D.vacio(el, cfg, !valores.length)) return
          claves = d.claves || d.etiquetas
          const dec = cfg.decimales != null ? cfg.decimales : valores.every(Number.isInteger) ? 0 : 2
          const max = Math.max(...valores, 0), esc = D.escala(max || 1, 5)
          mayor = valores.indexOf(max); hover = -1

          // eje Y calculado de los datos
          ejey.innerHTML = ''
          esc.ticks.forEach((t) => { const s = D.h('span', null, D.fmt(t, t % 1 ? 1 : 0)); s.style.bottom = (t / esc.tope * 100) + '%'; ejey.appendChild(s) })

          // columnas: se reconstruyen si cambia la cantidad; si no, solo se actualizan (las barras se animan)
          let cs = [...cols.querySelectorAll('.col')]
          const nuevas = cs.length !== d.etiquetas.length
          if (nuevas) {
            cs.forEach((c) => c.remove()); cs = []
            d.etiquetas.forEach((m, i) => {
              const c = D.h('div', 'col', `<div class="pista"><i class="barra"></i></div><span class="mes"></span><span class="tip"></span>`)
              c.tabIndex = 0; c.setAttribute('role', filtro ? 'button' : 'img')
              c.addEventListener('click', () => elegir(i))
              c.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); elegir(i) } })
              c.addEventListener('pointerenter', () => { hover = i; pintarOn() })
              c.addEventListener('focus', () => { hover = i; pintarOn() })
              c.addEventListener('blur', () => { hover = -1; pintarOn() })
              cols.appendChild(c); cs.push(c)
            })
          }
          cs.forEach((c, i) => {
            const nombre = (d.titulos && d.titulos[i]) || d.etiquetas[i]
            c.querySelector('.mes').textContent = d.etiquetas[i]
            c.querySelector('.tip').textContent = `${D.fmt(valores[i], dec)} ${unidad}`.trim()
            c.setAttribute('aria-label', `${nombre}: ${D.fmt(valores[i], dec)} ${unidad}`.trim())
            c.dataset.i = i
            c.classList.toggle('fsel', !!filtro && ctx.estado[filtro] === claves[i] && claves[i] !== '')
            const b = c.querySelector('.barra')
            b.style.transitionDelay = (nuevas ? .25 + i * .05 : i * .025) + 's, 0s, 0s'
            if (nuevas) { b.style.height = '0%'; void b.offsetHeight }
            requestAnimationFrame(() => { b.style.height = (valores[i] / esc.tope * 100) + '%' })
            c.querySelector('.tip').style.bottom = `calc(38px + (100% - 30px) * ${valores[i] / esc.tope})`
          })
          cols.classList.toggle('hay-sel', !!filtro && !!ctx.estado[filtro] && claves.includes(ctx.estado[filtro]))
          pintarOn()
        }
      }
    }
  }
})()
