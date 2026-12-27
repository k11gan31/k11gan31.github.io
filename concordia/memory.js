const helmet='M10 390L15 302Q22 266 126 241L140 208L121 146Q83 204 60 158Q45 123 78 91Q63 149 102 125L113 82L91 32L132 57Q174 18 236 49L273 20L253 81L267 125Q297 147 302 93Q340 176 284 174L251 154L235 221L250 241Q356 265 361 300L387 390Z'
const head='M12 390L43 285L126 243L147 206L126 176L116 131L124 83L101 88L137 43L129 26L176 32L195 16L207 30L253 20L272 56L268 121L253 136L240 184L215 201L220 238L325 277L380 390Z'
const tooth='M126 47Q189 15 276 67L259 146Q253 281 108 375Q189 241 134 142L111 119Z'
const gun='M16 113L291 102L334 128L336 181L314 187L366 317L281 338L242 243L174 246L136 198L29 198ZM170 197L186 230L236 227L224 193Z'
const shuttle='M12 309L111 193L144 190L177 39L214 26L259 205L293 205L393 333L302 293L280 346L249 314L197 333L149 304L109 347L93 289Z'
const scope='M181 10H214V75H181ZM181 316H214V393H181ZM10 181H79V212H10ZM319 181H390V212H319ZM195 52A148 148 0 1 1 194 52ZM195 82A118 118 0 1 0 196 82ZM195 172A25 25 0 1 1 194 172Z'
const tag='M105 47Q196 16 292 51L311 306Q214 359 111 319ZM198 63A22 22 0 1 1 197 63Z'
const mask='M104 273L98 148Q108 39 190 43Q283 37 306 142L309 285L225 319L213 202L287 136L211 167L187 165L115 129L180 203L176 316Z'
const cup='M71 95H288V136Q394 117 371 228Q356 284 286 275L273 321H98ZM285 168V242Q342 250 342 194Q338 155 285 168Z'
const shadows=[helmet,tooth,gun,'twins',head,scope,tag,shuttle,cup,mask,'lovers']
window.shadowChange=i=>{
 const path=(d,transform='')=>'<path fill-rule="evenodd" transform="'+transform+'" d="'+d+'"/>'
 const wall=$('#wall')
 wall.innerHTML='<svg viewBox="0 0 400 400">'+(i===3||i===10?path(helmet,'translate(-22 89) scale(.65)')+path(i===3?head:mask,'translate(411 88) scale(-.62 .66)'):path(shadows[i]))+'</svg>'
 wall.animate([{opacity:0,transform:'translateX(10%) scale(.85)'},{opacity:.9,transform:'none'}],{duration:440})
}
shadowChange(current)
function moveToy(d){selectChapter((current+d+chapters.length)%chapters.length);sfx('tick')}
let soundOn=true,ac
function wake(){
 if(!window.AudioContext)return
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume()
}
function sfx(key){
 if(!soundOn)return
 wake();if(!ac)return
 const t=ac.currentTime
 function tone(a,b,l,v,type,start=0){
 const o=ac.createOscillator(),g=ac.createGain(),time=t+start
 o.type=type;o.frequency.setValueAtTime(a,time);o.frequency.exponentialRampToValueAtTime(b,time+l)
 g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(v,time+.005);g.gain.exponentialRampToValueAtTime(.0001,time+l)
 o.connect(g).connect(ac.destination);o.start(time);o.stop(time+l)
 }
 function noise(hz,end,d,level){
 const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*2
 let source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
 source.buffer=buf;filter.type='bandpass';filter.frequency.value=hz;filter.frequency.exponentialRampToValueAtTime(end,t+d)
 gain.gain.value=level;gain.gain.exponentialRampToValueAtTime(.0001,t+d)
 source.connect(filter).connect(gain).connect(ac.destination);source.start()
 }
 if(key==='tick'){noise(1300,510,.15,.32);tone(247,100,.09,.08,'triangle')}
 else if(key==='step'){tone(97,44,.29,.24,'sine');noise(720,170,.39,.48)}
 else if(key==='hit'){tone(1590,1470,.5,.09,'sine',.05);tone(2180,2290,.22,.045,'sine',.09)}
 else if(key===3||key===4){noise(560,5000,.62,.9);tone(key===3?837:1240,264,.48,.14,'triangle')}
 else{
 let f=[1630,740,1020,0,0,485][key],d=[.31,.54,.4,0,0,.91][key]
 noise(3800,140,d,.59);tone(f,63,d,.21,'sawtooth');tone(187,37,d,.32,'sine');tone(f*.78,47,d,.055,'triangle',.093)
 }
}
$('#fx').onclick=()=>{soundOn=!soundOn;$('#fx').textContent=soundOn?'Звук вкл':'Звук выкл';sfx('tick')}
$('#sound').onclick=async()=>{
 const music=$('#music');music.volume=.36
 if(music.paused)await music.play();else music.pause()
 $('#sound').setAttribute('aria-pressed',!music.paused)
 $('#sound').textContent=music.paused?'♫ Музыка':'Ⅱ Пауза'
}
const comic=$('#comic'),line=$('#speech')
function perspective(){
 const x=+$('#comic input').value
 comic.style.setProperty('--split',x+'%')
 line.innerHTML=x>57?'<span>МЕРИИЛ</span>«Я видел, что он ещё держится. Но он уже перестал закрывать левый бок. Кад никогда так не делал».':x<43?'<span>КАД</span>«Я узнал его по звуку. У левого двигателя на ранце дребезжит сопло. Я обещал починить его в четверг».':'<span>АРЕНА · ПЕРЕКРЁСТОК</span>Потяни за нить, чтобы увидеть историю с другой стороны арены.'
}
$('#comic input').oninput=perspective;perspective()
function place(){
 nav.classList.remove('open')
 $('#duo').hidden=location.hash!=='#arena'
 $('#room').hidden=location.hash!=='#armory'
 if(!$('#room').hidden&&!window.openRack)$('#toolbox').innerHTML='Подготовка стенда…'
 if(window.openRack)openRack(!$('#room').hidden)
}
addEventListener('hashchange',place);place()
$('#exit').onclick=home
