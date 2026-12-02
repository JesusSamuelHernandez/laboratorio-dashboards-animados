/* Widget LISTA · mensajes recientes.
   Datos: [{ ini, titulo, texto, hace, tono:'lima'|'gris'|undefined }]
   Interacción: «Ver todo» despliega el resto; clic en un mensaje lo marca como leído. */
(() => {
  const D = window.DASH
  D.widgets.lista = {
    montar(el, cfg, ctx) {
      el.classList.add('lista')
      el.innerHTML = `<header class="enc"><h2>${cfg.titulo}</h2><button type="button" class="ver" aria-expanded="false">Ver todo</button></header><div class="msgs" role="list"></div>`
      const msgs = el.querySelector('.msgs'), ver = el.querySelector('.ver'), N = cfg.visibles || 3
      let abierto = false, leidos = new Set(), n = 0
      const altura = () => { const k = abierto ? msgs.children.length : Math.min(N, msgs.children.length); msgs.style.maxHeight = ((k ? msgs.children[0].offsetHeight : 0) * k + (k - 1) * 2 + 2) + 'px' }
      ver.addEventListener('click', () => { abierto = !abierto; ver.textContent = abierto ? 'Ver menos' : 'Ver todo'; ver.setAttribute('aria-expanded', abierto); altura() })
      return {
        actualizar(lista) {
          msgs.innerHTML = ''
          lista.forEach((m, i) => {
            const b = D.h('button', 'msg' + (leidos.has(m.titulo + m.texto) ? ' leido' : ''), `<span class="av ${m.tono || ''}" style="margin:0;display:grid;font-size:12.5px">${m.ini}</span><div><b>${m.titulo}</b><span>${m.texto}</span></div><em>${m.hace}</em>`)
            b.type = 'button'; b.setAttribute('role', 'listitem')
            b.addEventListener('click', () => { leidos.add(m.titulo + m.texto); b.classList.add('leido') })
            msgs.appendChild(b)
          })
          ver.hidden = lista.length <= N
          requestAnimationFrame(altura)
          // el ancho puede cambiar la altura de las filas
          if (!this._ro && window.ResizeObserver) { this._ro = new ResizeObserver(altura); this._ro.observe(msgs) }
        }
      }
    }
  }
})()
