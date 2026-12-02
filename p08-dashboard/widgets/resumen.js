/* Widget RESUMEN · cuatro tarjetas pequeñas; la CLAVE de cada una define su gráfico, no su significado:
     area    → número + línea con área          { valor, unidad, badge, serie[] }
     palos   → número + palitos con tope        { valor, max, badge, serie[] }
     linea   → número + línea sobre puntos      { valor, unidad, badge, serie[] }
     medidor → porcentaje en semicírculo        { valor, etiqueta }
   Config: titulo, etiquetas:{area,palos,linea,medidor}, iconos:{...} (nombres de DASH.ic)
   Interacción: pasar el cursor por las líneas muestra el valor de ese punto; los palos se resaltan al pasar el cursor. */
(() => {
  const D = window.DASH

  // serie → ruta SVG en un lienzo 100 × 40 (se estira con preserveAspectRatio="none")
  const ruta = (serie, lo, hi) => serie.map((v, i) => `${i ? 'L' : 'M'}${(i / (serie.length - 1) * 100).toFixed(2)} ${(38 - (v - lo) / (hi - lo || 1) * 34).toFixed(2)}`).join('')

  // gráfica de línea con cursor interactivo; devuelve funciones para refrescar
  function lineaInteractiva(caja, { area, fmt, setValor }) {
    caja.innerHTML = `${area ? '' : '<div class="puntos-fondo"></div>'}<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="g${area ? 'a' : 'b'}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--a4)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--a4)" stop-opacity="0"/></linearGradient></defs>
      ${area ? `<path class="rel" fill="url(#ga)"/>` : ''}<path class="linea" ${area ? '' : 'style="stroke:var(--a2)"'}/></svg><i class="pt"></i>`
    const lin = caja.querySelector('.linea'), rel = caja.querySelector('.rel'), pt = caja.querySelector('.pt')
    let serie = [], lo = 0, hi = 1
    const punto = (i) => { pt.style.left = (i / (serie.length - 1) * 100) + '%'; pt.style.top = ((38 - (serie[i] - lo) / (hi - lo || 1) * 34) / 40 * 100) + '%' }
    caja.addEventListener('pointermove', (e) => {
      const r = caja.getBoundingClientRect(), i = Math.max(0, Math.min(serie.length - 1, Math.round((e.clientX - r.left) / r.width * (serie.length - 1))))
      caja.classList.add('hov'); punto(i); setValor(serie[i], true)
    })
    caja.addEventListener('pointerleave', () => { caja.classList.remove('hov'); setValor(serie[serie.length - 1], false) })
    return (s) => {
      serie = s; lo = Math.min(...s); hi = Math.max(...s); const pad = (hi - lo) * .15; lo -= pad; hi += pad
      const d = ruta(s, lo, hi); lin.setAttribute('d', d); if (rel) rel.setAttribute('d', d + 'L100 40L0 40Z')
      if (!lin._anim && !D.reduce && lin.getTotalLength) { lin._anim = 1; const L = lin.getTotalLength(); lin.style.strokeDasharray = L; lin.style.strokeDashoffset = L; lin.getBoundingClientRect(); lin.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)'; requestAnimationFrame(() => { lin.style.strokeDashoffset = 0 }); setTimeout(() => { lin.style.strokeDasharray = ''; lin.style.strokeDashoffset = '' }, 1400) }
    }
  }

  D.widgets.resumen = {
    montar(el, cfg, ctx) {
      el.classList.add('resumen')
      const E = Object.assign({ area: 'NDVI promedio', palos: 'Pivotes activos', linea: 'Humedad del suelo', medidor: 'Salud del cultivo' }, cfg.etiquetas)
      const IC = Object.assign({ area: 'hoja', palos: 'medidor', linea: 'gota', medidor: 'medidor' }, cfg.iconos)
      el.innerHTML = `
        <header class="enc" style="align-items:center"><h2>${cfg.titulo}</h2><div class="ctls"><button type="button" class="btn amp" aria-label="${ctx.grande ? 'Cerrar vista ampliada' : 'Ampliar resumen'}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div></header>
        <div class="rej">
          <div class="mosaico t t-ndvi"><div class="fila"><span>${E.area}</span>${D.ic[IC.area]}</div><div class="val"><strong><span class="n">0</span><small class="u"></small></strong><span class="badge"></span></div><div class="graf2"></div></div>
          <div class="mosaico t t-piv"><div class="fila"><span>${E.palos}</span>${D.ic[IC.palos]}</div><div class="val"><strong><span class="n">0</span></strong><span class="badge"></span></div><div class="graf2"><div class="palos"></div><div class="maxl"><span></span></div></div></div>
          <div class="mosaico t t-hum"><div class="fila"><span>${E.linea}</span>${D.ic[IC.linea]}</div><div class="val"><strong><span class="n">0</span><small class="u"></small></strong><span class="badge"></span></div><div class="graf2"></div></div>
          <div class="mosaico t t-sal"><div class="fila"><span>${E.medidor}</span>${D.ic[IC.medidor]}</div><div class="medidor"></div></div>
        </div>`
      el.querySelector('.amp').addEventListener('click', () => ctx.ampliar())
      const q = (s) => el.querySelector(s)

      // NDVI (área)
      const nN = q('.t-ndvi .n'); let ultimoN = 0
      const lineaN = lineaInteractiva(q('.t-ndvi .graf2'), { area: true, setValor: (v, h) => { nN.textContent = v.toFixed(2); if (!h) ultimoN = null } })
      // humedad (línea con puntos)
      const nH = q('.t-hum .n')
      const lineaH = lineaInteractiva(q('.t-hum .graf2'), { area: false, setValor: (v, h) => { nH.textContent = Math.round(v) } })

      // palos de pivotes
      const palos = q('.palos'), maxl = q('.maxl')
      for (let i = 0; i < 7; i++) { const p = D.h('div', 'palo', '<i></i>'); p.addEventListener('pointerenter', () => palos.querySelectorAll('.palo').forEach((x, k) => x.classList.toggle('on', k === i))); p.addEventListener('pointerleave', () => marcarPalos()); palos.appendChild(p) }
      let sp = [], mp = 4
      const marcarPalos = () => { const m = Math.max(...sp); palos.querySelectorAll('.palo').forEach((x, k) => x.classList.toggle('on', k === sp.indexOf(m))) }

      // medidor semicircular con marcas
      const med = q('.medidor')
      med.innerHTML = `<svg viewBox="0 0 200 112" aria-hidden="true"><g class="marcas"></g>
        <path d="M24 104 A76 76 0 0 1 176 104" fill="none" style="stroke:rgba(var(--w),.08)" stroke-width="14" stroke-linecap="round"/>
        <path class="prog" d="M24 104 A76 76 0 0 1 176 104" fill="none" stroke-width="14" stroke-linecap="round" style="stroke:var(--acento);filter:drop-shadow(0 0 6px var(--acento-glow));transition:stroke-dasharray 1s cubic-bezier(.2,.8,.2,1)" stroke-dasharray="0 400"/></svg>
        <div class="num"><b>0%</b><small></small></div>`
      const marcas = med.querySelector('.marcas')
      for (let i = 0; i <= 36; i++) { const a = Math.PI + i / 36 * Math.PI, c = Math.cos(a), s = Math.sin(a), l = D.svg('line', { x1: 100 + c * 90, y1: 104 + s * 90, x2: 100 + c * (i % 6 ? 94 : 98), y2: 104 + s * (i % 6 ? 94 : 98), style: 'stroke:rgba(var(--w),.25)', 'stroke-width': 1.2, 'stroke-linecap': 'round' }); marcas.appendChild(l) }
      const prog = med.querySelector('.prog'), LARGO = Math.PI * 76

      return {
        actualizar(d) {
          const nd = d.area; nN.textContent = nd.valor.toFixed(2); q('.t-ndvi .u').textContent = nd.unidad || ''; q('.t-ndvi .badge').textContent = nd.badge; lineaN(nd.serie)
          const pv = d.palos; D.animarNumero(q('.t-piv .n'), pv.valor, 0, .6); q('.t-piv .badge').textContent = pv.badge
          sp = pv.serie; mp = pv.max; maxl.style.top = '18%'; maxl.querySelector('span').textContent = 'Máx. ' + mp
          palos.querySelectorAll('.palo').forEach((p, i) => { p.querySelector('i').style.height = (Math.max(.08, (sp[i] || 0) / mp) * 78) + '%' }); marcarPalos()
          const hu = d.linea; nH.textContent = hu.valor; q('.t-hum .u').textContent = hu.unidad || ''; q('.t-hum .badge').textContent = hu.badge; lineaH(hu.serie)
          const sa = d.medidor; D.animarNumero(med.querySelector('.num b'), sa.valor, 0, 1, '%'); med.querySelector('.num small').textContent = (sa.etiqueta || '').toUpperCase()
          requestAnimationFrame(() => prog.setAttribute('stroke-dasharray', `${LARGO * sa.valor / 100} ${LARGO * 2}`))
        }
      }
    }
  }
})()
