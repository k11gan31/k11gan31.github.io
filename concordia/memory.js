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
 if(key==='flight'){noise(3800,70,2.8,.42);tone(175,33,1.66,.32,'sine');tone(66,100,.9,.09,'triangle',.46)}
 else if(key==='scan'){tone(640,1280,.32,.045,'sine');tone(680,1380,.33,.025,'triangle',.18)}
 else if(key==='unlock'){tone(970,970,.14,.07,'sine');tone(1470,1470,.22,.06,'sine',.1)}
 else if(key==='gate'){noise(1800,130,1.55,.42);tone(58,24,1.72,.16,'triangle');tone(86,38,.31,.24,'sine',1.25)}
 else if(key==='tick'){noise(1300,510,.15,.32);tone(247,100,.09,.08,'triangle')}
 else if(key==='step'){tone(97,44,.29,.24,'sine');noise(720,170,.39,.48)}
 else if(key==='hit'){tone(1590,1470,.5,.09,'sine',.05);tone(2180,2290,.22,.045,'sine',.09)}
 else if(key===3||key===4){noise(560,5000,.62,.9);tone(key===3?837:1240,264,.48,.14,'triangle')}
 else{
 let f=[1630,740,1020,0,0,485][key],d=[.31,.54,.4,0,0,.91][key]
 noise(3800,140,d,.59);tone(f,63,d,.21,'sawtooth');tone(187,37,d,.32,'sine');tone(f*.78,47,d,.055,'triangle',.093)
 }
}
$('#fx').onclick=()=>{soundOn=!soundOn;$('#fx').textContent=soundOn?'Звук вкл':'Звук выкл';sfx('tick')}
const march=$('#music'),lament=$('#odyssey')
let playing=false,finale=false,fade=0,changedSong=false
function scoreLabels(){
 const title=finale?'Odysseus':changedSong?'Ледяной ветер':'Vode An'
 const cue=$('.cuePlayer')
 if(cue){
  cue.textContent=(playing&&finale?'Ⅱ ':'♫ ')+'Odysseus'
  cue.setAttribute('aria-pressed',playing&&finale)
 }
 for(const b of document.querySelectorAll('#sound,.playScore,.roomScore')){
  b.setAttribute('aria-pressed',playing)
  b.title=(playing?'Приостановить':'Слушать')+' · '+title
  b.setAttribute('aria-label',b.title)
  b.textContent=b.id==='sound'?(playing?'Ⅱ '+title:'♫ Музыка'):(playing?'Ⅱ':'♫')
 }
}
function score(){
 cancelAnimationFrame(fade)
 const track=finale?lament:march,old=finale?march:lament
 scoreLabels()
 if(!playing){old.pause();track.pause();return}
 const start=performance.now(),v=old.volume
 if(track.paused){
  track.volume=.01
  track.play().catch(e=>{if(e.name!=='AbortError'){playing=false;scoreLabels()}})
 }
 const end=finale?.65:.27
 function mix(t){
  const a=Math.min(1,Math.max(0,(t-start)/1450))
  old.volume=v*(1-a);track.volume=end*a
  if(a<1)fade=requestAnimationFrame(mix)
  else old.pause()
 }
 fade=requestAnimationFrame(mix)
}
function toggleScore(){playing=!playing;score()}
function cuePlay(){if(!finale){syncScore(true);if(!playing)toggleScore()}else toggleScore()}
march.loop=false
march.onended=()=>{
 if(!playing||finale)return
 changedSong=!changedSong
 march.src=changedSong?'wind.mp3':'vode-an.mp3'
 score()
}
function syncScore(force=false){
 const cue=$('#farewell')
 const now=!!cue && (finale||force===true||cue.getBoundingClientRect().top<innerHeight*.78)
 if(finale===now)return
 reader.classList.toggle('evening',now)
 if(now&&$('.location'))$('.location').textContent='Ледяной ветер · Кресло у окна'
 finale=now
 if(now)lament.currentTime=0
 score()
}
$('#sound').onclick=toggleScore
lament.onended=()=>{if(finale){playing=false;scoreLabels()}}
addEventListener('scroll',syncScore,{passive:true})
addEventListener('hashchange',()=>{syncScore();scoreLabels()})
scoreLabels();syncScore()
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
 $('#room').hidden=!['#armor','#armory'].includes(location.hash)
 if(!$('#room').hidden&&!window.openRack)$('#toolbox').innerHTML='Подготовка стенда…'
 if(window.openRack)openRack(!$('#room').hidden)
}
addEventListener('hashchange',place);place()
$('#exit').onclick=home
