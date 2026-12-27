const $=q=>document.querySelector(q),modal=$('dialog'),nav=$('nav'),pad=i=>String(i).padStart(2,'0')
let current=0,bookmark=-1,progress=0,reading=false
try{[bookmark,progress]=JSON.parse(localStorage.getItem('concordia-reader'))||[-1,0]}catch{}
function home(){if(location.hash)location.hash="";nav.classList.remove('open');modal.close()}
$('#menu').onclick=()=>nav.classList.toggle('open')
function selectChapter(i){
 current=i
 $('#number').textContent='Глава '+pad(i+1)+' / '+pad(chapters.length)
 $('#title').textContent=chapters[i][0]
 $('#start').textContent=i===bookmark?'Продолжить':i?'Читать главу':'Читать историю'
 $('#track').innerHTML=chapters.map(([name],j)=>`<button class="${j===i?'active':''}" title="${name}" aria-label="${name}" onclick="selectChapter(${j})"></button>`).join('')
}
selectChapter(chapters[bookmark]?bookmark:0)
function show(label,html,back=home){
 nav.classList.remove('open')
 $('#back').textContent='← '+label
 $('#back').onclick=back
 $('#content').innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 $('#back').focus({preventScroll:true})
}
modal.onclick=e=>{if(e.target===modal && (e.clientX<modal.offsetLeft||e.clientX>modal.offsetLeft+modal.offsetWidth||e.clientY<modal.offsetTop||e.clientY>modal.offsetTop+modal.offsetHeight))modal.close()}
function inventory(skill){
 let from=skill?6:0
 show('Главная','<h2>'+(skill?'Навыки':'Арсенал')+'</h2>'+items.slice(from,skill?15:6).map(([name],j)=>`<button class="entry" onclick="detail(${j+from})"><img alt="" src="${j+from+2}.webp">${name}</button>`).join(''))
}
function detail(i){
 const [name,description]=items[i],skill=i>=6,first=skill?6:0,last=skill?14:5
 show(skill?'Навыки':'Арсенал',`<h2>${name}</h2><img class="art" src="${i+2}.webp" alt="${name}"><p>${description}</p><div class="end"><button class="outline" onclick="detail(${i===first?last:i-1})">← Назад</button><button class="primary" onclick="detail(${i===last?first:i+1})">Далее →</button></div>`,()=>inventory(+skill))
}
let ctx
$('#sound').onclick=async function(){
 if(!ctx){
 ctx=new AudioContext()
 const noise=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),wave=ctx.createOscillator(),depth=ctx.createGain()
 wave.frequency.value=.14;depth.gain.value=170;wave.connect(depth).connect(filter.frequency);wave.start()
 filter.frequency.value=415;gain.gain.value=.17;src.buffer=noise;src.loop=true;src.connect(filter).connect(gain).connect(ctx.destination);src.start()
 }
 const on=this.getAttribute('aria-pressed')!=='true'
 await (on?ctx.resume():ctx.suspend())
 this.setAttribute('aria-pressed',on);this.querySelector('span').textContent=on?'Звук вкл':'Звук выкл'
}
const reader=$('#reader'), art=[
 ['portrait','Мериил Фетт · Без шлема',51],
 ['schema','Броня · Текущая конфигурация',50],
 ['concordia','Конкордский Призрак',73],
 ['arena','Арена · Спасение Када',63],
 ['arena','«Перекрёсток» · Выход с арены',64],
 ['concordia','Конкордия · Ледяные вершины',72],
 ['concordia','Мериил · Доспехи клана',79],
 ['portrait','Конкордия · Мастерская',53],
 ['portrait','Мериил · Ангар Феттов',54],
 ['pair','Сайра и Мериил · Семейный архив',58],
 ['pair','Конкордия · День клятвы',50]]
let size=innerWidth<650?19:21
try{size=+localStorage.getItem('fett-size')||size}catch{}
function list(){
 show('Закрыть','<h2>Хроника наёмника</h2>'+chapters.map(([title],i)=>
 (i===8?'<h3 class="micro" style="margin:30px 0 10px">Продолжение · После «Молота»</h3>':'')+
 `<button class="entry ${i===bookmark?'active':''}" onclick="readChapter(${i})"><span class="micro">${pad(i+1)}</span><span>${title}${i===bookmark?'<small>Закладка · '+Math.round(progress*100)+'%</small>':''}</span></button>`).join(''),()=>modal.close())
}
function readChapter(i=current){
 modal.close()
 location.hash='chapter-'+(i+1)
}
function remember(){
 if(!reading)return
 bookmark=current
 progress=Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
 $('#meter').style.width=progress*100+'%'
 try{localStorage.setItem('concordia-reader',JSON.stringify([bookmark,progress]))}catch{}
}
function reposition(value){
 scrollTo(0,Math.max(0,document.documentElement.scrollHeight-innerHeight)*value)
 remember()
}
function font(delta){
 let prev=progress
 size=Math.min(30,Math.max(16,size+delta))
 reader.style.setProperty('--size',size+'px')
 try{localStorage.setItem('fett-size',size)}catch{}
 reposition(prev)
}
function route(){
 reading=false
 modal.close()
 const n=Number(location.hash.match(/^#chapter-(\d+)$/)?.[1])-1
 document.body.classList.toggle('reading',!!chapters[n])
 reader.hidden=!chapters[n]
 if(reader.hidden){
  document.title='Mereel Fett — Конкордский Призрак'
  reader.innerHTML=''
  selectChapter(current)
  scrollTo(0,0)
  return
 }
 const pos=n===bookmark?progress:0
 selectChapter(n)
 const [title,paragraphs]=chapters[n],[file,caption,x]=art[n]
 document.title=title+' · Мериил Фетт'
 reader.style.setProperty('--size',size+'px')
 reader.innerHTML=`<div class="bar"><button class="micro" aria-label="Главная" onclick="home()">← Главная</button><button id="layout" onclick="toggleLayout()">${reader.classList.contains("wide")?"С артом":"Только текст"}</button><button onclick="list()">☰ Главы</button><button aria-label="Уменьшить шрифт" onclick="font(-1)">А−</button><button aria-label="Увеличить шрифт" onclick="font(1)">А+</button><span id="meter"></span></div>
 <div class="spread"><button class="scene" onclick="${file==='schema'?'dossier(true)':'enlarge('+n+')'}"><img src="${file}.webp" alt="" style="object-position:${x}% center;${file==='schema'?'object-fit:contain':''}"><span>${caption}<small class="micro">${file==='schema'?'Изучить схему':'Рассмотреть'} ↗</small></span></button>
 <div class="prose"><div class="micro">${n>=8?'Продолжение · ':''}Глава ${pad(n+1)} / ${chapters.length}</div><h2 tabindex="-1">${title}</h2>
 ${paragraphs.map(p=>'<p>'+p+'</p>').join('')}
 <div class="end">${n?'<button class="outline" onclick="readChapter(current-1)">← Назад</button>':'<button class="outline" onclick="list()">Все главы</button>'}${n===chapters.length-1?'<button class="primary" onclick="home()">На главную</button>':'<button class="primary" onclick="readChapter(current+1)">'+(n===7?'Продолжение':'Следующая глава')+' →</button>'}</div></div></div>`
 reading=true
 $('.prose h2').focus({preventScroll:true})
 reposition(pos)
 document.fonts.ready.then(()=>{if(reading&&current===n&&pos&&Math.abs(progress-pos)<.03)reposition(pos)})
}
function enlarge(n){
 const [file,caption]=art[n]
 zoom(file,caption,()=>modal.close())
}
function zoom(file,title,back){
 show('Назад',`<div class="zoom"><img src="${file}.webp" alt="${title}"></div>`,back)
}
const parts=[
 [50,12,'Шлем','Визор, сенсоры и голосовой усилитель. Первый шлем Мериила был гладким. Парные изогнутые рога отличают его нынешний комплект.',2],
 [30,24,'Наплечники','В кузнице Феттов для первых наплечников переплавили обломки доспехов павших. На правой пластине нынешнего комплекта светятся две зелёные полосы.',2],
 [51,30,'Кираса','Первую нагрудную пластину выковали из куска бескара, который Мериил пронёс через пустошь во время испытания verd’goten.',1],
 [73,40,'Наручи','Под защитными пластинами спрятаны крюк-кошка, огнемёт, дротики с маячками и электрическая сеть.',-1],
 [36,53,'Парные кобуры','В пятнадцать лет Мериил получил от Вардена пару WESTAR-34. На мостике «Молота» в его кобурах уже были WESTAR-35.',6],
 [60,72,'Наголенники','Следы когтей ши’во’шока напоминают о второй ночи в пустоши. Спустя годы именно по этим отметинам Вейл узнал гостя в своём кресле.',6]]
function selectPart(i){
 const [x,y,name,desc,link]=parts[i]
 document.querySelectorAll('.pin').forEach((p,k)=>{p.classList.toggle('active',k===i);p.setAttribute('aria-pressed',k===i)})
 $('.spec').innerHTML=`<div class="micro">Узел ${pad(i+1)} / 06</div><h3>${name}</h3><p>${desc}</p>
 <button class="micro" onclick="${link<0?'detail(1)':'readChapter('+link+')'}">${link<0?'В арсенал':'К главе '+pad(link+1)} ↗</button>
 <div class="controls"><button class="square" aria-label="Предыдущая деталь" onclick="selectPart(${(i+5)%6})">←</button><button class="square" aria-label="Следующая деталь" onclick="selectPart(${(i+1)%6})">→</button><button class="micro" onclick="zoom('schema','Доспех Мериила',()=>dossier(true,${i}))">Увеличить</button></div>`
}
function dossier(tab=0,index=0){
 tab=Number(tab)
 const tabs='<div class="tabs">'+['Личность','Броня','Сайра','Эскизы'].map((t,i)=>`<button class="${i===tab?'active':''}" onclick="dossier(${i})">${t}</button>`).join('')+'</div>'
 const photo=(id,label)=>`<button class="full" onclick="zoom('${id}','${label}',()=>dossier(${tab}))"><img src="${id}.webp" alt="${label}"><span>Увеличить ↗</span></button>`
 let html=''
 if(tab===0)html=photo('portrait','Мериил без шлема')+'<p class="micro">Конкордия · 28 лет · Клан Фетт</p><p>'+profile.join('</p><p>')+'</p><button class="primary" onclick="dossier(3)">Исходный портрет ↗</button>'
 if(tab===1)html='<div class="rig"><div class="blue"><img src="schema.webp" alt="Схема доспеха Мериила">'+parts.map(([x,y,name],i)=>`<button class="pin" aria-label="${name}" title="${name}" style="top:${y}%;left:${x}%" onclick="selectPart(${i})">${i+1}</button>`).join('')+'</div><div class="spec" aria-live="polite"></div></div>'
 if(tab===2)html=photo('pair','Сайра и Мериил')+'<p class="micro">Продолжение · Главы 09–11</p><p>Сайра Венн — мандалорка, пилот почтового катера и двоюродная сестра Када. На Джоллисе она знает каждую семью по имени. Именно Сайра приносит Мериилу список пропавших после рейда Вейла.</p><p>Золотые лучи на шлеме, чёрная коса и дальномер отличают её броню. В открытом ангаре на Конкордии Сайра и Мериил дают друг другу брачные клятвы.</p><button class="primary" onclick="readChapter(8)">Первая встреча →</button>'
 if(tab===3)html=photo('face','Исходный портрет')+'<p class="micro">Портрет из квенты</p>'+photo('suit','Исходная броня')+'<p class="micro">Доспех из квенты</p>'
 show(['Мериил Фетт','Схема доспеха','Сайра Венн','Архив Феттов'][tab],tabs+html,()=>modal.close())
 if(tab===1)selectPart(index)
}
history.scrollRestoration='manual'
addEventListener('hashchange',route)
addEventListener('scroll',remember,{passive:true})
route()
function toggleLayout(){
 const ratio=progress
 const wide=reader.classList.toggle('wide')
 $('#layout').textContent=wide?'С артом':'Только текст'
 reposition(ratio)
}
