/* Widget DIVERGENTE · barras horizontales que parten de un eje central: positivas a la derecha, negativas a la izquierda.
   Datos: { subtitulo, unidad, items:[{ nombre, valor, campo? }] }  (el orden lo decide quien da los datos)
   Config: titulo, etiquetas:{ neg:'Below', pos:'Above' }, filtro:'campo' (clic en una barra con item.campo cambia ese filtro)
   La escala es simétrica (el mayor valor absoluto llena la mitad de la pista) para que izquierda y derecha se comparen con justicia. */
(() => {
  const D = window.DASH

  D.widgets.divergente = {
    montar(el, cfg, ctx) {
      el.classList.add('dive')
      const E = Object.assign({ neg: 'Below', pos: 'Above' }, cfg.etiquetas), filtro = cfg.filtro || 'campo'
      el.innerHTML = `
        <header class="enc">
          <div><h2>${D.esc(cfg.titulo)}</h2><p class="sub"></p></div>
          <div class="ctls"><button type="button" class="btn amp" aria-label="${ctx.grande ? 'Cerrar vista ampliada' : 'Ampliar gráfica'}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div>
        </header>
        <div class="dv" role="list"></div>
        <div class="dv-leg"><span><i class="neg"></i>${D.esc(E.neg)}</span><span>${D.esc(E.pos)}<i class="pos"></i></span></div>`
      const $ = (s) => el.querySelector(s), dv = $('.dv')
      $('.amp').addEventListener('click', () => ctx.ampliar())
      dv.addEventListener('click', (e) => { const f = e.target.closest('.dv-f'); if (f && f.dataset.k) ctx.set(filtro, f.dataset.k) })
      dv.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const f = e.target.closest('.dv-f'); if (f && f.dataset.k) ctx.set(filtro, f.dataset.k) } })

      return {
        actualizar(d) {
          $('.sub').textContent = d.subtitulo || ''
          const max = Math.max(...d.items.map((i) => Math.abs(i.valor)), 1e-6), u = d.unidad || '', sel = ctx.estado[filtro]
          dv.classList.remove('go')
          dv.innerHTML = d.items.map((it, i) => {
            const w = Math.abs(it.valor) / max * 36, neg = it.valor < 0   // 40 % de la pista como máximo: deja sitio a la etiqueta del valor
            const txt = `${neg ? '−' : '+'}${D.fmt(Math.abs(it.valor), 1)}${u}`
            return `<div class="dv-f${it.campo && it.campo === sel ? ' fsel' : ''}" role="listitem" tabindex="0" data-k="${D.esc(it.campo || '')}" aria-label="${D.esc(it.nombre)}: ${txt}">
              <span class="dv-n">${D.esc(it.nombre)}</span>
              <div class="dv-p"><i class="dv-eje"></i>
                <i class="dv-b ${neg ? 'neg' : 'pos'}" style="width:${w}%;transition-delay:${i * 45}ms"></i>
                <em class="dv-v" style="${neg ? 'right' : 'left'}:calc(50% + ${w}% + 8px);transition-delay:${i * 45 + 300}ms">${txt}</em></div></div>`
          }).join('')
          void dv.offsetWidth
          requestAnimationFrame(() => dv.classList.add('go'))
        }
      }
    }
  }
})()
