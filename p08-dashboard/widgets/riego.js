/* Widget RIEGO · plan de riego con barra de segmentos.
   Datos: { plan, titulo, agronomo:{ini,nombre}, total, reg }   Config: etiquetas:{plan,zonas,responsable}
   Interacción: clic en un segmento marca las zonas regadas hasta ese punto; el botón ⋮ restablece el plan. */
(() => {
  const D = window.DASH
  D.widgets.riego = {
    montar(el, cfg, ctx) {
      el.classList.add('riego')
      const E = Object.assign({ plan: 'Irrigation plan', zonas: 'Zones irrigated', responsable: 'Agronomist' }, cfg.etiquetas)
      el.innerHTML = `
        <div class="top">
          <div><small class="plan"></small><b class="tit"></b></div>
          <div class="agr"><span class="av"></span><div><small>${E.responsable}</small><b class="nom" style="font-size:14px;font-weight:500"></b></div>
            <button type="button" class="btn rst" aria-label="Restablecer plan de riego" title="Restablecer" style="height:38px;min-width:38px;padding:0 8px">${D.ic.puntos}</button></div>
        </div>
        <div class="prog"><span class="zt"></span><span class="pc"></span></div>
        <div class="segs" role="group" aria-label="Zonas de riego"></div>`
      const $ = (s) => el.querySelector(s), segs = $('.segs')
      let d = null, reg = 0
      const pintar = () => {
        segs.querySelectorAll('.seg').forEach((s, i) => { s.classList.toggle('on', i < reg); s.setAttribute('aria-pressed', i < reg) })
        $('.zt').textContent = `${E.zonas} ${reg}/${d.total}`
        D.animarNumero($('.pc'), Math.round(reg / d.total * 100), 0, .5, '%')
      }
      $('.rst').addEventListener('click', () => { reg = d.reg; pintar() })
      return {
        actualizar(x) {
          d = x; reg = x.reg
          $('.plan').textContent = `${E.plan} ${x.plan}`; $('.tit').textContent = x.titulo
          $('.av').textContent = x.agronomo.ini; $('.nom').textContent = x.agronomo.nombre
          if (segs.children.length !== x.total) {
            segs.innerHTML = ''
            for (let i = 0; i < x.total; i++) { const b = D.h('button', 'seg'); b.type = 'button'; b.setAttribute('aria-label', `Zona ${i + 1}`); b.addEventListener('click', () => { reg = reg === i + 1 ? i : i + 1; pintar() }); segs.appendChild(b) }
          }
          pintar()
        }
      }
    }
  }
})()
