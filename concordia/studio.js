import * as T from './three.js'
import {batch,group,box,mesh,tube,light,build,glove,toy,PI,dark,black,steel,edge,grip,gold,red,blue,white,glow} from './models.js'
const renderer=(()=>{try{return new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}catch{return null}})()
const stage=$('#stage'),dock=$('#toy'),info=$('#toolbox'),labels=$('#labels')
const titles=['WESTAR-35','Наручи','WESTAR-11','Виброкатана','Вибронож','NT-242c']
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function fallback(){
 dock.innerHTML='<img src="wood.webp" alt="Кораблик" style="width:100%;height:100%;object-fit:contain">'
 dock.onclick=()=>moveToy(1)
 window.openRack=active=>{
 if(!active)return
 $('#skip').hidden=true
 info.innerHTML='<h2>Оружейная</h2><small>3D недоступно в этом браузере. Открыты иллюстрации.</small><div>'+titles.map((t,i)=>'<button onclick="detail('+i+')">'+t+'</button>').join('')+'</div>'
 }
 place()
}
if(!renderer)fallback()
else start()
function start(){
 const canvas=renderer.domElement,scene=new T.Scene(),cam=new T.PerspectiveCamera(41,1,.02,100)
 scene.add(cam);light(scene)
 const boat=batch(toy());scene.add(boat)
 const rack=group(scene),range=group(scene),holder=group(scene),hand=glove()
 cam.add(hand)
 const offhand=group(scene)
 let mode='desk',index=0,models=[],rackItems=[],zoom=1,yaw=-.45,pitch=.16,t0=0,tick=0,dirty=true,drag=null,opening=0,score=0,shots=0,fireAt=-1,prev=0,step=-1,turn=0,armed=false
 let twin,bolt,flare,reticle
 const targets=[],holes=[]
 const btn=(id,t)=>'<button id="'+id+'">'+t+'</button>'
 const now=()=>performance.now()/1000
 function size(){
 const w=canvas.parentNode.clientWidth,h=canvas.parentNode.clientHeight
 if(!w||!h)return
 renderer.setPixelRatio(Math.min(1.45,devicePixelRatio,1000/w,960/h));renderer.setSize(w,h,false)
 cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true
 }
 function setup(){
 const border=glow(0xc8995c)
 for(let i=0;i<6;i++){
 const a=batch(build(i));models.push(a)
 const g=group(rack)
 rackItems.push(g)
 const model=a.clone();g.add(model);model.scale.setScalar((i===1?2.21:i===0?2.55:3.36)/a.userData.width)
 model.position.y=.15;model.rotation.x=.19
 if(i===0){
 const second=model.clone();second.position.set(.22,.31,-.23);model.position.set(-.22,.03,.14);g.add(second)}
 box(g,black,0,0,-.62,4.22,2.4,.22)
 box(g,grip,0,0,-.49,3.94,2.13,.06)
 for(let j=-4;j<=4;j++)box(g,black,0,j*.205,-.447,3.94,.053,.035)
 for(const s of [-1,1]){
 box(g,steel,2.055*s,0,-.398,.062,2.28,.10)
 box(g,dark,0,1.124*s,-.402,4.02,.1,.09)
 box(g,gold,s*1.66,1.114,-.339,.285,.06,.052)
 for(let k of [-1,1])tube(g,edge,s*1.98,k*1.087,-.329,.075,.051,.051,'z',8)
 box(g,dark,.78*s,-.12,-.298,.16,.48,.32)}
 box(g,white,0,1.01,-.35,1.92,.043,.072)
 batch(g)
 }
 box(rack,black,0,0,-1.31,26,26,.7)
 for(let i=-12;i<=12;i++)box(rack,dark,i,0,-.91,.034,26,.05)
 for(let s of [-1,1]){
 box(rack,black,s*8.6,0,5,1,15,13)
 for(let j=0;j<6;j++){
 box(rack,steel,s*8,0,j*2.4,.4,15,.2)
 box(rack,border,s*7.76,.1,j*2.4,.1,5,.07)
 box(rack,dark,0,-4.4,j*2.4,17,.2,2.35)
 box(rack,white,s*6,-4.28,j*2.4,.12,.02,1.6)
 }}
 for(let j=0;j<10;j++){
 box(range,black,0,-3,-j*3,19,.25,2.95)
 box(range,dark,0,4,-j*3,19,.4,2.94)
 for(let s of [-1,1]){
 box(range,black,s*6,0,-j*3,.4,8,2.95)
 box(range,steel,s*5.75,0,-j*3,.22,8,.13)
 box(range,white,s*4.55,3.76,-j*3,.18,.07,2)
 box(range,border,s*4.58,-2.84,-j*3,.095,.05,2.47)
 box(range,red,s*5.58,-.6,-j*3,.06,.04,3)
 }}
 box(range,grip,0,0,-29,20,14,.2)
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
 const dist=Math.max((cols*4.42+.35)/cam.aspect,rows*2.57*1.62)/(.74)
 rackItems.forEach((g,i)=>g.position.set((i%cols-(cols-1)/2)*4.42,((rows-1)/2-Math.floor(i/cols))*2.55,0))
 return dist
 }
 function drawLabels(){
 const a=stage.clientWidth,b=stage.clientHeight
 cam.updateMatrixWorld()
 rackItems.forEach((g,i)=>{
 let u=g.position.clone().project(cam)
 let w=4.23*b/(cam.position.z*.748)
 Object.assign(labels.children[i].style,{left:(u.x+1)*a/2+'px',top:(1-u.y)*b/2+'px',width:w+'px',height:w*.54+'px'})
 })
 }
 function state(m){
 mode=m;dirty=true;t0=now();drag=null
 $('#skip').hidden=m!=='walk';$('#exit').textContent=['inspect','range'].includes(m)?(m==='range'?'← Осмотр':'← Стенд'):'← Главная'
 labels.innerHTML='';info.innerHTML=''
 boat.visible=m==='desk';rack.visible=['walk','rack'].includes(m);range.visible=m==='range'
 holder.visible=['inspect','range'].includes(m);hand.visible=m==='walk'
 offhand.visible=m==='range'&&index===0
 if(reticle)reticle.hidden=!range.visible
 scene.background=m==='desk'?null:new T.Color(m==='inspect'?0x191716:0x100e0c)
 if(m==='walk'){step=-1;info.innerHTML='<h2>Ледяной ветер</h2><small>Оружейная палуба</small>'}
 if(m==='rack'){
 info.innerHTML='<h2>Оружейная</h2><small>Выбери предмет на стенде</small>'
 titles.forEach((s,i)=>{
 const b=document.createElement('button');b.innerHTML='<span>'+s+'</span>';b.onclick=()=>inspect(i);labels.append(b)
 })
 }
 }
 function inspect(i){
 index=i;state('inspect');sfx('tick')
 zoom=1;yaw=-.34;pitch=.23
 holder.clear();holder.add(models[i])
 twin=null
 if(i===0){twin=models[0].clone();holder.add(twin);twin.position.set(.3,.19,-.47);models[0].position.set(-.19,-.06,0)}
 info.innerHTML='<h2>'+items[i][0]+'</h2><small>Потяни, чтобы повернуть · Масштаб кнопками или колесом</small><div>'+btn('out','−')+btn('reset','Сброс')+btn('in','+')+btn('ref','Досье')+btn('test',i===3||i===4?'Взмах':'В тир →')+'</div>'
 $('#out').onclick=()=>scale(.82);$('#in').onclick=()=>scale(1.22);$('#reset').onclick=()=>inspect(i)
 $('#ref').onclick=()=>show('К осмотру','<h2>'+items[i][0]+'</h2><img class="art" alt="" src="'+(i+2)+'.webp"><p>'+items[i][1]+'</p>',()=>modal.close())
 $('#test').onclick=()=>{if(i===3||i===4){fireAt=now();sfx(i);dirty=true}else shootMode()}
 }
 function scale(k){zoom=T.MathUtils.clamp(zoom*k,.5,2.65);dirty=true}
 function shootMode(){
 state('range');shots=score=0;fireAt=-1
 offhand.clear()
 if(twin){offhand.add(twin);twin.position.set(0,0,0)}
 models[index].position.set(0,0,0)
 reticle.style.left='50%';reticle.style.top='50%'
 info.innerHTML='<h2 id="results">Попадания · 0 / 0</h2><small>Коснись мишени или стреляй по центру пробелом</small><div>'+btn('center','Огонь')+btn('clear','Сброс')+'</div>'
 $('#center').onclick=()=>fire(0,0);$('#clear').onclick=shootMode
 }
 function fire(x,y){
 if(mode!=='range'||now()-fireAt<[.16,.36,.21,0,0,.55][index])return
 fireAt=now();shots++;sfx(index)
 reticle.style.left=(x+1)*50+'%';reticle.style.top=(1-y)*50+'%'
 let ray=new T.Raycaster();ray.setFromCamera({x,y},cam)
 const hit=ray.intersectObjects(targets.flatMap(a=>a.children.slice(0,6)),false)[0]
 if(hit){score++;hit.object.parent.userData.hit=fireAt;sfx('hit')}
 $('#results').textContent='Попадания · '+score+' / '+shots
 const emitter=index===0&&shots%2?offhand:holder
 let start=emitter.localToWorld(new T.Vector3(-models[index].userData.width*.494,[.41,.72,.27,0,0,0][index],0))
 $('#flash').animate([{opacity:.68},{opacity:0}],{duration:145})
 const end=hit?hit.point:ray.ray.at(13,new T.Vector3())
 bolt.position.copy(start).lerp(end,.5);bolt.scale.z=start.distanceTo(end);bolt.lookAt(end)
 flare.position.copy(start)
 }
 function leave(){
 if(mode==='range')inspect(index)
 else if(mode==='inspect'){sfx('tick');state('rack')}
 else home()
 }
 $('#exit').onclick=leave;$('#skip').onclick=()=>state('rack')
 window.openRack=active=>{
 if(active){if(!models.length)setup();stage.append(canvas);size();state(reduced?'rack':'walk')}
 else{dock.append(canvas);size();state('desk')}
 }
 place()
 addEventListener('resize',()=>{if(canvas.parentNode.clientWidth)size()})
 addEventListener('keydown',e=>{
 if(modal.open||$('#room').hidden)return
 if(e.key==='Escape')leave()
 if(e.code==='Space'&&mode==='range'&&e.target.id!=='exit'&&e.target.id!=='fx'){e.preventDefault();fire(0,0)}
 })
 canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 if(mode==='range')return fire(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 drag={x:e.clientX,y:e.clientY,yaw,pitch}
 }
 canvas.onpointermove=e=>{
 if(mode==='range'){reticle.style.left=e.clientX+'px';reticle.style.top=e.clientY+'px'}
 if(!drag)return
 let dx=e.clientX-drag.x
 if(mode==='desk')turn=dx*.013
 if(mode==='inspect'){yaw=drag.yaw+dx*.012;pitch=drag.pitch+(e.clientY-drag.y)*.012}
 dirty=true
 }
 canvas.onpointerup=e=>{
 if(mode==='desk'&&drag){
 let dx=e.clientX-drag.x
 if(Math.abs(dx)>12)moveToy(Math.sign(dx));else readChapter()
 }
 drag=null;turn=0;dirty=true
 }
 canvas.onpointercancel=()=>{drag=null;turn=0;dirty=true}
 canvas.onwheel=e=>{if(mode==='inspect'){e.preventDefault();scale(e.deltaY>0?.9:1.1)}}
 let angle=0
 function frame(){
 requestAnimationFrame(frame)
 if(document.hidden||!canvas.clientWidth||modal.open)return
 const t=now(),elapsed=t-t0,dt=t-fireAt,delta=Math.min(.06,t-prev);prev=t
 const wanted=current*2*PI/11+turn
 const diff=Math.atan2(Math.sin(wanted-angle),Math.cos(wanted-angle))
 if(mode==='desk'&&Math.abs(diff)>.001){angle+=diff*Math.min(1,delta*9);dirty=true}
 if(!dirty&&mode!=='walk'&&(mode!=='range'||dt>.5)&&!(mode==='inspect'&&(elapsed<.48||dt<.69)))return
 dirty=false
 cam.position.set(0,0,0);cam.rotation.set(0,0,0)
 if(mode==='desk'){
 cam.position.z=Math.max(5.25,5.88/cam.aspect)
 boat.rotation.set(.33,.64+angle,.015,'YXZ');boat.position.y=-.53
 }else if(mode==='walk'||mode==='rack'){
 const d=rackLayout(),v=mode==='walk'?Math.min(1,elapsed/3.25):1
 cam.position.z=d+9*(1-v*v*(3-2*v))
 if(mode==='walk'){
 const a=Math.sin(v*PI)
 cam.position.y=Math.sin(v*PI*10)*.08*a;cam.position.x=Math.sin(v*PI*5)*.11*a
 if(Math.floor(v*5)!==step){step=Math.floor(v*5);sfx('step')}
 hand.position.set(.32*cam.aspect,-1.72+1.55*Math.sin(Math.min(1,v*1.25)*PI),-2.83)
 hand.scale.setScalar(Math.min(.58,.86*cam.aspect))
 hand.rotation.set(-.3,-.73+Math.sin(v*PI*2)*.61,.46)
 hand.userData.fingers.forEach((o,i)=>o.rotation.x=-.99+.92*Math.sin(v*PI*4+i*.17))
 if(v>=1)state('rack')
 }else drawLabels()
 }else if(mode==='inspect'){
 cam.position.z=6
 let swing=(index===3||index===4)&&dt<.56?Math.sin(dt/.56*PI):0
 const s=Math.min(cam.aspect*3.54,index<2?2.98:5.27)/models[index].userData.width
 holder.scale.setScalar(s*zoom)
 holder.rotation.set(pitch,yaw+swing*1.42,swing*1.82,'YXZ')
 holder.position.set(0,.12,-(reduced?0:Math.max(0,1-elapsed*3)**2*3))
 }else{
 const recoil=Math.max(0,1-dt*5),sign=index===0&&shots%2?-1:1
 const length=[.77,.81,1.22,0,0,1.58][index]*Math.min(1,.66+.46*cam.aspect)
 holder.scale.setScalar(length/models[index].userData.width)
 holder.rotation.set(-.1-(sign===1?recoil*.13:0),-1.32,0,'YXZ')
 if(index===0){
 offhand.scale.copy(holder.scale)
 offhand.rotation.set(-.1-(sign===-1?recoil*.13:0),1.32,0,'YXZ')
 offhand.position.set(-Math.min(.46,.51*cam.aspect),-.355,-1.29+(sign===-1?recoil*.2:0))
 }
 holder.position.set(Math.min(.46,.51*cam.aspect),-.355,-1.29+(sign===1?recoil*.2:0))
 bolt.visible=dt<.115;flare.intensity=Math.max(0,1-dt*8)*5
 targets.forEach((a,i)=>{
 const mobile=cam.aspect<.82
 a.scale.setScalar(mobile?Math.min(1,cam.aspect*1.31):1)
 a.position.set((i-1)*Math.min(3.12,cam.aspect*2.12),mobile?(i===1?0:1.52):i===1?0:.98,-11)
 a.rotation.x=Math.max(0,1-(t-(a.userData.hit??-1))*3)*1.35
 })
 }
 renderer.render(scene,cam)
 }
 frame()
}
