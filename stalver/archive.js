const $=s=>document.querySelector(s), modal=$('dialog'),main=$('main')
const shapes={
search:'M17 17l5 5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
mute:'M2 9h5l5-5v16l-5-5H2ZM16 9l6 6m0-6-6 6',sound:'M2 9h5l5-5v16l-5-5H2ZM16 8q4 4 0 8M19 5q6 7 0 14',
menu:'M2 6h20M2 12h20M2 18h20',plus:'M5 12h14M12 5v14',arrow:'M3 12h18M14 5l7 7-7 7',
book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M5 8l4 1m-4 3 4 1m10-5-4 1m4 3-4 1',
sword:'M2 2l5 1 13 14-3 3L3 7zM14 21l7-7m-3 4 4 4M14 8l5-5 3-1-1 4-5 5M9 14l-5 6m-2-6 8 8m-5-4-3 4',
world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-10 10 0 20 10-10 0-20M4 6q8 4 16 0M4 18q8-4 16 0',
time:'M5 2h14M5 22h14M7 2v5l10 10v5M17 2v5L7 17v5M7 6h10M7 19l5-3 5 3',
shield:'M12 2l9 3v6q0 6-9 11-9-5-9-11V5ZM8 10l3 3 5-6',
scan:'M8 3H3v5M16 3h5v5M3 16v5h5m8 0h5v-5M1 12h22',expand:'M8 3H3v5M16 3h5v5M3 16v5h5m8 0h5v-5',
bookmark:'M5 3h14v18l-7-5-7 5z'}
const icon=(k,w=22)=>'<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+shapes[k]+'"/></svg>'
const eagle='<svg viewBox="-66 -27 132 55"><use href="#wing"/><use href="#wing" transform="scale(-1 1)"/></svg>'
const kick=t=>'<div class="kicker">'+eagle+t+'</div>', btn=(t,f,c='minor')=>'<button class="'+c+'" onclick="'+f+'">'+t+'</button>', source=i=>'<a class="source" href="'+sources[i]+'" target="_blank" rel="noopener">Полная запись ↗</a>'
const tabs={home:'Обзор',file:'Досье',story:'Летопись',arms:'Арсенал',bonds:'Взаимоотношения'}
let muted=true,audioCtx,book=-1,scanTimer
try{book=Number(localStorage.forgeBook??-1)}catch{}
function tone(hz=310){
 if(muted)return
 audioCtx??=new AudioContext()
 const t=audioCtx.currentTime
 for(const m of [1,1.52,2.03]){let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=hz*m;g.gain.value=.025/m;g.gain.exponentialRampToValueAtTime(.0001,t+.37);o.connect(g).connect(audioCtx.destination);o.start();o.stop(t+.4)}
}
document.addEventListener('click',e=>{if(e.target.closest('button,a'))tone()})
$('#sound').innerHTML=icon('mute');$('#sound').onclick=function(){muted=!muted;this.innerHTML=icon(muted?'mute':'sound');this.setAttribute('aria-label',muted?'Включить звук':'Выключить звук')}
$('#menu').innerHTML=icon('menu');$('#menu').onclick=function(){this.setAttribute('aria-expanded',$('nav').classList.toggle('open'))}
$('#search').innerHTML=icon('search');$('#search').onclick=find
function pop(html,full=false){$('article').className=full?'portrait':'';$('article').innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
modal.onclick=e=>{if(e.target===modal)modal.close()}
function zoom(){pop('<img src="forge.webp" alt="Сталвер Фордж в полный рост">',true)}
const row=(label,fn,active=false)=>btn(label+icon('arrow',18),fn,'row'+(active?' active':''))
function go(id){modal.close();if(location.hash==='#'+id)render();else location.hash=id}
function jump(n){return btn(icon('book')+'Глава '+(n+1),'go(\'story/'+n+'\')','cta red')}
function item(n){let [name,desc,k]=gear[n];pop(kick('Арсенал')+'<h3>'+name+'</h3><p>'+desc+'</p><div class="actions">'+jump(k)+btn('Осмотреть портрет','zoom()')+'</div>')}
function scan(){if($('.beam'))return;$('.knight').insertAdjacentHTML('beforeend','<div class="beam"></div>');tone(125);scanTimer=setTimeout(()=>{$('.beam')?.remove();if(modal.open)return;tone(630);pop(kick('Ауспик')+'<h3>Сканирование завершено</h3><p>Силовой доспех Примарис. Опознаны знаки двух орденов. Внутри брони обнаружен фрагмент керамита.</p>'+gear.map(([t],i)=>row(t,'item('+i+')')).join('')+btn('Портрет в полный рост','zoom()','cta'))},1250)}
function home(){return `<section class="hero">
<div class="city"></div><div class="knight">${[[32,28,0],[76,26,1],[49,45,2],[84,41,4]].map(([x,y,i])=>'<button class="pin" aria-label="'+gear[i][0]+'" style="left:'+x+'%;top:'+y+'cqw" onclick="item('+i+')">'+icon('plus',17)+'<span>'+gear[i][0]+'</span></button>').join('')}</div>
<div class="haze"></div><div class="sparks" aria-hidden="true">${Array.from({length:44},(_,i)=>'<i style="left:'+i*37%100+'%;top:'+(54+i*73%46)+'%;animation-delay:-'+i*.53+'s"></i>').join('')}</div>
<div class="intro">${kick('Караул Смерти')}<h1>Сталвер<br>Фордж</h1><div class="alias">Тёмный Рыцарь</div><p>«Без жалости! Без сожалений! Без страха!»</p>
<div class="actions"><a class="cta red" href="#file">${icon('book')}Открыть досье</a><a class="cta" href="#story">${icon('sword')}Летопись</a></div></div>
<button class="inspect" onclick="zoom()">${icon('expand',19)}Во весь рост</button>
<div class="stats">${[['sword','Звание','Брат Меча'],['world','Родной мир','Вердикт-IV'],['time','Возраст','284 года'],['shield','Статус','Несёт службу']].map(([i,t,v])=>'<div class="stat">'+icon(i)+'<div><small>'+t+'</small>'+v+'</div></div>').join('')}</div></section>`}
function file(){return '<div class="cols"><div><button onclick="zoom()"><img class="wide" src="forge.webp" alt="Увеличить портрет Сталвера"></button>'+row(icon('scan')+'Сканировать доспех','scanFile()')+'</div><div class="panel">'+[['Имя при рождении','Сталвер Хаммерфордж'],['Орден','Чёрные Храмовники'],['Служба','Караул Смерти'],['Классификация','Заступник'],['Верность','Империум Человечества'],['Местоположение','Изъято из архива']].map(([a,b])=>'<div class="row">'+a+'<strong>'+b+'</strong></div>').join('')+personal.map(([t,d],i)=>'<h3>'+t+'</h3><p>'+d+'</p>'+(i===2?source(1):i===3?source(10):'')).join('')+'</div></div>'}
function scanFile(){go('home');setTimeout(()=>{if($('.knight'))scan()},120)}
function story(n){const [title,place,...paras]=chapters[n];return '<div class="cols"><aside>'+chapters.map(([t],j)=>row('<b>0'+(j+1)+'</b> '+t+(j===book?icon('bookmark',16):''),"go(\'story/"+j+"\')",n===j)).join('')+'</aside><div class="panel reader"><span class="eyebrow">0'+(n+1)+' / 06 &nbsp; • &nbsp; '+place+'</span><h3>'+title+'</h3>'+paras.map(p=>'<p>'+p+'</p>').join('')+source(n+2)+'<div class="actions">'+btn(icon('bookmark',18)+(book===n?'Снять закладку':'В закладки'),'mark('+n+')','cta')+(n<5?btn('Далее '+icon('arrow'),"go(\'story/"+(n+1)+"\')",'cta red'):btn('Соратники',"go(\'bonds\')",'cta red'))+'</div></div></div>'}
function mark(n){book=n===book?-1:n;try{localStorage.forgeBook=book}catch{}history.replaceState(null,'','#story/'+n);let y=scrollY;render();scrollTo(0,y)}
function arms(){return '<div class="cols arm"><button onclick="viewArms()"><img class="wide" src="arms.webp" alt="Рассмотреть болтер и меч"></button><div class="panel">'+[3,4,0,1,2].map(j=>(j===3?'<div class="eyebrow">Вооружение</div>':j===0?'<h3>Доспех</h3>':'')+row(gear[j][0],'item('+j+')')).join('')+'<br>'+btn(icon('scan')+'Сканировать доспех','scanFile()','cta red')+'</div></div>'}
function viewArms(){pop('<img src="arms.webp" alt="Болтер и силовой меч">'+row('Болтер','item(3)')+row('Силовой меч','item(4)'))}
function person(i){let [t,l,d,more,k]=brothers[i];pop('<img src="p'+i+'.webp" alt="'+t+'"><h3>'+t+'</h3><div class="badge">'+l+'</div><p>'+d+'</p><p>'+more+'</p><div class="actions">'+(k!=null?jump(k):'')+btn('Следующее досье →','person('+((i+1)%12)+')')+'</div>')}
function faction(i){let [t,l,d,k]=links[i];pop(kick(l)+'<h3>'+t+'</h3><p>'+d+'</p>'+(k!=null?jump(k):'')+'<br>'+source(9))}
function bonds(filter){return '<div class="filters">'+['Все соратники','Храмовники и истоки','Караул Смерти','Павшие','Фракции'].map((t,j)=>btn(t,"go(\'bonds/"+j+"\')",j===filter?'active':'')).join('')+'</div>'+(filter===4?'<div class="panel">'+links.slice(5).map(([t,l],i)=>row(t+' <strong>'+l+'</strong>','faction('+(i+5)+')')).join('')+'</div>':'<div class="grid">'+brothers.map(([t,l,d],i)=>filter===1&&i>=5||filter===2&&i<5||filter===3&&![1,8].includes(i)?'':btn('<figure><img loading="lazy" src="p'+i+'.webp" alt=""></figure><h4>'+t+'</h4><p>'+d+'</p><span class="badge">'+l+' &nbsp; ↗</span>','person('+i+')','card')).join('')+'</div>')}
function find(){pop('<h2>Поиск по архиву</h2><input type="search" aria-label="Поиск" placeholder="Имя, место, предмет или команда…" oninput="results(this.value)"><div id="results"></div>');$('input').focus();results('')}
function results(x){let q=x.trim().toLowerCase().replaceAll('ё','е'),out='';Object.entries(tabs).forEach(([k,t])=>{if(t.toLowerCase().includes(q))out+=row(t,"go(\'"+k+"\')")});if(q)[chapters,brothers,gear,links,personal].forEach((arr,j)=>arr.forEach((a,n)=>{if(j===3&&n<5)return;if(a.join(' ').toLowerCase().replaceAll('ё','е').includes(q))out+=row(['Летопись','Связи','Арсенал','Фракции','Досье'][j]+' · '+a[0],["go(\'story/"+n+"\')",'person('+n+')','item('+n+')','faction('+n+')',"go(\'file\')"][j])}));$('#results').innerHTML=out||'<p>Записей нет. Введите часть слова.</p>'}
function render(){clearTimeout(scanTimer);modal.close();let [key,n]=location.hash.slice(1).split('/');if(!Object.hasOwn(tabs,key))key='home'
 $('nav').className='';$('#menu').setAttribute('aria-expanded','false')
 $('nav').innerHTML=Object.entries(tabs).map(([k,t])=>'<a href="#'+k+'" '+(key===k?'class="active" aria-current="page"':'')+'>'+t+'</a>').join('')
 main.innerHTML=key==='home'?home():'<section class="page">'+kick('Ордо Ксенос')+'<h2>'+({file:'Личное дело',story:'Летопись походов',arms:'Арсенал',bonds:'Взаимоотношения'})[key]+'</h2>'+({file,story:()=>story(chapters[+n]?+n:chapters[book]?book:0),arms,bonds:()=>bonds(+n||0)})[key]()+'</section>'
 scrollTo(0,0)
}
document.addEventListener('click',e=>{if(e.target.closest('header a')){$('nav').className='';$('#menu').setAttribute('aria-expanded','false')}})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('nav').className='';$('#menu').setAttribute('aria-expanded','false')}if(e.key==='/'&&!modal.open){e.preventDefault();find()}})
onhashchange=render;render()
