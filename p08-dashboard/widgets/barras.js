/* Widget BARRAS · gráfica de columnas con selector de periodo, ajustes (métrica / orden) y vista ampliada.
   Datos: { etiquetas[], valores[], unidad, subtitulo }
   Config: titulo, periodos[], metricas[[id, etiqueta]] */
(() => {
  const D = window.DASH

  // menú desplegable genérico (lo reutilizan otros widgets)
  D.desplegable = (btn, menu) => {
    const cerrar = () => { menu.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false') }
    const abrir = () => { document.dispatchEvent(new Event('dash-cerrar')); menu.classList.add('abierto'); btn.setAttribute('aria-expanded', 'true') }
    btn.addEventListener('click', (e) => { e.stopPropagation(); menu.classList.contains('abierto') ? cerrar() : abrir() })
    document.addEventListener('pointerdown', (e) => { if (menu.isConnected && !menu.contains(e.target) && !btn.contains(e.target)) cerrar() })
    document.addEventListener('dash-cerrar', () => { if (menu.classList.contains('abierto')) cerrar() })
    const items = () => [...menu.querySelectorAll('[role="option"], .opc')]
    const mover = (d) => { const l = items(), i = l.indexOf(document.activeElement); (l[(i + d + l.length) % l.length] || l[0]).focus() }
    btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); abrir(); items()[0] && items()[0].focus() } })
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { cerrar(); btn.focus() } else if (e.key === 'ArrowDown') { e.preventDefault(); mover(1) } else if (e.key === 'ArrowUp') { e.preventDefault(); mover(-1) }
    })
    return { abrir, cerrar }
  }

  D.widgets.barras = {
    montar(el, cfg, ctx) {
      el.classList.add('barras')
      el.innerHTML = `
        <header class="enc">
          <div><h2>${cfg.titulo}</h2><p class="sub"></p></div>
          <div class="ctls">
            <div class="sel per"><button type="button" class="btn" aria-haspopup="listbox" aria-expanded="false"><span class="txt"></span>${D.ic.chevron}</button><div class="menu" role="listbox" aria-label="Periodo"></div></div>
            <div class="sel aj"><button type="button" class="btn" aria-haspopup="true" aria-expanded="false" aria-label="Ajustes de la gráfica">${D.ic.ajustes}</button><div class="menu" aria-label="Ajustes"></div></div>
            <button type="button" class="btn amp" aria-label="${ctx.grande ? 'Cerrar vista ampliada' : 'Ampliar gráfica'}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button>
          </div>
        </header>
        <div class="graf"><div class="ejey"></div><div class="cols"><div class="base"></div></div></div>`
      const $ = (s) => el.querySelector(s)
      const txt = $('.per .txt'), menuP = $('.per .menu'), menuA = $('.aj .menu'), ejey = $('.ejey'), cols = $('.cols')
      const etq = (p) => `Next ${p} mo`

      // --- selector de periodo ---
      ;(cfg.periodos || [3, 6, 12]).forEach((p) => {
        const b = D.h('button', null, etq(p)); b.type = 'button'; b.setAttribute('role', 'option'); b.dataset.p = p
        b.addEventListener('click', () => { ctx.set('periodo', p); dp.cerrar(); $('.per .btn').focus() })
        menuP.appendChild(b)
      })
      const dp = D.desplegable($('.per .btn'), menuP)

      // --- ajustes: métrica y orden ---
      const grupo = (titulo, clave, opciones) => {
        menuA.appendChild(D.h('h4', null, titulo))
        opciones.forEach(([id, nombre]) => {
          const b = D.h('button', 'opc', nombre); b.type = 'button'; b.dataset.k = clave; b.dataset.v = id
          b.addEventListener('click', () => { ctx.set(clave, id); da.cerrar(); $('.aj .btn').focus() })
          menuA.appendChild(b)
        })
      }
      grupo('Métrica', 'metrica', cfg.metricas || [['toneladas', 'Toneladas']])
      grupo('Orden', 'orden', [['tiempo', 'Cronológico'], ['mayor', 'Mayor a menor']])
      const da = D.desplegable($('.aj .btn'), menuA)
      $('.amp').addEventListener('click', () => ctx.ampliar())

      let hover = -1, mayor = 0, valores = [], unidad = ''
      const pintarOn = () => [...cols.querySelectorAll('.col')].forEach((c, i) => c.classList.toggle('on', i === (hover >= 0 ? hover : mayor)))
      cols.addEventListener('pointerleave', () => { hover = -1; pintarOn() })

      return {
        actualizar(d) {
          const e = ctx.estado
          $('.sub').textContent = d.subtitulo
          txt.textContent = etq(e.periodo)
          menuP.querySelectorAll('[role="option"]').forEach((b) => b.setAttribute('aria-selected', +b.dataset.p === e.periodo))
          menuA.querySelectorAll('.opc').forEach((b) => b.classList.toggle('sel', e[b.dataset.k] === b.dataset.v))

          valores = d.valores; unidad = d.unidad
          const max = Math.max(...valores), esc = D.escala(max, 5)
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
              c.tabIndex = 0; c.setAttribute('role', 'img')
              c.addEventListener('pointerenter', () => { hover = i; pintarOn() })
              c.addEventListener('focus', () => { hover = i; pintarOn() })
              c.addEventListener('blur', () => { hover = -1; pintarOn() })
              cols.appendChild(c); cs.push(c)
            })
          }
          cs.forEach((c, i) => {
            c.querySelector('.mes').textContent = d.etiquetas[i]
            c.querySelector('.tip').textContent = `${D.fmt(valores[i], 2)} ${unidad}`
            c.setAttribute('aria-label', `${d.etiquetas[i]}: ${D.fmt(valores[i], 2)} ${unidad}`)
            const b = c.querySelector('.barra')
            b.style.transitionDelay = (nuevas ? .25 + i * .05 : i * .025) + 's, 0s, 0s'
            if (nuevas) { b.style.height = '0%'; void b.offsetHeight }
            requestAnimationFrame(() => { b.style.height = (valores[i] / esc.tope * 100) + '%' })
            c.querySelector('.tip').style.bottom = `calc(38px + (100% - 30px) * ${valores[i] / esc.tope})`
          })
          pintarOn()
        }
      }
    }
  }
})()
