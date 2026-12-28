import {crossroads,graveyard} from './outposts.js?v=7'
import * as T from './three.js'
import {mesh,light} from './models.js?v=6'
import {deepWell} from './well.js?v=9'
import {traffic} from './traffic.js?v=6'
function run(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 globe.append(renderer.domElement)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.01,20)
 cam.position.z=3.36;light(scene)
 function resize(){
 if(!globe.clientWidth)return
 const s=Math.min(2304,renderer.capabilities.maxTextureSize,Math.ceil(globe.clientWidth*Math.max(1.4,devicePixelRatio)))
 renderer.setSize(s,s,false)
 }
 new ResizeObserver(()=>{resize();refresh=true}).observe(globe);resize()
 const n=512,raw=new Uint8Array(n*n)
 for(let i=0;i<raw.length;i++)raw[i]=Math.random()*256
 const noise=new T.DataTexture(raw,n,n,T.RedFormat)
 noise.magFilter=noise.minFilter=T.LinearFilter;noise.wrapT=noise.wrapS=T.RepeatWrapping;noise.needsUpdate=true
 let refresh=true
 const load=new T.TextureLoader()
 function terrain(name){
 const tex=load.load(name+'.webp',()=>refresh=true)
 tex.wrapS=T.RepeatWrapping
 tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8)
 return tex
 }
 const albedo=terrain('glacial'),lights=terrain('ecumenopolis')
 const shared={noiseMap:{value:noise},city:{value:0},albedo:{value:albedo},lights:{value:lights},clock:{value:0}}
 const mat=new T.ShaderMaterial({uniforms:shared,
 vertexShader:`varying vec2 tex;varying vec3 norm;
 void main(){norm=normalMatrix*normal;tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`
 varying vec2 tex;varying vec3 norm;
 uniform sampler2D noiseMap,albedo,lights;
 uniform float clock,city;
 float cloudField(vec2 p){
 float a=.52,h=0.;
 for(int i=0;i<6;i++){h+=a*texture2D(noiseMap,p/512.).r;p=p*2.+.6;a*=.49;}
 return h;
 }
 void main(){
 vec3 N=normalize(norm);
 vec3 L=normalize(vec3(-.88,.52,.25));
 float sun=dot(N,L),day=smoothstep(-.16,.69,sun),dusk=exp(-9.*abs(sun));
 float edge=pow(1.-max(0.,N.z),3.);
 // Blend the longitude seam over the last few texels.
 vec2 uv=vec2(tex.x*.977,tex.y);
 float seam=smoothstep(.977,1.,tex.x);
 vec3 atlas=city>.5?texture2D(lights,uv).rgb:texture2D(albedo,uv).rgb;
 if(seam>0.){
 vec2 uv2=vec2(uv.x-.977,uv.y);
 atlas=mix(atlas,city>.5?texture2D(lights,uv2).rgb:texture2D(albedo,uv2).rgb,seam);
 }
 vec2 p=tex*vec2(32.,16.)+vec2(clock,0.);
 float warp=cloudField(p*.5);
 vec2 coord=p*vec2(1.,1.88)+vec2(warp,warp*.76)*3.8;
 float cloud=cloudField(coord);
 float bands=smoothstep(.465,.779,cloud)*smoothstep(.0,.09,min(tex.x,1.-tex.x));
 float micro=texture2D(noiseMap,tex*vec2(4.,2.)).r;
 vec3 haze=mix(vec3(.14,.58,1.),vec3(.49,.25,.95),city);
 vec3 c;
 if(city<.5){
 float ice=smoothstep(.12,.64,atlas.r);
 float relief=atlas.r*ice+micro*.024;
 vec3 R=normalize(N-vec3(dFdx(relief),dFdy(relief),0.)*1.58);
 float land=max(0.,dot(L,R))*.31+max(0.,sun)*.69;
 vec3 ground=pow(atlas,vec3(2.18))*mix(vec3(.46,.77,1.),vec3(.87,.94,1.),ice);
 c=ground*(land*1.1+.014+day*.064);
 vec3 H=normalize(L+vec3(0.,0.,1.));
 c+=vec3(.72,.88,1.)*.9*pow(max(0.,dot(H,N)),46.)*(1.-ice);
 c+=dusk*vec3(.005,.019,.049)*ice;
 }else{
 float lit=pow(max(atlas.r-atlas.b*.82,0.),1.35);
 vec3 night=pow(atlas,vec3(1.68))*vec3(1.61,1.34,1.35);
 c=night*(.9+.24*micro)+lit*vec3(.65,.24,.044);
 c+=day*(.09+atlas.b*.67+micro*.035)*vec3(.45,.38,.76);
 c+=vec3(.023,.037,.065)*max(0.,atlas.b-atlas.r);
 }
 float cc=bands*mix(.87,.49,city);
 c=mix(c,vec3(.81,.89,.99)*(.012+max(sun,0.)*.86),cc);
 c+=haze*(.14*day+.78*edge)*(.115+max(0.,sun))+.032*haze*day;
 c+=vec3(.54,.81,1.)*pow(edge,3.)*smoothstep(-.35,.48,sun)*1.16;
 c+=vec3(.005,.008,.016)*(.58+.42*micro);
 gl_FragColor=vec4(pow(max(c,0.),vec3(.48)),1.);
 }`})
 const planet=mesh(scene,new T.SphereGeometry(1,224,144),mat,0,0,0)
 // Additive scattering above the limb. Separate geometry lets the
 // ships disappear behind the terrain without clipping their trails.
 const air=new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:shared,vertexShader:`varying vec3 N; varying vec3 V;
 void main(){vec4 pos=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;V=-pos.xyz;gl_Position=projectionMatrix*pos;}`,
 fragmentShader:`varying vec3 N; varying vec3 V;uniform float city;
 void main(){
 float dist=abs(dot(normalize(N),normalize(V)));
 float glow=pow(clamp(dist/.398,0.,1.),5.6);
 float light=.12+max(0.,dot(normalize(N),normalize(vec3(-.88,.52,.05))));
 gl_FragColor=vec4(mix(vec3(.18,.64,1.),vec3(.74,.33,1.),city),glow*light*.9);
 }`})
 mesh(planet,new T.SphereGeometry(1.09,160,96),air,0,0,0)
 const worlds=[planet,null,planet,null,null]
 const factories={1:crossroads,3:()=>graveyard(()=>refresh=true),4:deepWell}
 const extras=[],baseLights=scene.children.filter(a=>a.isLight).map(a=>[a,a.color.clone(),a.intensity])
 const scan=$('#scan')
 const hints={
  'Лазарет':'Лисса сидит у второй двери с рукой в лубке. Чтобы она перестала бояться, Мериил снимает шлем и даёт ей подержать.',
  'Шлюз 03':'Диспетчер недосчитался восьмисот килограммов простыней. «Сдали в стирку», — объясняет Сайра. Шлюз открывается.',
  'Грузовой лифт':'Орра засекала время в пути и выучила расписание караула. Чтобы вывести одиннадцать пленниц, у неё есть девять минут.',
  'Арена':'В этом круге Кад остался один против братьев Вейлов. Мериил заметил, что друг перестал прикрывать левый бок.',
  'Док 01':'На внешнее кольцо прибывают наёмники. Капитан Торн Вейл выбирает себе охрану на арене станции.',
  'Маяк':'Нейтральная станция принимает корабли с обеих сторон фронта. Под ареной сходятся сигналы заходящих на стыковку судов.',
  'Дредноут':'Корпус расколот надвое. Среди мёртвых отсеков сканеры «Молота» не различают сигнатуру ещё одного корабля.',
  'Ледяной ветер':'Мериил заглушил двигатели. Отсюда виден подход к Склепу, а сам корабль сливается с обломками дредноута.',
  'Склеп дроидов':'Вейл летит за уцелевшим шагоходом времён Мандалорских войн. Записи сенсоров и голограмму находки подделал Мериил.'
 }
 let nodes=[],scanning=false,selected=null,age=0,aimAt=null
 const hud=document.createElement('div')
 hud.className='scan-layer';globe.append(hud)
 function radar(enable){
  selected=null;aimAt=null
  globe.classList.remove('survey')
  hud.replaceChildren();nodes=[];scanning=enable
  scan.setAttribute('aria-pressed',String(enable))
  scan.textContent=enable?'Скрыть метки':'Сканер'
  $('#intro').textContent=stops[stopIndex][2];draw=true
  if(!enable)return
  for(const [parent,target,name,view] of extras[stopIndex].markers){
   const b=document.createElement('button'),line=document.createElement('i'),dot=document.createElement('i')
   b.type='button';b.textContent=name;b.setAttribute('aria-pressed','false')
   b.onpointerdown=b.onpointerup=e=>e.stopPropagation()
   b.onclick=()=>{
    sfx('tick')
    selected=selected===b?null:b
    if(view){
     speed=0
     aimAt=selected?view:[.691,0]
    }
    globe.classList.toggle('survey',!!selected)
    nodes.forEach(n=>n.b.setAttribute('aria-pressed',String(n.b===selected)))
    $('#intro').textContent=selected?hints[name]:stops[stopIndex][2];draw=true
   }
   line.className='scan-line';dot.className='scan-dot'
   hud.append(line,dot,b);nodes.push({b,parent,target,line,dot})
  }
 }
 function project(){
  const w=globe.clientWidth
  nodes.forEach(({b,parent,target,dot,line},i)=>{
   line.hidden=dot.hidden=!!selected&&b!==selected
   const point=target.clone().applyMatrix4(parent.matrixWorld).project(cam)
   const x=w*(1+point.x)/2,y=w*(1-point.y)/2
   const cx=[.245,.776,.31][i]*w,cy=[.165,.47,.834][i]*w
   const left=T.MathUtils.clamp(cx,b.offsetWidth/2+3,w-b.offsetWidth/2-3)
   b.style.transform='translate('+left+'px,'+cy+'px) translate(-50%,-50%)'
   dot.style.transform='translate('+x+'px,'+y+'px)'
   line.style.width=Math.hypot(left-x,cy-y)+'px'
   line.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(cy-y,left-x)+'rad)'
  })
 }
 scan.onclick=()=>{sfx('tick');radar(!scanning)}
 const fly=traffic(scene,less)
 let active,speed=0,last=0,draw=true
 window.setWorld=i=>{
  if(!worlds[i]){
   extras[i]=factories[i]()
   worlds[i]=extras[i].root;scene.add(worlds[i])
  }
  for(const w of worlds)if(w)w.visible=false
  for(let [j,[l,c,p]] of baseLights.entries()){
   l.color.copy(c);l.intensity=p
   if(i===1||i===3){
    l.color.setHex([0x89a9ca,0xffd5ae,0x78bfff,0xff995a][j])
    l.intensity=[.52,3.28,5.2,.72][j]
   }
  }
  speed=age=0;cam.position.set(0,0,3.36);cam.zoom=1;cam.updateProjectionMatrix()
  scan.hidden=!extras[i];radar(false)
 active=worlds[i];active.visible=true;draw=true
 fly(i,0,true)
 mat.uniforms.city.value=i===2?1:0
 active.rotation.set([.14,.702,-.18,.259,.691][i],[.4,-.29,2,-.29,0][i],[.22,-.32,.42,-.226,-.162][i],'ZXY')
 }
 window.spinWorld=(d,y)=>{
  aimAt=null;speed=d*.005;draw=true
  if(extras[stopIndex])active.rotation.x=T.MathUtils.clamp(active.rotation.x+y*.005,-1.45,1.45)
 }
 setWorld(stopIndex)
 function render(t){
 requestAnimationFrame(render)
 if(document.hidden||location.hash||modal.open||!globe.clientWidth)return
 if((!draw&&!refresh&&(less||scanning))||t-last<22)return
 const dt=Math.min(300,t-last);last=t
 if(surf&&parseFloat(getComputedStyle(globe).opacity)<.01)return
 refresh=false
 fly(stopIndex,scanning?0:dt,false)
 if(!less){
  shared.clock.value+=dt*.00011
  if(!scanning)age+=dt*.001
 }
 extras[stopIndex]?.tick(age)
 active.rotation.y+=speed+(less?0:scanning?0:dt*(extras[stopIndex]?.000073:.000046))
 speed*=.84;draw=Math.abs(speed)>.0004
 // Centre the selected signal as the model turns and ease the lens back
 // to overview when the operator closes the scanner.
 const lock=nodes.find(n=>n.b===selected)
 const k=less?1:1-Math.exp(-dt*.009)
 if(aimAt){
  const delta=aimAt[1]-active.rotation.y
  active.rotation.x+=(aimAt[0]-active.rotation.x)*k
  const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
  active.rotation.y+=turn*k
  if(!less&&(Math.abs(turn)>.0007||Math.abs(aimAt[0]-active.rotation.x)>.0007))draw=true
 }
 if(lock||cam.zoom>1.001){
  const to=lock?lock.parent.localToWorld(lock.target.clone()):new T.Vector3()
  cam.position.x+=(to.x*.84-cam.position.x)*k
  cam.position.y+=(to.y*.84-cam.position.y)*k
  const desired=lock?1.61:1
  cam.zoom+=(desired-cam.zoom)*k;cam.updateProjectionMatrix()
  if(!less&&(Math.abs(desired-cam.zoom)+Math.abs(to.x*.84-cam.position.x)+Math.abs(to.y*.84-cam.position.y)>.0003))draw=true
 }else if(cam.zoom!==1){cam.position.set(0,0,3.36);cam.zoom=1;cam.updateProjectionMatrix()}
 renderer.render(scene,cam)
 if(scanning)project()
 }
 requestAnimationFrame(render)
}
try{run()}catch(error){
 console.warn(error)
 document.querySelector('#scan').hidden=true
 window.setWorld=i=>{
  globe.replaceChildren()
  const fallback={1:'crossroads.webp',3:'x77.webp',4:'dock.webp'}
  if(!fallback[i])return
  const poster=new Image();poster.draggable=false;poster.alt=stops[i][0]
  poster.src=fallback[i]
  globe.append(poster)
 }
 setWorld(stopIndex)
}
