const $ = selector => document.querySelector(selector)
const hero = $('.hero')
const sky = document.createElementNS('http://www.w3.org/2000/svg','svg')
sky.setAttribute('class','sky')
sky.setAttribute('aria-hidden','true')
for(let i=1;i<=145;i++){
  const dot=document.createElementNS(sky.namespaceURI,'circle')
  const x=i*61.8034%100
  dot.setAttribute('cx',x+'%')
  dot.setAttribute('cy',(i*i*2.741%100)+'%')
  dot.setAttribute('r',.5+i%5*.23)
  dot.setAttribute('fill','white')
  dot.setAttribute('opacity',(x<46?.14:.46)*(1+i%3*.45))
  sky.append(dot)
}
hero.prepend(sky)
const menu=$('#menu'),nav=$('#nav')
function toggle(open){
  menu.setAttribute('aria-expanded',open)
  nav.classList.toggle('open',open)
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}
})
const dialog=$('dialog')

const all = selector => [...document.querySelectorAll(selector)]
function choices(parent, labels, select) {
  const group = $(parent)
  const buttons = labels.map((label,i)=>{
    const button=document.createElement('button')
    button.innerHTML=label
    button.onclick=()=>activate(i)
    group.append(button)
    return button
  })
  function activate(index){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
    select(index)
  }
  return activate
}

const crew=[
 ['ginger','Solar','O curioso que procura uma nova missão antes mesmo do café.','#ab3912'],
 ['slate','Nebulosa','A leitora que sempre reserva um lugar para você na biblioteca.','#5140df'],
 ['siamese','Aurora','A estrategista que adora montar o plano da semana.','#00695e'],
 ['eclipse','Eclipse','O parceiro das revisões de última hora e dos estudos à noite.','#832d67'],
 ['ocean','Oceano Cósmico','O explorador que encara uma matéria nova por vez.','#055eac']
]
const chooseCat=choices('.crew',crew.map(([id,name])=>'<img src="assets/'+id+'.svg" alt="">'+name),i=>{
  const [id,name,story,color]=crew[i]
  $('#pet-name').textContent=name
  document.body.dataset.skin=hero.dataset.skin=id
  document.body.style.setProperty('--accent',color)
  all('.buddy').forEach(img=>img.src='assets/'+id+'.svg')
  $('#skin').textContent=name+' · '+story
  try{localStorage.setItem('uc-companion',id)}catch{}
})
let saved=-1
try{saved=crew.findIndex(([id])=>id===localStorage.getItem('uc-companion'))}catch{}
chooseCat(saved<0?1:saved)

let focusPanelPause=()=>{}
const panels=all('.lab>div')
const demo=choices('#tools',['Notas','Frequência','Modo Foco','Flashcards','Calendário','Biblioteca'],i=>{
  if(i!==2) focusPanelPause()
  panels.forEach((el,n)=>el.hidden=n!==i)
})
demo(0)
const number=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1,minimumFractionDigits:1})
function compute(){
  const a=Number($('#grade').value),m=Number($('#mean').value)
  $('#p1').textContent=number(a)
  $('#goal').textContent=number(m)
  const need=Math.round((2*m-a)*10)/10
  $('#required').textContent=need>10?'Mesmo com 10, sua média seria '+number((a+10)/2)+'.':need<=0?'Você já garantiu essa média.':'Você precisa de '+number(need)+' na segunda prova.'
  const missed=Number($('#absences').value)
  $('#missed').textContent=missed
  const balance=15-missed
  $('#left').textContent=number((60-missed)*100/60)+'% de presença se comparecer às demais aulas. '+(balance===0?'Você atingiu o limite de faltas.':balance<0?'Você ultrapassou o limite de 15 faltas.':'Restam '+balance+' de 15 faltas permitidas.')
}
all('input').forEach(input=>input.oninput=compute)
compute()

// Relógios independentes dos dados do app. O tempo decorrido vem do instante de início.
const focusPanel=$('#foco'), settings=$('#settings')
const modes=all('.focus-modes button')
const audio=new Audio()
audio.loop=true
let config={minutes:'25','break-time':'5',cycles:'0',objective:'',sound:''}
let phase='ready', free=false, running=false, round=1, elapsed=0, started=0, interval
function playTrack(id){
  audio.pause()
  if(id==='')return
  audio.src='assets/som-'+id+'.wav'
  audio.play().catch(()=>{$('#finished').textContent='Não foi possível iniciar o áudio.'})
}
function duration(){
  if(phase==='rest')return (round===4 && +config.cycles?20:+config['break-time'])*60000
  return +config.minutes*60000
}
function renderClock(){
  const active=phase==='work'||phase==='rest'
  const ms=elapsed+(running?Date.now()-started:0)
  const seconds=free?Math.floor(ms/1000):Math.max(0,Math.ceil((duration()-ms)/1000))
  $('#clock').textContent=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
  $('.ring').style.setProperty('--arc',(free?0:Math.min(100,100*ms/duration()))+'%')
  $('#phase').textContent=!active?'Pronto para estudar':!running?'Cronômetro pausado':phase==='rest'?'Pausa':$('#subject').value
  $('#start').textContent=running?'Ⅱ Pausar':active?'▶ Continuar':free?'▶ Iniciar':'▶ Iniciar foco'
  $('#rest').hidden=active||free
  $('#reset').hidden=!active
  $('#reset').textContent=free?'Encerrar':'Reiniciar'
  $('#subject').disabled=active
  modes.forEach((button,i)=>{
    button.disabled=active
    button.setAttribute('aria-pressed',String(!!i===free))
  })
}
function stop(){
  if(running)elapsed+=Date.now()-started
  running=false
  clearInterval(interval)
  audio.pause()
}
function resetClock(message=''){
  stop()
  elapsed=0;round=1;phase='ready'
  $('#finished').textContent=message
  renderClock()
}
function run(next){
  phase=next;started=Date.now();running=true
  $('#finished').textContent=[config.objective,!free && +config.cycles?'Ciclo '+round+'/4':''].filter(Boolean).join(' · ')
  if(phase==='work')playTrack(config.sound)
  interval=setInterval(tick,200)
  renderClock()
}
function tick(){
  if(!free && elapsed+Date.now()-started>=duration()){
    stop()
    if(!+config.cycles || (phase==='rest'&&round===4)){
      resetClock(+config.cycles?'Quatro ciclos concluídos.':phase==='rest'?'Pausa concluída.':'Sessão concluída. Hora de uma pausa!')
      return
    }
    elapsed=0
    if(phase==='work')run('rest')
    else {round++;run('work')}
  }else renderClock()
}
modes.forEach((button,i)=>button.onclick=()=>{free=!!i;resetClock()})
$('#start').onclick=()=>{
  if(running){stop();renderClock()}
  else run(phase==='ready'?'work':phase)
}
$('#rest').onclick=()=>run('rest')
$('#reset').onclick=()=>resetClock(free?'Sessão encerrada.':'')
const preset=$('#cycles')
function presets(){
  const n=+preset.value
  $('#minutes').readOnly=$('#break-time').readOnly=!!n
  if(n){$('#minutes').value=n;$('#break-time').value=n===25?5:10}
}
preset.onchange=presets
$('#adjust').onclick=()=>{
  Object.keys(config).forEach(key=>{
    const input=$('#'+key)
    input.value=config[key]
    input.disabled=!['sound','objective'].includes(key)&&(free||phase!=='ready')
  })
  presets()
  audio.pause()
  settings.showModal()
}
function endSample(){audio.pause();$('#listen').textContent='Ouvir amostra'}
$('#sound').onchange=endSample
$('#listen').onclick=()=>{
  if(!audio.paused)return endSample()
  if(!$('#sound').value)$('#sound').value='0'
  playTrack($('#sound').value)
  $('#listen').textContent='Parar som'
}
$('#cancel-settings').onclick=()=>settings.close()
$('#settings-form').onsubmit=e=>{
  e.preventDefault()
  Object.keys(config).forEach(key=>config[key]=$('#'+key).value)
  $('#finished').textContent=config.objective
  settings.close()
  renderClock()
}
settings.onclose=()=>{
  endSample()
  if(running&&phase==='work')playTrack(config.sound)
}
$('#expand').onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen()
  try{await focusPanel.requestFullscreen()}
  catch{focusPanel.classList.toggle('expanded')}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')focusPanel.classList.remove('expanded')})
focusPanelPause=()=>{if(running){stop();renderClock()}}
resetClock()
const cards=[['Qual é a derivada de x²?','2x'],['Quantos bits formam um byte?','8 bits'],['Qual é a unidade de força no SI?','Newton (N)']]
let queue,answered
function showCard(){
  $('#round').textContent=queue.length?'Para revisar · '+queue.length:'Sessão concluída'
  $('#question').textContent=queue.length?cards[queue[0]][0]:'Você revisou os três cartões em '+answered+' tentativas.'
  $('#reveal').hidden=false
  $('#reveal').textContent=queue.length?'Ver resposta':'Recomeçar'
  $('#again').hidden=$('#correct').hidden=true
}
function resetCards(){
  answered=0
  queue=[0,1,2]
  showCard()
}
$('#reveal').onclick=()=>{
  if(!queue.length)return resetCards()
  $('#question').textContent=cards[queue[0]][1]
  $('#reveal').hidden=true
  $('#again').hidden=$('#correct').hidden=false
}
function review(repeat){
  answered++
  const card=queue.shift()
  if(repeat)queue.push(card)
  showCard()
}
$('#again').onclick=()=>review(true)
$('#correct').onclick=()=>review(false)
resetCards()

const schedule=['08h · Cálculo III — Sala 204','14h · Aula de programação — Laboratório 2','10h · Prova de Física I — Auditório','16h · Entrega do projeto de algoritmos','09h · Grupo de estudos na biblioteca','11h · Revisão com flashcards','Dia livre. Nenhuma atividade marcada.']
choices('#days',['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map((d,i)=>d+' '+(i+12)),i=>$('#event').textContent=schedule[i])(0)

const steps=[
 ['Organize','Monte sua grade com horários e salas. Registre provas e entregas no calendário.','semana.png',4,'Explorar uma semana'],
 ['Acompanhe','Confira o impacto de uma falta e calcule a nota que falta para atingir a média.','notas.jpg',0,'Simular uma nota'],
 ['Estude','Planeje a semana, faça ciclos de foco e revise o conteúdo com flashcards.','foco.jpg',2,'Iniciar uma sessão'],
 ['Conquiste','Complete missões para ganhar livros, troféus e novas opções de personalização.','livros.jpg',5,'Conhecer a estante']
]
const glyphs=[
 '<rect x="3" y="5" width="26" height="24" rx="5"/><path d="M3 13h26M10 2v6M22 2v6M10 20l4 4 8-8"/>',
 '<path d="M3 28h26M6 23v-5m9 5V12m9 11V7M4 12l9-8 4 2 8-4"/>',
 '<circle cx="16" cy="18" r="12"/><path d="M12 2h8m-4 0v4m0 6v6l5 3m4-12 3-3"/>',
 '<path d="M8 4h16v8a8 8 0 0 1-16 0ZM8 7H3q0 9 6 9m15-9h5q0 9-6 9M16 20v7m-7 2h14"/>'
]
const stepsView=choices('#steps',steps.map(([name,text],i)=>'<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+glyphs[i]+'</svg><b>0'+(i+1)+' · '+name+'</b><span>'+text+'</span>'),i=>{
  const [name,,file,tool,label]=steps[i]
  const src='assets/'+file
  $('#capture').src=src
  $('#capture').alt='UniControl — '+name
  $('#capture').getAnimations().forEach(animation=>animation.cancel())
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#capture').animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280})
  $('#try').textContent=label+' ↗'
  $('#try').href=i===3?'#biblioteca':'#demo'
  $('#try').onclick=()=>demo(tool)
  $('.screen').onclick=()=>{
    $('#shotTitle').textContent=name
    $('#shot').src=src
    $('#shot').alt=$('#capture').alt
    dialog.showModal()
  }
})
stepsView(0)
dialog.querySelector('button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}

// Biblioteca de demonstração, oito livros por estante.
const titles=['Lista de limites','Vetores','Leitura do capítulo 3','Revisão de funções','Primeiro algoritmo','Resumo da aula','Projeto de circuitos','Novo horizonte']
let count=5,shelf=0
function renderRoom(){
  const n=count-shelf*8
  const filled=Math.max(0,Math.min(8,n))
  const rows=[$('#books'),$('#next-books')]
  rows.forEach((row,j)=>{
    row.replaceChildren()
    for(let i=0;i<8;i++){
      const has=!j&&i<filled
      const el=document.createElement(has?'button':'span')
      if(has){
        el.innerHTML='<i>✦</i>'+ (i+1)
        el.setAttribute('aria-label','Livro '+(i+1)+' · '+titles[i])
        el.onclick=()=>{
          all('#books button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)))
          $('#book').textContent='Livro '+(i+1)+' · '+titles[i]
        }
      }
      row.append(el)
    }
  })
  $('#shelf-name').textContent='Estante '+(shelf+1)
  $('.pages button').disabled=!shelf
  $('.pages button:last-child').disabled=count<8||shelf===1
  $('#total').textContent=count+' livros · '+(count===8?'Estante completa':(8-count)+' para completar a estante')
  $('#amount').textContent=count
  $('#amount').style.setProperty('--progress',count/8*100+'%')
  $('#rank').textContent=count===8?'Curador de estantes':'Explorador de páginas'
  $('#completed').textContent=count===8?'1 estante completa':'0 estantes completas'
  $('#prize').textContent=count===8?'Planeta holográfico conquistado':'Planeta holográfico · 8 livros'
  $('.prize span').textContent=count===8?'Recompensa':'Próxima recompensa'
  $('.toolbar small').textContent=count===8?'Nível 2 de 5':'Nível 1 de 5'
  $('.toolbar h3').textContent=count===8?'Módulo de estudos':'Cápsula espacial'
  $('#book').textContent=shelf?'Espaço para suas próximas leituras.':'Toque em um livro para recordar a tarefa que o conquistou.'
}
all('.pages button').forEach((b,i)=>b.onclick=()=>{shelf=i;renderRoom()})
const other=$('.other')
const libraryTab=choices('#sections',['Estante','Acervo','Conquistas','Ambiente'],i=>{
  $('.shelf-panel').hidden=i===1||i===2
  other.hidden=i===0
  other.replaceChildren()
  if(i===1){
    titles.slice(0,count).forEach((title,n)=>{
      const b=document.createElement('button')
      b.textContent=(n+1)+' · '+title
      b.onclick=()=>{shelf=0;renderRoom();libraryTab(0);all('#books button')[n].click()}
      other.append(b)
    })
  }
  if(i===2)other.textContent='✓ Primeiro livro conquistado   ·   '+(count===8?'✓ Primeira estante completa':'Próxima conquista · complete a estante com mais '+(8-count)+' livro(s).')
  if(i===3){
    const palette=document.createElement('div')
    palette.id='finish-options'
    other.append(palette)
    const finishes=['Branco lunar','Cristal','Dourado']
    choices('#finish-options',finishes,index=>{
      $('#finish').textContent=finishes[index]
      $('.collection').dataset.finish=index
    })(+$('.collection').dataset.finish||0)
  }
})
$('#custom').onclick=()=>{libraryTab(3);$('#finish-options button').focus()}
renderRoom()
libraryTab(0)
all('.unlock').forEach(btn=>btn.onclick=()=>{
  if(count===8)return
  count++;shelf=0
  renderRoom()
  libraryTab(0)
  $('#books button:last-of-type').click()
  all('.unlock').forEach(b=>{
    b.disabled=count===8
    b.textContent=count===8?'✓ Estante completa':'Concluir outra tarefa'
  })
  $('#acervo p').textContent='Livro conquistado · '+titles[count-1]
})
function progress(){
  const distance=document.documentElement.scrollHeight-innerHeight
  $('.rail div').style.width=Math.min(100,Math.max(0,scrollY/Math.max(1,distance)*100))+'%'
}
addEventListener('scroll',progress,{passive:true})
addEventListener('resize',progress)
addEventListener('load',progress)
document.addEventListener('toggle',progress,true)
progress()





// Links diretos para as prévias de cada ferramenta.
function previewFromHash(){
  const index=panels.findIndex(panel=>'#'+panel.id===location.hash)
  if(index<0)return
  demo(index)
  $('#demo').scrollIntoView({behavior:'instant'})
}
window.addEventListener('hashchange',previewFromHash)
window.addEventListener('load',previewFromHash)
