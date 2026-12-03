/* Widget CUADRÍCULA · matriz de lado × lado cuadros (10 × 10 = 100 cuadros, cada uno vale 1 %) coloreados por categoría, con leyenda.
   Los cuadros se reparten con el «método del resto mayor»: la suma es siempre exactamente lado² aunque los porcentajes tengan decimales.
   Datos: { subtitulo?, items:[{ nombre, valor|pct, color?, clave? }] }  — `valor` (o `pct`) es la parte de cada categoría; no hace falta que sumen 100.
   Config: titulo, lado? (10), decimales? (0), textos?, filtro? (nombre del filtro que se fija al hacer clic en un cuadro o en la leyenda; segundo clic lo quita; alternar:false lo desactiva)
           colores? ['var(--acento)', …] para los items que no traen color.
   Con items:[] o con todo en cero muestra «Sin datos». */
(() => {
  const D = window.DASH
  const COLORES = ['var(--acento)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)']   // la paleta de 6 categorías del tema

  // reparte `total` cuadros entre las partes (método del resto mayor); devuelve la cantidad de cuadros de cada parte
  const repartir = (partes, total) => {
    const suma = partes.reduce((a, b) => a + b, 0)
    if (!(suma > 0)) return partes.map(() => 0)
    const cuota = partes.map((p) => p / suma * total), base = cuota.map(Math.floor)
    let faltan = total - base.reduce((a, b) => a + b, 0)
    cuota.map((c, i) => [c - Math.floor(c), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, faltan).forEach(([, i]) => { base[i]++ })
    return base
  }
  D.repartir = D.repartir || repartir     // utilidad pública: la comparten otros widgets que necesiten repartir enteros que sumen un total

  D.widgets.cuadricula = {
    montar(el, cfg, ctx) {
      el.classList.add('dsh-cuad')
      const filtro = cfg.filtro, lado = cfg.lado || 10, dec = cfg.decimales || 0, pal = cfg.colores || COLORES
      el.innerHTML = `
        <header class="enc">
          <div><h2>${D.esc(cfg.titulo)}</h2><p class="sub"></p></div>
          <div class="ctls"><button type="button" class="btn amp" aria-label="${D.esc(ctx.grande ? D.t('cerrarAmpliada', null, cfg) : D.t('ampliar', null, cfg))}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div>
        </header>
        <div class="dsh-cuerpo-c"><div class="dsh-rej" role="list" style="grid-template-columns:repeat(${lado},1fr)"></div><div class="dsh-leyenda" role="list"></div></div>`
      el.querySelector('.amp').addEventListener('click', () => ctx.ampliar())
      const rej = el.querySelector('.dsh-rej'), ley = el.querySelector('.dsh-leyenda')
      let items = [], resalte = -1
      const claveDe = (i) => (items[i].clave != null ? items[i].clave : items[i].nombre)
      const elegir = (i) => { if (!filtro || i < 0) return; cfg.alternar === false ? ctx.set(filtro, claveDe(i)) : D.alternar(filtro, claveDe(i)) }
      const marcar = () => {
        rej.querySelectorAll('.dsh-cuadro').forEach((c) => c.classList.toggle('dsh-on', +c.dataset.i === resalte))
        ley.querySelectorAll('.dsh-item').forEach((l) => l.classList.toggle('on', +l.dataset.i === resalte))
        el.classList.toggle('dsh-foco', resalte >= 0)
      }
      const indiceDe = (e) => { const n = e.target.closest('[data-i]'); return n ? +n.dataset.i : -1 }
      ;[rej, ley].forEach((z) => {
        z.addEventListener('pointerover', (e) => { const i = indiceDe(e); if (i !== resalte) { resalte = i; marcar() } })
        z.addEventListener('pointerleave', () => { resalte = -1; marcar() })
        z.addEventListener('click', (e) => elegir(indiceDe(e)))
        z.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const i = indiceDe(e); if (i >= 0) { e.preventDefault(); elegir(i) } } })
      })

      return {
        actualizar(d) {
          d = d || {}
          items = (d.items || []).map((it, i) => Object.assign({}, it, { v: Math.max(0, +(it.valor != null ? it.valor : it.pct) || 0), color: it.color || pal[i % pal.length] }))
          el.querySelector('.sub').textContent = d.subtitulo || ''
          const suma = items.reduce((a, b) => a + b.v, 0)
          if (D.vacio(el, cfg, !items.length || !(suma > 0))) { rej.innerHTML = ''; ley.innerHTML = ''; return }
          const n = repartir(items.map((x) => x.v), lado * lado), sel = filtro ? ctx.estado[filtro] : ''
          let h = ''
          items.forEach((it, i) => { for (let k = 0; k < n[i]; k++) h += `<i class="dsh-cuadro${filtro && sel && claveDe(i) === sel ? ' fsel' : ''}" role="listitem" data-i="${i}" tabindex="${filtro && k === 0 ? 0 : -1}" aria-label="${D.esc(it.nombre)}: ${D.fmt(it.v / suma * 100, dec)} %" style="background:${it.color}"></i>` })
          rej.innerHTML = h
          ley.innerHTML = items.map((it, i) => `<div class="dsh-item${filtro && sel && claveDe(i) === sel ? ' fsel' : ''}" role="listitem" data-i="${i}" tabindex="${filtro ? 0 : -1}"><i style="background:${it.color}"></i><span>${D.esc(it.nombre)}</span><b>${D.fmt(it.v / suma * 100, dec)} %</b></div>`).join('')
          const hay = !!filtro && !!sel && items.some((_, i) => claveDe(i) === sel)
          rej.classList.toggle('hay-sel', hay); ley.classList.toggle('hay-sel', hay)
          marcar()
        }
      }
    }
  }
})()
