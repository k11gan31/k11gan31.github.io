import {grade} from './cel.js?v=8'
import {cineLens} from './lens.js?v=7'
import * as T from './three.js'
import {entry,panels,beam,footsteps} from './cabin.js?v=8'
import {firingHand} from './armor.js?v=8'
import {batch,group,box,mesh,tube,light,build,PI,dark,black,steel,edge,grip,gold,red,blue,white,glow} from './models.js?v=6'
const renderer=(()=>{try{return new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}catch{return null}})()
const stage=$('#stage'),info=$('#toolbox'),labels=$('#labels')
const titles=['WESTAR-35','Наручи','WESTAR-11','Виброкатана','Вибронож','NT-242c']
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
// Offline 24fps renders of this same rig cover devices with a software GPU.
// If decoding or networking fails, resume the in-engine tracking shot.
function film(onTime,onFinish,onFallback,prime){
 const v=document.createElement('video')
 if(!v.canPlayType('video/webm; codecs="vp9"')||navigator.connection?.saveData)return
 const portrait=innerWidth<innerHeight
 v.src=portrait?'arrival-m.webm?v=8':'arrival-d.webm?v=8'
 v.muted=true;v.playsInline=true;v.disablePictureInPicture=true
 v.setAttribute('aria-hidden','true')
 v.className='tracking'
 const clock=()=>performance.now()
 let active=true,previous=-1,advancedAt=clock(),id=0
 const stop=()=>{
  if(!active)return
  active=false;cancelAnimationFrame(id);v.pause()
  v.onerror=null;v.onended=null;v.remove()
  document.removeEventListener('visibilitychange',visibility)
  v.removeAttribute('src');v.load()
 }
 const fail=()=>{
  if(!active)return
  stop();onFallback(Math.max(0,previous))
 }
 const visibility=()=>{
  if(document.hidden)v.pause()
  else{advancedAt=clock();v.play().catch(fail)}
 }
 const sync=()=>{
  if(!active)return
  const seconds=v.currentTime
  if(prime&&seconds>=.64){prime();prime=null}
  if(renderer&&seconds>6.28)v.style.opacity=Math.max(0,(6.86-seconds)/.58)
  if(!document.hidden){
   if(seconds!==previous){
    advancedAt=clock();onTime(seconds,previous);previous=seconds
   }else if(clock()-advancedAt>1900)return fail()
  }
  id=requestAnimationFrame(sync)
 }
 v.onerror=fail
 v.onended=()=>{stop();onFinish()}
 document.addEventListener('visibilitychange',visibility)
 stage.append(v);v.play().catch(fail);sync()
 return stop
}

function fallback(){
 let cancel
 window.openRack=active=>{
 cancel?.();cancel=null
 if(!active)return
 $('#kit').hidden=true;$('#fx').hidden=true
 $('#skip').hidden=true
 if(location.hash==='#armor'){
  info.innerHTML='<img class="still" alt="Доспех Мериила" src="hunter.webp?v=8"><h2>Доспех Мериила</h2><small>Для вращения нужен WebGL. Показан кадр из 3D-сцены.</small>'
  return
 }
 const showRack=()=>{
 $('#skip').hidden=true
 info.innerHTML='<span class="mando" aria-hidden="true">ALIIT FETT</span><h2>Оружейная</h2><small>3D недоступно в этом браузере. Открыты иллюстрации.</small><div>'+titles.map((t,i)=>'<button onclick="detail('+i+')">'+t+'</button>').join('')+'</div>'
 }
 if(!reduced){
  cancel=film(footsteps,showRack,showRack)
  if(cancel){
   info.innerHTML='';$('#skip').hidden=false
   $('#skip').onclick=()=>{cancel?.();showRack()}
   return
  }
 }
 showRack()
 }
 place()
}
if(!renderer)fallback()
else start()
function start(){
 const canvas=renderer.domElement,scene=new T.Scene(),cam=new T.PerspectiveCamera(41,1,.02,100)
 scene.add(cam);light(scene)
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
 const software=dbg&&/swiftshader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
 renderer.shadowMap.enabled=!software
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const lens=software?null:cineLens(renderer)
 const sun=scene.children.find(o=>o.isDirectionalLight)
 const original=scene.children.filter(l=>l.isLight).map(l=>[l,l.color.clone(),l.intensity,l.position.clone()])
 function relight(mode){
  let i=0
  const set=mode==='armor'?[[0x9cc8ee,.43],[0xbdddff,3.8],[0xff9d6a,7],[0xaddaef,.39]]:mode==='walk'?[[0x91bfe1,.77],[0xffdbb7,1.75],[0x7fc6ff,4.9],[0x97c6f6,1]]:null
  for(let [l,c,int,p] of original){
   if(set){l.color.setHex(set[i][0]);l.intensity=set[i][1]}
   else{l.color.copy(c);l.intensity=int}
   if(l!==sun)l.position.copy(p)
   i++
  }
  renderer.toneMapping=set?T.ACESFilmicToneMapping:T.NoToneMapping
  renderer.toneMappingExposure=mode==='armor'?1.08:.94
 }
 const mist=new T.FogExp2(0x101923,.02)
 
 let angleGoal=null,mountain=true,readySince=null
 let animT=0,slow=false,focus=.95,focusGoal=.95,returnRack=false
 const rack=group(scene),range=group(scene),holder=group(scene),cabin=entry(scene,cam,stage)
 cabin.reset()
 const offhand=group(scene)
 const hands=[firingHand(-1),firingHand(1),firingHand(-1,'support')]
 const aimPoint=new T.Vector3(0,0,-11)
 let videoStop=null,roomStarted=false,prevTimeWalk=-1
 const legends=['WESTAR 35','BESKAR','WESTAR 11','VIBROKATANA','VIBROKNIFE','NT 242C']
 let mode='desk',index=0,models=[],rackItems=[],zoom=1,yaw=-.45,pitch=.16,t0=0,dirty=true,drag=null,score=0,shots=0,fireAt=-1,prev=0
 let twin,bolt,flare,reticle
 const targets=[],wallGuns=[],ease=t=>t*t*(3-2*t),clamp=t=>Math.max(0,Math.min(1,t))
 let moving=false
 let launch=false,auto=false,vx=0,vy=0,goal=1,inspectStart=0,scope=false,hitTime=-10
 const particles=group(range),drift=[]
 const taskLight=new T.PointLight(0xffdfb8,0,8)
 scene.add(taskLight)
 const backLight=new T.PointLight(0xffbd78,0,10)
 scene.add(backLight)
 // A brief reflected arc follows the actual blade edge during a swing.
 const strip=new T.PlaneGeometry(1,1,1,13)
 const trail=new T.Mesh(strip,new T.ShaderMaterial({
  vertexShader:'varying vec2 st; void main(){st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st; uniform vec3 tint; void main(){float f=pow(st.y,2.2)*pow(st.x,.87);gl_FragColor=vec4(tint,f*(.23+.5*smoothstep(.962,1.,st.x)));}',
  uniforms:{tint:{value:new T.Color(0x8acfff)}},side:T.DoubleSide,transparent:true,
  blending:T.AdditiveBlending,depthWrite:false
 }))
 scene.add(trail);trail.visible=false;trail.frustumCulled=false
 const history=[]
 function stroke(dt){
  if(dt>=.85||dt<0||reduced){trail.visible=false;return}
  const shape=strip.attributes.position,blade=models[index].userData
  const start=new T.Vector3().fromArray(blade.origin),end=start.clone()
  start.x-=index===3?2.05:.75
  end.x-=index===3?5.26:2.59;end.y+=index===3?.231:-.006
  history.unshift([dt,holder.localToWorld(start),holder.localToWorld(end)])
  while(history.length>14||history.length>1&&dt-history.at(-1)[0]>.118)history.pop()
  trail.visible=history.length>1&&dt>.05&&dt<.813
  if(!trail.visible)return
  trail.material.uniforms.tint.value.setHex(index===3?0x86d6ff:0xeac499)
  for(let j=0;j<14;j++){
   const [,a,b]=history[Math.round(j*(history.length-1)/13)]
   shape.setXYZ(j*2,a.x,a.y,a.z);shape.setXYZ(j*2+1,b.x,b.y,b.z)
  }
  shape.needsUpdate=true
 }
 const cooling=glow(0xffc480)
 for(let i=0;i<23;i++){
 const a=box(particles,i%2?white:cooling,0,0,0,.02,.135,.02)
 drift.push(new T.Vector3(Math.cos(i*2.4),Math.sin(i*2.4),Math.random()).multiplyScalar(1+Math.random()*2))
 a.rotation.z=i*2.4-PI/2
 }
 const btn=(id,t)=>'<button id="'+id+'">'+t+'</button>'
 const now=()=>performance.now()/1000
 function size(){
 const w=canvas.parentNode.clientWidth,h=canvas.parentNode.clientHeight
 if(!w||!h)return
 const walking=mode==='walk'
 const limit=walking?(slow?(software?600:1056):1536):1920
 renderer.setPixelRatio(Math.min(1.75,devicePixelRatio,limit/w,(walking&&slow?870:1536)/h));renderer.setSize(w,h,false)
 cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true
 }
 function setup(){
 cabin.setup()
 const border=glow(0xc8995c)
 for(let i=0;i<6;i++){
 const a=batch(build(i));models.push(a)
 const g=group(rack)
 rackItems.push(g)
 const mount=group(g);wallGuns.push(mount);const model=a.clone();mount.add(model);model.scale.setScalar((i===1?2.21:i===0?2.55:3.36)/a.userData.width)
 model.position.y=.15;model.rotation.x=.19
 if(i===0){
 const second=model.clone();second.position.set(.35,.435,-.21);model.position.set(-.31,-.08,.14);mount.add(second)}
 box(g,black,0,0,-.62,4.22,2.4,.22)
 box(g,panels,0,0,-.49,3.94,2.13,.06)
 for(let j=-3;j<=3;j++)box(g,black,0,j*.243,-.447,3.49,.017,.035)
 for(const s of [-1,1]){
 box(g,steel,2.055*s,0,-.398,.062,2.28,.10)
 box(g,dark,0,1.124*s,-.402,4.02,.1,.09)
 box(g,gold,s*1.66,1.114,-.339,.285,.06,.052)
 for(let k of [-1,1])tube(g,edge,s*1.98,k*1.087,-.329,.075,.051,.051,'z',8)
 const seat=[-.074,-.416,.157,.065,.04,.147][i]
 tube(g,black,s*.86,seat,-.18,.513,.087,.087,'z',22)
 tube(g,steel,s*.86,seat,.069,.04,.094,.094,'z',22)
 tube(g,black,s*.86,seat,.097,.023,.065,.065,'z',20)}
 box(g,white,0,1.01,-.35,1.92,.043,.072)
 g.remove(mount)
 for(let j=-7;j<8;j++){
 box(g,j===-7||j===7?gold:dark,j*.231,.913,-.373,.087,.036,.06)
 box(g,dark,j*.231,-.934,-.38,.09,.042,.06)
 }
 box(g,steel,0,1.04,-.345,2.44,.038,.11)
 for(let a of [-1,1]){
 box(g,gold,a*1.66,-.78,-.29,.37,.043,.085)
 box(g,black,a*1.66,-.78,-.25,.11,.053,.02)
 }
 batch(g);g.add(mount);beam(g,0,.987,-.176,3.7,.58,0xffba6a,.24)
 }
 const wall=group(rack)
 box(wall,panels,0,0,-1.31,27,21,.7)
 for(let j=-6;j<=6;j++){
  box(wall,black,j*2.209,0,-.91,.071,14,.087)
  if(j===-3||j===3)box(wall,gold,j*2.209,0,-.761,.055,8,.039)
 }
 batch(wall)
 const rangeWalls=group(range)
 for(let j=0;j<10;j++){
 box(rangeWalls,panels,0,-3,-j*3,19,.25,2.95)
 box(rangeWalls,dark,0,4,-j*3,19,.4,2.94)
 for(let s of [-1,1]){
 box(rangeWalls,panels,s*6,0,-j*3,.4,8,2.95)
 box(rangeWalls,steel,s*5.75,0,-j*3,.22,8,.13)
 box(rangeWalls,white,s*4.55,3.76,-j*3,.18,.07,2)
 box(rangeWalls,border,s*4.58,-2.84,-j*3,.095,.05,2.47)
 box(rangeWalls,red,s*5.58,-.6,-j*3,.06,.04,3)
 }}
 box(rangeWalls,grip,0,0,-29,20,14,.2)
 batch(rangeWalls)
 for(let i=0;i<3;i++){
 let a=group(range);targets.push(a)
 tube(a,steel,0,0,0,.16,.89,.89,'z',48)
 for(let j=0;j<5;j++)tube(a,[black,red,black,red,white][j],0,0,.1+j*.02,.025,.81-j*.16,.81-j*.16,'z',48)
 box(a,steel,0,2,-.12,.08,3,.08)
 }
 bolt=box(range,blue,0,0,0,.046,.046,1)
 flare=new T.PointLight(0xff7744,0,4);cam.add(flare)
 reticle=document.createElement('div');reticle.id='aim';reticle.innerHTML='⊕';$('#room').append(reticle)
 }
 function rackLayout(){
 const cols=cam.aspect<.98?2:3
 const rows=6/cols
 const dist=Math.max((cols*4.42+.94)/cam.aspect,rows*2.57*(stage.clientHeight<470?1.91:1.68))/.74
 rack.scale.setScalar(mode==='walk'||mode==='rack'?5.3/dist:1)
 rackItems.forEach((g,i)=>g.position.set((i%cols-(cols-1)/2)*4.42,((rows-1)/2-Math.floor(i/cols))*2.55,0))
 return mode==='walk'||mode==='rack'?5.3:dist
 }
 function drawLabels(){
 const a=stage.clientWidth,b=stage.clientHeight
 cam.updateMatrixWorld()
 rackItems.forEach((g,i)=>{
 let u=g.position.clone().multiplyScalar(rack.scale.x).project(cam)
 let w=4.23*rack.scale.x*b/(cam.position.z*.748)
 Object.assign(labels.children[i].style,{left:(u.x+1)*a/2+'px',top:(1-u.y)*b/2+'px',width:w+'px',height:w*.54+'px'})
 })
 }
 function state(m){
 if(videoStop){videoStop();videoStop=null}
 trail.visible=false;history.length=0;fireAt=-1
 $('#replay').hidden=m!=='rack'||reduced
 launch=m==='inspect'&&mode==='rack'&&!reduced
 scene.fog=null
 backLight.color.setHex(0xffbd78)
 taskLight.position.set(-.76,1.68,3.1)
 taskLight.intensity=m==='rack'?21:m==='armor'?2.9:m==='inspect'?11:0
 rack.position.set(0,0,0)
 const resizeAfterMove=mode==='walk'||m==='walk'
 angleGoal=null
 $('#studioLight').hidden=m!=='armor'
 mode=m;sun.castShadow=!software&&['walk','armor'].includes(m);$('#kit').hidden=!['rack','inspect'].includes(m);if(resizeAfterMove)size();dirty=true;t0=now();drag=null;backLight.intensity=0;auto=false;vx=vy=0
 $('#room').dataset.mode=m
 for(let gun of wallGuns)gun.visible=true
 scope=false;cam.fov=41;cam.updateProjectionMatrix();$('#stage').classList.remove('scoped')
 if(m!=='range')particles.visible=false
 info.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:reduced?0:410})
 $('#skip').hidden=m!=='walk';$('#exit').textContent=['inspect','range'].includes(m)?(m==='range'?'← Осмотр':'← Стенд'):'← Главная'
 labels.innerHTML='';info.innerHTML=''
 rack.visible=['walk','rack'].includes(m);range.visible=m==='range'
 holder.visible=['inspect','range'].includes(m)
 if(m!=='walk')lens?.dispose()
 cabin.reset()
 relight(m)
 if(m==='walk'){
  roomStarted=false
  if(software||slow||matchMedia('(pointer:coarse)').matches){
   videoStop=film(footsteps,()=>state('rack'),seconds=>{
    videoStop=null;roomStarted=true;t0=now()-seconds;animT=seconds;prevTimeWalk=now()
   },()=>{
    if(mode!=='walk')return
    cam.position.set(0,0,rackLayout());cam.rotation.set(0,0,0)
    taskLight.intensity=21;renderer.render(scene,cam)
   })
  }
 }
 offhand.visible=m==='range'&&index===0
 if(reticle)reticle.hidden=!range.visible
 scene.background=['inspect','armor'].includes(m)?null:new T.Color(0x080c11)
 if(m==='walk')info.innerHTML='<span class="mando">ALIIT FETT</span><h2>Ледяной ветер</h2><small>Оружейная палуба</small>'
 if(m==='armor'){
  goal=zoom=cam.aspect<.7?1.676:2.055;focus=focusGoal=1.452;yaw=.295;pitch=-.016
  readySince=null;setLight()
  $('#exit').textContent=returnRack?'← Стенд':'← Главная'
  info.innerHTML='<span class="mando" aria-hidden="true">BESKAR GAM</span><h2>Доспех Мериила</h2><small>Потяни, чтобы повернуть доспех</small><div>'+btn('out','−')+btn('full','В рост')+btn('helmet','Шлем')+btn('chest','Кираса')+btn('cape','Плащ')+btn('stance','WESTAR')+btn('view','Облёт')+btn('in','+')+'</div>'
  $('#stance').setAttribute('aria-pressed','false')
  $('#stance').setAttribute('aria-label','Поза с карабином WESTAR-11')
  $('#stance').onclick=()=>{
   const equip=readySince===null
   readySince=equip?now():null
   $('#stance').setAttribute('aria-pressed',String(equip))
   if(!reduced)canvas.animate([{opacity:.26},{opacity:1}],{duration:265,easing:'ease-out'})
   sfx('tick')
   if(equip)frameArmor(cam.aspect<.7?1.292:1.356,cam.aspect<.7?1.308:1.81,cam.aspect<.7?-.449:-.557,true)
   else frameArmor(1.452,cam.aspect<.7?1.676:2.055,.295)
  }
  $('#full').onclick=()=>frameArmor(.95,1,-.28)
  $('#helmet').onclick=()=>frameArmor(1.693,cam.aspect<.68?Math.min(3.49,2.42*Math.max(1,cam.aspect/.54)):3.64,.36)
  $('#cape').onclick=()=>frameArmor(1.06,1.32,2.86)
  $('#chest').onclick=()=>frameArmor(1.339,cam.aspect<.68?1.48:2.38,.36)
  $('#out').onclick=()=>scale(.82);$('#in').onclick=()=>scale(1.22)
  $('#view').onclick=toggleAuto
 }

 if(m==='rack'){
 info.innerHTML='<span class="mando" aria-hidden="true">ALIIT FETT</span><h2>Оружейная</h2><small>Выбери предмет на стенде</small>'
 titles.forEach((s,i)=>{
 const b=document.createElement('button');b.innerHTML='<span>'+s+'</span>';b.onclick=()=>inspect(i)
  b.onfocus=b.onpointerenter=()=>{
   taskLight.position.copy(rackItems[i].position).multiplyScalar(rack.scale.x)
   taskLight.position.add(new T.Vector3(.17,.63,1.49));taskLight.intensity=10;dirty=true
  }
  b.onblur=b.onpointerleave=()=>{
   if(mode==='rack'){taskLight.position.set(-.76,1.68,3.1);taskLight.intensity=21;dirty=true}
  }
  labels.append(b)
 })
 }
 }
 function setLight(){
  grade(!mountain)
  $('#room').classList.toggle('mountain',mountain)
  $('#studioLight').textContent=mountain?'Свет · Конкордия':'Свет · Закат'
  $('#studioLight').setAttribute('aria-pressed',String(mountain))
  const [sky,key,edge,fill]=original.map(e=>e[0])
  sky.color.setHex(mountain?0x9cc8ee:0xe3efff);sky.intensity=mountain?.43:1.19
  key.color.setHex(mountain?0xbdddff:0xfff4db);key.intensity=mountain?3.8:3.33
  edge.color.setHex(mountain?0xff9d6a:0x90c9ff);edge.intensity=mountain?7:4.3
  fill.intensity=mountain?.39:1.17;taskLight.intensity=mountain?2.9:5
  dirty=true
 }
 $('#studioLight').onclick=()=>{mountain=!mountain;setLight();sfx('tick')}
 function toggleAuto(){
  angleGoal=null
  auto=!auto;inspectStart=now()
  $('#view').setAttribute('aria-pressed',auto)
  $('#view').textContent=auto?'Пауза':'Облёт'
  dirty=true
 }
 function frameArmor(h,z,y,hold=false){
  if(!hold){readySince=null;$('#stance').setAttribute('aria-pressed','false')}
  if(auto)toggleAuto()
  goal=z;focusGoal=h;pitch=.01;vx=vy=0;dirty=true
  angleGoal=yaw+Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw))
 }
 $('#replay').onclick=()=>state('walk')
 $('#kit').onclick=()=>{returnRack=true;location.hash='armor'}
 function inspect(i){
 index=i;state('inspect');sfx('tick')
 goal=zoom=1;yaw=i===0?-.35:i===1?.5:i===4?-.17:-.32;pitch=i===0?.35:i===1?.34:.226
 if(launch)wallGuns[i].visible=false
 holder.clear();offhand.clear();holder.add(models[i])
 models[i].position.set(0,0,0)
 twin=null
 if(i===0){twin=models[0].clone();holder.add(twin);twin.position.set(.36,.57,-.72);models[0].position.set(-.36,-.46,.16)}
 info.innerHTML='<span class="mando" aria-hidden="true">'+legends[i]+'</span><h2>'+items[i][0]+'</h2><small>Потяни, чтобы повернуть · Масштаб кнопками или колесом</small><div>'+btn('out','−')+btn('reset','Сброс')+btn('view','Облёт')+btn('in','+')+btn('ref','Досье')+btn('test',i===3||i===4?'Взмах':'В тир →')+'</div>'
 $('#out').onclick=()=>scale(.82);$('#in').onclick=()=>scale(1.22);$('#reset').onclick=()=>inspect(i)
 $('#view').onclick=toggleAuto
 $('#ref').onclick=()=>show('К осмотру','<h2>'+items[i][0]+'</h2><img class="art" alt="" src="'+(i+2)+'.webp"><p>'+items[i][1]+'</p>'+referenceNotes(i),()=>modal.close())
 $('#test').onclick=()=>{if(i===3||i===4){history.length=0;fireAt=now();sfx(i);dirty=true}else shootMode()}
 }
 function scale(k){goal=T.MathUtils.clamp(goal*k,.5,mode==='armor'?5.6:2.65);dirty=true}
 function shootMode(){
 state('range');shots=score=0;fireAt=-1
 offhand.clear()
 if(twin){offhand.add(twin);twin.position.set(0,0,0)}
 models[index].position.set(0,0,0)
 aimPoint.set(0,0,-11)
 const origin=new T.Vector3().fromArray(models[index].userData.origin)
 function bind(root,h,x,y,z,scale,roll){
  root.add(h);h.position.set(x,y,z).add(origin);h.scale.setScalar(scale);h.rotation.set(0,0,roll)
 }
 if(index===0){
  bind(holder,hands[1],1.29,-.52,0,1.12,.20)
  bind(offhand,hands[0],1.29,-.52,0,1.12,.20)
 }else if(index===1){
  bind(holder,hands[1],-1.5,-.11,0,1.11,-.12)
  bind(holder,hands[2],.03,-.58,-.16,1.48,0)
 }else{
  bind(holder,hands[1],index===2?.76:.638,index===2?-.719:-.562,0,index===2?1.07:.79,.1)
  bind(holder,hands[2],-1.46,index===2?-.244:-.184,-.01,index===2?1.15:.98,.025)
 }
 for(const a of targets)delete a.userData.hit
 reticle.style.left='50%';reticle.style.top='50%'
 info.innerHTML='<h2 id="results">Попадания · 0 / 0</h2><small>Коснись мишени или стреляй по центру пробелом</small><div>'+btn('center','Огонь')+(index===5?btn('scope','Оптика ×3'):'')+btn('clear','Сброс')+'</div>'
 hitTime=-10
 if(index===5)$('#scope').onclick=()=>{
 scope=!scope;cam.fov=scope?14:41;cam.updateProjectionMatrix()
 $('#stage').classList.toggle('scoped',scope);$('#scope').setAttribute('aria-pressed',scope);dirty=true;sfx('tick')
 }
 $('#center').onclick=()=>fire(0,0);$('#clear').onclick=shootMode
 }
 // The same local bore axis is used on both sides. Build an upright
 // orthonormal frame, aligning local -X to the reticle from the muzzle.
 const basis=new T.Matrix4(),up=new T.Vector3(0,1,0)
 const vecX=new T.Vector3(),vecY=new T.Vector3(),vecZ=new T.Vector3()
 const axis=new T.Vector3(0,0,1),mouth=new T.Vector3()
 function pose(obj,side,recoil,draw){
 const slim=Math.min(1,cam.aspect/.9)
 const span=index===0?(.60+.17*slim):[0,.72,1.12,0,0,1.54][index]*(.73+.27*slim)
 const unit=span/models[index].userData.width
 obj.scale.setScalar(unit)
 const x=side*Math.min(.425,(index===0?.299:.356)*cam.aspect)
 const y=index===0?-.198:index===1?-.352:-.333
 obj.position.set(x,y-draw*.5-(scope?.61:0),-1.41+recoil*.085)
 const m=models[index].userData.muzzle
 mouth.copy(obj.position)
 for(let n=0;n<3;n++){
  vecX.subVectors(mouth,aimPoint).normalize()
  vecZ.crossVectors(vecX,up).normalize()
  vecY.crossVectors(vecZ,vecX)
  obj.quaternion.setFromRotationMatrix(basis.makeBasis(vecX,vecY,vecZ))
  mouth.fromArray(m).multiplyScalar(unit).applyQuaternion(obj.quaternion).add(obj.position)
 }
 obj.rotateOnAxis(axis,-recoil*.155+draw*.52)
 obj.updateMatrixWorld(true)
 }
 function aimAt(x,y){
 const r=new T.Raycaster();r.setFromCamera({x,y},cam)
 r.ray.at(-10.8/r.ray.direction.z,aimPoint)
 dirty=true
 return r
 }
 function fire(x,y){
 if(mode!=='range'||now()-fireAt<[.16,.36,.21,0,0,.55][index])return
 fireAt=now();shots++;sfx(index)
 reticle.style.left=(x+1)*50+'%';reticle.style.top=(1-y)*50+'%'
 let ray=aimAt(x,y)
 const hit=ray.intersectObjects(targets.flatMap(a=>a.children.slice(0,6)),false)[0]
 if(hit){hitTime=fireAt;particles.position.copy(hit.point);score++;hit.object.parent.userData.hit=fireAt;sfx('hit')}
 $('#results').textContent='Попадания · '+score+' / '+shots
 const emitter=index===0&&shots%2?offhand:holder
 if(hit)aimPoint.copy(hit.point)
 pose(holder,1,0,0)
 if(index===0)pose(offhand,-1,0,0)
 let start=emitter.localToWorld(new T.Vector3().fromArray(models[index].userData.muzzle))
 $('#flash').animate([{opacity:.68},{opacity:0}],{duration:145})
 const end=hit?hit.point:ray.ray.at(13,new T.Vector3())
 bolt.position.copy(start).lerp(end,.5);bolt.scale.z=start.distanceTo(end);bolt.lookAt(end)
 flare.position.copy(start)
 }
 function leave(){
 if(mode==='armor'&&returnRack){location.hash='armory';return}
 if(mode==='range')inspect(index)
 else if(mode==='inspect'){sfx('tick');state('rack')}
 else home()
 }
 $('#exit').onclick=leave;$('#skip').onclick=()=>state('rack')
 window.openRack=active=>{
 if(active){if(!models.length)setup();stage.append(canvas);size();state(location.hash==='#armor'?'armor':reduced||returnRack?'rack':'walk');if(mode!=='armor')returnRack=false}
 else{videoStop?.();videoStop=null;lens?.dispose();returnRack=false;mode='desk';canvas.remove()}
 }
 place()
 addEventListener('finishmap',()=>dirty=true)
 addEventListener('resize',()=>{if(canvas.parentNode?.clientWidth)size()})
 addEventListener('keydown',e=>{
 if(modal.open||$('#room').hidden)return
 if(e.key==='Escape')leave()
 if(e.code==='Space'&&mode==='range'&&e.target.id!=='exit'&&e.target.id!=='fx'){e.preventDefault();fire(0,0)}
 })
 canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 if(mode==='range')return fire(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 if(auto)$('#view').click()
 vx=vy=0
 angleGoal=null
 drag={x:e.clientX,y:e.clientY,yaw,pitch}
 }
 canvas.onpointermove=e=>{
 if(mode==='range'){aimAt(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);reticle.style.left=e.clientX+'px';reticle.style.top=e.clientY+'px'}
 if(!drag)return
 let dx=e.clientX-drag.x

 if(mode==='inspect'||mode==='armor'){
 if(!reduced){vx=T.MathUtils.clamp(e.movementX*.006,-.15,.15);vy=T.MathUtils.clamp(e.movementY*.006,-.15,.15)}
 yaw=drag.yaw+dx*.011;pitch=drag.pitch+(e.clientY-drag.y)*.011
 }
 dirty=true
 }
 canvas.onpointerup=e=>{
 drag=null;dirty=true
 }
 canvas.onpointercancel=()=>{drag=null;dirty=true}
 canvas.onwheel=e=>{if(mode==='inspect'||mode==='armor'){e.preventDefault();scale(e.deltaY>0?.9:1.1)}}

 function frame(){
 requestAnimationFrame(frame)
 if(videoStop||mode==='desk'||document.hidden||!canvas.clientWidth||modal.open)return
 const t=now(),elapsed=t-t0,dt=t-fireAt,delta=Math.min(.06,t-prev);prev=t
 const ongoing=mode==='walk'||mode==='armor'&&(!reduced||angleGoal!==null||Math.abs(focus-focusGoal)>.001||auto||Math.abs(zoom-goal)>.001)||mode==='range'&&(dt<.82||elapsed<1)||mode==='inspect'&&(elapsed<1.14||dt<.88||auto||Math.abs(vx)+Math.abs(vy)>.0006||Math.abs(zoom-goal)>.001)
 if(!dirty&&!moving&&!ongoing)return
 moving=ongoing
 dirty=false
 cam.position.set(0,0,0);cam.rotation.set(0,0,0)
 if(mode==='walk'||mode==='rack'){
 const d=rackLayout()
 if(mode==='walk'){
  if(!roomStarted){t0=t;animT=0;roomStarted=true;prevTimeWalk=t}
  if(animT>.26&&t-prevTimeWalk>.085&&!slow){slow=true;size()}
  animT=Math.min(t-t0,animT+.42)
  prevTimeWalk=t
  grade(false,animT)
  cabin.walk(animT,d)
  taskLight.intensity=21*ease(clamp((animT-4.7)/2.16))
  rack.visible=animT>1.16
  if(animT>=6.86){state('rack');cam.position.set(0,0,d);cam.rotation.set(0,0,0);drawLabels()}
 }else {cam.position.z=d;drawLabels()}
 }else if(mode==='armor'){
 if(!drag){
  yaw+=vx*delta*37;pitch+=vy*delta*34
  vx*=Math.exp(-delta*7);vy*=Math.exp(-delta*7)
 }
 pitch=T.MathUtils.clamp(pitch,-1.26,1.26)
 const easeIn=reduced?1:1-Math.exp(-delta*8)
 zoom+=(goal-zoom)*easeIn;focus+=(focusGoal-focus)*easeIn
 if(angleGoal!==null){
  yaw+=(angleGoal-yaw)*easeIn
  if(Math.abs(angleGoal-yaw)<.001){yaw=angleGoal;angleGoal=null}
 }
 const base=1-T.MathUtils.smoothstep(zoom,1,1.14)
 stage.style.setProperty('--feet',String(focus<1?base*(1-T.MathUtils.smoothstep(Math.abs(pitch),.12,.4)):0))
 if(auto)yaw+=delta*.658
 backLight.position.set(-3,.8,-2.8);backLight.color.setHex(0x71bcff);backLight.intensity=42
 cabin.display(reduced?0:t,yaw,pitch,zoom,focus,readySince===null?-1:reduced?1:t-readySince)
 }else if(mode==='inspect'){
 cam.position.z=6
 const progress=launch?ease(clamp(elapsed/.86)):1
 const life=elapsed
 const swing=(index===3||index===4)&&dt<.85&&!reduced?Math.sin(dt/.85*PI)**2:0
 const slash=swing*Math.sin(8.46*dt-2.62)
 const s=Math.min(cam.aspect*(index===0?3.16:3.62),index===0?2.85:index===1?3.6:5.13)/models[index].userData.width
 const dist=rackLayout(),origin=rackItems[index].position
 rack.visible=progress<1
 if(rack.visible){scene.fog=mist;mist.density=progress*.125}else scene.fog=null
 if(rack.visible){
  rack.position.z=6-dist-progress*20
  rack.position.y=-progress*2
 }
 if(!drag){
 yaw+=vx*delta*55;pitch+=vy*delta*55
 vx*=Math.exp(-delta*6);vy*=Math.exp(-delta*6)
 }
 zoom+=(goal-zoom)*(reduced?1:1-Math.exp(-delta*14))
 if(auto)yaw+=delta*.77
 const rotate=auto?Math.sin((t-inspectStart)*1.15)*.3:0
 const pivot=launch?Math.sin(progress*PI):0
 const base=(index===1?2.21:index===0?2.55:3.36)/models[index].userData.width
 holder.scale.setScalar(T.MathUtils.lerp(base,s*zoom,progress)*(1-.245*swing))
 holder.rotation.set(.19+(pitch-.19+rotate)*progress,yaw*progress+swing*.97-pivot*.5,slash*.84+.12*pivot+(index===0?.095*progress:index===3?.18*progress:index===4?.137*progress:0),'YXZ')
 holder.position.set(origin.x*(1-progress),(.15+origin.y)*(1-progress)+progress*.22+.12*pivot+slash*.048,-(dist-6)*(1-progress)+.43*swing)
 backLight.position.set(-4+8*clamp(life/1.1),1.6,1.5)
 backLight.intensity=3+10*Math.sin(clamp(life/1.1)*PI)
 if(index===3||index===4){
  stroke(dt)
  backLight.position.set(-4+8*clamp(dt/.81),.73,1.21)
  backLight.intensity+=13*swing
 }
 }else{
 const recoil=reduced?0:Math.exp(-dt*12)*Math.sin(dt*34)*1.94,sign=index===0&&shots%2?-1:1
 const draw=reduced?0:1-ease(clamp(elapsed/.51))
 pose(holder,1,sign===1?recoil:0,draw)
 if(index===0)pose(offhand,-1,sign===-1?recoil:0,draw)
 const since=t-hitTime
 particles.visible=since<.48
 if(particles.visible)particles.children.forEach((p,i)=>{
 p.position.copy(drift[i]).multiplyScalar(since);p.position.y-=since*since*3.3
 p.scale.y=.2*(1-since/.48)
 })
 bolt.visible=dt<.115;flare.intensity=Math.max(0,1-dt*8)*5
 targets.forEach((a,i)=>{
 const mobile=cam.aspect<.82
 a.scale.setScalar(mobile?Math.min(1,cam.aspect*1.31):1)
 a.position.set((i-1)*Math.min(3.12,cam.aspect*2.12),mobile?(i===1?0:1.52):i===1?0:.98,-11)
 const h=t-(a.userData.hit??-10);a.rotation.x=reduced?0:Math.sin(h*17)*Math.exp(-h*6)*1.38
 })
 }
 if(mode==='walk'&&lens&&!slow)lens.draw(scene,cam,cabin.subject,animT)
 else renderer.render(scene,cam)
 }
 frame()
}
