/* Widget CABECERA · marca, selector, tema y, si se piden, buscador, notificaciones y usuario.
   Config (todo opcional):
     titulo | marca   texto de la marca;  punto:true añade un punto de color;  logo:'url' (imagen) o icono:'nombre de DASH.ic';  alt: texto alternativo del logo
     buscador:{ filtro, placeholder? }   caja de búsqueda que escribe en ese filtro (Enter elige la primera opción del selector que coincida)
     campana:true                        botón de notificaciones (marca como leídas con un clic)
     usuario:{ ini, nombre, rol }        bloque de usuario
     selector:{ filtro, etiqueta, opciones:[[id, nombre]] }   selector desplegable ligado a un filtro
     textos                              sobrescribe los textos (buscar, buscarEtiqueta, notificaciones, tema, selector)
   Sin buscador, campana ni usuario no se dibujan. */
(() => {
  const D = window.DASH
  D.widgets.cabecera = {
    montar(el, cfg, ctx) {
      el.classList.add('cab')
      const B = cfg.buscador, U = cfg.usuario, titulo = cfg.titulo != null ? cfg.titulo : cfg.marca || ''
      const marca = cfg.logo ? `<i class="logo-img"><img src="${D.esc(cfg.logo)}" alt="${D.esc(cfg.alt || '')}" /></i>` : cfg.icono ? `<i>${D.ic[cfg.icono] || ''}</i>` : ''
      el.innerHTML = `
        <div class="logo">${marca}${titulo ? `<span>${D.esc(titulo)}${cfg.punto ? '<b>.</b>' : ''}</span>` : ''}</div>
        ${B ? `<label class="busca">${D.ic.lupa}<input type="search" placeholder="${D.esc(B.placeholder || D.t('buscar', null, cfg))}" aria-label="${D.esc(D.t('buscarEtiqueta', null, cfg))}" /></label>` : ''}
        <span class="esp"></span>
        ${cfg.selector ? `<div class="sel csel"><button type="button" class="btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${D.esc(cfg.selector.etiqueta || D.t('selector', null, cfg))}"><span class="txt"></span>${D.ic.chevron}</button><div class="menu" role="listbox"></div></div>` : ''}
        ${D.config.temas ? `<div class="sel tsel"><button type="button" class="btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${D.esc(D.t('tema', null, cfg))}"><i class="muestra"></i><span class="txt"></span>${D.ic.chevron}</button><div class="menu" role="listbox"></div></div>` : ''}
        ${cfg.campana ? `<div class="camp"><button type="button" class="btn" aria-label="${D.esc(D.t('notificaciones', null, cfg))}" style="border-radius:50%;padding:0">${D.ic.campana}</button><i class="punto"></i></div>` : ''}
        ${U ? `<div class="usr"><span class="av">${D.esc(U.ini || '')}</span><div><b>${D.esc(U.nombre || '')}</b>${U.rol ? `<small>${D.esc(U.rol)}</small>` : ''}</div></div>` : ''}`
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
      if (inp && B && B.filtro) {
        inp.addEventListener('input', () => ctx.set(B.filtro, inp.value))
        inp.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' || !S) return
          const q = inp.value.trim().toLowerCase(), o = S.opciones.find((x) => x[1].toLowerCase().includes(q) || String(x[0]).toLowerCase() === q); if (o) ctx.set(S.filtro, o[0])
        })
      }
      const camp = el.querySelector('.camp .btn'); if (camp) camp.addEventListener('click', () => el.querySelector('.camp').classList.toggle('leida'))
      return {}
    }
  }
})()
