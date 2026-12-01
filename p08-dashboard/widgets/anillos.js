/* Widget ANILLOS · arcos concéntricos con leyenda.
   Datos: { total, unidadTotal, items:[{ nombre, pct, color }] }
   Interacción: pasar el cursor, enfocar o hacer clic en la leyenda resalta su anillo y muestra sus hectáreas en el centro. */
(() => {
  const D = window.DASH
  const R = [86, 63, 40]                   // radios de los anillos (de fuera hacia dentro)
  const BARRIDO = 270                      // grados que abarca cada anillo completo
  const arco = (r) => { const c = 2 * Math.PI * r; return { c, largo: c * BARRIDO / 360 } }

  D.widgets.anillos = {
    montar(el, cfg, ctx) {
      el.classList.add('anillos')
      el.innerHTML = `
        <header class="enc"><div><h2>${cfg.titulo}</h2><p class="sub">${cfg.subtitulo || ''}</p></div>
          ${ctx.grande ? `<div class="ctls"><button type="button" class="btn amp" aria-label="Cerrar vista ampliada">${D.ic.cerrar}</button></div>` : `<div class="ctls"><button type="button" class="btn amp" aria-label="Ampliar">${D.ic.flecha}</button></div>`}</header>
        <div class="cuerpo">
          <div class="rueda"><svg class="arcos" viewBox="0 0 200 200" aria-hidden="true"></svg><div class="centro"><b></b><small></small></div></div>
          <div class="leyenda"></div>
        </div>`
      el.querySelector('.amp').addEventListener('click', () => ctx.ampliar())
      const svg = el.querySelector('svg.arcos'), leyenda = el.querySelector('.leyenda'), cb = el.querySelector('.centro b'), cs = el.querySelector('.centro small')
      let datos = null, sel = -1

      // rotación para que el arco empiece abajo a la izquierda (225°) y avance en sentido horario
      const pistas = R.map((r) => { const { c, largo } = arco(r); const p = D.svg('circle', { class: 'arco-pista', cx: 100, cy: 100, r, 'stroke-dasharray': `${largo} ${c}`, transform: 'rotate(135 100 100)' }); svg.appendChild(p); return p })
      const arcos = R.map((r, i) => { const p = D.svg('circle', { class: 'arco' + (i === 0 ? ' glow' : ''), cx: 100, cy: 100, r, 'stroke-dasharray': `0 ${arco(r).c}`, transform: 'rotate(135 100 100)' }); svg.appendChild(p); return p })

      const centro = () => {
        const it = datos.items[sel]
        if (it) { D.animarNumero(cb, Math.round(datos.total * it.pct / 100), 0, .5); cs.textContent = it.nombre } else { D.animarNumero(cb, datos.total, 0, .9); cs.textContent = datos.unidadTotal }
        el.classList.toggle('foco', sel >= 0)
        leyenda.querySelectorAll('.leg').forEach((l, i) => l.classList.toggle('on', i === sel))
        arcos.forEach((a, i) => { a.style.opacity = sel < 0 || sel === i ? 1 : .3 })
      }
      const elegir = (i) => { sel = i; if (datos) centro() }

      return {
        actualizar(d) {
          datos = d
          if (!leyenda.children.length || leyenda.children.length !== d.items.length) {
            leyenda.innerHTML = ''
            d.items.forEach((it, i) => {
              const b = D.h('button', 'leg', `<span><i></i><em style="font-style:normal"></em></span><b>0%</b>`); b.type = 'button'
              b.addEventListener('pointerenter', () => elegir(i)); b.addEventListener('pointerleave', () => elegir(-1))
              b.addEventListener('focus', () => elegir(i)); b.addEventListener('blur', () => elegir(-1))
              leyenda.appendChild(b)
            })
          }
          d.items.forEach((it, i) => {
            const b = leyenda.children[i]
            b.querySelector('i').style.background = it.color; b.querySelector('em').textContent = it.nombre
            D.animarNumero(b.querySelector('b'), it.pct, 0, .8, '%')
            const { c, largo } = arco(R[i])
            arcos[i].style.stroke = it.color
            requestAnimationFrame(() => arcos[i].setAttribute('stroke-dasharray', `${largo * it.pct / 100} ${c}`))
          })
          centro()
        }
      }
    }
  }
})()
