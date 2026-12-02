/* Widget DIVERGENTE · barras horizontales que parten de un eje central.
   Dos modos de datos (por fila):
     · valor con signo:  { nombre, valor }        → positivo a la derecha, negativo a la izquierda
     · dos valores:      { nombre, izq, der }     → barras enfrentadas (p. ej. hombres / mujeres), cada lado con su cifra
   Datos: { subtitulo?, unidad?, items:[{ nombre, valor | izq+der, clave? }] }  (el orden lo decide quien da los datos; clave ?? campo ?? nombre = valor del filtro)
   Config: titulo, textos?, decimales? (1 por defecto), colores?:{ izq, der } (colores CSS de cada lado; por defecto coral / acento), etiquetas?:{ neg|izq, pos|der } (leyenda inferior; por defecto «Menos» / «Más»),
           filtro? (nombre del filtro que se fija al hacer clic en una fila; un segundo clic lo quita; alternar:false lo desactiva)
   La escala es simétrica (el mayor valor llena la mitad de la pista) para que izquierda y derecha se comparen con justicia.
   Con items:[] muestra «Sin datos». */
(() => {
  const D = window.DASH

  D.widgets.divergente = {
    montar(el, cfg, ctx) {
      el.classList.add('dive')
      const L = cfg.etiquetas || {}, izqT = L.izq || L.neg || D.t('debajo', null, cfg), derT = L.der || L.pos || D.t('encima', null, cfg)
      const filtro = cfg.filtro, dec = cfg.decimales != null ? cfg.decimales : 1
      el.innerHTML = `
        <header class="enc">
          <div><h2>${D.esc(cfg.titulo)}</h2><p class="sub"></p></div>
          <div class="ctls"><button type="button" class="btn amp" aria-label="${D.esc(ctx.grande ? D.t('cerrarAmpliada', null, cfg) : D.t('ampliar', null, cfg))}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div>
        </header>
        <div class="dv" role="list"></div>
        <div class="dv-leg"><span><i class="neg"></i>${D.esc(izqT)}</span><span>${D.esc(derT)}<i class="pos"></i></span></div>`
      const $ = (s) => el.querySelector(s), dv = $('.dv')
      $('.amp').addEventListener('click', () => ctx.ampliar())
      const elegir = (f) => { if (!filtro || !f || f.dataset.k == null) return; cfg.alternar === false ? ctx.set(filtro, f.dataset.k) : D.alternar(filtro, f.dataset.k) }
      dv.addEventListener('click', (e) => elegir(e.target.closest('.dv-f')))
      dv.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const f = e.target.closest('.dv-f'); if (f) { e.preventDefault(); elegir(f) } } })

      return {
        actualizar(d) {
          d = d || {}; const items = d.items || []
          $('.sub').textContent = d.subtitulo || ''
          if (D.vacio(el, cfg, !items.length)) { dv.innerHTML = ''; return }
          const dos = items.some((i) => i.izq != null || i.der != null)
          const lados = (it) => (dos ? [Math.abs(+it.izq || 0), Math.abs(+it.der || 0)] : [it.valor < 0 ? Math.abs(it.valor) : 0, it.valor >= 0 ? +it.valor || 0 : 0])
          const max = Math.max(...items.flatMap((i) => lados(i)), 1e-6), u = d.unidad || '', sel = filtro ? ctx.estado[filtro] : ''
          const clave = (it) => (it.clave != null ? it.clave : it.campo != null ? it.campo : it.nombre)
          dv.classList.remove('go')
          dv.innerHTML = items.map((it, i) => {
            const [a, b] = lados(it), wa = a / max * 36, wb = b / max * 36   // 40 % de la pista como máximo: deja sitio a la etiqueta del valor
            const ta = dos ? `${D.fmt(a, dec)}${u}` : `−${D.fmt(a, dec)}${u}`, tb = dos ? `${D.fmt(b, dec)}${u}` : `+${D.fmt(b, dec)}${u}`
            const aria = dos ? `${it.nombre}: ${izqT} ${ta}, ${derT} ${tb}` : `${it.nombre}: ${it.valor < 0 ? ta : tb}`
            const ca = cfg.colores && cfg.colores.izq ? `background:${cfg.colores.izq}` : '', cb = cfg.colores && cfg.colores.der ? `background:${cfg.colores.der}` : '', k = clave(it), mostrarA = dos || a > 0, mostrarB = dos || b > 0 || a === 0
            return `<div class="dv-f${filtro && k === sel && k !== '' ? ' fsel' : ''}" role="listitem" tabindex="${filtro ? 0 : -1}" data-k="${D.esc(k)}" aria-label="${D.esc(aria)}">
              <span class="dv-n">${D.esc(it.nombre)}</span>
              <div class="dv-p"><i class="dv-eje"></i>
                ${mostrarA ? `<i class="dv-b neg" style="width:${wa}%;${ca};transition-delay:${i * 45}ms"></i><em class="dv-v" style="right:calc(50% + ${wa}% + 8px);transition-delay:${i * 45 + 300}ms">${ta}</em>` : ''}
                ${mostrarB ? `<i class="dv-b pos" style="width:${wb}%;${cb};transition-delay:${i * 45}ms"></i><em class="dv-v" style="left:calc(50% + ${wb}% + 8px);transition-delay:${i * 45 + 300}ms">${tb}</em>` : ''}</div></div>`
          }).join('')
          dv.classList.toggle('hay-sel', !!filtro && !!sel && items.some((it) => clave(it) === sel))
          void dv.offsetWidth
          requestAnimationFrame(() => dv.classList.add('go'))
        }
      }
    }
  }
})()
