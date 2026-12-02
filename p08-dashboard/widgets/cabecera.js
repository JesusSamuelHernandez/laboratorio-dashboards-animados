/* Widget CABECERA · marca, buscador, notificaciones y usuario.
   Interacción: el buscador escribe en el filtro «busqueda» (atenúa los elementos que no coinciden); Enter selecciona el primer campo coincidente;
   la campana marca las notificaciones como leídas. */
(() => {
  const D = window.DASH
  D.widgets.cabecera = {
    montar(el, cfg, ctx) {
      el.classList.add('cab')
      el.innerHTML = `
        <div class="logo"><i>${D.ic.hoja}</i><span>${cfg.marca}<b>.</b></span></div>
        <label class="busca">${D.ic.lupa}<input type="search" placeholder="${cfg.placeholder || 'Search…'}" aria-label="Buscar" /></label>
        <span class="esp"></span>
        ${cfg.selector ? `<div class="sel csel"><button type="button" class="btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${cfg.selector.etiqueta || 'Selector'}"><span class="txt"></span>${D.ic.chevron}</button><div class="menu" role="listbox"></div></div>` : ''}
        ${D.config.temas ? `<div class="sel tsel"><button type="button" class="btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Tema de color"><i class="muestra"></i><span class="txt"></span>${D.ic.chevron}</button><div class="menu" role="listbox"></div></div>` : ''}
        <div class="camp"><button type="button" class="btn" aria-label="Notificaciones" style="border-radius:50%;padding:0">${D.ic.campana}</button><i class="punto"></i></div>
        <div class="usr"><span class="av">${cfg.usuario.ini}</span><div><b>${cfg.usuario.nombre}</b><small>${cfg.usuario.rol}</small></div></div>`
      const S = cfg.selector
      if (S) {
        const menu = el.querySelector('.csel .menu'), txt = el.querySelector('.csel .txt')
        const marcar = () => { const v = ctx.estado[S.filtro]; txt.textContent = (S.opciones.find((o) => o[0] === v) || S.opciones[0])[1]; menu.querySelectorAll('[role="option"]').forEach((b) => b.setAttribute('aria-selected', b.dataset.v === v)) }
        S.opciones.forEach(([id, nombre]) => { const b = D.h('button', null, nombre); b.type = 'button'; b.setAttribute('role', 'option'); b.dataset.v = id; b.addEventListener('click', () => { ctx.set(S.filtro, id); dd.cerrar(); el.querySelector('.csel .btn').focus() }); menu.appendChild(b) })
        const dd = D.desplegable(el.querySelector('.csel .btn'), menu)
        D.on((k) => { if (k === S.filtro) marcar() }); marcar()
      }
      if (D.config.temas) {
        const menu = el.querySelector('.tsel .menu'), btn = el.querySelector('.tsel .btn'), txt = btn.querySelector('.txt'), mu = btn.querySelector('.muestra')
        const marcar = () => { const t = D.config.temas.find((x) => x.id === ctx.estado.tema) || D.config.temas[0]; txt.textContent = t.nombre; mu.style.background = t.color; menu.querySelectorAll('[role="option"]').forEach((b) => b.setAttribute('aria-selected', b.dataset.v === t.id)) }
        D.config.temas.forEach((t) => { const b = D.h('button', null, `<i class="muestra" style="background:${t.color}"></i>${D.esc(t.nombre)}`); b.type = 'button'; b.setAttribute('role', 'option'); b.dataset.v = t.id
          b.addEventListener('click', () => { ctx.set('tema', t.id); dt.cerrar(); btn.focus() }); menu.appendChild(b) })
        const dt = D.desplegable(btn, menu)
        D.on((k) => { if (k === 'tema') marcar() }); marcar()
      }
      const inp = el.querySelector('input')
      inp.addEventListener('input', () => ctx.set('busqueda', inp.value))
      inp.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return
        if (!S) return
        const q = inp.value.trim().toLowerCase(), o = S.opciones.find((x) => x[1].toLowerCase().includes(q) || x[0].toLowerCase() === q); if (o) ctx.set(S.filtro, o[0])
      })
      el.querySelector('.camp .btn').addEventListener('click', () => el.querySelector('.camp').classList.toggle('leida'))
      return {}
    }
  }
})()
