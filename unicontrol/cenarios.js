// Cenários vetoriais da Decolagem 33.1, isolados dos controles do aplicativo.
;(()=>{ 
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const star=(x,y,s,c='#d5ff60')=>`<path transform="translate(${x} ${y}) scale(${s/10})" fill="${c}" d="M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10"/>`
function sky(w,h,n=65){return seq(n,i=>{let x=(i*i*139.27+77)%w,y=(i*i*i*7.91+23)%h;if(w>1200&&Math.hypot(x-660,y-270)<190)return "";return i%11===0?star(x,y,4+i%8,i%2?'#fff':'#d9ff69'):`<circle cx="${x}" cy="${y}" r="${.5+i%3*.5}" fill="white" opacity="${.4+i%4*.14}"/>`})}
function planet(x,y,s,rot=-21){return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${rot})"><circle r="38" fill="#d8ff6e"/><path d="M-35 16Q14 19 30-23A38 38 0 0 1-35 16" fill="#a6dc42"/><path d="M-38-7C-126 16 120 14 38-7" fill="none" stroke="#fff" stroke-width="4"/></g>`}
function cosmos(extra='',w=650,h=270,show=true){return `<svg class="orbit-scenery" viewBox="0 0 ${w} ${h}">${sky(w,h)}<g transform="translate(${w*.58} ${h*.5}) rotate(-21)" fill="none" stroke="#a5bdff">${seq(8,i=>`<ellipse rx="${280+i*22}" ry="${80+i*13}" opacity="${.62-i*.065}"/>`)}</g>${show?planet(w*.393,h*.28,.58)+cat(w*.64,h*.39,h/294,11):''}${extra}</svg>`}
function landscape(){return `<svg class="orbit-scenery" style="width:100%;height:100%" viewBox="0 0 1320 659" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="night" x2="0" y2="1"><stop stop-color="#0c1251"/><stop offset=".47" stop-color="#334ace"/><stop offset=".76" stop-color="#968bfc"/><stop offset=".9" stop-color="#ffc3aa"/><stop offset="1" stop-color="#ffecd7"/></linearGradient><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff7b5"/><stop offset="1" stop-color="#ffb7a5"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffb881" stop-opacity=".8"/><stop offset="1" stop-color="#ffb983" stop-opacity="0"/></radialGradient></defs><rect width="1320" height="660" fill="url(#night)"/><g class="motion-focus-stars">${sky(1320,430,90)}</g>
<circle cx="1050" cy="447" r="270" fill="url(#glow)"/><circle cx="1050" cy="447" r="121" fill="url(#sun)"/><g fill="none" stroke="#fff1c4" opacity=".56"><circle cx="1050" cy="447" r="133"/><circle cx="1050" cy="447" r="165" stroke-dasharray="1 7"/><ellipse cx="1050" cy="447" rx="202" ry="24" transform="rotate(-21 1050 447)"/></g>
<g class="ring-planet">${planet(300,164,.94,-25)}</g>${star(368,110,11,'white')}${star(959,200,10,'white')}
${seq(4,j=>{let pts=seq(76,i=>{let x=i*18,y=409+j*51+Math.sin(i*.29+j*3.9)*28+Math.sin(i*1.4+j)*8+Math.cos(i*.15+j*4)*26+Math.sin(i*.042)*106;return 'L'+x+' '+y.toFixed(0)});return `<path fill="${['#7372e5','#464bbe','#262d87','#111953'][j]}" d="M0 680${pts}V680Z"/>`})}
<path d="M0 499L73 511L126 508L239 540L328 559L392 605L601 670H0Z" fill="#131956"/>

${seq(9,i=>`<path d="M${890+i*22} ${117+i*2}l45 -16" stroke="#cbd6ff" stroke-opacity="${i===4?.9:.0}" stroke-width="2"/>`)}
</svg>`}
document.querySelector('.focus-sky').innerHTML=landscape()
document.querySelector('.room-sky').innerHTML=cosmos(planet(610,99,.76),918,474,false)
})()


