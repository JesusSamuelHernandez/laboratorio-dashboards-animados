/* PLANTILLA · punto de partida para escribir un widget propio SIN tocar los del catálogo.
   Cópiala a widgets/propios/<nombre>.js (carpeta de tu proyecto), cambia el nombre y rellena solo el dibujo (marcado «TU DIBUJO»).
   Ya trae resuelto: encabezado con título y subtítulo, botón de ampliar, estado vacío, textos por D.t, aria-label,
   clic/Intro/Espacio que fija un filtro (y un segundo clic lo quita) y las marcas de selección (fsel / hay-sel).

   Cómo se usa:
     1) <script src="widgets/propios/mi-widget.js"></script>   después de nucleo.js y antes de config.js
     2) en config.js:  { id: 'x', tipo: 'plantilla', zona: 'a', titulo: 'Mi widget', fuente: 'miFuente', usa: ['periodo'], filtro: 'categoria' }
     3) en tus datos:  DASH.datos.miFuente = (estado) => ({ subtitulo: '…', items: [{ nombre: 'A', valor: 10, clave: 'a' }] })

   Contrato (ver CONTRATOS.md):
     montar(el, cfg, ctx)  → dibuja la estructura una vez; devuelve { actualizar(datos, primera) }
       el   contenedor del widget (ya tiene las clases «w w-<tipo> vidrio»)
       cfg  la entrada de config.widgets (titulo, filtro, textos, tus propias opciones…)
       ctx  { estado, set(k, v), cfg, grande, ampliar(), cerrar, datos() }
     actualizar(datos)     → se llama al inicio y cada vez que cambia un filtro de cfg.usa; los datos pueden llegar como Promesa.
   Reglas: no lances errores con datos vacíos; no escribas textos visibles sin pasar por D.t; usa el prefijo «dsh-» en tus clases CSS. */
(() => {
  const D = window.DASH

  // Para registrar tu widget con otro nombre, cambia «plantilla» aquí y en config.js
  D.widgets.plantilla = {
    montar(el, cfg, ctx) {
      el.classList.add('dsh-plantilla')
      const filtro = cfg.filtro
      el.innerHTML = `
        <header class="enc">
          <div><h2>${D.esc(cfg.titulo)}</h2><p class="sub"></p></div>
          <div class="ctls"><button type="button" class="btn amp" aria-label="${D.esc(ctx.grande ? D.t('cerrarAmpliada', null, cfg) : D.t('ampliar', null, cfg))}">${ctx.grande ? D.ic.cerrar : D.ic.flecha}</button></div>
        </header>
        <div class="dsh-cuerpo" role="list"></div>`
      el.querySelector('.amp').addEventListener('click', () => ctx.ampliar())
      const cuerpo = el.querySelector('.dsh-cuerpo')

      // clic o Intro/Espacio sobre un elemento con data-k: fija el filtro; repetirlo lo quita (cfg.alternar === false lo desactiva)
      const elegir = (n) => { if (!filtro || !n || n.dataset.k == null) return; cfg.alternar === false ? ctx.set(filtro, n.dataset.k) : D.alternar(filtro, n.dataset.k) }
      cuerpo.addEventListener('click', (e) => elegir(e.target.closest('[data-k]')))
      cuerpo.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const n = e.target.closest('[data-k]'); if (n) { e.preventDefault(); elegir(n) } } })

      return {
        actualizar(d) {
          d = d || {}; const items = d.items || []
          el.querySelector('.sub').textContent = d.subtitulo || ''
          if (D.vacio(el, cfg, !items.length)) { cuerpo.innerHTML = ''; return }   // «Sin datos»; sale sin dibujar

          const sel = filtro ? ctx.estado[filtro] : '', max = Math.max(...items.map((i) => +i.valor || 0), 1e-6)
          const clave = (it) => (it.clave != null ? it.clave : it.nombre)
          cuerpo.innerHTML = items.map((it) => {
            const k = clave(it), v = +it.valor || 0
            /* ---------- TU DIBUJO (aquí, una barra horizontal por elemento) ---------- */
            return `<div class="dsh-fila${filtro && sel && k === sel ? ' fsel' : ''}" role="listitem" tabindex="${filtro ? 0 : -1}" data-k="${D.esc(k)}" aria-label="${D.esc(it.nombre)}: ${D.fmt(v, cfg.decimales || 0)}">
              <span>${D.esc(it.nombre)}</span><i style="display:block;height:8px;border-radius:8px;width:${v / max * 100}%;background:var(--acento)"></i><b>${D.fmt(v, cfg.decimales || 0)}</b></div>`
          }).join('')
          cuerpo.classList.toggle('hay-sel', !!filtro && !!sel && items.some((it) => clave(it) === sel))   // atenúa lo no elegido (ver CSS)
        }
      }
    }
  }
})()
