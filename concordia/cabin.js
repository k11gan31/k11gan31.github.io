import * as T from './three.js'
import {group,mesh,box,batch,tube,metal,texture,steel,dark,black,edge,gold,glow,PI} from './models.js?v=6'
import {hunter} from './armor.js?v=8'
const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b),mix=T.MathUtils.lerp
const ice=glow(0xc5edff),warm=glow(0xffc181)
ice.color.multiplyScalar(3.75);warm.color.multiplyScalar(3.1)
const deck=texture('bulkhead.webp')
export const panels=metal(0x606b77,.48,.42,deck)
const floor=metal(0x626976,.35,.49,deck)
function haze(){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64)
 for(let [x,v] of [[0,1],[.17,.53],[.5,.15],[1,0]])r.addColorStop(x,'rgba(255,255,255,'+v+')')
 g.fillStyle=r;g.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
const diffuse=haze()
export function beam(p,x,y,z,w,h,color,opacity=.28){
 const material=new T.SpriteMaterial({map:diffuse,color,opacity,depthWrite:false,blending:T.AdditiveBlending,transparent:true})
 const o=new T.Sprite(material);o.position.set(x,y,z);o.scale.set(w,h,1);p.add(o);return o
}
function mark(p,text,x,y,z,w,h){
 const c=document.createElement('canvas');c.width=1024;c.height=128
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c)
 document.fonts.load('88px Mando').then(()=>{
  ctx.font='88px Mando';ctx.fillStyle='#ffcd8b';ctx.textAlign='center';ctx.fillText(text,512,93,988);map.needsUpdate=true
 })
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
}
export function entry(scene,cam,stage){
 let ready=false,actor,last=-1,smoke
 const hall=group(scene),door=group(hall),hatch=[],decking=group(hall)
 const visor=document.createElement('div');visor.id='visor';visor.setAttribute('aria-hidden','true')
 visor.innerHTML='<div class="hood"></div><div class="glass"></div><div class="ticks"></div><div class="hudText mando">ALIIT FETT</div><div class="rangeRuler"></div>'
 stage.after(visor)
 const shadow=new T.MeshBasicMaterial({map:diffuse,color:0x000000,transparent:true,depthWrite:false,opacity:.86})
 const contact=mesh(hall,new T.PlaneGeometry(4.2,5.3),shadow,0,-3.828,0);contact.rotation.x=-PI/2
 // Keep the shadow frustum tight on the moving armour.
 const sun=scene.children.find(o=>o.isDirectionalLight)
 scene.add(sun.target)
 sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-4.7,right:4.7,bottom:-4.7,top:4.7,near:.25,far:23})
 sun.shadow.bias=-.00032;sun.shadow.normalBias=.009;sun.shadow.radius=2
 function keyAt(x,y,z){
  sun.position.set(x-6.6,y+6,z+4.2)
  sun.target.position.set(x,y,z)
 }
 const back=new T.DirectionalLight(0x90d6ff,4.15);back.position.set(4.3,6,-3);hall.add(back)
 const amber=new T.PointLight(0xff9747,63,10);amber.position.set(-4,1.2,12.5);hall.add(amber)
 const key=new T.PointLight(0x93caff,49,10);key.position.set(3,2.5,20.3);hall.add(key)
 const ambient=new T.FogExp2(0x0e1c29,.043)
 function setup(){
  if(ready)return
  ready=true
  actor=hunter();scene.add(actor.root);actor.root.visible=false
  const hull=group(decking)
  for(let j=0;j<9;j++){
   const z=1.7+j*3.6
   box(hull,panels,0,4.15,z,14,.28,3.598)
   for(let k=-1;k<=1;k++)box(hull,floor,k*4.42,-3.96,z,4.41,.24,3.59)
   for(let s of [-1,1]){
    box(hull,panels,s*6.42,.04,z,.64,7.84,3.6)
    box(hull,black,s*5.833,.03,z-1.75,.62,7.8,.41)
    box(hull,steel,s*5.52,.1,z-1.75,.052,5.85,.305)
    box(hull,dark,s*4.979,3.311,z-1.75,2.02,.8,.59).rotation.z=-s*.787
    box(hull,black,s*4.944,-3.22,z-1.75,2.29,.76,.61).rotation.z=s*.728
    box(hull,ice,s*5.46,.615,z-1.75,.071,2.64,.141)
    box(hull,warm,s*4.02,-3.31,z-1.75,.285,.052,.632)
    box(hull,grate,s*3.05,-3.826,z,.23,.014,3.562)
    box(hull,steel,s*2.85,-3.826,z,.054,.014,3.561)
    box(hull,black,s*1.92,3.913,z,.444,.201,3.52)
    box(hull,ice,s*1.92,3.791,z,.239,.043,2.13)
    box(hull,j%2?gold:warm,s*2.646,-3.826,z,.048,.018,3.337)
    for(let h=0;h<5;h++)box(hull,black,s*3.036,-3.813,z+h*.149,.198,.011,.079)
    if(j===2||j===4||j===6){
     beam(hall,s*5.386,.664,z-1.56,2.1,5.66,0x6cbbff)
     beam(hall,s*4.046,-3.23,z-1.26,2.43,1.42,0xff993b,.31)
    }
   }
  }
  for(let s of [-1,1]){
   for(let j=0;j<5;j++)tube(hull,j%2?black:dark,s*(4.55-.193*j),3.644,15,30,.094,.094,'z',12)
   const leaf=group(door);hatch.push(leaf)
   box(leaf,panels,s*3.3,0,0,6.596,8.2,.4)
   box(leaf,black,s*.324,0,.264,.642,8,.34)
   box(leaf,steel,s*.45,0,.474,.054,8,.038)
   box(leaf,warm,s*.13,0,.482,.044,6.1,.027)
   box(leaf,black,s*1.3,.54,.281,2.16,.741,.328)
   box(leaf,steel,s*1.3,.22,.453,2.14,.015,.013)
   for(let j of [-1,1]){
    box(leaf,dark,s*1.372,j*2.83,.287,3.23,.631,.331).rotation.z=j*s*.43
    box(leaf,black,s*1.452,j*2.85,.474,2.88,.238,.031).rotation.z=j*s*.43
   }
   batch(leaf)
   mark(leaf,s===1?'FETT':'ALIIT',s*1.434,.54,.481,1.65,.45)
  }
  box(hull,panels,0,0,-.69,15,9,.243)
  for(let k of [-1,1]){
   box(hull,warm,k*4.17,.45,-.383,.051,4.3,.041)
   box(hull,ice,k*1.87,2.87,-.384,3.25,.079,.038)
  }
  batch(hull)
  const cheaper=new Map()
  decking.traverse(o=>{
   if(!o.isMesh||!o.material.isMeshStandardMaterial)return
   const m=o.material
   if(!cheaper.has(m))cheaper.set(m,new T.MeshPhongMaterial({map:m.map,color:m.color.clone().multiplyScalar(.69),specular:0x17202a,shininess:32}))
   o.material=cheaper.get(m)
  })
  for(let o of hull.children)o.receiveShadow=true
  door.position.z=12.37
  const geo=new T.BufferGeometry(),arr=[]
  for(let j=0;j<630;j++)arr.push((Math.random()-.5)*10,(Math.random()-.5)*7,Math.random()*25)
  geo.setAttribute('position',new T.Float32BufferAttribute(arr,3))
  smoke=new T.Points(geo,new T.PointsMaterial({size:.021,opacity:.47,map:diffuse,color:0xffebc8,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  hall.add(smoke)
  reset()
 }
 function reset(){
  last=-1;hall.visible=false;keyAt(0,0,0)
  if(actor)actor.root.visible=false
 }
 function display(t,yaw,pitch,zoom,focus,poseTime){
  setup()
  const root=actor.root
  root.visible=true;root.rotation.set(pitch,yaw,0,'YXZ')
  const aspect=cam.aspect
  const full=1-smooth(zoom,1,1.27)
  const scale=Math.min(1.697,aspect*(3.15+.54*full))*zoom
  root.scale.setScalar(scale)
  const pivot=new T.Vector3(0,focus,0).applyQuaternion(root.quaternion).multiplyScalar(-scale)
  root.position.copy(pivot);root.position.y+=.17
  actor.pose(t,0,0,.056*Math.sin(t),true,poseTime)
  cam.position.set(0,0,6)
  if(focus<=1&&zoom<1.145){
   cam.updateMatrixWorld()
   let center=0
   actor.soles.forEach((foot,i)=>{
    const v=foot.localToWorld(new T.Vector3(0,-.107,.048)).project(cam)
    center+=25*(1-v.y)
    stage.style.setProperty(i?'--right-sole':'--left-sole',((1+v.x)*50)+'% '+((1-v.y)*50)+'%')
   })
   stage.style.setProperty('--deck',Math.max(7,Math.min(31,100-(center-6)*1.19))+'%')
  }
 }
 function walk(t){
  setup()
  hall.visible=true
  const hero=actor.root
  scene.fog=ambient
  const start=smooth(t,0,1.62),wide=smooth(t,.4,3.47),close=smooth(t,3.6,5.4),end=smooth(t,4.7,6.86)
  const opening=smooth(t,1.14,2.95)
  const time=Math.min(5.46,t),ramp=.74
  const step=(time<ramp?time*time/(2*ramp):time>5.46-ramp?4.72-(5.46-time)**2/(2*ramp):time-ramp/2)*8/4.72
  const weight=smooth(t,0,.76)*(1-smooth(t,4.66,5.46))
  const z=20-3.1*.65*step
  const x=-.2-3.01*smooth(t,2.25,5.68)
  const side=cam.aspect<.98
  hero.position.set(x,-3.84,z)
  hero.scale.setScalar(3.1)
  hero.visible=true
  hero.rotation.set(0,PI+.324*Math.sin(smooth(t,2.17,5.38)*PI)-.59*smooth(t,4.78,5.95),0)
  actor.pose(t,step,weight,1.23*(1-start)-.41*close)
  keyAt(x,-.25,z);contact.position.set(x,-3.821,z+.21)
  hatch[0].position.x=-opening*6.8;hatch[1].position.x=opening*6.8
  door.visible=opening<.999
  smoke.rotation.z=t*.013;smoke.position.y=t*.064
  const arm=side?.89:1
  const bob=.048*weight*Math.sin(2*step*PI-.53)
  const offsetX=3.64+1.05*start-2.15*wide+1.43*close
  const aim=new T.Vector3(x+(side?.061+.31*wide:.19+1.285*wide-.54*close),1.17-2.03*wide+1.733*close,z-(side?.18:.62)-wide*1.26-close*2.3)
  const dist=-3.56+7.17*start+7.99*wide-8.04*close
  cam.position.set(x+offsetX*arm,1.32-.78*wide+.74*close+bob,z+dist)
  if(side){
   const align=smooth(t,4.14,5.93)
   aim.x=mix(aim.x,0,align)
   aim.y=mix(aim.y,0,align)
   cam.position.x=mix(cam.position.x,.24,align)
  }
  cam.position.lerp(new T.Vector3(0,0,5.3),end)
  aim.lerp(new T.Vector3(0,0,0),end)
  cam.lookAt(aim)
  ambient.density=.041*(1-end)
  footsteps(t,last)
  last=t
 }
 return {setup,walk,display,reset,get subject(){return actor.root}}
}
const grate=metal(0x0f1316,.68,.43)

export function footsteps(t,last){
  for(const [time,key] of [[.943,'gate'],[.96,'unlock'],[.96,'step'],[1.55,'step'],[2.14,'step'],[2.73,'step'],[3.32,'step'],[3.91,'step'],[4.5,'step'],[5.16,'step']]){
   if(last<time&&t>=time&&t-time<.36)sfx(key)
  }
}
