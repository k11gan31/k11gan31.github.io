import * as T from './three.js'
import {build,group,batch,sweep,mesh,cut,box,edge,steel,black,dark,grip,PI} from './models.js?v=6'
import {raw,skin,armor,iron,burn} from './finish.js?v=7'
import {ink} from './cel.js?v=8'

const v=(...a)=>new T.Vector3(...a)
const down=v(0,-1,0)
// The model is authored with the barrel along local -X. Build the grasp in
// those same coordinates and derive both wrist targets from the moving gun.
function grasp(g){
 const pad=(m,x,y,z,a,b,c)=>{
  const p=mesh(g,new T.SphereGeometry(1,14,10),m,x,y,z)
  p.scale.set(a,b,c);return p
 }
 const finger=(pts,r=.097)=>sweep(g,raw,pts,[r*1.14,r*1.02,r,r*.95,r*.86,r*.65,.014],10)
 // Palm, heel and trigger finger
 pad(raw,.843,-.702,-.252,.401,.419,.195)
 pad(raw,1.134,-.816,-.204,.28,.323,.328)
 pad(skin,.81,-.705,-.401,.312,.321,.075)
 finger([[.72,-.496,-.294],[.485,-.428,-.26],[.244,-.429,-.159],[.223,-.447,.026],[.27,-.44,.142],[.323,-.423,.134]],.084)
 for(let j=0;j<3;j++){
  const y=-.691-j*.16,x=.565+j*.029
  finger([[x+.207,y+.04,-.299],[x-.01,y,-.245],[x-.096,y,-.14],[x-.115,y,.081],[x-.046,y+.003,.199],[x+.18,y+.008,.212],[x+.203,y+.017,.194]],.087-.004*j)
  pad(skin,x+.018,y,-.314,.14,.091,.073)
 }
 finger([[1.108,-.651,-.141],[1.052,-.464,.02],[.952,-.435,.201],[.671,-.494,.235],[.496,-.553,.169],[.468,-.583,.126]],.117)
 cut(g,armor,.864,-.676,-.464,.041,[-.187,.161,.174,.181,.212,-.082,.023,-.158,-.197,-.105],.022)
 for(let i=0;i<3;i++)box(g,steel,.858,-.606-i*.068,-.495,.236,.018,.011)
 // Support glove cups the lower shroud with four individually wrapped digits.
 pad(raw,-1.314,-.429,.201,.408,.196,.312)
 pad(raw,-1.112,-.511,.388,.294,.245,.229)
 for(let j=0;j<4;j++){
  const x=-1.725+.169*j,y=-.404+.011*j
  finger([[x+.092,y,.231],[x+.015,y,.082],[x-.016,y,-.176],[x-.033,-.272,-.294],[x-.018,-.096,-.321],[x+.021,.005-j*.021,-.314],[x+.058,.034-j*.021,-.292]],.092-.004*j)
  pad(skin,x-.028,-.261,-.314,.081,.107,.069)
 }
 finger([[-1.192,-.46,.332],[-1.351,-.315,.34],[-1.465,-.176,.315],[-1.637,-.142,.303],[-1.778,-.156,.29]],.116)
 pad(skin,-1.282,-.482,.446,.22,.174,.096)
}
// A two-link solution in torso space preserves the length of both limbs.
// The elbow pole keeps the silver cuff on the outside when the rifle lifts.
function reach(limb,wrist){
 const {upper,lower,k}=limb
 const shoulder=upper.position
 const ray=wrist.clone().sub(shoulder)
 const distance=T.MathUtils.clamp(ray.length(),.05,.6159)
 ray.normalize()
 const along=(.327*.327-.289*.289+distance*distance)/(2*distance)
 const altitude=Math.sqrt(Math.max(0,.327*.327-along*along))
 const bend=v(k*.81,-1,-.26).projectOnPlane(ray).normalize()
 const arm=ray.clone().multiplyScalar(along).addScaledVector(bend,altitude)
 const fore=wrist.sub(shoulder).sub(arm).normalize()
 upper.quaternion.setFromUnitVectors(down,arm.normalize())
 const inv=upper.quaternion.clone().invert()
 lower.quaternion.setFromUnitVectors(down,fore.applyQuaternion(inv))
 lower.rotateY(k*.22)
}
export function readyStance(trunk){
 const weapon=group(trunk)
 const gun=build(2)
 // Collapse the telescoping stock against the shoulder.
 const stock=gun.children[0]
 stock.position.set(0,0,0)
 batch(stock)
 stock.traverse(part=>{
  if(!part.isMesh)return
  const pos=part.geometry.attributes.position
  for(let i=0;i<pos.count;i++)if(pos.getX(i)>1.31)pos.setX(i,1.31+(pos.getX(i)-1.31)*.43)
 })
 gun.position.set(0,0,0)
 weapon.add(gun)
 grasp(weapon)
 batch(weapon)
 ink(weapon,new Map([[dark,[0x363a42,.43]],[black,[0x181c24,.3]],[grip,[0x12141b,.25]],[steel,[0x626976,.51]],[edge,[0xb6bec4,.62]],[raw,[0x52392c,.14,3,.42]],[skin,[0x775141,.17,3,.43]],[armor,[0x31363d,.54]]]),false)
 weapon.scale.setScalar(.111)
 weapon.visible=false
 return {weapon,aim(limbs,head,t,progress){
  const dip=(1-progress)*.47,breath=Math.sin(2.29*t)
  weapon.position.set(-.111,.423-.092*(1-progress)+.003*breath,.395+.009*(1-progress))
  weapon.rotation.set(.012+dip+.005*breath,PI/2+.238,0,'YXZ')
  weapon.updateMatrix()
  reach(limbs[0],v(1.23,-.852,-.192).applyMatrix4(weapon.matrix))
  reach(limbs[1],v(-1.069,-.547,.418).applyMatrix4(weapon.matrix))
  head.rotation.set(.168+.077*(1-progress)+.004*breath,.19,-.078)
 }}
}
