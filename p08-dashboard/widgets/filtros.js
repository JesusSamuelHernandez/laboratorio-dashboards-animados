/* Widget FILTROS · selectores, chips de los filtros activos y botón «Limpiar filtros».
   Datos: ninguno (lee y escribe DASH.estado). Opcional: la función de datos puede devolver { controles:[…] } para opciones dinámicas.
   Config:
     controles: [{ filtro, etiqueta, opciones?:[[valor, nombre]] }]
        · con opciones → se dibuja un selector desplegable (la opción con valor '' significa «sin filtro»; si no la pones, se añade «Todos»)
        · sin opciones → solo aporta el chip y el «limpiar» (p. ej. un filtro que fijan otros widgets al hacer clic)
     chips:true (por defecto)      muestra un chip «Etiqueta: valor ×» por cada filtro activo; clic en el chip lo quita
     limpiar:true (por defecto)    botón que vacía todos los filtros de `controles`
     textos?                       limpiarFiltros, todos, quitarFiltro («Quitar filtro {nombre}»)
   Los filtros son valores de DASH.estado; '' = sin filtro. Pon en `usa` los filtros de `controles` para que el widget se repinte.
   Zona sugerida: encima de la cuadrícula o bajo la cabecera, con sinVidrio:true. */
(() => {
  const D = window.DASH

  D.widgets.filtros = {
    montar(el, cfg, ctx) {
      el.classList.add('dsh-filtros')
      const conChips = cfg.chips !== false, conLimpiar = cfg.limpiar !== false
      el.innerHTML = `<div class="dsh-controles"></div>${conChips ? '<div class="dsh-chips" role="list"></div>' : ''}${conLimpiar ? `<button type="button" class="btn dsh-limpiar" hidden>${D.esc(D.t('limpiarFiltros', null, cfg))}</button>` : ''}`
      const ctl = el.querySelector('.dsh-controles'), chips = el.querySelector('.dsh-chips'), limpiar = el.querySelector('.dsh-limpiar')
      let controles = [], firma = '', menus = []

      // los selectores se construyen una vez (y de nuevo solo si cambian las opciones): cada uno registra sus escuchas
      const armar = (cs) => {
        controles = cs; menus = []; ctl.innerHTML = ''
        cs.filter((c) => c.opciones).forEach((c) => {
          const ops = c.opciones.some((o) => o[0] === '') ? c.opciones : [['', D.t('todos', null, cfg)]].concat(c.opciones)
          const caja = D.h('div', 'sel dsh-ctl', `<button type="button" class="btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${D.esc(c.etiqueta || c.filtro)}"><span class="txt"></span>${D.ic.chevron}</button><div class="menu" role="listbox" aria-label="${D.esc(c.etiqueta || c.filtro)}"></div>`)
          const btn = caja.querySelector('.btn'), menu = caja.querySelector('.menu')
          const dd = D.desplegable(btn, menu)
          ops.forEach(([v, nombre]) => {
            const b = D.h('button', null, D.esc(nombre)); b.type = 'button'; b.setAttribute('role', 'option'); b.dataset.v = v
            b.addEventListener('click', () => { ctx.set(c.filtro, v); dd.cerrar(); btn.focus() })
            menu.appendChild(b)
          })
          ctl.appendChild(caja); menus.push({ c, ops, btn, menu })
        })
      }
      const nombreDe = (c, v) => { const o = (c.opciones || []).find((x) => String(x[0]) === String(v)); return o ? o[1] : v }

      if (conChips) chips.addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) ctx.set(b.dataset.f, '') })
      if (conLimpiar) limpiar.addEventListener('click', () => { controles.forEach((c) => ctx.set(c.filtro, '')) })

      return {
        actualizar(d) {
          const cs = (d && d.controles) || cfg.controles || [], f = JSON.stringify(cs)
          if (f !== firma) { firma = f; armar(cs) }
          const e = ctx.estado
          menus.forEach(({ c, ops, btn, menu }) => {
            const v = e[c.filtro] == null ? '' : e[c.filtro]
            btn.querySelector('.txt').textContent = `${c.etiqueta || c.filtro}: ${v === '' ? D.t('todos', null, cfg) : nombreDe(c, v)}`
            menu.querySelectorAll('[role="option"]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.v) === String(v)))
          })
          const activos = cs.filter((c) => e[c.filtro] != null && e[c.filtro] !== '')
          if (conChips) chips.innerHTML = activos.map((c) => { const n = `${c.etiqueta || c.filtro}: ${nombreDe(c, e[c.filtro])}`; return `<button type="button" class="dsh-chip" role="listitem" data-f="${D.esc(c.filtro)}" aria-label="${D.esc(D.t('quitarFiltro', { nombre: n }, cfg))}" title="${D.esc(D.t('quitarFiltro', { nombre: n }, cfg))}">${D.esc(n)}<i aria-hidden="true">×</i></button>` }).join('')
          if (conLimpiar) limpiar.hidden = !activos.length
        }
      }
    }
  }
})()
