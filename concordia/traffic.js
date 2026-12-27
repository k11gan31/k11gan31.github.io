import * as T from './three.js'
import {group,cut,box,mesh,tube,batch,glow,steel,black,edge,dark,gold} from './models.js?v=5'
// Hull axis is +Z. The courier flies forward into the planet's atmosphere.
function corona(){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),rad=g.createRadialGradient(64,64,0,64,64,64)
 for(const [p,v] of [[0,"#e6ffff"],[.2,"#8cf2ffba"],[.56,"#379eff44"],[1,"#2180ff00"]])rad.addColorStop(p,v)
 g.fillStyle=rad;g.fillRect(0,0,128,128)
 return new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
}
const halo=corona()
function courier(parent,accent){
 const ship=group(parent),hull=group(ship)
 const enamel=new T.MeshStandardMaterial({color:accent,metalness:.42,roughness:.48})
 const glass=new T.MeshStandardMaterial({color:0x182e43,metalness:.84,roughness:.12})
 const engine=glow(0xc6f8ff)
 const fin=(p,m,layer,d,pts)=>{const a=cut(p,m,0,layer,0,d,pts,.014);a.rotation.x=Math.PI/2;return a}
 fin(hull,steel,0,.28,[-.33,-.87,-.45,-.17,-.30,.73,-.09,1.42,.09,1.42,.30,.73,.45,-.17,.33,-.87])
 fin(hull,black,.152,.16,[-.27,-.48,-.28,.24,-.14,.67,.14,.67,.28,.24,.27,-.48])
 fin(hull,glass,.246,.1,[-.235,.03,-.142,.53,.142,.53,.235,.03])
 box(hull,edge,0,.3,.26,.031,.048,.51)
 for(let j=0;j<6;j++)box(hull,edge,0,.247,-.12-j*.084,.33,.038,.028)
 for(const k of [-1,1]){
 const wing=group(hull);wing.scale.x=k
 fin(wing,dark,0,.12,[.26,.51,1.39,-.49,1.31,-.98,.39,-.52])
 fin(wing,enamel,.074,.01,[.83,-.03,.93,-.14,.93,-.746,.83,-.697])
 box(wing,steel,1.32,.04,-.63,.15,.14,.94)
 box(wing,engine,1.32,.04,-1.104,.099,.08,.03)
 const tail=box(wing,steel,.73,.22,-.57,.064,.59,.41);tail.rotation.z=-.29;tail.rotation.x=-.24
 tube(wing,black,.48,0,-.32,1.24,.15,.234,'z',12)
 for(let j=0;j<4;j++)tube(wing,j===2?enamel:steel,.48,0,-.5-j*.13,.075,.245,.245,'z',12)
 tube(wing,engine,.48,0,-.958,.043,.173,.183,'z',20)
 box(wing,glow(k<0?0xf54d35:0x86f4ca),1.385,.061,-.24,.039,.039,.08)
 }
 batch(hull)
 const plumes=[]
 for(const x of [-.48,.48]){
 const flame=group(ship,x,0,-.95)
 for(let j=0;j<3;j++){
 const m=new T.MeshBasicMaterial({color:j===2?0xd7faff:0x55bfff,transparent:true,opacity:[.12,.23,.98][j],blending:T.AdditiveBlending,depthWrite:false})
 let len=[1.75,1.16,.53][j]
 tube(flame,m,0,0,-len/2,len,.19-j*.038,.001,'z',12)
 }
 const sprite=new T.Sprite(halo);sprite.position.z=-.19;sprite.scale.set(1.06,1.06,1)
 flame.add(sprite)
 plumes.push(flame)
 }
 return {ship,plumes}
}
const v=(x,y,z)=>new T.Vector3(x,y,z)
const paths=[
 new T.CubicBezierCurve3(v(-1.03,-.24,1.75),v(-.46,-.34,1.73),v(.24,-.16,1.22),v(.54,.29,.52)),
 new T.CubicBezierCurve3(v(1.05,.40,1.97),v(.54,.47,1.63),v(-.4,.18,1.18),v(-.39,-.32,.46)),
 new T.CubicBezierCurve3(v(-1.29,.46,1.04),v(-.23,.93,1.53),v(.49,.34,1.23),v(.32,.04,.22))
]
export function traffic(scene,reduced){
 const fleet=[courier(scene,0xa7341b),courier(scene,0xc5995a),courier(scene,0x515e74)]
 let age=0
 return (location,delta,changed)=>{
 age=changed?0:age+delta*.001
 const routes=location===0?[0]:location===2?[1,0,2]:location===1?[2]:[]
 fleet.forEach(({ship,plumes},j)=>{
 const id=routes[j]
 ship.visible=id!==undefined
 if(!ship.visible)return
 const period=[18,12,15][location]||14
 const elapsed=(age+[2.45,10.75,6.42][j])%period
 const u=reduced?.33+j*.18:elapsed/(location===0?9.5:8.2)
 ship.visible=u<1
 if(!ship.visible)return
 const curve=paths[id]
 curve.getPoint(u,ship.position)
 ship.lookAt(curve.getPoint(u+.002))
 ship.rotateZ(-.26+Math.sin(u*5.1+j)*.51)
 ship.scale.setScalar((1-u*.94)*(.109-j*.02))
 plumes.forEach((p,i)=>p.scale.z=reduced?1:.9+.15*Math.sin(age*29+i))
 })
 }
}
