const saved=k=>{try{return localStorage.getItem('forge:'+k)}catch{return null}}
function save(k,v){try{localStorage.setItem('forge:'+k,v)}catch{}}
let helm=saved('helmet')==='1',readToken=0,visits=new Set((saved('visited')||'').split(',').filter(Boolean)),forged=Number(saved('forge')||0),lit=saved('lit')==='1',oath=saved('oath')==='1'
const label2=s=>'<span class="eyebrow">'+s+'</span>'
const picture=(name,i,alt)=>'<div class="strip" role="img" aria-label="'+alt+'" style="background-image:url('+name+'.webp);background-position:center '+i*50+'%"></div>'
const world=i=>picture('worlds',i,['Сады Мира Ринна','Водоводы Вигилуса','Эстакада Армагеддона'][i])
const shrine=i=>picture('shrine',i,['Кузница Гортана','Памятная плита Годфри','Келья Сталвера'][i])
function switchHead(){helm=!helm;save('helmet',+helm);render()}
function portrait(){pop('<button class="wide" onclick="portraitLarge()"><img class="closeFace" src="portrait.webp" alt="Увеличить портрет"></button><h3>Сталвер Фордж</h3><p>'+personal[1][1]+'</p><div class="actions">'+btn('В полный рост','zoom(false)')+btn('Протокол апотекария','medical(0)')+'</div>')}
function portraitLarge(){pop('<img class="closeFace" src="portrait.webp" alt="Сталвер Фордж без шлема">',true)}
function zoom(h=helm){pop('<div class="actions zoomKey">'+btn(h?'Снять шлем':'Надеть шлем','zoom('+!h+')')+btn('Портрет','portrait()')+'</div><img src="'+(h?'forge':'face')+'.webp" alt="Сталвер в доспехе Караула Смерти">',true)}
function related(i){
 const pairs=[[1,2],[0,13],[13,0],[4,12],[3,13],[11,8],[10,11],[8,9],[7,9],[11,7],[6,11],[9,10],[3,0],[14,2],[13,1]]
 return label2('Из той же летописи')+pairs[i].map(k=>row(brothers[k][0],'person('+k+')')).join('')
}
function network(){return btn('← К портретам',"go('bonds')")+'<div class="network"><div class="center"><button onclick="portrait()"><img class="closeFace" src="portrait.webp" alt="Лицо Сталвера"></button><h3>Сталвер Фордж</h3></div>'+[['Орден и наследие',[0,1,2,3,4]],['Караул Смерти',[5,6,7,8,9,10,11]],['Последний поход',[12,13,14]]].map(([t,ids])=>'<section class="panel"><h4>'+t+'</h4>'+ids.map(i=>row('<img class="medal" src="p'+i+'.webp" alt="">'+brothers[i][0],'person('+i+')')).join('')+'</section>').join('')+'</div>'}
function stopRead(){readToken++;if('speechSynthesis'in window)speechSynthesis.cancel()}
function listen(n,b){
 if(b.dataset.play){stopRead();b.textContent='Читать вслух';delete b.dataset.play;return}
 if(!('speechSynthesis'in window)){b.textContent='Озвучка недоступна';return}
 stopRead();let token=readToken
 const queue=chapters[n].flatMap(p=>p.match(/[^.!?]+[.!?]*/g)||[p])
 b.dataset.play='1';b.textContent='Остановить'
 function next(){if(token!==readToken)return;if(!queue.length){delete b.dataset.play;b.textContent='Читать вслух';return}
 let line=new SpeechSynthesisUtterance(queue.shift());line.lang='ru-RU';line.rate=.93
 const voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('ru'));line.voice=voices.find(v=>/Pavel|Dmitri|Yuri|Maxim/i.test(v.name))||voices[0]||null
 line.onend=next;line.onerror=()=>{if(token===readToken){delete b.dataset.play;b.textContent='Нет доступного голоса'}};speechSynthesis.speak(line)}
 next()
}
const num=n=>String(n+1).padStart(2,'0')
function story(n){
 const [title,place,...paras]=chapters[n]
 visits.add(String(n));save('visited',[...visits].join(','))
 const list=chapters.map(([t],j)=>(j===6?'<h4>Путь Чемпиона</h4>':'')+row('<b>'+num(j)+'</b> '+t+(j===book?icon('bookmark',15):''),"go('story/"+j+"')",n===j)).join('')
 const art=n===10?'<img class="wide" src="champion.webp" alt="Посвящение Сталвера">':n>=6?world(Math.min(2,n-6)):n===0?shrine(0):n===4?shrine(1):''
 const additions=[['Кузница воспоминаний','forgeMemory()'],['Импланты Астартес','medical(0)'],['Силовой меч','item(4)'],['Визор шлема','visor(0)'],['Зажечь свечу','chapel()'],['Наплечник Караула','item(1)'],['Педро Кантор','person(12)'],['Каллидус','person(5)'],['Комиссар Яррик','person(14)'],['Гримальдус','person(13)'],['Осмотреть Чёрный меч','item(5)']]
 return '<div class="cols chronology"><aside>'+btn('Карта похода','chart(0)')+'<h4>Книга становления</h4>'+list+'</aside><div class="reader panel"><details class="mobileList"><summary>Главы и карта похода</summary>'+row('Карта похода','chart(0)')+list+'</details>'+label2(num(n)+' / 11  ·  '+place)+'<h3>'+title+'</h3>'+art+'<div class="filters">'+btn('Читать вслух','listen('+n+',this)')+btn(icon('bookmark',15)+(book===n?' Удалить закладку':' В закладки'),'mark('+n+')')+'</div>'+paras.map(p=>'<p>'+p+'</p>').join('')+(n<6?source(n+2):'<small>Авторское продолжение квенты. Встречи и диалоги с героями Warhammer 40,000 вымышлены.</small>')+'<div class="actions">'+btn(...additions[n])+(n<10?btn('Далее '+icon('arrow'),"go('story/"+(n+1)+"')",'cta red'):btn('Принести обет','unseal()','cta red'))+'</div></div></div>'
}
function arms(){return '<div class="cols arm"><div><img class="wide" src="champion.webp" alt="Чемпион Императора">'+row('Рассмотреть оружие Караула','viewArms()')+row('Визор шлема','visor(0)')+'</div><div class="panel">'+[5,4,3,6,0,1,2].map(j=>(j===5?label2('Оружие и реликвии · 3D'):j===0?'<h3>Доспех</h3>':'')+row(gear[j][0],'item('+j+')')).join('')+'<br>'+btn(icon('scan')+'Сканировать доспех','scanFile()','cta red')+'</div></div>'}
function chart(i){
 const plans=[['Мир Ринна','Сад у сортировочной станции','Отряд Караула прикрывает выход из погреба. Девятнадцать спасённых. Вожак уходит.',6,12],['Вигилус','Акведук под Гиперией','Водовод к госпиталю. Связь с ремонтной бригадой восстановлена. Выводок в тоннеле уничтожен.',7,5],['Армагеддон','Эстакада у Хельсрича','Возвращение в орден. Под огнём орков Сталвер и Яррик ищут пропавшую смену путейцев.',8,14]]
 let [t,l,d,n,p]=plans[i]
 pop(label2('Походный стол · порядок событий')+'<div class="map">'+plans.map(([a],j)=>btn('<i></i>'+a,'chart('+j+')',i===j?'chosen':'planet')).join('')+'</div>'+world(i)+'<h3>'+l+'</h3><p>'+d+'</p><div class="actions">'+jump(n)+btn(brothers[p][0],'person('+p+')')+'</div>')
}
const bio=[
['Второе сердце','Грудная клетка','Первый имплант дублирует кровообращение и поддерживает брата при нагрузке. Фордж долго привыкал засыпать под два разных ритма.'],
['Мультилёгкое','Дыхательная система','Третье лёгкое позволяет пережить отравленный воздух. На Вигилусе Фордж до сих пор помнит вкус ржавчины после разрыва шланга.'],
['Оссмодула и бископея','Кости и мышцы','Два импланта направляют рост скелета и мускулатуры. Сведение рёбер образует защитную пластину над внутренними органами.'],
['Чёрный панцирь','Интерфейс брони','Подкожная сеть связывает нервную систему с силовой бронёй. Латы откликаются даже на попытку едва заметно согнуть пальцы.'],
['Магнификат','Вознесение в Примарис','Усилитель в области мозга поддерживает развитие остальных имплантов. Сталвер получил его после Кромаг-Секундус.'],
['Сухожильные спирали','Вознесение в Примарис','Кабели, вплетённые в мышечную ткань, усиливают движения. Они покрывают и руки, и ноги.'],
['Горнило Белизария','Вознесение в Примарис','В критическом состоянии этот имплант запускает экстренное восстановление организма.']]
function medical(i){let [t,l,d]=bio[i];pop(label2('Протокол апотекария')+'<div class="anatomy"><div class="xray"><img src="face.webp" alt="Расположение имплантов, условная схема">'+[[58,31],[51,29],[42,40],[55,47],[53,18],[33,54],[53,35]].map(([x,y],j)=>'<button class="'+(j===i?'selected':'')+'" style="left:'+x+'%;top:'+y+'%" onclick="medical('+j+')">'+(j+1)+'</button>').join('')+'</div><div>'+bio.map(([a],j)=>btn((j+1)+' · '+a,'medical('+j+')',i===j?'row active':'row')).join('')+'</div></div><h3>'+t+'</h3>'+label2(l)+'<p>'+d+'</p>'+jump(i>3?4:1))}
function visor(i){pop(label2('Визор • Армагеддон')+'<div class="visor v'+i+'"><div></div><span>⌖</span><b>Вокс / 03 &nbsp; • &nbsp;  086 уд/мин</b></div><div class="filters">'+['Оптика','Ночное зрение','Тепловизор'].map((t,j)=>btn(t,'visor('+j+')',i===j?'active':'')).join('')+'</div><p>'+['Видимость падает. Слышен шум двигателей у эстакады.','На нижнем настиле замечено движение. Приблизить служебную лестницу.','Источник тепла под мостом. Принят ответный сигнал путейцев.'][i]+'</p>'+jump(8))}
function forgeMemory(){let words=['Подними молот. Три удара откроют три воспоминания.','Первый удар. Отец обнимает ладонь мальчика своей и поправляет хват.','Второй удар. В дверях укрытия стоит орк. Молот звенит о чужую броню.','Третий удар. Элиас впервые произносит новое имя ученика. Сталвер Фордж.']
 pop(shrine(0)+'<h3>Кузница воспоминаний</h3>'+label2(forged+' из 3')+'<p>'+words[forged]+'</p><div class="actions">'+btn(forged===3?'Снова к горну':'Ударить молотом','hammer()','cta red')+(forged===3?btn('Осмотреть молот','item(6)'):'')+'</div>')}
function hammer(){forged=(forged+1)%4;save('forge',forged);tone(670);forgeMemory();if(forged){$('article .strip').classList.add('flash');for(let j=0;j<20;j++)$('article .strip').insertAdjacentHTML('beforeend','<i style="--dx:'+(Math.random()*240-120)+'px;--dy:-'+(Math.random()*110+15)+'px"></i>')}}
function chapel(){pop(shrine(1)+'<h3>Брат Годфри</h3>'+label2('Кромаг-Секундус · павший брат')+'<div class="candle '+(lit?'lit':'')+'"><i></i></div><p>'+(lit?'«Я назвал твоё имя, брат. Сегодня рядом с ним прозвучало ещё одно. Матей Варн. Надеюсь, ты встретишь его у дверей».':'На холодной плите лежит пустой шлем. У подножия оставлена свеча.')+'</p><div class="actions">'+btn(lit?'Погасить свечу':'Зажечь свечу','light()','cta red')+jump(4)+'</div>')}
function light(){lit=!lit;save('lit',+lit);chapel()}
function unseal(){pop('<div class="scroll"><h3>Обет Чемпиона</h3>'+(oath?'<p>Пока моя рука держит этот меч, я выйду навстречу тому, кто преградит людям дорогу домой. Помяну павших по имени. Живым оставлю дорогу открытой.</p><b>Сталвер Фордж</b>':btn('✠','swear()','wax')+'<p>Коснись сургучной печати</p>')+'</div><div class="actions">'+(oath?btn('В реликварий',"go('relic')",'cta red'):'')+jump(10)+'</div>')}
function swear(){oath=true;save('oath',1);unseal()}
function cell(){if(!lit||forged!==3||!oath||visits.size<11){pop('<h3>Келья закрыта</h3><p>Собери воспоминания Сталвера. Прогресс сохраняется в этом браузере.</p>'+[...chapters.map(([t],i)=>visits.has(String(i))?'':row(t,"go('story/"+i+"')")),lit?'':row('Зажечь свечу','chapel()'),forged===3?'':row('Завершить ковку','forgeMemory()'),oath?'':row('Сорвать печать','unseal()')].join(''));return}
 pop(shrine(2)+'<h3>Цена спасения</h3><p>Сталвер вернулся в келью под утро. У двери лежал конверт с печатью Багровых Кулаков. Внутри он нашёл засушенный белый цветок и листок с одной строчкой.</p><p>«Брат Фордж, в этом году зацвели все девятнадцать».</p><p>Он открыл книгу на первой странице, там, где стояло имя Годфри. Вложил между листами цветок. И впервые за долгие годы лёг спать, не подводя счёта.</p>')}
function theme(){document.body.classList.toggle('watch');save('watch',+document.body.classList.contains('watch'));render()}
function relic(){return '<div class="relicGrid">'+[['Кузница воспоминаний',shrine(0),'forgeMemory()',forged+' / 3'],['Зал павших',shrine(1),'chapel()',lit?'Свеча горит':'Годфри'],['Обет Чемпиона','<img src="champion.webp" alt="">','unseal()',oath?'Печать снята':'Запечатано'],['Карта похода',world(2),'chart(0)','Три мира'],['Келья Сталвера',shrine(2),'cell()',visits.size+' / 11 глав'],['Визор шлема',world(1),'visor(0)','Три режима']].map(([t,img,f,s])=>btn(img+'<h4>'+t+'</h4>'+label2(s),f,'card')).join('')+'</div><div class="actions">'+btn('Оформление · '+(document.body.classList.contains('watch')?'Караул Смерти':'Храмовники'),'theme()')+btn('Протокол апотекария','medical(0)')+btn('Вступление','intro()')+'</div>'}
function intro(){pop('<div class="opening">'+eagle+'<h3>От молота до Чёрного меча</h3><p>Вердикт-IV &nbsp; / &nbsp; Армагеддон</p>'+btn('Начать летопись',"go('story/0')",'cta red')+btn('Пропустить','modal.close()','minor')+'</div>',true)}
if(saved('watch')==='1')document.body.classList.add('watch')
render()
modal.addEventListener('close',()=>{if(location.hash==='#relic'&&!modal.open&&main.querySelector('.page'))main.querySelector('.page').innerHTML=kick('Ордо Ксенос')+'<h2>Реликварий</h2>'+relic()})
