import * as T from './three.js'
import {glove,group,box,batch,cut,tube,mesh,steel,grip,black,dark,edge,gold,glow,blue,white,PI} from './models.js?v=5'

const mix=T.MathUtils.lerp
const ramp=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
function glyphPlate(parent,text,width,height,x,y,z){
 const c=document.createElement('canvas');c.width=1024;c.height=128
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c)
 const paint=()=>{
  ctx.clearRect(0,0,1024,128);ctx.font='88px Mando';ctx.fillStyle='#fbcb85';ctx.textAlign='center'
  ctx.fillText(text,512,92,992);map.needsUpdate=true
 }
 document.fonts.load('88px Mando').then(paint)
 map.colorSpace=T.SRGBColorSpace
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 mesh(parent,new T.PlaneGeometry(width,height),m,x,y,z)
}
export function entry(scene,cam,stage){
 const corridor=group(scene),gates=[],arms=[glove(-1),glove(1)]
 cam.add(...arms)
 const door=group(corridor),bay=group(corridor)
 const warning=glow(0xffa440),ok=glow(0x68edca)
 const strips=[]
 for(let side of [-1,1]){
 const panel=group(door);gates.push(panel)
 const plate=group(panel);plate.scale.x=side
 box(plate,black,6,0,-.33,12,16,.53)
 cut(plate,dark,0,0,0,.16,[.16,-3,.16,3,.75,3.59,5,3.59,5,-3.59,.75,-3.59],.042)
 cut(plate,steel,0,0,.12,.1,[.43,-2.13,.43,2.13,1.2,2.92,3.65,2.92,3.65,-2.92,1.2,-2.92],.035)
 cut(plate,black,0,0,.21,.1,[.5,-2.10,.5,2.10,1.24,2.84,3.61,2.84,3.61,-2.84,1.24,-2.84],.02)
 for(let k=0;k<8;k++)box(plate,dark,2.36,-2.24+k*.64,.29,2.35,.598,.029)
 for(let k=0;k<14;k++)box(plate,grip,1.49,-2+k*.31,.319,.38,.12,.039).rotation.z=-.36
 box(plate,gold,.109,0,.133,.12,5.9,.113)
 box(plate,warning,.312,0,.142,.039,4.52,.065)
 box(plate,black,.574,.1,.465,.98,1.65,.26)
 box(plate,dark,.56,.1,.61,.84,1.46,.08)
 for(let j=0;j<4;j++)box(plate,warning,.57,.48-j*.24,.67,.59,.098,.053)
 for(let k of [-1,1]){
 box(plate,edge,.61,k*.96,.411,.854,.075,.072)
 box(plate,grip,2.64,k*1.95,.345,1.48,.14,.1)
 box(plate,white,2.64,k*1.95,.41,1.12,.049,.049)
 }
 batch(plate)
 }
 for(let j=0;j<9;j++){
 const z=j*2.22
 box(bay,black,0,3.74,z,12,.27,2.2)
 box(bay,dark,0,-3.18,z,12,.28,2.19)
 for(let s of [-1,1]){
 box(bay,black,5.83*s,0,z,.28,7.3,2.22)
 box(bay,grip,5.49*s,.22,z,.48,6.84,.31)
 box(bay,steel,5.18*s,.18,z,.162,5.16,.212)
 box(bay,white,5.08*s,.32,z,.083,2.49,.123)
 box(bay,black,4.55*s,2.98,z,1.83,.52,.34).rotation.z=-s*.72
 box(bay,black,4.55*s,-2.61,z,1.83,.52,.34).rotation.z=s*.72
 box(bay,gold,4.55*s,-1.71,z,.064,.083,2.21)
 box(bay,edge,2.36*s,-3.019,z,.14,.043,2.12)
 box(bay,white,2.65*s,3.526,z,.183,.04,1.84)
 box(bay,black,1.36*s,-3.01,z,.15,.055,2.21)
 box(bay,grip,2.1*s,-3.01,z,.38,.03,1.95)
 strips.push([j,box(corridor,ok,2.12*s,-2.968,z,.105,.03,1.81)])
 }
 }
 batch(bay)
 const cheaper=new Map()
 corridor.traverse(o=>{
 if(!o.isMesh||!o.material.isMeshStandardMaterial)return
 const m=o.material
 if(!cheaper.has(m))cheaper.set(m,new T.MeshPhongMaterial({color:m.color,shininess:24,specular:0x2a3039}))
 o.material=cheaper.get(m)
 })
 glyphPlate(gates[0],'ALIIT',1.52,.32,-.97,1.31,.66)
 glyphPlate(gates[1],'FETT',1.52,.32,.97,1.31,.66)
 let last=-1
 const visor=document.createElement('div')
 visor.id='visor';visor.setAttribute('aria-hidden','true')
 visor.innerHTML='<div class="hood"></div><div class="glass"></div><div class="ticks"></div><div class="hudText mando">ALIIT FETT</div><div class="visorScan"></div><div class="rangeRuler"></div>'
 stage.after(visor)
 const notice=document.createElement('div')
 notice.id='lock';notice.innerHTML='<span class="mando">BESKAR</span> <b></b>';visor.append(notice)
 function reset(){
 last=-1;corridor.visible=false;arms.forEach(a=>a.visible=false)
 }
 function walk(t,d){
 if(last<0){corridor.visible=true;arms.forEach(a=>a.visible=true)}
 const lift=ramp(t,.20,1.13)-ramp(t,2.11,2.83)
 const tap=ramp(t,.89,1.52)-ramp(t,1.71,2.30)
 const open=ramp(t,1.74,3.35)
 const walk=ramp(t,2.27,5.93)
 const stride=t<2.4?0:(t-2.4)*Math.PI*1.78
 const bob=Math.sin(Math.PI*walk)
 const phase=Math.sin(stride)
 const reach=Math.min(cam.aspect,1.75)
 
 const armScale=Math.min(1,cam.aspect*1.34)
 const travel=12.9-12.9*walk
 const aspectOffset=Math.max(0,1-cam.aspect)
 cam.position.set(.082*phase*bob,.046*Math.cos(2*stride)*bob-.07*lift,d+travel)
 cam.rotation.set(-.122*lift+.014*bob*Math.sin(2*stride),.055*lift+.014*bob*phase,-.055*lift+.016*phase*bob,'YXZ')
 corridor.position.z=d+1.52
 door.position.z=4.1
 
 gates[0].position.x=-open*6.45
 gates[1].position.x=open*6.45
 door.visible=open<.999
 bay.visible=travel>1.52&&t>1.72
 for(const [j,strip] of strips)strip.visible=bay.visible&&j>=4-Math.floor(open*5)
 // Keep the passage clear immediately before entering the wider weapons bay.
 if(travel<2.45)corridor.position.z+=12*ramp(2.45-travel,0,1.9)
 warning.color.setHex(t>1.52?0x50e5c7:0xff8843)
 notice.querySelector('b').textContent=t<1.52?'Сканирование':t<2.68?'Доступ открыт':'Оружейная'
 notice.classList.toggle('unlocked',t>=1.52)
 notice.style.opacity=ramp(t,.16,.64)-ramp(t,2.6,3.14)
 const size=.397*armScale
 const rest=-1.05+.32*bob+.19*aspectOffset
 for(let i=0;i<2;i++){
 const side=2*i-1,a=arms[i]
 const x=side*(.487*reach+.052*phase*bob*side)
 a.scale.setScalar(size)
 const wave=side*phase*bob*.09
 if(i===0){
  a.position.set(mix(x,-.342*armScale,lift),mix(rest+wave,-.082,lift),-2.63+lift*.26+.11*phase*bob)
  a.rotation.set(-.99+.67*lift+wave,-.27*lift,-.39+1.5*lift,'ZXY')
  a.userData.curl(.76-.32*lift+.065*phase)
 }else{
  a.position.set(mix(x,.288*armScale,tap),mix(rest+wave,-.437+.154*aspectOffset,tap),-2.53+1.12*tap-.11*phase*bob)
  a.rotation.set(-.99+.73*tap+wave,-.14*tap,.24+.032*tap,'ZXY')
  a.userData.curl(.73+.13*tap,tap)
 }
 a.position.y-=.62*ramp(t,5.13,5.92)
 }
 for(const [time,key] of [[.15,'scan'],[1.53,'unlock'],[1.82,'gate'],[2.58,'step'],[3.16,'step'],[3.69,'step'],[4.25,'step'],[4.82,'step'],[5.38,'step']]){
 if(last<time&&t>=time&&t-time<.45)sfx(key)
 }
 last=t
 }
 return {walk,reset}
}
