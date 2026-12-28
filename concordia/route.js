const stops=[
 ['Конкордия','Ледяной дом','Варден принёс мальчика в крепость Феттов. Спустя годы Мериил вернулся сюда, чтобы дать клятву Сайре.','ice',[0,1,2,10,11],'#89dafa'],
 ['Перекрёсток','Нейтральная станция','Внизу ревёт арена. У Када остались считаные секунды, а над трибунами уже слышен рёв ранца.','arena',[3,4],'#ffab6d'],
 ['Нар-Шаддаа','Нижние уровни','В городе, где торгуют чужими тайнами, Мериил встречает человека по прозвищу Стальной Шёпот.','port',[5],'#be9cef'],
 ['X-77','Склеп дроидов','В тени расколотого дредноута «Ледяной ветер» ждёт последний патруль капитана Вейла.','wreck',[6,7],'#f6b368'],
 ['Колодец','Орбитальная станция','Одиннадцать имён, нацарапанных на жестяных кружках, приводят Сайру и Мериила к грузовому шлюзу.','well',[8,9],'#85dcc4']]
const main=$('main'),places=$('#places'),globe=$('#globe'),less=matchMedia('(prefers-reduced-motion: reduce)').matches
let stopIndex=Math.max(0,stops.findIndex(s=>s[4].includes(current))),surf=false
const routeKey=new URLSearchParams(location.search).get('world')
if(routeKey==='x-77')stopIndex=3
if(routeKey==='crossroads')stopIndex=1
function routeLabel(){
 const next=stops[stopIndex][4].includes(bookmark)?bookmark:stops[stopIndex][4][0]
 $('#continue').textContent=(next===bookmark?'Продолжить':'Читать')+' · '+pad(next+1)
 $('#continue').onclick=()=>readChapter(next)
}
function land(on){
 surf=on;$('#scan').inert=on;main.classList.toggle('surface',on)
 $('#ground').inert=!on;$('#flight').inert=on;globe.inert=on
 $('#enter').blur()
 if(on){
 sfx('flight')
 if(!less)warp()
 }
}
function choose(i,quiet=false){
 stopIndex=(i+stops.length)%stops.length
 const [name,kind,about,file,links,tint]=stops[stopIndex]
 routeLabel()
 land(false)
 if(!quiet)sfx('tick')
 main.style.setProperty('--tint',tint)
 $('#sector').textContent=pad(stopIndex+1)+' / 05　 ·　 '+kind
 $('#destination').textContent=name
 $('#sigil').textContent=['CONCORDIA','PEREKRESTOK','NAR SHADDAA','X-77','KOLODETS'][stopIndex]
 $('#intro').textContent=about
 $('#landing').textContent=name
 $('#where').textContent='Ледяной ветер　 /　 '+kind
 $('#placeArt').style.backgroundImage='url('+file+'.webp)'
 $('#enter').innerHTML=([1,4].includes(stopIndex)?'Стыковаться':'Начать спуск')+' <span>↓</span>'
 $('#routes').innerHTML=links.map(k=>'<button onclick="readChapter('+k+')"><small>'+pad(k+1)+'</small>'+chapters[k][0]+'<em>→</em></button>').join('')+(stopIndex===1?'<button onclick="location.hash=\x27arena\x27"><small>◈</small>Мериил и Кад<em>→</em></button>':'')
 for(let [j,b] of [...places.children].entries())b.setAttribute('aria-pressed',j===stopIndex)
 if(!less&&!quiet){
 $('#flight').animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'})
 globe.animate([{opacity:.1,translate:'-12% 0',rotate:'-12deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:680,easing:'ease-out'})
 }
 if(window.setWorld)setWorld(stopIndex)
}
stops.forEach(([name,,,,,color],i)=>{
 const el=document.createElement('button')
 el.innerHTML='<i style="--c:'+color+'"></i><span>'+name+'</span>'
 el.setAttribute('aria-label',name);el.onclick=()=>choose(i);places.append(el)
})
$('#prevStop').onclick=()=>choose(stopIndex-1)
$('#nextStop').onclick=()=>choose(stopIndex+1)
$('#enter').onclick=()=>land(true)
$('#up').onclick=()=>land(false)
addEventListener('keydown',e=>{
 if(modal.open||location.hash||e.altKey||e.ctrlKey)return
 if(e.key==='Escape')land(false)
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')choose(stopIndex+(e.key==='ArrowRight'?1:-1))
})
let down=0,downY=0,moved=false
globe.onpointerdown=e=>{down=e.clientX;downY=e.clientY;moved=false;globe.setPointerCapture(e.pointerId)}
globe.onpointermove=e=>{if(globe.hasPointerCapture(e.pointerId)&&window.spinWorld){moved=moved||Math.hypot(e.clientX-down,e.clientY-downY)>6;spinWorld(e.movementX,e.movementY)}}
globe.onpointerup=e=>{if(!moved&&Math.hypot(e.clientX-down,e.clientY-downY)<6)land(true)}
globe.onpointercancel=()=>down=0
routeLabel();choose(stopIndex,true)

function warp(){
 const layer=document.createElement('div')
 layer.className='warp'
 main.append(layer)
 for(let i=0;i<78;i++){
 const star=document.createElement('i')
 layer.append(star)
 const a=Math.random()*360
 star.animate([{transform:'rotate('+a+'deg) translateX(5vmin) scaleX(.02)',opacity:0},{opacity:.52,offset:.45},{transform:'rotate('+a+'deg) translateX(85vmax) scaleX(1)',opacity:0}],{duration:640+Math.random()*260,delay:80+Math.random()*325,easing:'cubic-bezier(.65,.04,.88,.48)'})
 }
 setTimeout(()=>layer.remove(),1400)
}
