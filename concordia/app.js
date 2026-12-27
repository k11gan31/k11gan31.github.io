const $=q=>document.querySelector(q),modal=$('dialog'),nav=$('nav'),pad=i=>String(i).padStart(2,'0')
let current=0,bookmark=-1,progress=0,reading=false
try{[bookmark,progress]=JSON.parse(localStorage.getItem('concordia-reader'))||[-1,0]}catch{}
function home(){if(location.hash)location.hash="";nav.classList.remove('open');modal.close()}
$('#menu').onclick=()=>nav.classList.toggle('open')
function selectChapter(i){
 current=i
 if(window.routeLabel)routeLabel()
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
 if(!skill){modal.close();location.hash="armory";return}
 let from=skill?6:0
 show('Главная','<h2>'+(skill?'Навыки':'Арсенал')+'</h2>'+items.slice(from,skill?15:6).map(([name],j)=>`<button class="entry" onclick="detail(${j+from})"><img alt="" src="${j+from+2}.webp">${name}</button>`).join(''))
}
function detail(i){
 const [name,description]=items[i],skill=i>=6,first=skill?6:0,last=skill?14:5
 show(skill?'Навыки':'Арсенал',`<h2>${name}</h2><img class="art" src="${i+2}.webp" alt="${name}"><p>${description}</p>${referenceNotes(i)}${!skill?'<button class="outline" onclick="inventory(0)">В оружейную →</button>':''}<div class="end"><button class="outline" onclick="detail(${i===first?last:i-1})">← Назад</button><button class="primary" onclick="detail(${i===last?first:i+1})">Далее →</button></div>`,()=>inventory(+skill))
}
const reader=$('#reader'), art=[
 ['portrait','Мериил Фетт · Без шлема',51],
 ['schema','Броня · Текущая конфигурация',50],
 ['ice','Конкордия · Крепость',31],
 ['arena','Арена · Спасение Када',63],
 ['arena','«Перекрёсток» · Выход с арены',64],
 ['port','Нар-Шаддаа · Нижние уровни',48],
 ['wreck','X-77 · Склеп дроидов',32],
 ['portrait','Конкордия · Мастерская',53],
 ['portrait','Мериил · Ангар Феттов',54],
 ['well','Колодец · Третья смена',53],
 ['pair','Конкордия · День клятвы',50],['window','Ледяной ветер · Кресло у окна',53]]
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
 reading=false;reader.classList.remove('evening')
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
 reader.innerHTML=`<div class="bar"><button class="micro" aria-label="Главная" onclick="home()">← Главная</button><button class="playScore" onclick="toggleScore()" aria-label="Музыка">♫</button><button id="layout" onclick="toggleLayout()">${reader.classList.contains("wide")?"С артом":"Только текст"}</button><button onclick="list()">☰ Главы</button><button aria-label="Уменьшить шрифт" onclick="font(-1)">А−</button><button aria-label="Увеличить шрифт" onclick="font(1)">А+</button><span id="meter"></span></div>
 <div class="spread"><button class="scene" onclick="${file==='schema'?'dossier(true)':'enlarge('+n+')'}">${n===11?'<img class="vow" src="pair.webp" alt="">':''}<img src="${file}.webp" alt="" style="object-position:${x}% center;${file==='schema'?'object-fit:contain':''}"><span>${n===11?'<b class="location">Конкордия · День клятвы</b>':caption}<small class="micro">${file==='schema'?'Изучить схему':'Рассмотреть'} ↗</small></span></button>
 <div class="prose">${n===3?'<button class="outline" onclick="location.hash=&quot;arena&quot;" style="margin-bottom:26px">Два взгляда на арену ↗</button>':''}<div class="micro">${n>=8?'Продолжение · ':''}Глава ${pad(n+1)} / ${chapters.length}</div><h2 tabindex="-1">${title}</h2>
 ${paragraphs.map(p=>p===farewell?'<figure class="orbitLoss"><button onclick="zoom(&quot;window&quot;,&quot;Кресло у окна&quot;,()=>modal.close())" aria-label="Рассмотреть кресло у окна"><img alt="Шлем Сайры в пустом кресле" src="window.webp"></button></figure><p id="farewell">'+p+'</p><button class="cuePlayer" onclick="cuePlay()">♫ Odysseus</button>':'<p>'+p+'</p>').join('')}
 <div class="end">${n?'<button class="outline" onclick="readChapter(current-1)">← Назад</button>':'<button class="outline" onclick="list()">Все главы</button>'}${n===chapters.length-1?'<button class="primary" onclick="home()">На главную</button>':'<button class="primary" onclick="readChapter(current+1)">'+(n===7?'Продолжение':'Следующая глава')+' →</button>'}</div></div></div>`
 reading=true
 $('.prose h2').focus({preventScroll:true})
 reposition(pos)
 document.fonts.ready.then(()=>{if(reading&&current===n&&pos&&Math.abs(progress-pos)<.03)reposition(pos)})
}
function enlarge(n){
 const [file,caption]=art[n===11&&!reader.classList.contains('evening')?10:n]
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
 if(tab===1)html='<button id="armorOpen" class="outline" onclick="modal.close();location.hash=&#39;armor&#39;">Рассмотреть доспех в 3D ↗</button><div class="rig"><div class="blue"><img src="schema.webp" alt="Схема доспеха Мериила">'+parts.map(([x,y,name],i)=>`<button class="pin" aria-label="${name}" title="${name}" style="top:${y}%;left:${x}%" onclick="selectPart(${i})">${i+1}</button>`).join('')+'</div><div class="spec" aria-live="polite"></div></div>'
 if(tab===2)html=photo('pair','Сайра и Мериил')+'<p class="micro">Продолжение · Главы 09–12</p><p>Сайра Венн — мандалорка, пилот почтового катера и двоюродная сестра Када. На Джоллисе она знает каждую семью по имени. Именно Сайра приносит Мериилу список пропавших после рейда Вейла.</p><p>Золотые лучи на шлеме, чёрная коса и дальномер отличают её броню. В открытом ангаре на Конкордии Сайра и Мериил дают друг другу брачные клятвы.</p><button class="primary" onclick="readChapter(8)">Первая встреча →</button> <button class="outline" onclick="readChapter(11)">Обратный адрес ↗</button>'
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

// Preserve the original dossier art. Related prop photographs are labelled
// separately so that custom variants never appear to be production originals.
function referenceNotes(i){
 const related=[null,
 ['Наручи Феттов','Детали костюма · DH-P/FX','https://www.dhpfx.com/shop/boba-jango-fett-mandalorian-gauntlet-kit'],
 ['Карабин семейства WESTAR','Реплика карабина WESTAR-35 · Dungeons & Starships','https://dungeonsandstarships.ca/products/westar-35-carbine-blaster-with-modular-08499'],
 ['Световая дорожка клинка','Световой реквизит SIRIUS · Hypebrother','https://www.hypebrother.com/product-cyberpunk-katana-sirius.html'],
 ['Виброклинок','Фотографии реплики · RPF','https://www.therpf.com/forums/threads/mandalorian-vibroblade.337151/'],
 ['NT-242','Масштабная модель 1:12','https://www.ebay.com/itm/144192590907']][i]
 if(!related)return ''
 const [hint,label,url]=related
 return '<details class="sources"><summary>Референс · '+hint+'</summary><p>Основой модели послужил рисунок из досье. Для сравнения можно посмотреть фотографии похожего реквизита.</p><a href="'+url+'" rel="noopener noreferrer" target="_blank">'+label+' ↗</a></details>'
}
