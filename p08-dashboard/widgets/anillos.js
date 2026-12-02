/* Widget ANILLOS · arcos concéntricos con leyenda (cualquier número de elementos: los radios se calculan).
   Datos: { total?, unidadTotal?, items:[{ nombre, pct, color, clave? }] }
   Config: titulo, subtitulo?, textos?, filtro? (nombre del filtro que se fija al hacer clic en la leyenda con item.clave ?? item.nombre;
           un segundo clic lo quita; alternar:false lo desactiva)
   Interacción: pasar el cursor o enfocar la leyenda resalta su anillo y muestra su valor en el centro. Con items:[] muestra «Sin datos». */
(() => {
  const D = window.DASH
  const BARRIDO = 270                      // grados que abarca cada anillo completo
  const R0 = 86, R_MIN = 30, PASO_MAX = 23 // radio exterior, radio mínimo y separación máxima entre anillos
  const arco = (r) => { const c = 2 * Math.PI * r; return { c, largo: c * BARRIDO / 360 } }
  const radios = (n) => { const paso = n > 1 ? Math.min(PASO_MAX, (R0 - R_MIN) / (n - 1)) : 0; return Array.from({ length: n }, (_, i) => R0 - paso * i).concat([paso]) }

  D.widgets.anillos = {
    montar(el, cfg, ctx) {
      el.classList.add('anillos')
      const filtro = cfg.filtro
      el.innerHTML = `
        <header class="enc"><div><h2>${D.esc(cfg.titulo)}</h2><p class="sub">${D.esc(cfg.subtitulo || '')}</p></div>
          <div class="ctls"><button type="button" class="btn amp" aria-label="${D.esc(ctx.grande ? D.t('cerrarAmpliada', null, cfg) : D.t('ampliar', null, cfg))}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div></header>
        <div class="cuerpo">
          <div class="rueda"><svg class="arcos" viewBox="0 0 200 200" aria-hidden="true"></svg><div class="centro"><b></b><small></small></div></div>
          <div class="leyenda"></div>
        </div>`
      el.querySelector('.amp').addEventListener('click', () => ctx.ampliar())
      const svg = el.querySelector('svg.arcos'), leyenda = el.querySelector('.leyenda'), cb = el.querySelector('.centro b'), cs = el.querySelector('.centro small')
      let datos = null, sel = -1, arcos = [], R = [], paso = 0

      // se (re)construyen si cambia el número de elementos
      const armar = (n) => {
        svg.innerHTML = ''; const rr = radios(n); paso = rr.pop(); R = rr
        const ancho = Math.max(4, Math.min(15, paso ? paso - 4 : 15))
        // rotación para que el arco empiece abajo a la izquierda (225°) y avance en sentido horario
        R.forEach((r) => { const { c, largo } = arco(r); const p = D.svg('circle', { class: 'arco-pista', cx: 100, cy: 100, r, 'stroke-dasharray': `${largo} ${c}`, transform: 'rotate(135 100 100)' }); p.style.strokeWidth = ancho; svg.appendChild(p) })
        arcos = R.map((r, i) => { const p = D.svg('circle', { class: 'arco' + (i === 0 ? ' glow' : ''), cx: 100, cy: 100, r, 'stroke-dasharray': `0 ${arco(r).c}`, transform: 'rotate(135 100 100)' }); p.style.strokeWidth = ancho; svg.appendChild(p); return p })
        leyenda.innerHTML = ''
        for (let i = 0; i < n; i++) {
          const b = D.h('button', 'leg', `<span><i></i><em style="font-style:normal"></em></span><b>0%</b>`); b.type = 'button'
          b.addEventListener('pointerenter', () => elegir(i)); b.addEventListener('pointerleave', () => elegir(-1))
          b.addEventListener('focus', () => elegir(i)); b.addEventListener('blur', () => elegir(-1))
          if (filtro) b.addEventListener('click', () => { const it = datos.items[i], k = it.clave != null ? it.clave : it.nombre; cfg.alternar === false ? ctx.set(filtro, k) : D.alternar(filtro, k) })
          leyenda.appendChild(b)
        }
      }

      const centro = () => {
        const it = datos.items[sel], hayTotal = datos.total != null && isFinite(datos.total)
        if (it) { hayTotal ? D.animarNumero(cb, Math.round(datos.total * it.pct / 100), 0, .5) : D.animarNumero(cb, it.pct, 0, .5, '%'); cs.textContent = it.nombre }
        else if (hayTotal) { D.animarNumero(cb, datos.total, 0, .9); cs.textContent = datos.unidadTotal || '' }
        else { cb.textContent = ''; cs.textContent = '' }
        el.classList.toggle('foco', sel >= 0)
        leyenda.querySelectorAll('.leg').forEach((l, i) => l.classList.toggle('on', i === sel))
        arcos.forEach((a, i) => { a.style.opacity = sel < 0 || sel === i ? 1 : .3 })
      }
      const elegir = (i) => { sel = i; if (datos && datos.items.length) centro() }

      return {
        actualizar(d) {
          datos = d || { items: [] }; datos.items = datos.items || []
          if (D.vacio(el, cfg, !datos.items.length)) { svg.innerHTML = ''; leyenda.innerHTML = ''; arcos = []; return }
          if (leyenda.children.length !== datos.items.length) armar(datos.items.length)
          sel = Math.min(sel, datos.items.length - 1)
          const hay = filtro && ctx.estado[filtro]
          datos.items.forEach((it, i) => {
            const b = leyenda.children[i], k = it.clave != null ? it.clave : it.nombre, pct = isFinite(it.pct) ? Math.max(0, Math.min(100, it.pct)) : 0
            b.querySelector('i').style.background = it.color; b.querySelector('em').textContent = it.nombre
            b.classList.toggle('fsel', !!hay && hay === k)
            D.animarNumero(b.querySelector('b'), pct, 0, .8, '%')
            const { c, largo } = arco(R[i])
            arcos[i].style.stroke = it.color
            requestAnimationFrame(() => arcos[i].setAttribute('stroke-dasharray', `${largo * pct / 100} ${c}`))
          })
          leyenda.classList.toggle('hay-sel', !!hay && datos.items.some((it) => (it.clave != null ? it.clave : it.nombre) === hay))
          centro()
        }
      }
    }
  }
})()
