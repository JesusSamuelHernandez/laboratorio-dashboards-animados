/* Widget MAPA · la foto de fondo hace de mapa; encima van marcadores de campos, capas y barra de navegación.
   Datos: { campos:[{id,nombre,cultivo,x,y,estado}], calor:{ id:{ capa:0..1 } } }  (x,y en fracción 0..1 del área)
   Filtros que usa: campo (selección), capa (qué mapa de calor se ve), busqueda (atenúa marcadores que no coinciden). */
(() => {
  const D = window.DASH
  const TINTE = { NDVI: '196,238,106', Moisture: '90,200,230', Yield: '255,190,80', Pivots: '255,255,255' }
  const RAIL = [['cuadro', null, 'Todos'], ['mapa', null, 'Mapa'], ['hoja', 'NDVI', 'NDVI'], ['gota', 'Moisture', 'Humedad'], ['chat', null, 'Mensajes'], ['barras', 'Yield', 'Rendimiento']]

  D.widgets.mapa = {
    montar(el, cfg, ctx) {
      el.classList.add('mapa')
      el.innerHTML = `<div class="capa-calor"></div><nav class="rail" aria-label="Vistas"></nav><div class="marcas"></div><div class="chips" role="group" aria-label="Capas del mapa"></div><div class="escala"><i></i>200 m</div>`
      const $ = (s) => el.querySelector(s), rail = $('.rail'), chips = $('.chips'), marcas = $('.marcas'), calor = $('.capa-calor')
      let vista = 2

      RAIL.forEach(([ic, capa, nombre], i) => {
        const b = D.h('button', i === vista ? 'on' : '', D.ic[ic]); b.type = 'button'; b.setAttribute('aria-label', nombre); b.title = nombre
        b.addEventListener('click', () => { vista = i; rail.querySelectorAll('button').forEach((x, k) => x.classList.toggle('on', k === i)); if (capa) ctx.set('capa', capa) })
        rail.appendChild(b)
      })
      ;(cfg.capas || []).forEach((c) => {
        const b = D.h('button', 'chip', c); b.type = 'button'; b.setAttribute('aria-pressed', 'false')
        b.addEventListener('click', () => { ctx.set('capa', c); rail.querySelectorAll('button').forEach((x, k) => x.classList.toggle('on', RAIL[k][1] === c)) })
        chips.appendChild(b)
      })

      let campos = []
      return {
        actualizar(d) {
          const e = ctx.estado, q = (e.busqueda || '').trim().toLowerCase()
          if (!marcas.children.length) {
            campos = d.campos
            d.campos.forEach((c) => {
              const b = D.h('button', 'mk', `<span class="et">${c.nombre}<em>· ${c.cultivo}</em></span><span class="pt"></span><i class="contorno"></i>`)
              b.type = 'button'; b.style.left = c.x * 100 + '%'; b.style.top = c.y * 100 + '%'; b.dataset.id = c.id
              b.addEventListener('click', () => ctx.set('campo', c.id))
              marcas.appendChild(b)
              const h = D.h('i', 'calor'); h.style.left = c.x * 100 + '%'; h.style.top = c.y * 100 + '%'; h.dataset.id = c.id; calor.appendChild(h)
            })
          }
          d.campos.forEach((c) => {
            const b = marcas.querySelector(`[data-id="${c.id}"]`), on = e.campo === c.id
            b.classList.toggle('on', on); b.classList.toggle('off', !!q && !(c.nombre + ' ' + c.cultivo + ' ' + c.estado).toLowerCase().includes(q))
            b.querySelector('.et').innerHTML = on ? `${c.nombre}<em style="color:#3a5420">· ${c.estado}</em>` : `${c.nombre}<em>· ${c.cultivo}</em>`
            const h = calor.querySelector(`[data-id="${c.id}"]`), v = (d.calor[c.id] || {})[e.capa] || 0
            h.style.background = `radial-gradient(closest-side, rgba(${TINTE[e.capa] || TINTE.NDVI},${(.15 + v * .5).toFixed(2)}), transparent)`
            h.style.opacity = on ? 1 : .6
          })
          chips.querySelectorAll('.chip').forEach((c) => { const on = c.textContent === e.capa; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on) })
        }
      }
    }
  }
})()
