(()=>{
  const root=document.querySelector('#rede')
  const inApp=root.hasAttribute('data-app')
  const base=inApp?'../':''
  const uc=base+'unicontrol/'
  root.innerHTML=`<button id="network" aria-label="Menu da Motif Studios" aria-expanded="false" aria-controls="destinos"><img src="${base}assets/onca-motif.png" alt=""><b>Motif Studios</b><svg width="13" height="9" viewBox="0 0 13 9" aria-hidden="true"><path d="m1 2 5.5 5 5.5-5" stroke="currentColor" stroke-width="2" fill="none"/></svg></button>
  <div id="destinos" hidden>
  <a href="${base}index.html"><img src="${base}assets/onca-motif.png" alt=""><span>Motif Studios<small>Início da publisher</small></span></a>
  <a href="${base}index.html#sobre">Sobre o estúdio</a>
  <a href="${base}conta.html">Conta Motif</a>
  <div>Produtos</div>
  <a href="${uc}index.html"><img src="${uc}assets/marca.svg" alt=""><span>UniControl<small>Organização acadêmica</small></span></a>
  <a href="${base}suporte.html">Central de suporte</a></div>`
  const trigger=root.querySelector('button'),panel=root.querySelector('#destinos')
  function toggle(on){panel.hidden=!on;trigger.setAttribute('aria-expanded',String(on))}
  trigger.onclick=()=>toggle(panel.hidden)
  document.addEventListener('click',e=>{if(!trigger.contains(e.target))toggle(false)})
  document.addEventListener('focusin',e=>{if(!root.contains(e.target))toggle(false)})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){toggle(false);trigger.focus()}})
  window.addEventListener('pageshow',()=>toggle(false))
})()

