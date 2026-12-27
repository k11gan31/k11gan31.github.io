const $=q=>document.querySelector(q),modal=$('dialog'),nav=$('nav'),pad=i=>String(i).padStart(2,'0')
let current=0,bookmark=-1,progress=0,reading=false
try{[bookmark,progress]=JSON.parse(localStorage.getItem('concordia-reader'))||[-1,0]}catch{}
function home(){nav.classList.remove('open');modal.close()}
$('#menu').onclick=()=>nav.classList.toggle('open')
function selectChapter(i){
 current=i
 $('#number').textContent='Глава '+pad(i+1)+' / 08'
 $('#title').textContent=chapters[i][0]
 $('#start').textContent=i===bookmark?'Продолжить':i?'Читать главу':'Читать историю'
 $('#track').innerHTML=chapters.map(([name],j)=>`<button class="${j===i?'active':''}" title="${name}" aria-label="${name}" onclick="selectChapter(${j})"></button>`).join('')
}
selectChapter(chapters[bookmark]?bookmark:0)
function show(label,html,back=home){
 reading=false
 nav.classList.remove('open')
 $('#back').textContent='← '+label
 $('#back').onclick=back
 $('#content').innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 $('#back').focus({preventScroll:true})
}
modal.onclick=e=>{if(e.target===modal && (e.clientX<modal.offsetLeft||e.clientX>modal.offsetLeft+modal.offsetWidth||e.clientY<modal.offsetTop||e.clientY>modal.offsetTop+modal.offsetHeight))modal.close()}
modal.onclose=()=>reading=false
function save(){
 if(!reading||!modal.open)return
 bookmark=current
 progress=modal.scrollTop/Math.max(1,modal.scrollHeight-modal.clientHeight)
 try{localStorage.setItem('concordia-reader',JSON.stringify([bookmark,progress]))}catch{}
 $('#start').textContent='Продолжить'
}
modal.onscroll=save
function list(){
 show('Главная','<h2>Хроника наёмника</h2>'+chapters.map(([title],i)=>`<button class="entry ${i===bookmark?'active':''}" onclick="readChapter(${i})"><span class="micro">${pad(i+1)}</span>${title} ${i===bookmark?' ◆':''}</button>`).join(''))
}
function readChapter(i=current){
 selectChapter(i)
 const [name,paragraphs]=chapters[i]
 show('Все главы · '+pad(i+1)+' / 08',`<h2>${name}</h2><p>${paragraphs.join('</p><p>')}</p><div class="end"><button class="outline" onclick="list()">Все главы</button>${i<7?`<button class="primary" onclick="readChapter(${i+1})">Следующая глава →</button>`:'<button class="primary" onclick="home()">На главную</button>'}</div>`,list)
 if(i===bookmark)modal.scrollTop=progress*(modal.scrollHeight-modal.clientHeight)
 reading=true
 save()
}
function dossier(suit=false){
 show('Главная',`<h2>Мериил Фетт</h2><div class="tabs"><button class="${!suit?'active':''}" onclick="dossier()">Личность</button><button class="${suit?'active':''}" onclick="dossier(true)">Броня</button></div><img class="art" src="${suit?'suit':'face'}.webp" alt="Мериил Фетт"><p class="micro">Конкордия · 28 лет · Мужской</p>${suit?'<button class="primary" onclick="inventory(0)">Осмотреть арсенал →</button>':'<p>'+profile.join('</p><p>')+'</p>'}`)
}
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
