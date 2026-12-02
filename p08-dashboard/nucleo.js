/* ============================================================
   NÚCLEO · estado compartido, eventos, utilidades y montaje.
   Nada de aquí conoce los datos ni qué widgets existen: eso vive en config.js y datos-*.js.
   Contrato de un widget (DASH.widgets[tipo]):
     montar(el, cfg, ctx)  → dibuja la estructura y devuelve { actualizar(datos, primera) }
   ctx = { estado, set(k,v), cfg, grande, datos(), ampliar() }
   ============================================================ */
(() => {
  const D = (window.DASH = window.DASH || {})
  D.widgets = D.widgets || {}; D.datos = D.datos || {}; D.config = D.config || {}
  D.estado = {}
  D.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const subs = []

  /* ---- estado y eventos ---- */
  D.on = (fn) => { subs.push(fn); return () => { const i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1) } }
  D.set = (k, v) => { if (D.estado[k] === v) return; const ant = D.estado[k]; D.estado[k] = v; subs.slice().forEach((f) => f(k, v, ant)) }

  /* ---- utilidades ---- */
  D.h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e }
  // formato numérico con la configuración regional de DASH.config.locale (por defecto es-MX); un valor que no es número se muestra como «–»
  D.fmt = (n, dec = 0) => (n == null || n === '' || !isFinite(n) ? '–' : Number(n).toLocaleString(D.config.locale || 'es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec }))

  /* ---- textos ----
     Todo texto visible (también aria-label, title y placeholder) sale de aquí, en español por defecto.
     Se sobrescribe por widget (cfg.textos) o para todo el tablero (DASH.config.textos); admite {variables}. */
  D.textos = {
    sinDatos: 'Sin datos', todos: 'Todos', sinValor: 'Sin dato', ampliar: 'Ampliar gráfica', ampliarTabla: 'Ampliar tabla', cerrarAmpliada: 'Cerrar vista ampliada', vistaAmpliada: 'Vista ampliada',
    buscar: 'Buscar…', buscarEtiqueta: 'Buscar', notificaciones: 'Notificaciones', tema: 'Tema de color', selector: 'Selector', series: 'Series',
    periodo: 'Periodo', periodoItem: '{n}', ajustes: 'Ajustes de la gráfica', ajustesMenu: 'Ajustes', metrica: 'Métrica', orden: 'Orden', cronologico: 'Cronológico', mayorMenor: 'Mayor a menor',
    debajo: 'Menos', encima: 'Más', valor: 'Valor', cuadricula: 'Cuadrícula', quitarFiltro: 'Quitar filtro {nombre}', limpiarFiltros: 'Limpiar filtros'
  }
  D.t = (clave, vars, cfg) => {
    const c = cfg && cfg.textos && cfg.textos[clave], g = D.config.textos && D.config.textos[clave]
    const s = c != null ? c : g != null ? g : D.textos[clave] != null ? D.textos[clave] : clave
    return String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m))
  }
  // filtro que se quita con un segundo clic: '' significa «sin filtro»
  D.alternar = (clave, valor) => D.set(clave, D.estado[clave] === valor ? '' : valor)
  // estado vacío: oculta el contenido del widget y muestra «Sin datos». Devuelve true si no hay datos (el widget debe salir sin dibujar)
  D.vacio = (el, cfg, vacio) => {
    let m = el.querySelector(':scope > .est-vacio')
    if (!m) { m = D.h('p', 'est-vacio'); m.setAttribute('role', 'status'); el.appendChild(m) }
    m.textContent = D.t('sinDatos', null, cfg)
    el.classList.toggle('sin-datos', !!vacio)
    return !!vacio
  }
  const NS = 'http://www.w3.org/2000/svg'
  D.svg = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e }

  // cuenta de un número a otro (se salta con «reducir movimiento»)
  D.animarNumero = (el, a, dec = 0, dur = .8, suf = '') => {
    const de = el._v == null ? 0 : el._v; el._v = a
    cancelAnimationFrame(el._raf)
    if (D.reduce || de === a) { el.textContent = D.fmt(a, dec) + suf; return }
    const t0 = performance.now()
    const paso = (t) => { const k = Math.min(1, (t - t0) / (dur * 1000)), e = 1 - Math.pow(1 - k, 3); el.textContent = D.fmt(de + (a - de) * e, dec) + suf; if (k < 1) el._raf = requestAnimationFrame(paso) }
    el._raf = requestAnimationFrame(paso)
  }

  D.esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

  // curva suave (Catmull-Rom → Bézier) por puntos [x,y]; las ordenadas de control se limitan para que no haya rebotes
  D.suave = (p) => {
    if (p.length < 2) return ''
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c, k = .18, lo = Math.min(b[1], c[1]), hi = Math.max(b[1], c[1])
      const y1 = Math.min(hi, Math.max(lo, b[1] + (c[1] - a[1]) * k)), y2 = Math.min(hi, Math.max(lo, c[1] - (e[1] - b[1]) * k))
      d += `C${(b[0] + (c[0] - a[0]) * k).toFixed(1)} ${y1.toFixed(1)} ${(c[0] - (e[0] - b[0]) * k).toFixed(1)} ${y2.toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`
    }
    return d
  }
  // dibuja un trazo «escribiéndose» (para SVG a tamaño real, sin vector-effect)
  D.trazar = (p, dur = 1.2) => {
    if (D.reduce || !p.getTotalLength) return
    const L = p.getTotalLength(); p.style.transition = 'none'; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.getBoundingClientRect()
    p.style.transition = `stroke-dashoffset ${dur}s cubic-bezier(.2,.8,.2,1)`; requestAnimationFrame(() => { p.style.strokeDashoffset = 0 })
    clearTimeout(p._t); p._t = setTimeout(() => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; p.style.transition = '' }, dur * 1000 + 200)
  }
  // revela un elemento de izquierda a derecha (para SVG estirados)
  D.revelar = (el, dur = 1) => {
    if (D.reduce) return
    el.style.transition = 'none'; el.style.clipPath = 'inset(0 100% 0 0)'; el.getBoundingClientRect()
    el.style.transition = `clip-path ${dur}s cubic-bezier(.2,.8,.2,1)`; requestAnimationFrame(() => { el.style.clipPath = 'inset(0 0 0 0)' })
  }
  // llama a fn cuando cambia el tamaño de un elemento (una vez por fotograma)
  D.medir = (el, fn) => { let f = 0; const ro = new ResizeObserver(() => { cancelAnimationFrame(f); f = requestAnimationFrame(fn) }); ro.observe(el); return ro }

  // escala «bonita» para un eje: devuelve el tope y las marcas
  D.escala = (max, n = 5) => {
    max = Math.max(max, 1e-6)
    const p0 = max / n, mag = Math.pow(10, Math.floor(Math.log10(p0))), f = p0 / mag
    const paso = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag
    const tope = Math.ceil(max / paso - 1e-9) * paso, ticks = []
    for (let v = 0; v <= tope + 1e-9; v += paso) ticks.push(+v.toFixed(6))
    return { tope, ticks }
  }

  /* ---- iconos ---- */
  const I = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
  D.ic = {
    hoja: I('<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19c3-5 6-8 10-10"/>'),
    mapa: I('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>'),
    gota: I('<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'),
    chat: I('<path d="M4 5h16v11H9l-5 4V5z"/>'),
    barras: I('<path d="M6 20V11M12 20V5M18 20v-6"/>'),
    cuadro: I('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
    lupa: I('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>'),
    campana: I('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2z"/><path d="M10 21h4"/>'),
    flecha: I('<path d="M8 16l8-8M9 8h7v7"/>'),
    ajustes: I('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>'),
    chevron: I('<path d="M6 9l6 6 6-6"/>'),
    cerrar: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    medidor: I('<path d="M4 17a8 8 0 0 1 16 0"/><path d="M12 17l4-5"/>'),
    reloj: I('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'),
    moneda: I('<circle cx="12" cy="12" r="8"/><path d="M12 7.5v9M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3H15"/>'),
    orden: I('<path d="M8 5v14M5 8l3-3 3 3M16 19V5M13 16l3 3 3-3"/>'),
    puntos: I('<circle cx="12" cy="6" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="18" r="1"/>')
  }

  /* ---- montaje de widgets ---- */
  // menú desplegable genérico (utilidad pública del núcleo: cualquier widget puede usarla)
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

  /* ---- utilidades de datos (el patrón de INTEGRACION.md) ----
     reglas: { nombreDelFiltro: 'campoDeLaFila' }. D.filtrar aplica los filtros activos del estado (un filtro vacío '' no filtra);
     con `excluir` se salta el filtro del propio eje del widget, para que la barra elegida no haga desaparecer a las demás: solo se resalta. */
  D.filtrar = (filas, estado, reglas, excluir) => filas.filter((f) => Object.keys(reglas).every((k) => k === excluir || estado[k] == null || estado[k] === '' || f[reglas[k]] === estado[k]))
  // suma por categoría conservando el orden de aparición: devuelve [[valorDelCampo, suma], …]; `valor(fila)` por defecto cuenta 1
  D.contar = (filas, campo, valor) => { const m = new Map(); filas.forEach((f) => m.set(f[campo], (m.get(f[campo]) || 0) + (valor ? +valor(f) || 0 : 1))); return [...m] }

  D.instanciar = (cfg, el, opc = {}) => {
    const W = D.widgets[cfg.tipo]
    if (!W) { el.textContent = `Widget «${cfg.tipo}» no registrado`; return null }
    const ctx = { estado: D.estado, set: D.set, cfg, grande: !!opc.grande, cerrar: opc.cerrar,
      datos: () => (cfg.fuente ? D.datos[cfg.fuente](D.estado, cfg) : null),
      ampliar: () => (opc.grande ? opc.cerrar && opc.cerrar() : D.ampliar(cfg)) }
    const inst = W.montar(el, cfg, ctx) || {}
    // los datos pueden ser síncronos o una Promesa (API real); si llegan respuestas desordenadas solo cuenta la última
    let ticket = 0
    const refrescar = (primera) => {
      if (!inst.actualizar) return
      const t = ++ticket, d = ctx.datos()
      if (d && typeof d.then === 'function') d.then((x) => { if (t === ticket) inst.actualizar(x, primera) }).catch((err) => console.error('Datos de', cfg.id, err))
      else inst.actualizar(d, primera)
    }
    refrescar(true)
    const off = D.on((k) => { if (!cfg.usa || cfg.usa.includes(k)) refrescar(false) })
    return { inst, off, refrescar }
  }

  D.ampliar = (cfg) => {
    const previo = document.activeElement
    const fondo = D.h('div', 'modal'); fondo.setAttribute('role', 'dialog'); fondo.setAttribute('aria-modal', 'true'); fondo.setAttribute('aria-label', cfg.titulo || D.t('vistaAmpliada', null, cfg))
    const caja = D.h('section', `w w-${cfg.tipo} vidrio grande`); fondo.appendChild(caja); document.body.appendChild(fondo)
    let hecho
    const cerrar = () => {
      if (hecho) return; hecho = true; r && r.off(); document.removeEventListener('keydown', tecla)
      const fin = () => { fondo.remove(); previo && previo.focus && previo.focus() }
      if (window.gsap && !D.reduce) gsap.to(fondo, { opacity: 0, duration: .2, onComplete: fin }); else fin()
    }
    const tecla = (e) => { if (e.key === 'Escape') cerrar() }
    document.addEventListener('keydown', tecla)
    fondo.addEventListener('pointerdown', (e) => { if (e.target === fondo) cerrar() })
    const r = D.instanciar(cfg, caja, { grande: true, cerrar })
    if (window.gsap && !D.reduce) { gsap.from(fondo, { opacity: 0, duration: .25 }); gsap.from(caja, { scale: .94, y: 20, duration: .45, ease: 'power3.out' }) }
    const b = caja.querySelector('button'); b && b.focus()
  }

  D.montar = (raiz) => {
    const cfg = D.config
    Object.assign(D.estado, cfg.estado || {})
    // tema visual: el guardado por la persona manda sobre el de la configuración
    if (cfg.temas) {
      const fijo = document.documentElement.hasAttribute('data-fijo'), pre = document.documentElement.dataset.tema
      let g = null; if (!fijo) try { g = localStorage.getItem('dash-tema') } catch (e) {}
      if (fijo && pre && cfg.temas.some((t) => t.id === pre)) D.estado.tema = pre
      else if (g && cfg.temas.some((t) => t.id === g)) D.estado.tema = g
      if (!D.estado.tema) D.estado.tema = cfg.temas[0].id
      const poner = (id) => { document.documentElement.dataset.tema = id; if (!document.documentElement.hasAttribute('data-fijo')) try { localStorage.setItem('dash-tema', id) } catch (e) {} }
      poner(D.estado.tema); D.on((k, v) => { if (k === 'tema') poner(v) })
    }
    if (cfg.tema) { const s = document.documentElement.style; for (const k in cfg.tema) s.setProperty('--' + k, cfg.tema[k]) }
    /* zonas: dónde va cada widget. Se definen en config.zonas; si la página no trae el contenedor .z-<nombre>, se crea aquí.
         cabecera: { arriba: true }                 encima de la cuadrícula, a todo el ancho
         kpis:     { col: '1 / -1', fila: 1 }       dentro de la cuadrícula (grid-column / grid-row)
         ayuda:    { flotante: true }               fuera del flujo (la posiciona el CSS del propio widget)
       Opciones por zona de cuadrícula: medio:'mitad' (en pantallas medianas ocupa una columna de dos en vez de todo el ancho). */
    const Z = cfg.zonas || {}, usadas = new Set(cfg.widgets.map((w) => w.zona))
    let grid = raiz.querySelector('.grid'); if (!grid) { grid = D.h('main', 'grid'); raiz.appendChild(grid) }
    const zona = (n) => {
      let z = raiz.querySelector('.z-' + n); if (z) return z
      const def = Z[n] || {}; z = D.h('div', 'z-' + n)
      if (def.flotante) raiz.appendChild(z); else if (def.arriba) raiz.insertBefore(z, grid); else grid.appendChild(z)
      return z
    }
    const punto = cfg.puntos || {}, MEDIO = punto.medio || 1180, CHICO = punto.chico || 720
    const regla = (n) => { const d = Z[n]; return `.z-${n}{${d.col ? `grid-column:${d.col};` : ''}${d.fila ? `grid-row:${d.fila};` : ''}}` }
    const enGrid = Object.keys(Z).filter((n) => usadas.has(n) && !Z[n].arriba && !Z[n].flotante)
    let css = ''
    if (cfg.columnas) css += `.grid{grid-template-columns:${typeof cfg.columnas === 'number' ? `repeat(${cfg.columnas},minmax(0,1fr))` : cfg.columnas}}`
    css += enGrid.map(regla).join('')
    css += `@media (max-width:${MEDIO}px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.grid>div{grid-column:1/-1;grid-row:auto}`
      + enGrid.filter((n) => Z[n].medio === 'mitad').map((n) => `.grid>.z-${n}{grid-column:auto}`).join('') + '}'
    css += `@media (max-width:${CHICO}px){.grid{grid-template-columns:minmax(0,1fr)}.grid>div{grid-column:1}}`
    let est = document.getElementById('dash-zonas'); if (!est) { est = document.createElement('style'); est.id = 'dash-zonas'; document.head.appendChild(est) }
    est.textContent = css
    cfg.widgets.forEach((w) => {
      const z = zona(w.zona)
      if (!Z[w.zona]) console.warn('Zona sin definir en config.zonas:', w.zona)
      const el = D.h(w.sinVidrio ? 'div' : 'section', `w w-${w.tipo}` + (w.sinVidrio ? '' : ' vidrio')); el.dataset.id = w.id
      z.appendChild(el); D.instanciar(w, el)
    })
    grid.querySelectorAll(':scope > div').forEach((z) => z.classList.toggle('zona-multi', z.children.length > 1))
    if (window.gsap && !D.reduce) {
      gsap.from(raiz.querySelectorAll('.w'), { y: 26, opacity: 0, duration: .9, stagger: .07, ease: 'power3.out', clearProps: 'all' })
    }
  }
})()
