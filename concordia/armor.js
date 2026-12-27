import * as T from './three.js'
import {group,mesh,box,tube,cut,metal,scratches,hide,sweep,surface,steel,edge,black,dark,leather,grip,gold,blue,red,batch,glow,PI} from './models.js?v=6'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const armor=metal(0x425361,.37,.69),iron=metal(0x798592,.36,.77)
const suit=metal(0x16191d,.88,.04,hide),seam=metal(0x322f31,.7,.14,hide)
const raw=metal(0x4e3024,.66,.09,hide),skin=metal(0x794a31,.63,.08,hide)
const ivory=metal(0xb8aa91,.55,.36),paint=glow(0x63e976),optic=new T.MeshPhysicalMaterial({color:0x080f16,clearcoat:.86,metalness:.61,roughness:.161})
const inner=metal(0x0a0d11,.73,.34)
for(const m of [suit,seam,raw,skin,iron,armor,ivory])m.bumpScale=.0011
// Weathered recesses vary reflectivity, while exposed points catch light.
for(const m of [armor,iron,ivory,skin,raw]){
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
  vec3 worn=texture2D(map,vMapUv).rgb;
  float scuff=smoothstep(.56,.82,worn.r);
  diffuseColor.rgb*=max(vec3(.04),worn*2.45-.58);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.58,.6),scuff*.37);`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+.25*(.48-worn.r)-.09*scuff,.21,.92);`)
 }
}
const cloak=metal(0x3a1f22,.91,.03,hide)
cloak.side=T.DoubleSide;cloak.bumpScale=.002
// Cross-sections are measured from the pivot of each joint. Partial rings
// form overlapping armour shells, full rings form the flexible undersuit.
function loft(p,m,rows,n=32,arc=PI,phase=0,pleats=0){
 const pos=[],uv=[],indices=[]
 for(let i=0;i<rows.length;i++){
  const [y,rx,rz,z=0,x=0]=rows[i]
  for(let j=0;j<=n;j++){
   const a=phase-arc+2*arc*j/n,s=1+pleats*Math.cos(a*19+i*.81)
   pos.push(x+Math.sin(a)*rx*s,y,z+Math.cos(a)*rz*s);uv.push(j/n,i/(rows.length-1))
   const k=pos.length/3-1
   if(i&&j)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 }
 return surface(p,m,pos,uv,indices)
}
function soft(p,m,x,y,z,a,b,c){
 const o=mesh(p,new T.SphereGeometry(1,24,16),m,x,y,z)
 o.scale.set(a,b,c);return o
}
function pipe(p,m,pts,r){return sweep(p,m,pts,[r,r],8)}
function plate(p,m,x,y,z,w,pts,b=.0025){return cut(p,m,x,y,z,w,pts,b)}
function shell(p,m,x,y,z,a,h,d,b=.003){
 const w=a/2,t=h/2
 return plate(p,m,x,y,z,d,[-w+b,-t,w-b,-t,w,-t+b,w,t-b,w-b,t,-w+b,t,-w,t-b,-w,-t+b],b*.53)
}
function pair(p,draw){
 for(let side of [-1,1]){const g=group(p);g.scale.x=side;draw(g,side)}
}
function rivet(p,x,y,z,r=.005){tube(p,steel,x,y,z,.006,r,r,'z',12);tube(p,inner,x,y,z+.004,.002,r*.48,r*.48,'z',6)}
function helmet(p){
 loft(p,armor,[[-.104,.076,.102,.007],[-.093,.112,.119,.003],[-.052,.122,.126],[.032,.128,.139],[.084,.126,.141],[.113,.121,.135],[.144,.109,.119],[.174,.082,.09],[.192,.051,.055],[.202,.022,.023],[.204,0,0]],56)
 for(const y of [.045,.06,.074])loft(p,y===.06?armor:iron,[[y,.13,.144],[y+.005,.13,.144]],56)
 // Recessed T visor curves around the face. Each cheek has its own concave bevel.
 loft(p,optic,[[-.105,.029,.136,.004],[.022,.03,.158,.003],[.054,.026,.154,.004]],16,.99)
 const pos=[],uv=[],id=[]
 for(let j=0;j<=60;j++){
  const u=j/60,a=(u-.5)*2.76,curve=Math.cos(a),x=.14*Math.sin(a)
  pos.push(x,.004+.037*(1-curve),.166*curve,x,.052,.162*curve)
  uv.push(u,0,u,1)
  const k=j*2
  if(k)id.push(k-2,k,k+1,k-2,k+1,k-1)
 }
 surface(p,optic,pos,uv,id)
 loft(p,steel,[[.052,.141,.163],[.057,.14,.163]],46,1.35)
 loft(p,armor,[[.057,.14,.164],[.071,.131,.149]],46,1.35)
 pair(p,(g,side)=>{
  const cheek=group(g,.021,0,.145)
  cheek.rotation.y=.615
  plate(cheek,iron,0,0,0,.009,[0,.013,.112,.023,.113,.01,.061,-.005,.022,-.096,.004,-.1],.0025)
  plate(cheek,armor,0,0,.007,.007,[.008,.012,.099,.02,.094,.009,.056,.001,.018,-.079],.001)
  plate(cheek,black,0,0,-.007,.007,[.021,-.094,.066,-.012,.116,.013,.111,-.046,.056,-.083],.001)
  pipe(cheek,iron,[[.004,.008,.009],[.006,-.045,.005],[.007,-.1,-.002]],.003)
  pipe(g,iron,[[.017,.073,.149],[.019,.141,.12],[.016,.2,.043],[.016,.2,-.047],[.019,.137,-.123],[.022,.084,-.144]],.0095)
  shell(g,dark,.128,.015,-.001,.021,.133,.062,.006)
  for(const [x,r,m] of [[.135,.045,steel],[.143,.038,black],[.15,.03,iron]])tube(g,m,x,.043,0,.013,r,r)
  for(let j=0;j<5;j++)box(g,steel,.139,-.003-j*.008,0,.007,.003,.039)
  const horn=[[.137,.052,-.021],[.166,.014,.013],[.183,-.028,.072],[.177,-.06,.122],[.144,-.073,.164],[.096,-.062,.183],[.063,-.027,.18]]
  sweep(g,ivory,horn,[.035,.033,.03,.025,.02,.012,.0002],20,1,28)
  sweep(g,iron,[[.078,.156,.05],[.104,.165,.083],[.128,.184,.095],[.144,.22,.1]],[.029,.023,.014,.0003],18,1,6)
  for(let j=0;j<4;j++)box(g,dark,.071+j*.009,.009,-.108+j*.01,.005,.079,.005)
 })
 for(let j=0;j<17;j++){
  const a=(j*2.399)%6.28,y=.059+(j%7)*.001
  const mark=box(p,j%3?edge:inner,.1356*Math.sin(a),y,.157*Math.cos(a),.004+(j%4)*.003,.0009,.0013)
  mark.rotation.set(0,a,.2*Math.sin(4*j),'YXZ')
 }
 shell(p,iron,0,.005,-.136,.093,.125,.022,.009)
 shell(p,black,0,.005,-.149,.082,.111,.004,.006)
 for(let j=0;j<8;j++)box(p,j===0?gold:dark,0,.049-.013*j,-.154,.065,.005,.005)
 for(let j=0;j<5;j++)box(p,iron,-.093+j*.012,.106+j*.004,-.103-j*.008,.005,.022,.007).rotation.z=-.21
 batch(p)
}
function chest(p){
 loft(p,suit,[[-.055,.154,.112],[.098,.172,.122],[.242,.188,.139],[.399,.237,.149],[.5,.244,.133],[.548,.216,.106],[.606,.104,.089],[.656,.08,.082]],48,PI,0,.017)
 for(let i=0;i<8;i++)tube(p,i%2?black:suit,0,.61+i*.009,0,.012,.093-i*.001,.094-i*.001,'y',36)
 for(let j=0;j<4;j++)loft(p,j===3?armor:black,[[.118+j*.027,.174+j*.004,.136],[.141+j*.027,.183+j*.004,.139]],42)
 pair(p,(g,k)=>{
  const chest=group(g,0,0,.161)
  chest.rotation.y=.396
  for(let j=0;j<3;j++){
   const w=.202+j*.011
   plate(chest,armor,.003,.166+j*.056,-.012+j*.009,.024,[0,.008,.091,-.013,w,.051,w-.009,.109,.089,.069,0,.074],.006)
  }
  plate(chest,iron,0,0,.025,.03,[.023,.463,.058,.553,.192,.528,.234,.41,.205,.355,.117,.31,.052,.334,.022,.395],.007)
  plate(chest,armor,0,0,.041,.021,[.027,.46,.06,.55,.19,.524,.228,.409,.2,.36,.117,.316,.056,.338,.025,.396],.006)
  plate(chest,armor,0,0,.007,.029,[.011,.578,.072,.614,.2,.562,.208,.54,.047,.554,.014,.486],.005)
  rivet(chest,.183,.501,.056);rivet(chest,.187,.368,.055)
  if(k===-1){
   for(let j=0;j<4;j++)plate(chest,edge,.081+j*.014,.46,.059,.001,[-.003,.016,.008,.02,.004,-.01,.003,-.035,.001,-.012],.0005).rotation.z=j%2?.39:-.33
  }
  const back=group(g,0,0,-.149);back.rotation.y=-.4
  for(let j=0;j<4;j++)plate(back,armor,.005,.202+j*.078,-.004,.03,[0,-.009,.209,.017,.214,.091,.03,.095],.007)
 })
 for(let [w,z,m] of [[.042,.215,iron],[.034,.221,edge],[.029,.224,inner],[.018,.227,steel],[.012,.23,black]]){
  const h=w*1.74
  plate(p,m,0,.437,z,.008,[-w*.56,h,w*.56,h,w,.62*h,w,-.51*h,.4*w,-h,-.4*w,-h,-w,-.51*h,-w,.62*h],.001)
 }
 // Weathered bandolier and buckles.
 for(let s of [1]){
  const a=group(p,.013,.335,s*.213);a.rotation.z=-.569
  shell(a,raw,0,0,0,.068,.563,.014)
  for(let k of [-1,1])box(a,leather,.029*k,0,s*.008,.002,.536,.002)
  for(let j of [-.047,.194]){
   for(let k of [-1,1]){
    box(a,iron,0,j+k*.023,.011*s,.089,.008,.013)
    box(a,iron,k*.041,j,.011*s,.008,.047,.013)
   }
   box(a,steel,0,j,.012*s,.078,.006,.014)
  }
  for(let j=0;j<6;j++)tube(a,black,0,-.097-j*.021,s*.009,.003,.004,.004,'z')
 }
 batch(p)
}
function belt(p){
 loft(p,suit,[[-.131,.14,.109],[-.046,.195,.137],[.083,.178,.139]],32)
 loft(p,raw,[[-.01,.207,.151],[.082,.204,.15]],40)
 plate(p,armor,0,-.072,.128,.031,[-.092,.087,.092,.087,.054,-.092,-.054,-.092],.008)
 for(let j=0;j<13;j++){
  const a=j*2*PI/13,g=group(p,.203*Math.sin(a),.036,.155*Math.cos(a))
  g.rotation.y=a
  if(!j){
   shell(g,steel,0,0,.021,.118,.081,.023,.007)
   shell(g,dark,0,0,.036,.104,.063,.009,.006)
   box(g,gold,0,0,.043,.071,.006,.003)
  }else{
   shell(g,j%3?raw:black,0,-.01,.021,.084,.108,.049,.008)
   shell(g,j%3?skin:dark,0,.009,.05,.079,.067,.012,.006)
   rivet(g,0,-.012,.058,.008)
  }
 }
 batch(p)
}
function arm(a,b,k){
 loft(a,suit,[[-.36,.054,.06],[-.29,.076,.075],[-.19,.083,.091],[-.116,.094,.093],[.025,.083,.079],[.061,.029,.031]],32,PI,0,.028)
 for(let j=0;j<9;j++)tube(a,j%2?black:seam,0,-.324+j*.017,0,.011,.073+j*.002,.072+j*.002,'y')
 const phase=k*1.53
 loft(a,iron,[[-.147,.131,.138],[-.137,.134,.141],[-.012,.116,.128],[.074,.084,.094],[.107,.039,.043],[.109,.004,.006]],40,1.99,phase)
 loft(a,armor,[[-.137,.136,.145],[-.054,.129,.137],[.036,.115,.121],[.087,.074,.082],[.105,.034,.04]],40,1.99,phase)
 loft(a,iron,[[-.001,.126,.137],[.007,.126,.136],[.065,.102,.115],[.106,.056,.069],[.112,.01,.015]],36,1.56,phase)
 loft(a,armor,[[.009,.129,.139],[.061,.113,.122],[.102,.074,.08],[.116,.036,.042],[.117,0,0]],36,1.52,phase)
 if(k<0)for(let j=0;j<2;j++)loft(a,paint,[[-.089+j*.023,.136,.146],[-.078+j*.023,.136,.146]],28,1.05,phase)
 const aGroup=a
 for(let j=0;j<15;j++){
  const a=phase-.74+.098*j,y=-.125+.016*Math.sin(4.6*j)
  const m=box(aGroup,j%3?steel:black,.136*Math.sin(a),y,.145*Math.cos(a),.001+(j%4)*.0006,.005+.015*((j*7)%5)/5,.0013)
  m.rotation.set(0,a,k*.44,'YXZ')
 }
 soft(b,black,0,0,0,.07,.073,.075)
 loft(b,suit,[[-.295,.041,.044],[-.226,.052,.056],[-.065,.075,.08],[.012,.065,.065]])
 loft(b,armor,[[-.263,.061,.057],[-.048,.082,.083],[-.038,.08,.08]])
 for(let [y,r,m] of [[-.257,.063,gold],[-.235,.063,iron],[-.068,.083,iron],[-.045,.086,black]])tube(b,m,0,y,0,.011,r,r,'y',36)
 const s=group(b,.066*k,-.144,.002);s.rotation.y=k*1.47
 shell(s,dark,0,0,.004,.081,.166,.03,.01)
 shell(s,steel,0,.005,.026,.059,.122,.011,.005)
 shell(s,black,0,.006,.033,.05,.104,.007,.003)
 for(let j=0;j<6;j++)box(s,j>3?gold:j===0?blue:dark,0,-.034+.015*j,.038,.036,.007,.002)
 for(let j of [-1,1]){
  tube(s,iron,j*.042,0,.017,.182,.012,.016,'y')
  tube(s,black,j*.042,-.091,.017,.007,.009,.008,'y')
 }
 batch(a);batch(b)
}
// A continuous leather silhouette, shaped fingertips and separate raised seams.
function glove(p,k){
 const g=group(p);g.scale.x=k
 loft(g,raw,[[-.105,.041,.045,0,.006],[-.083,.04,.056,0,.006],[-.04,.032,.053],[.012,.036,.043]],28)
 loft(g,black,[[-.039,.038,.052],[-.012,.038,.052]])
 soft(g,skin,.028,-.073,0,.012,.036,.044)
 for(let j=0;j<4;j++){
  const z=.039-.026*j,h=[.091,.10,.093,.075][j],base=-.09+j*.002
  const f=[[.015,base+.023,z],[.019,base-.006,z],[.012,base-.43*h,z],[-.012,base-.79*h,z-.002],[-.037,base-.84*h,z-.004],[-.045,base-.8*h,z-.005]]
  sweep(g,raw,f,[.014,.015,.014,.013,.012,.01,.001],12)
  soft(g,skin,.025,base-.006,z,.012,.017,.012)
  pipe(g,leather,[[.034,base+.006,z],[.034,base-.007,z],[.027,base-.034,z]],.0012)
 }
 sweep(g,raw,[[0,-.031,.029],[-.021,-.064,.052],[-.04,-.094,.053],[-.054,-.119,.047],[-.057,-.125,.037]],[.02,.019,.016,.014,.005],16)
 batch(p)
}
function leg(a,b,f,k){
 loft(a,suit,[[-.483,.068,.071],[-.417,.082,.083],[-.32,.092,.109],[-.195,.113,.119],[-.086,.119,.121],[.015,.1,.102],[.064,.033,.03]],32,PI,0,.034)
 for(let j=0;j<5;j++)tube(a,black,0,-.465+j*.016,0,.012,.081+j*.002,.087+j*.002,'y')
 const thigh=group(a);thigh.rotation.y=k*.39
 plate(thigh,iron,0,-.252,.099,.02,[-.068,.108,-.023,.15,.064,.126,.089,.063,.071,-.089,.023,-.131,-.062,-.119],.006)
 plate(thigh,armor,0,-.251,.113,.011,[-.063,.098,-.022,.144,.058,.119,.081,.058,.064,-.081,.018,-.124,-.057,-.109],.004)
 const bag=group(a,.119*k,-.201,.003);bag.rotation.y=k*1.575
 shell(bag,raw,0,0,.017,.119,.251,.061,.018)
 shell(bag,black,0,.013,.051,.094,.172,.016,.014)
 for(let j of [-1,1])shell(bag,skin,0,.088*j,.059,.123,.024,.014)
 rivet(bag,0,.088,.07,.007)
 soft(b,suit,0,0,0,.081,.09,.089)
 loft(b,suit,[[-.476,.062,.064],[-.31,.071,.073,-.009],[-.19,.089,.092,-.016],[-.065,.077,.076],[.015,.068,.068]])
 loft(b,armor,[[-.409,.064,.073],[-.174,.102,.093],[-.078,.094,.081]],36,1.79)
 for(let y of [-.098,-.356,-.385])tube(b,y===-.098?iron:raw,0,y,0,.021,y===-.098?.095:.075, y===-.098?.096:.072,'y')
 for(let [z,w,h,m] of [[.076,.084,.098,iron],[.088,.078,.091,black],[.1,.061,.077,armor]])plate(b,m,0,0,z,.018,[-w*.69,-h,-w,-.51*h,-w,.4*h,-w*.65,h,w*.65,h,w,.45*h,w,-.4*h,w*.64,-h],.006)
 plate(b,armor,0,-.228,.083,.01,[-.077,.109,-.053,-.112,.053,-.112,.077,.109],.005)
 for(let j=0;j<3;j++)plate(b,steel,-.033+.019*j,-.188,.095,.001,[0,0,.022,.03,.004,.002,-.019,-.032],.001)
 loft(f,black,[[-.1,.068,.15,.051],[-.086,.075,.156,.051],[-.065,.076,.151,.048],[-.034,.073,.146,.043],[.012,.067,.105,.012],[.069,.061,.065]],32)
 loft(f,grip,[[-.108,.074,.158,.052],[-.084,.077,.159,.052]],32)
 loft(f,armor,[[-.079,.076,.157,.051],[-.067,.079,.158,.051],[-.032,.071,.137,.044],[-.022,.057,.107,.039]],24,1.5)
 for(let j=0;j<3;j++)shell(f,raw,0,-.027+.023*j,.131-j*.028,.127,.021,.019,.006)
 batch(a);batch(b);batch(f)
}
// The cape follows the shoulder. A travelling fold lags behind each step.
function mantle(p){
 const w=36,h=40,geo=new T.PlaneGeometry(1,1,w,h),pos=geo.attributes.position
 const cloth=mesh(p,geo,cloak,0,0,0);cloth.frustumCulled=false
 return (t,stride,motion)=>{
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const u=i/w-.5,v=j/h
   const wave=Math.sin(stride-v*3.63),eddy=Math.sin(4.5*t-v*6+u*2)
   const x=.083+u*(.297+.361*v)+.086*v+.046*v*wave*motion+.018*Math.sin(v*7+u*3+t*2.3)*v
   const y=.573-.053*u-v*(1.053-.32*u+.037*Math.sin(22*u)+.014*Math.sin(47*u))
   const z=-.186-.107*Math.sin(v*PI)-v*v*(.179+.262*motion)-.023*Math.sin(35*u+1.3*v*wave)-.025*Math.sin(16*u-v*2)+(.01+.043*motion)*v*eddy
   pos.setXYZ(j*(w+1)+i,x,y,z)
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
}
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
export function hunter(){
 const root=group(),hips=group(root),trunk=group(hips),head=group(trunk,0,.718,.017)
 helmet(head);head.scale.setScalar(1.047)
 const cuirass=group(trunk),waist=group(hips)
 chest(cuirass);belt(waist)
 const scarf=group(trunk)
 for(let j=0;j<4;j++){
  loft(scarf,cloak,[[.537+.018*j,.212-.029*j,.194-.019*j,-.035],[.554+.018*j,.23-.028*j,.212-.022*j,-.035],[.58+.018*j,.194-.027*j,.175-.019*j,-.035]],48,1.86,2.63,.04)
 }
 batch(scarf)
 const cape=mantle(trunk)
 const limbs=[]
 for(let k of [-1,1]){
  const upper=group(),lower=group(),hand=group()
  arm(upper,lower,k);glove(hand,k)
  trunk.add(upper);upper.position.set(.244*k,.493,.002)
  upper.add(lower);lower.position.y=-.327
  lower.add(hand);hand.position.y=-.289
  const femur=group(),shin=group(),foot=group()
  leg(femur,shin,foot,k);root.add(femur);femur.add(shin);shin.add(foot)
  shin.position.y=-.462;foot.position.y=-.447
  limbs.push({upper,lower,hand,femur,shin,foot,k})
 }
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 // Each foot stays on its world-space support point while the other swings.
 // Solve the two leg links in the sagittal plane, then level the sole.
 function pose(t,step=0,motion=0,look=0,display=false){
  const stride=step*PI,turn=Math.cos(stride)*motion,sway=Math.sin(stride)*motion
  const breath=Math.sin(t*2.29)
  const hipH=.956+.035*motion*Math.sin(stride)**2+.0018*breath
  hips.position.set(-.032*sway,hipH,0)
  hips.rotation.y=.092*turn
  trunk.rotation.set(.036+motion*.057+breath*.005,-.212*turn+.16*look,.031*sway)
  head.rotation.set(-.04+.029*Math.sin(stride*2)*motion,-.48*look+.072*turn,.018*sway)
  cape(t,stride,motion)
  for(let {upper,lower,hand,femur,shin,foot,k} of limbs){
   const q=(step+(k===1?0:1))%2
   const air=clamp(q-1,0,1),lift=Math.sin(air*PI)
   const travel=.65*((q<1?.5-q:-.5-air+2*air*air*(3-2*air)))
   const forward=lerp(-k*.065,travel,motion)+k*.011*turn
   const ankle=.108+motion*(.136*lift+.024*Math.sin(2*PI*air))
   const height=hipH-ankle,dist=clamp(Math.hypot(forward,height),.16,.909)
   const knee=Math.acos(clamp((dist*dist-.462**2-.447**2)/(2*.462*.447),-1,1))
   const thigh=-Math.atan2(forward,height)-Math.asin(.447*Math.sin(knee)/dist)
   femur.position.set(hips.position.x+k*.107,hipH,-k*.011*turn)
   femur.rotation.set(thigh,0,k*(.055-.041*motion)+.035*sway,'ZXY')
   shin.rotation.x=knee
   foot.rotation.set(-thigh-knee+motion*(.54*Math.sin(2*PI*air)*lift-.055*lift),k*.093,-k*.04)
   upper.rotation.set(.119+.357*k*turn,.031*k,k*((display?.196:.146)+motion*.034),'ZXY')
   lower.rotation.set(-.244-.143*motion+.128*k*sway,0,-.053*k)
   hand.rotation.set(-.013+.098*k*sway,.18*k,.032*k)
  }
 }
 pose(0)
 return {root,pose}
}
// Anatomical wrap in weapon space. The index finger leaves the other three
// and the leather creases along a continuous arc around each knuckle.
export function firingHand(side,style){
 const p=group(),g=group(p),support=style==='support'
 g.scale.z=-side
 soft(g,raw,.132,-.037,.146,.37,.384,.194)
 soft(g,raw,.237,-.073,0,.257,.357,.307)
 soft(g,skin,.127,-.072,.308,.277,.308,.057)
 for(let j=0;j<4;j++){
  const x=-.158+.033*j,y=.23-j*.161-(support?.05:0),r=.088-.004*j
  const f=(!j&&!support)?[[.117,.185,.202],[-.164,.19,.219],[-.384,.228,.171],[-.469,.251,.041],[-.462,.248,-.067],[-.428,.233,-.088]]:[[x+.165,y,.247],[x-.029,y,.228],[x-.117,y-.009,.123],[x-.121,y-.017,-.071],[x-.053,y-.013,-.214],[x+.109,y-.021,-.237],[x+.15,y-.033,-.215]]
  sweep(g,raw,f,[r*1.26,r*1.08,r,r*.92,r*.86,r*.81,.01],16)
  soft(g,skin,x+.047,y,.281,.118,r*.87,.062)
  pipe(g,leather,[[x+.169,y+.024,.298],[x+.054,y+.024,.343],[x-.032,y+.024,.328]],.005)
  for(let k=0;k<2;k++)pipe(g,grip,[[x-.024+k*.026,y+.041,.318],[x-.015+k*.026,y,.338],[x-.024+k*.024,y-.049,.309]],.005)
 }
 sweep(g,raw,[[.359,-.109,-.087],[.284,.105,-.178],[.122,.186,-.221],[-.081,.194,-.26],[-.213,.151,-.239],[-.237,.109,-.204]],[.173,.156,.11,.094,.076,.016],18)
 for(let j of [-1,1])pipe(g,leather,[[.032,j*.20-.033,.346],[.21,j*.188-.045,.36],[.349,j*.135-.095,.299]],.006)
 shell(g,black,.144,-.046,.358,.346,.298,.038,.041)
 shell(g,armor,.144,-.046,.382,.294,.245,.018,.031)
 for(let j=0;j<3;j++)box(g,j?iron:gold,.14,.015-j*.064,.397,.162,.014,.006)
 const a=group(g,.258,-.163,.064)
 a.rotation.set(.1,support?-.73:-.28,-.693)
 tube(a,raw,.592,0,0,1.148,.463,.259)
 for(let j=0;j<6;j++)tube(a,j%2?black:grip,.235+j*.059,0,0,.055,.338+j*.017)
 tube(a,armor,1.437,0,0,1.793,.536,.407,'x',40)
 for(const x of [.561,.642,1.989])tube(a,x===.642?gold:iron,x,0,0,.043,.381+x*.077)
 shell(a,black,1.151,.31,.279,.816,.198,.251,.038)
 shell(a,iron,1.151,.399,.279,.709,.058,.216,.027)
 for(let j=0;j<5;j++)box(a,j===1?blue:dark,.933+.105*j,.438,.281,.063,.033,.131)
 return batch(p)
}
