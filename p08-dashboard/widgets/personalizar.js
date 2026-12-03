/* Widget PERSONALIZAR · panel flotante para ajustar colores, fondo y cristal, y guardar el resultado.
   Secciones: 1) color de acento  2) colores complementarios (secundario, terciario, barras, nivel medio, nivel bajo)
              3) fondo: FOTO (elegir una propia + tinte/tono/saturación/brillo) o DEGRADADO (3 colores + base, estilo y ángulo)
              4) cristal (opacidad y desenfoque).
   Todo se aplica en vivo escribiendo variables CSS en <html>.
   Guardar: «Descargar ZIP» (index.html con los ajustes + tema.css, nucleo.js, widgets/, config.js, datos, fondo, GSAP local, personalizacion.css y LEEME.md)
            o «Copiar CSS» (solo las variables).
   Al cambiar de tema con el selector de la cabecera los ajustes se reinician (cada tema trae su paleta). */
(() => {
  const D = window.DASH
  const WHITE = [255, 255, 255], BLACK = [0, 0, 0]
  const MUESTRAS = [['Lima', '#c4ee6a'], ['Naranja', '#ff9d42'], ['Azul', '#2f6bff'], ['Turquesa', '#19c3b2'], ['Violeta', '#8b6bff'], ['Rosa', '#ff5c8a']]
  const V_COLOR = ['--acento', '--acento-2', '--a1', '--a2', '--a3', '--a4', '--acento-glow', '--acento-t', '--c-alto', '--on-acento', '--on-a1']
  const V_COMP = ['--c2', '--c3', '--c4', '--c5', '--c6', '--g1', '--g2', '--g3', '--g4', '--ambar', '--ambar-d', '--neg', '--neg-d', '--p-manual']
  const V_FONDO = ['--foto-img', '--foto-fondo', '--f-sep', '--f-sat', '--f-hue', '--foto-br', '--fg-a', '--fg-b', '--fg-c', '--fg-base', '--fg-ang', '--fg-estilo']
  const V_VIDRIO = ['--vk', '--blur']
  const VARS = [...V_COLOR, ...V_COMP, ...V_FONDO, ...V_VIDRIO]
  const COMP = [['c2', 'Secundario', 'Anillo 2, series, mapa de calor'], ['c3', 'Terciario', 'Anillo 3, serie de la temporada anterior'], ['c4', 'Cuarto', 'Cuarta categoría (cuadrícula, series)'], ['c5', 'Quinto', 'Quinta categoría'], ['c6', 'Sexto', 'Sexta categoría'], ['g', 'Barras sin resaltar', 'Cosecha estimada y tarjetas'], ['ambar', 'Nivel medio', 'Barras ámbar de la tabla, meta'], ['neg', 'Nivel bajo', 'Barras negativas y alertas']]

  /* ---- color ---- */
  const hexToRgb = (h) => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)] }
  const rgbToHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
  const rgbToHsl = (c) => {
    const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn
    let h = 0, s = 0
    if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60 }
    return [h, s, l]
  }
  const hslToRgb = (h, s, l) => {
    h = ((h % 360) + 360) % 360
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
    return [(r + m) * 255, (g + m) * 255, (b + m) * 255]
  }
  const hsl = (h, s, l) => rgbToHex(hslToRgb(h, s, l))
  const lum = (c) => { const a = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4) }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2] }
  const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }
  const mezcla = (rgb, k, con) => rgb.map((v, i) => v + (con[i] - v) * k)
  const parseColor = (str) => {
    const t = String(str).trim().toLowerCase()
    let m = t.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/)
    if (m) { let h = m[1]; if (h.length === 3) h = h.split('').map((c) => c + c).join(''); return hexToRgb(h) }
    m = t.match(/^(?:rgb\(?\s*)?(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*\)?$/)
    if (m) { const c = [+m[1], +m[2], +m[3]]; if (c.every((v) => v <= 255)) return c }
    return null
  }

  /* ---- ZIP sin dependencias (método «almacenado», sin compresión) ---- */
  const TABLA_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })()
  const crc32 = (d) => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = TABLA_CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0 }
  const crearZip = (archivos) => {
    const enc = new TextEncoder(), partes = [], central = [], f = new Date()
    const dosH = (f.getHours() << 11) | (f.getMinutes() << 5) | (f.getSeconds() >> 1), dosF = ((f.getFullYear() - 1980) << 9) | ((f.getMonth() + 1) << 5) | f.getDate()
    let desp = 0
    archivos.forEach(({ ruta, datos }) => {
      const nom = enc.encode(ruta), crc = crc32(datos), n = datos.length
      const lh = new DataView(new ArrayBuffer(30))
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true); lh.setUint16(10, dosH, true); lh.setUint16(12, dosF, true)
      lh.setUint32(14, crc, true); lh.setUint32(18, n, true); lh.setUint32(22, n, true); lh.setUint16(26, nom.length, true); lh.setUint16(28, 0, true)
      partes.push(new Uint8Array(lh.buffer), nom, datos)
      const ch = new DataView(new ArrayBuffer(46))
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, dosH, true); ch.setUint16(14, dosF, true)
      ch.setUint32(16, crc, true); ch.setUint32(20, n, true); ch.setUint32(24, n, true); ch.setUint16(28, nom.length, true); ch.setUint32(42, desp, true)
      central.push(new Uint8Array(ch.buffer), nom)
      desp += 30 + nom.length + n
    })
    const tamC = central.reduce((a, p) => a + p.length, 0), fin = new DataView(new ArrayBuffer(22))
    fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, archivos.length, true); fin.setUint16(10, archivos.length, true); fin.setUint32(12, tamC, true); fin.setUint32(16, desp, true)
    return new Blob([...partes, ...central, new Uint8Array(fin.buffer)], { type: 'application/zip' })
  }
  const b64aBytes = (b64) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u }

  /* ---- lectura de los archivos del proyecto ----
     1) fetch: funciona cuando la página se sirve por http(s) (GitHub Pages, un servidor local).
     2) si se abrió con doble clic (file://) el navegador bloquea fetch: se carga fuentes.js, un archivo que contiene el texto de
        todos los archivos y se genera con «node generar-fuentes.mjs». */
  const cargarFuentes = () => (window.DASH_FUENTES ? Promise.resolve(window.DASH_FUENTES) : new Promise((ok, mal) => {
    const s = document.createElement('script'); s.src = 'fuentes.js'; s.dataset.fuentes = '1'
    s.onload = () => (window.DASH_FUENTES ? ok(window.DASH_FUENTES) : mal(new Error('fuentes.js vacío'))); s.onerror = () => mal(new Error('no se encontró fuentes.js'))
    document.head.appendChild(s)
  }))
  const leerArchivo = async (ruta, binario) => {
    try {
      if (location.protocol === 'file:') throw new Error('file')      // el navegador bloquea fetch en file://: se va directo a fuentes.js
      const r = await fetch(ruta); if (!r.ok) throw new Error(r.status)
      return binario ? new Uint8Array(await r.arrayBuffer()) : await r.text()
    } catch (e) {
      const F = await cargarFuentes(), v = F[ruta]
      if (v == null) throw new Error(`falta ${ruta} en fuentes.js (vuelve a ejecutar «node generar-fuentes.mjs»)`)
      return binario ? b64aBytes(v.b64) : v
    }
  }

  D.widgets.personalizar = {
    montar(el, cfg, ctx) {
      const raiz = document.documentElement
      const fijo = raiz.hasAttribute('data-fijo')
      const muestras = cfg.colores || MUESTRAS
      // fila «etiqueta + texto hex + selector nativo»
      const fila = (id, etq, ayuda) => `<div class="pers-cr"><label for="${id}-h">${etq}${ayuda ? `<small>${ayuda}</small>` : ''}</label><input class="pers-t hx" id="${id}-h" type="text" spellcheck="false" autocomplete="off" aria-label="${etq}: código hex"><input type="color" id="${id}-c" aria-label="${etq}: selector"></div>`
      const des = (id, etq, min, max, ex) => `<div class="pers-sl"><div><label for="${id}">${etq}</label><output id="o-${id}"></output></div><input class="pers-r" id="${id}" type="range" min="${min}" max="${max}" step="${ex || 1}"></div>`
      el.innerHTML = `
        <button type="button" class="btn pers-fab" aria-expanded="false" aria-controls="pers-panel"><span class="muestra"></span>Personalizar</button>
        <aside class="pers vidrio" id="pers-panel" role="dialog" aria-labelledby="pers-t" hidden>
          <div class="pers-cab"><h2 id="pers-t" tabindex="-1">Personalizar</h2><button type="button" class="btn pers-x" aria-label="Cerrar">${D.ic.cerrar}</button></div>

          <details open><summary>Color de acento</summary>
            <div class="pers-mu" role="group" aria-label="Colores de partida">${muestras.map(([n, h]) => `<button type="button" class="pers-m" data-hex="${h}" aria-pressed="false"><i></i>${D.esc(n)}</button>`).join('')}</div>
            <label class="pers-f"><span>Código HEX o RGB</span><input class="pers-t" id="p-hex" type="text" autocomplete="off" spellcheck="false" placeholder="#C4EE6A o rgb(196, 238, 106)"></label>
            <div class="pers-rgb">
              <label><span>R</span><input class="pers-t num" id="p-r" type="number" min="0" max="255"></label>
              <label><span>G</span><input class="pers-t num" id="p-g" type="number" min="0" max="255"></label>
              <label><span>B</span><input class="pers-t num" id="p-b" type="number" min="0" max="255"></label>
              <input id="p-pick" type="color" aria-label="Selector de color">
            </div>
            ${des('p-h', 'Tono', 0, 360)}${des('p-s', 'Saturación', 0, 100)}${des('p-l', 'Claridad', 6, 94)}${des('p-g2', 'Degradado de las barras', 0, 45)}
          </details>

          <details><summary>Colores complementarios</summary>
            <p class="pers-ayuda">Los de las series y gráficas secundarias. «Automático» los recalcula a partir del acento.</p>
            ${COMP.map(([k, n, a]) => fila('k-' + k, n, a)).join('')}
            <button type="button" class="btn pers-aux" id="p-auto">Automático</button>
          </details>

          <details><summary>Fondo</summary>
            <div class="pers-seg" role="group" aria-label="Tipo de fondo"><button type="button" data-modo="foto" aria-pressed="true">Foto</button><button type="button" data-modo="degradado" aria-pressed="false">Degradado</button></div>
            <div id="fo-foto">
              <div class="pers-ac"><button type="button" class="btn pers-aux" id="p-foto">Elegir foto…</button><button type="button" class="btn pers-aux" id="p-foto0">Foto original</button></div>
              <input type="file" id="p-file" accept="image/*" hidden>
              ${des('p-sep', 'Tinte (monocromo)', 0, 100)}${des('p-hue', 'Tono de la foto', 0, 360)}${des('p-sat', 'Saturación de la foto', 0, 300)}
            </div>
            <div id="fo-deg" hidden>
              <div class="pers-seg" role="group" aria-label="Estilo del degradado"><button type="button" data-est="manchas" aria-pressed="true">Manchas</button><button type="button" data-est="lineal" aria-pressed="false">Lineal</button><button type="button" data-est="radial" aria-pressed="false">Radial</button></div>
              ${fila('gd-a', 'Color 1')}${fila('gd-b', 'Color 2')}${fila('gd-c', 'Color 3')}<div id="gd-basef">${fila('gd-base', 'Base')}</div>
              <div id="gd-angf">${des('p-ang', 'Ángulo', 0, 360)}</div>
            </div>
            ${des('p-br', 'Brillo del fondo', 40, 150)}
          </details>

          <details><summary>Cristal</summary>
            ${des('p-vk', 'Opacidad del vidrio', 10, 200)}${des('p-bl', 'Desenfoque', 0, 60)}
          </details>

          <label class="pers-ayuda" style="display:flex;gap:8px;align-items:center;margin:2px 0 10px">Tipografía del ZIP
            <select id="p-fuente" aria-label="Tipografía del ZIP"><option value="google">Inter (Google Fonts)</option><option value="sistema">Del sistema (sin internet)</option></select></label>
          <div class="pers-ac">
            <button type="button" class="btn primario" id="p-dl">Descargar ZIP</button>
            <button type="button" class="btn" id="p-css">Copiar CSS</button>
            <button type="button" class="btn" id="p-reset">Restablecer</button>
            <span class="pers-st" id="p-st" role="status" aria-live="polite"></span>
          </div>
          <div id="p-fb" hidden><p class="pers-ayuda">El navegador no permitió copiar. Selecciona el texto, cópialo y pégalo.</p><textarea id="p-fbt" readonly aria-label="CSS con los valores elegidos"></textarea></div>
        </aside>`
      const $ = (s) => el.querySelector(s)
      const q = (id) => el.querySelector('#' + id)
      const fab = $('.pers-fab'), panel = $('.pers')

      /* ---------- estado ---------- */
      const st = { hex: '#c4ee6a', h: 80, s: .7, l: .7, grad: 22, vk: 100, blur: 26, br: 100,
        c2: '#3e9e66', c3: '#f4f6f1', c4: '#5ec8e0', c5: '#b48cf2', c6: '#f08fb5', g: '#858c85', ambar: '#e8b84a', neg: '#ff9a85',
        modo: 'foto', foto: false, sep: 0, hue: 0, sat: 110, estilo: 'manchas', ang: 160, ga: '#1f3a22', gb: '#14281a', gc: '#0b1a10', gbase: '#08120a' }
      const man = { c2: false, c3: false, c4: false, c5: false, c6: false, g: false, ambar: false, neg: false }
      const tocado = { color: false, comp: false, fondo: false, vidrio: false }
      const cs = () => getComputedStyle(raiz)
      const prop = (k) => cs().getPropertyValue(k).trim()
      const inline = (k) => raiz.style.getPropertyValue(k).trim()
      const oscuro = () => !/light/.test(cs().colorScheme)
      const setHex = (hex) => { st.hex = hex.toLowerCase(); const [h, s, l] = rgbToHsl(hexToRgb(st.hex)); st.h = h; st.s = s; st.l = l }
      const setHsl = (h, s, l) => { st.h = h; st.s = s; st.l = l; st.hex = rgbToHex(hslToRgb(h, s, l)) }
      const col = (k, def) => { const c = parseColor(prop(k)); return c ? rgbToHex(c) : def }
      const sugerirDegradado = () => {
        if (oscuro()) { st.ga = hsl(st.h, .5, .2); st.gb = hsl(st.h + 35, .45, .14); st.gc = hsl(st.h - 35, .4, .1); st.gbase = hsl(st.h, .35, .06) }
        else { st.ga = hsl(st.h, 1, .9); st.gb = hsl(st.h + 40, 1, .92); st.gc = hsl(st.h - 40, 1, .9); st.gbase = hsl(st.h, .6, .97) }
      }
      const leer = () => {
        setHex(col('--acento', st.hex))
        st.c2 = col('--c2', st.c2); st.c3 = col('--c3', st.c3); st.c4 = col('--c4', st.c4); st.c5 = col('--c5', st.c5); st.c6 = col('--c6', st.c6); st.g = col('--g3', st.g); st.ambar = col('--ambar', st.ambar); st.neg = col('--neg', st.neg)
        const m = inline('--p-manual').split(/\s+/); Object.keys(man).forEach((k) => { man[k] = m.includes(k) })
        st.vk = Math.round((parseFloat(prop('--vk')) || 1) * 100); st.blur = Math.round(parseFloat(prop('--blur')) || 26); st.br = Math.round((parseFloat(prop('--foto-br')) || 1) * 100)
        st.sep = Math.round((parseFloat(prop('--f-sep')) || 0) * 100); st.hue = Math.round(((parseFloat(prop('--f-hue')) || 0) % 360 + 360) % 360); st.sat = Math.round((parseFloat(prop('--f-sat')) || 1) * 100)
        st.modo = /gradient/.test(prop('--foto-fondo')) ? 'degradado' : 'foto'
        st.foto = /^url\(\s*["']?data:/.test(inline('--foto-img'))
        if (prop('--fg-a')) { st.ga = col('--fg-a', st.ga); st.gb = col('--fg-b', st.gb); st.gc = col('--fg-c', st.gc); st.gbase = col('--fg-base', st.gbase); st.ang = +prop('--fg-ang') || 160; st.estilo = prop('--fg-estilo') || 'manchas' }
        else sugerirDegradado()
      }

      /* ---------- aplicar: escribe las variables CSS ---------- */
      const poner = (k, v) => raiz.style.setProperty(k, v)
      const quitar = (ks) => ks.forEach((k) => raiz.style.removeProperty(k))
      const gradienteCss = () => {
        if (st.estilo === 'lineal') return `linear-gradient(${st.ang}deg, ${st.ga}, ${st.gb}, ${st.gc})`
        if (st.estilo === 'radial') return `radial-gradient(120% 100% at 30% 20%, ${st.ga}, ${st.gb} 55%, ${st.gc})`
        return `radial-gradient(55% 45% at 12% 8%, ${st.ga} 0%, transparent 70%), radial-gradient(45% 40% at 92% 22%, ${st.gb} 0%, transparent 70%), radial-gradient(50% 45% at 70% 95%, ${st.gc} 0%, transparent 70%), ${st.gbase}`
      }
      const aplicar = () => {
        const rgb = hexToRgb(st.hex), osc = oscuro(), g = st.grad / 100
        if (tocado.color) {
          const a1 = mezcla(rgb, g * 2, WHITE), a2 = mezcla(rgb, g * .5, WHITE), a3 = mezcla(rgb, g * .45, BLACK), a4 = mezcla(rgb, g * .9, BLACK)
          let tinta = rgb, ll = st.l
          while (ll > .12) { tinta = hslToRgb(st.h, st.s, ll); if (contraste(tinta, WHITE) >= 4.5) break; ll -= .02 }
          const txt = osc ? rgbToHex(a1) : rgbToHex(tinta)
          poner('--acento', st.hex); poner('--acento-2', rgbToHex(a4)); poner('--a1', rgbToHex(a1)); poner('--a2', rgbToHex(a2)); poner('--a3', rgbToHex(a3)); poner('--a4', rgbToHex(a4))
          poner('--acento-glow', `rgba(${rgb.map(Math.round).join(',')},${osc ? .45 : .32})`)
          poner('--acento-t', txt); poner('--c-alto', txt)
          poner('--on-acento', contraste(WHITE, rgb) >= 3 ? '#ffffff' : hsl(st.h, .5, .1)); poner('--on-a1', hsl(st.h, .55, .12))
          if (!man.c2) { st.c2 = hsl(st.h + 55, .55, osc ? .45 : .42); poner('--c2', st.c2) }
          ;[['c4', 130], ['c5', 205], ['c6', 285]].forEach(([k, d]) => { if (!man[k]) { st[k] = hsl(st.h + d, .55, osc ? .55 : .45); poner('--' + k, st[k]) } })   // cuarto a sexto: desde el acento, repartidos por el círculo de color
        }
        if (tocado.comp) {
          if (man.c2) poner('--c2', st.c2)
          if (man.c3) poner('--c3', st.c3)
          ;['c4', 'c5', 'c6'].forEach((k) => { if (man[k]) poner('--' + k, st[k]) })
          if (man.g) { const b = hexToRgb(st.g); poner('--g1', rgbToHex(mezcla(b, .6, WHITE))); poner('--g2', rgbToHex(mezcla(b, .3, WHITE))); poner('--g3', st.g); poner('--g4', rgbToHex(mezcla(b, .25, BLACK))) }
          if (man.ambar) { poner('--ambar', st.ambar); poner('--ambar-d', rgbToHex(mezcla(hexToRgb(st.ambar), .25, BLACK))) }
          if (man.neg) { poner('--neg', st.neg); poner('--neg-d', rgbToHex(mezcla(hexToRgb(st.neg), .3, BLACK))) }
          const lista = Object.keys(man).filter((k) => man[k]); lista.length ? poner('--p-manual', lista.join(' ')) : quitar(['--p-manual'])
        }
        if (tocado.fondo) {
          poner('--foto-br', st.br / 100)
          if (st.modo === 'foto') {
            poner('--foto-fondo', 'var(--fondo-base) var(--foto-img) center/cover')
            poner('--f-sep', st.sep / 100); poner('--f-sat', st.sat / 100); poner('--f-hue', st.hue + 'deg')
          } else {
            poner('--foto-fondo', gradienteCss()); poner('--f-sep', 0); poner('--f-sat', 1); poner('--f-hue', '0deg')
            poner('--fg-a', st.ga); poner('--fg-b', st.gb); poner('--fg-c', st.gc); poner('--fg-base', st.gbase); poner('--fg-ang', st.ang); poner('--fg-estilo', st.estilo)
          }
        }
        if (tocado.vidrio) { poner('--vk', st.vk / 100); poner('--blur', st.blur + 'px') }
        pintarUI(); guardar()
      }
      const guardar = () => {
        if (fijo) return
        const vars = {}; VARS.forEach((k) => { const v = inline(k); if (v) vars[k] = v })
        const datos = JSON.stringify({ tema: ctx.estado.tema, vars, grad: st.grad })
        try { localStorage.setItem('dash-personal', datos) } catch (e) {
          try { delete vars['--foto-img']; localStorage.setItem('dash-personal', JSON.stringify({ tema: ctx.estado.tema, vars, grad: st.grad })); estado('La foto es muy pesada para recordarla; descarga el HTML para conservarla.') } catch (e2) {}
        }
      }

      /* ---------- interfaz ---------- */
      const put = (id, v) => { const n = q(id); if (n && document.activeElement !== n) n.value = v }
      const pintarColor = (id, hex) => { put(id + '-h', hex.toUpperCase()); q(id + '-c').value = hex }
      const pintarUI = () => {
        const h = Math.round(st.h), s = Math.round(st.s * 100), l = Math.round(st.l * 100), rgb = hexToRgb(st.hex)
        const sl = { 'p-h': h, 'p-s': s, 'p-l': l, 'p-g2': st.grad, 'p-vk': st.vk, 'p-bl': st.blur, 'p-br': st.br, 'p-sep': st.sep, 'p-hue': st.hue, 'p-sat': st.sat, 'p-ang': st.ang }
        const un = { 'p-h': '°', 'p-s': ' %', 'p-l': ' %', 'p-g2': ' %', 'p-vk': ' %', 'p-bl': ' px', 'p-br': ' %', 'p-sep': ' %', 'p-hue': '°', 'p-sat': ' %', 'p-ang': '°' }
        Object.keys(sl).forEach((id) => { put(id, sl[id]); q('o-' + id).textContent = sl[id] + un[id] })
        put('p-hex', st.hex.toUpperCase()); put('p-r', rgb[0]); put('p-g', rgb[1]); put('p-b', rgb[2]); q('p-pick').value = st.hex
        panel.style.setProperty('--pista-s', `linear-gradient(90deg,hsl(${h} 0% ${l}%),hsl(${h} 100% ${l}%))`)
        panel.style.setProperty('--pista-l', `linear-gradient(90deg,hsl(${h} ${s}% 6%),hsl(${h} ${s}% 50%),hsl(${h} ${s}% 94%))`)
        $('.pers-fab .muestra').style.background = st.hex
        el.querySelectorAll('.pers-m').forEach((b) => { b.setAttribute('aria-pressed', b.dataset.hex.toLowerCase() === st.hex); b.querySelector('i').style.background = b.dataset.hex })
        COMP.forEach(([k]) => pintarColor('k-' + k, st[k]))
        pintarColor('gd-a', st.ga); pintarColor('gd-b', st.gb); pintarColor('gd-c', st.gc); pintarColor('gd-base', st.gbase)
        el.querySelectorAll('[data-modo]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.modo === st.modo))
        el.querySelectorAll('[data-est]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.est === st.estilo))
        q('fo-foto').hidden = st.modo !== 'foto'; q('fo-deg').hidden = st.modo !== 'degradado'
        q('gd-basef').hidden = st.estilo !== 'manchas'; q('gd-angf').hidden = st.estilo !== 'lineal'
        q('p-foto0').disabled = !st.foto
      }
      const cambiar = (grupo, fn) => { fn(); tocado[grupo] = true; aplicar() }
      const estado = (t) => { q('p-st').textContent = t }
      // enlaza un par «hex + selector nativo»
      const ligar = (id, alCambiar) => {
        q(id + '-c').addEventListener('input', () => alCambiar(q(id + '-c').value))
        q(id + '-h').addEventListener('input', () => { const c = parseColor(q(id + '-h').value); if (c) { q(id + '-h').removeAttribute('aria-invalid'); alCambiar(rgbToHex(c)) } else q(id + '-h').setAttribute('aria-invalid', 'true') })
        q(id + '-h').addEventListener('blur', () => { q(id + '-h').removeAttribute('aria-invalid'); pintarUI() })
      }
      const rango = (id, grupo, fn) => q(id).addEventListener('input', () => cambiar(grupo, () => fn(+q(id).value)))

      // acento
      el.querySelectorAll('.pers-m').forEach((b) => b.addEventListener('click', () => cambiar('color', () => setHex(b.dataset.hex))))
      rango('p-h', 'color', (v) => setHsl(v, st.s, st.l)); rango('p-s', 'color', (v) => setHsl(st.h, v / 100, st.l)); rango('p-l', 'color', (v) => setHsl(st.h, st.s, v / 100)); rango('p-g2', 'color', (v) => { st.grad = v })
      q('p-pick').addEventListener('input', () => cambiar('color', () => setHex(q('p-pick').value)))
      q('p-hex').addEventListener('input', () => { const c = parseColor(q('p-hex').value); if (c) { q('p-hex').removeAttribute('aria-invalid'); cambiar('color', () => setHex(rgbToHex(c))) } else q('p-hex').setAttribute('aria-invalid', 'true') })
      q('p-hex').addEventListener('blur', () => { q('p-hex').removeAttribute('aria-invalid'); pintarUI() })
      ;['p-r', 'p-g', 'p-b'].forEach((id) => {
        q(id).addEventListener('input', () => { const v = ['p-r', 'p-g', 'p-b'].map((k) => (/^\d{1,3}$/.test(q(k).value.trim()) ? +q(k).value : NaN)); if (v.every((n) => n >= 0 && n <= 255)) cambiar('color', () => setHex(rgbToHex(v))) })
        q(id).addEventListener('blur', pintarUI)
      })
      // complementarios
      COMP.forEach(([k]) => ligar('k-' + k, (hex) => cambiar('comp', () => { st[k] = hex; man[k] = true })))
      q('p-auto').addEventListener('click', () => {
        quitar(['--c2', '--c3', '--c4', '--c5', '--c6', '--g1', '--g2', '--g3', '--g4', '--ambar', '--ambar-d', '--neg', '--neg-d', '--p-manual'])
        Object.keys(man).forEach((k) => { man[k] = false }); tocado.comp = false; leer(); if (tocado.color) aplicar(); else { pintarUI(); guardar() }
        estado('Colores complementarios en automático.')
      })
      // fondo
      el.querySelectorAll('[data-modo]').forEach((b) => b.addEventListener('click', () => cambiar('fondo', () => {
        if (b.dataset.modo === 'degradado' && st.modo !== 'degradado' && !prop('--fg-a')) sugerirDegradado()
        st.modo = b.dataset.modo
      })))
      el.querySelectorAll('[data-est]').forEach((b) => b.addEventListener('click', () => cambiar('fondo', () => { st.estilo = b.dataset.est })))
      rango('p-sep', 'fondo', (v) => { st.sep = v }); rango('p-hue', 'fondo', (v) => { st.hue = v }); rango('p-sat', 'fondo', (v) => { st.sat = v }); rango('p-br', 'fondo', (v) => { st.br = v }); rango('p-ang', 'fondo', (v) => { st.ang = v })
      ligar('gd-a', (hx) => cambiar('fondo', () => { st.ga = hx })); ligar('gd-b', (hx) => cambiar('fondo', () => { st.gb = hx }))
      ligar('gd-c', (hx) => cambiar('fondo', () => { st.gc = hx })); ligar('gd-base', (hx) => cambiar('fondo', () => { st.gbase = hx }))
      q('p-foto').addEventListener('click', () => q('p-file').click())
      q('p-foto0').addEventListener('click', () => { quitar(['--foto-img']); st.foto = false; cambiar('fondo', () => { st.modo = 'foto' }); estado('Foto original.') })
      // ¿el lienzo salió en blanco o negro? (algunos navegadores con protección anti-rastreo devuelven un lienzo vacío al leerlo)
      const lienzoVacio = (c) => {
        try {
          const t = document.createElement('canvas'); t.width = t.height = 16; const g = t.getContext('2d'); g.drawImage(c, 0, 0, 16, 16)
          const d = g.getImageData(0, 0, 16, 16).data; let suma = 0; for (let i = 0; i < d.length; i += 4) suma += d[i] + d[i + 1] + d[i + 2]
          return suma < 60
        } catch (e) { return true }
      }
      q('p-file').addEventListener('change', () => {
        const f = q('p-file').files && q('p-file').files[0]; if (!f) return
        const lector = new FileReader()
        lector.onerror = () => estado('No se pudo leer el archivo.')
        lector.onload = () => {
          const original = lector.result            // el archivo tal cual, como data URL (no pasa por ningún lienzo)
          const img = new Image()
          img.onerror = () => estado('El navegador no pudo abrir esa imagen (formato no compatible).')
          img.onload = () => {
            // Chrome ignora en silencio una variable CSS de más de ~2 MB: la imagen debe quedar por debajo de ese tope (1,6 M de caracteres)
            const TOPE = 1.6e6
            let url = original, nota = ''
            if (original.length > TOPE) {
              url = null
              for (const [lado, calidad] of [[2200, .85], [1800, .75], [1400, .7], [1100, .6], [800, .55]]) {
                try {
                  const k = Math.min(1, lado / Math.max(img.width, img.height)), c = document.createElement('canvas')
                  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
                  if (lienzoVacio(c)) break                       // el navegador devuelve un lienzo vacío: no sirve
                  const u = c.toDataURL('image/jpeg', calidad)
                  if (u.length <= TOPE) { url = u; nota = ` (reducida a ${c.width}×${c.height})`; break }
                } catch (e) { break }
              }
              if (!url) { estado('Esa imagen es demasiado pesada y el navegador no pudo reducirla. Prueba con una de menos de 1 MB.'); return }
            }
            poner('--foto-img', `url(${url})`); st.foto = true
            cambiar('fondo', () => { st.modo = 'foto' }); estado(`Foto «${f.name}» aplicada${nota}.`)
          }
          img.src = original
        }
        lector.readAsDataURL(f); q('p-file').value = ''
      })
      // cristal
      rango('p-vk', 'vidrio', (v) => { st.vk = v }); rango('p-bl', 'vidrio', (v) => { st.blur = v })

      /* ---------- restablecer ---------- */
      const limpiar = () => {
        quitar(VARS); tocado.color = tocado.comp = tocado.fondo = tocado.vidrio = false; st.grad = 22
        Object.keys(man).forEach((k) => { man[k] = false }); leer(); pintarUI()
        if (!fijo) try { localStorage.removeItem('dash-personal') } catch (e) {}
      }
      q('p-reset').addEventListener('click', () => { limpiar(); estado('Ajustes restablecidos.') })
      D.on((k) => { if (k === 'tema') limpiar() })

      /* ---------- guardar ---------- */
      // CSS con solo los ajustes del panel (la foto propia va como archivo aparte en el ZIP)
      const bloqueCss = (conFotoArchivo) => {
        const lineas = VARS.filter((k) => inline(k)).map((k) => {
          if (/data:/.test(inline(k))) return conFotoArchivo ? `  ${k}:url("${conFotoArchivo}");` : `  /* ${k}: foto propia (descarga el ZIP para conservarla) */`
          return `  ${k}:${inline(k)};`
        })
        return `:root[data-tema="${ctx.estado.tema}"] {\n${lineas.join('\n') || '  /* sin cambios */'}\n}\n`
      }
      const fotoPropia = () => { const m = inline('--foto-img').match(/^url\(\s*["']?data:image\/([a-z0-9.+-]+);base64,([^"')]+)/i); return m ? { ext: m[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg'), b64: m[2] } : null }

      // index.html del paquete: el dashboard sin el panel, con el tema y los ajustes incrustados
      const construirHtml = ({ fotoArchivo, gsapLocal, fuenteSistema, permitidos }) => {
        const c = raiz.cloneNode(true)
        c.setAttribute('data-fijo', ''); c.setAttribute('data-tema', ctx.estado.tema)
        const app = c.querySelector('.app'); if (app) app.innerHTML = ''; c.querySelectorAll('style#dash-zonas').forEach((n) => n.remove())     // zonas y widgets los vuelve a crear DASH.montar al abrir el archivo
        c.querySelectorAll('.z-personalizar, .modal, script[data-fuentes], script[src$="personalizar.js"]').forEach((n) => n.remove())
        // lo que inyectan herramientas de desarrollo (Live Server, Vite, BrowserSync…) no viaja: solo scripts propios, GSAP y el arranque DASH.montar
        c.querySelectorAll('script').forEach((n) => { const u = n.getAttribute('src'); if (u ? !(permitidos.includes(u) || /gsap/.test(u)) : !/^\s*DASH\.montar\(/.test(n.textContent)) n.remove() })
        const quitarComentarios = (nodo) => [...nodo.childNodes].forEach((h) => { if (h.nodeType === 8 && /inject|live|reload/i.test(h.data)) h.remove(); else if (h.nodeType === 1) quitarComentarios(h) })
        quitarComentarios(c)
        if (fuenteSistema) c.querySelectorAll('link[href*="fonts.googleapis"], link[href*="fonts.gstatic"]').forEach((n) => n.remove())
        if (gsapLocal) c.querySelectorAll('script[src*="gsap"]').forEach((n) => n.setAttribute('src', gsapLocal))
        if (fotoArchivo) c.style.setProperty('--foto-img', `url("${fotoArchivo}")`)
        return '<!DOCTYPE html>\n' + c.outerHTML
      }

      const lista = (arr) => arr.map((x) => `- \`${x}\``).join('\n')
      const construirLeeme = ({ tema, archivos, foto, gsapLocal, fuenteSistema }) => {
        const vars = VARS.filter((k) => inline(k) && !/data:/.test(inline(k))).map((k) => `| \`${k}\` | \`${inline(k)}\` |`).join('\n')
        return `# Dashboard «glass» · tema ${tema}

Generado el ${new Date().toLocaleString('es-MX')} desde el panel **Personalizar**.
Se abre con **doble clic en \`index.html\`**. ${gsapLocal ? 'GSAP va incluido (\`vendor/\`); ' + (fuenteSistema ? 'la tipografía es la del sistema: no se pide nada a internet.' : 'solo la tipografía Inter se pide a Google Fonts.') : 'Necesita internet para GSAP' + (fuenteSistema ? '.' : ' y la tipografía Inter.')}

## Qué contiene
${lista(archivos)}

## Cómo está armado
| Archivo | Qué decide |
|---|---|
| \`index.html\` | Estructura de zonas, \`data-tema="${tema}"\` y tus ajustes en el atributo \`style\` de \`<html>\` |
| \`tema.css\` | Tokens (colores, vidrio, fondo) de los 5 temas y el estilo de todos los widgets |
| \`personalizacion.css\` | Solo tus ajustes, como CSS (para usar el mismo aspecto en otro HTML) |
| \`config.js\` | Qué widgets hay y de qué filtros dependen |
| \`datos-demo.js\` | De dónde salen los datos (aquí son de ejemplo) |
| \`nucleo.js\`, \`widgets/\` | Motor y gráficas: no hace falta tocarlos. Los widgets propios van en \`widgets/propios/\` (plantilla: \`widgets/_plantilla.js\`) |
| \`CONTRATOS.md\`, \`INTEGRACION.md\`, \`CLASES.md\`, \`CAMBIOS.md\`, \`VERSION\` | Qué acepta cada widget, cómo conectar tus datos, clases reservadas, cambios y versión |
| \`muestrario.html\` | Todos los widgets con datos de ejemplo, vacíos, de 1 elemento y de 40 |
| \`manifiesto.json\` | Versión y orden de carga de los scripts |

## Usarlo en otro proyecto
1. Copia esta carpeta completa (o los archivos que necesites) y ábrela como está.
2. **Tus datos:** reemplaza \`datos-demo.js\` por funciones que devuelvan la misma forma de datos (o conecta tu API).
3. **Tus widgets:** edita \`config.js\` (cada entrada es un widget con su zona, su fuente de datos y los filtros que lo repintan).
4. **Solo el aspecto:** en otro HTML enlaza \`tema.css\` y después \`personalizacion.css\`, y pon \`<html data-tema="${tema}">\`.
5. Si quitas \`data-fijo\` del \`<html>\`, el selector de tema recordará la elección en el navegador.

## Ajustes aplicados
${vars ? `| Variable | Valor |\n|---|---|\n${vars}` : 'Ninguno: es el tema tal cual.'}

## Fondo
${foto ? 'La foto de fondo es la que elegiste (`' + foto + '`); revisa que tengas derechos para usarla.' : 'Si el tema usa foto, `fondo.jpg` es una imagen generada para este proyecto, sin derechos de terceros.'}
`
      }

      q('p-dl').addEventListener('click', async () => {
        const boton = q('p-dl'); boton.disabled = true; estado('Preparando el ZIP…')
        try {
          const T = ctx.estado.tema, raizPaq = 'dashboard-' + T + '/', archivos = [], enc = new TextEncoder()
          const rel = (u) => u && !/^(https?:)?\/\//.test(u) && !u.startsWith('data:')
          const scripts = [...document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src')), estilos = [...document.querySelectorAll('link[rel="stylesheet"][href]')].map((l) => l.getAttribute('href'))
          const locales = [...estilos, ...scripts].filter((u) => rel(u) && !/personalizar\.js$/.test(u) && !/fuentes\.js$/.test(u))
          const mia = fotoPropia(), usaFoto = !/gradient/.test(prop('--foto-fondo')), fuenteSistema = q('p-fuente').value === 'sistema'
          const fotoArchivo = mia ? 'fondo-personal.' + mia.ext : null

          // GSAP: se intenta incluir una copia local para que el paquete funcione sin internet
          let gsapLocal = null
          const cdn = scripts.find((u) => /gsap/.test(u) && !rel(u))
          if (cdn) { try { const r = await fetch(cdn); if (r.ok) { archivos.push({ ruta: 'vendor/gsap.min.js', datos: new Uint8Array(await r.arrayBuffer()) }); gsapLocal = 'vendor/gsap.min.js' } } catch (e) {} }

          for (const u of locales) {
            let t = await leerArchivo(u, false)
            if (/(^|\/)tema\.css$/.test(u) && !mia && !usaFoto) t = t.replace('--foto-img:url("fondo.jpg")', '--foto-img:none')   // fondo con degradado: sin referencia a una imagen que no viaja
            if (/(^|\/)config\.js$/.test(u)) t = t.split('\n').filter((l) => !/id:\s*'personalizar'/.test(l)).join('\n')   // el panel no viaja en el paquete
            archivos.push({ ruta: u, datos: enc.encode(t) })
          }
          if (mia) archivos.push({ ruta: fotoArchivo, datos: b64aBytes(mia.b64) })
          else if (usaFoto) archivos.push({ ruta: 'fondo.jpg', datos: await leerArchivo('fondo.jpg', true) })

          // documentación, muestrario y plantilla de widget propio (la lista y la versión salen de manifiesto.json)
          let man = { version: '', extras: [] }
          try { man = JSON.parse(await leerArchivo('manifiesto.json', false)) } catch (e) {}
          for (const x of man.extras || []) { try { archivos.push({ ruta: x, datos: enc.encode(await leerArchivo(x, false)) }) } catch (e) { /* un extra que falte no impide el ZIP */ } }
          archivos.push({ ruta: 'manifiesto.json', datos: enc.encode(JSON.stringify({ version: man.version, tema: T, generado: new Date().toISOString(), carga: locales.filter((u) => !/personalizar\.js$/.test(u)), extras: man.extras || [] }, null, 2) + '\n') })
          archivos.push({ ruta: 'personalizacion.css', datos: enc.encode(`/* Ajustes del panel Personalizar. Enlázalo después de tema.css y pon <html data-tema="${T}">. */\n` + bloqueCss(fotoArchivo)) })
          archivos.unshift({ ruta: 'index.html', datos: enc.encode(construirHtml({ fotoArchivo, gsapLocal, fuenteSistema, permitidos: locales })) })
          archivos.push({ ruta: 'LEEME.md', datos: enc.encode(construirLeeme({ tema: T, archivos: archivos.map((a) => a.ruta).concat('LEEME.md'), foto: fotoArchivo, gsapLocal, fuenteSistema })) })

          const blob = crearZip(archivos.map((a) => ({ ruta: raizPaq + a.ruta, datos: a.datos })))
          const url = URL.createObjectURL(blob)
          const a = D.h('a'); a.href = url; a.download = `dashboard-${T}.zip`; document.body.appendChild(a); a.click(); a.remove()
          setTimeout(() => URL.revokeObjectURL(url), 2000)
          estado(`Descargado dashboard-${T}.zip (${archivos.length} archivos, ${Math.round(blob.size / 1024)} KB). Descomprímelo y abre index.html.`)
        } catch (e) {
          estado('No se pudo crear el ZIP: ' + e.message)
        } finally { boton.disabled = false }
      })
      q('p-css').addEventListener('click', () => {
        const css = bloqueCss(), fallo = () => { q('p-fbt').value = css; q('p-fb').hidden = false; q('p-fbt').focus(); q('p-fbt').select(); estado('') }
        try { navigator.clipboard.writeText(css).then(() => { q('p-fb').hidden = true; estado('CSS copiado. Pégalo al final de tema.css.') }, fallo) } catch (e) { fallo() }
      })

      /* ---------- abrir / cerrar ---------- */
      const abrir = () => { panel.hidden = false; fab.setAttribute('aria-expanded', 'true'); q('pers-t').focus() }
      const cerrar = () => { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.focus() }
      fab.addEventListener('click', () => (panel.hidden ? abrir() : cerrar()))
      $('.pers-x').addEventListener('click', cerrar)
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden && !document.querySelector('.modal')) cerrar() })

      /* ---------- arranque: recuperar lo guardado si sigue siendo del mismo tema ---------- */
      if (!fijo) {
        try {
          const g = JSON.parse(localStorage.getItem('dash-personal'))
          if (g && g.tema === ctx.estado.tema && g.vars) { Object.keys(g.vars).forEach((k) => { if (VARS.includes(k)) raiz.style.setProperty(k, g.vars[k]) }); st.grad = +g.grad || 22 }
        } catch (e) {}
      }
      tocado.color = V_COLOR.some((k) => inline(k)); tocado.comp = !!inline('--p-manual'); tocado.fondo = ['--foto-fondo', '--foto-br', '--foto-img', '--f-sep', '--f-hue', '--f-sat'].some((k) => inline(k)); tocado.vidrio = V_VIDRIO.some((k) => inline(k))
      leer(); pintarUI()
      return {}
    }
  }
})()
