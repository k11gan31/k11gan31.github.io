import {readyStance} from './stance.js?v=8'
import * as T from './three.js'
import {group,mesh,box,tube,cut,metal,scratches,hide,sweep,surface,steel,edge,black,dark,leather,grip,gold,blue,red,batch,glow,PI} from './models.js?v=6'
const V=(x,y,z)=>new T.Vector3(x,y,z)
import {armor,iron,burn,ivory,paint,optic,suit,cloak,wrap,raw,skin} from './finish.js?v=7'
import {ink} from './cel.js?v=8'
armor.side=T.DoubleSide
const mail=metal(0x797f89),emblem=glow(0xfffaf1)
const inner=metal(0x090b0f,.7,.42),seam=metal(0x222126,.71,.09,hide)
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
// Meridians form the cheek hollows, visor, tapered crown and raised rails.
function grid(p,m,w,h,point){
 const pos=[],uv=[],index=[]
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  pos.push(...point(i/w,j/h,i,j));uv.push(i/w,j/h)
  const k=pos.length/3-1
  if(i&&j)index.push(k-w-2,k-w-1,k,k-w-2,k,k-1)
 }
 return surface(p,m,pos,uv,index)
}
// Scalloped brow, a pointed bridge and a recessed vertical vent. The three
// independently bevelled surfaces share a meridian to keep the V unbroken.
function helmet(p){
 loft(p,burn,[[-.128,.071,.085],[-.11,.116,.112],[-.06,.129,.123],[.04,.129,.132],[.073,.124,.135]],36,1.81,PI)
 loft(p,inner,[[-.134,.092,.086],[-.08,.106,.089],[.067,.111,.102]],40)
 const dome=(a,b,d=0)=>[Math.sin(a)*(.132+d)*Math.cos(b),.059+(.148+d)*Math.sin(b),(.15+d)*Math.cos(a)*Math.cos(b)-.005]
 grid(p,armor,48,16,(s,t)=>dome((s-.5)*2*PI,t*PI/2))
 const spine=(x,t,h)=>{
  const f=Math.sqrt(1-(x/.132)**2)
  return [x,.059+(.148*f+h)*Math.sin(t*PI),(.15*f+h)*Math.cos(t*PI)-.005]
 }
 grid(p,burn,8,40,(s,t)=>spine((s-.5)*.034,t,.002))
 grid(p,armor,6,40,(s,t)=>spine((s-.5)*.024,t,.003))
 for(const [y,r,z,h,m] of [[.043,.134,.152,.023,burn],[.064,.135,.151,.008,iron],[.052,.136,.154,.012,armor]]){
  loft(p,m,[[y-.002,r-.002,z-.004],[y,r,z],[y+h,r,z],[y+h+.002,r-.002,z-.002]],56,1.92,PI)
 }
 pair(p,(g,side)=>{
  for(const [a,b,h1,h2,m] of [[.012,.015,.002,.009,iron],[.015,.044,.009,.007,steel],[.044,.047,.007,.0015,iron],[.047,.049,.0015,.001,burn]]){
   grid(g,m,5,48,(s,t)=>spine(lerp(a,b,s),t,lerp(h1,h2,s)))
  }
  for(let j=0;j<3;j++){
   const angle=j===0?.72:j===1?1.4:2.48
   grid(g,burn,2,31,(s,t)=>dome(angle+.015*s+.084*t,.012+1.16*t,.0006))
   grid(g,steel,2,31,(s,t)=>dome(angle+.016+.006*s+.084*t,.012+1.16*t,.0008))
  }
  for(let j=0;j<3;j++){
   grid(g,j===1?burn:steel,36,1,(s,t)=>dome(s*PI,.22+j*.313+.009*t,.00079))
  }
  // The flanking fins grow directly out of a machined socket on each rail.
  for(let j=0;j<2;j++){
   const z=.071-j*.112,y=.152+j*.012
   const pts=[[.067,y,z],[.09,y+.018,z+.002],[.114,y+.03,z+.002],[.134,y+.046,z-.002],[.146,y+.071,z-.012]]
   sweep(g,burn,pts,[.019,.017,.013,.008,.0001],8,.72)
   sweep(g,steel,pts.slice(0,2),[.022,.021,.019],8,.8)
   sweep(g,armor,pts.slice(0,3),[.019,.0175,.0133],8,.74)
  }
  const angle=s=>1.47*s
  const lower=s=>s<.166?.031-.019*s/.166:.012+.031*Math.min(1,(s-.166)/.77)
  const upper=s=>.051+.007*s
  const rim=(s,y,d=0)=>[(.135+d)*Math.sin(angle(s)),y,(.158+d)*Math.cos(angle(s))]
  grid(g,optic,36,7,(s,t)=>rim(s,lerp(lower(s)-.006,upper(s)+.002,t),-.001))
  grid(g,iron,36,2,(s,t)=>rim(s,upper(s)+.002*t,.004))
  grid(g,steel,36,3,(s,t)=>rim(s,upper(s)+.002+.011*t,.004-.002*t))
  grid(g,armor,36,3,(s,t)=>rim(s,upper(s)+.013+.008*t,.002-.009*t))
  const brow=(s,t)=>rim(s,.061+.011*s+t*(.01+.048*smooth(s,.61,.72)-.014*smooth(s,.865,.97)),.004-t*.005)
  grid(g,armor,36,4,(s,t)=>brow(s,t))
  grid(g,steel,36,3,(s,t)=>{
   const [x,y,z]=brow(s,1)
   return [(1-.083*t)*x,y+.001*t,(1-.103*t)*z]
  })
  pipe(g,iron,Array.from({length:37},(_,i)=>brow(i/36,1)),.00153)
  // A tight black channel separates the two chamfers down the centre.
  const chin=u=>-.147+.019*smooth(u,.068,.105)+.059*u**1.43
  grid(g,optic,8,12,(s,t)=>[s*.012,-.141+t*.157,.157+t*.004-.001*s])
  const face=(u,t,d=0)=>{
   const s=.058+u*.942,top=lower(s)
   const a=angle(s),y=lerp(chin(u),top,t)
   const recess=.026*Math.sin(PI*u)**1.25*(.3+.69*Math.sin(PI*t**1.55))
   const r=.133-.012*(1-t)+d-recess
   return [(r+.003)*Math.sin(a),y,(r+.024)*Math.cos(a)+.011-.018*Math.sin(PI*u)*(1-t)]
  }
  const ridge=t=>.086+.077*t+.754*t**5.9
  function strip(m,l,r,d1,d2,n=21){
   grid(g,m,8,n,(s,t)=>face(lerp(l(t),r(t),s),t,lerp(d1,d2,s)))
  }
  grid(g,burn,36,21,(u,t)=>face(u,t))
  strip(iron,()=>0,()=>.012,.001,.008)
  strip(steel,()=>.012,ridge,.008,.006)
  strip(iron,t=>ridge(t)-.012,ridge,.0065,.0068)
  strip(burn,ridge,t=>ridge(t)+.039,.006,0)
  const cheek=t=>.182+.667*t*t
  strip(armor,cheek,()=>1,.0018,.003)
  strip(steel,cheek,t=>cheek(t)+.017,.002,.003)
  grid(g,iron,37,2,(u,t)=>face(u,.986+.014*t,.0072))
  grid(g,steel,36,3,(u,t)=>face(u,.041*t,.006))
  // Chevron spanning the upper end of the centre vent.
  grid(g,steel,12,4,(s,t)=>{
   const u=s*.061,l=.013-s*.009
   return [.012*s,lerp(l,lower(u),t),.17-.001*s]
  })
  pipe(g,steel,[[0,.011,.17],[.012,.002,.17],[.012,-.14,.164]],.0016)
  const ear=group(g,.122,.002,-.01);ear.rotation.y=PI/2
  shell(ear,burn,0,-.012,.006,.076,.181,.012,.009)
  shell(ear,steel,0,-.012,.012,.07,.175,.006,.005)
  shell(ear,armor,0,-.014,.016,.063,.17,.006,.006)
  for(let i=0;i<5;i++)box(ear,black,0,-.054-i*.007,.021,.041,.004,.003)
  for(const [d,r,m] of [[.022,.04,burn],[.028,.038,iron],[.031,.034,armor]])tube(ear,m,0,.043,d,.007,r,r,'z',20)
  // Bone sweeps down, then back up and inward in front of the mandibles.
  const path=new T.CatmullRomCurve3([[.143,.074,-.006],[.16,.029,.032],[.181,-.026,.08],[.188,-.062,.131],[.167,-.095,.167],[.129,-.105,.187],[.091,-.091,.194],[.066,-.058+side*.003,.194]].map(a=>V(...a)))
  const basis=path.computeFrenetFrames(116,false),centers=path.getSpacedPoints(116)
  grid(g,ivory,20,116,(s,t,i,j)=>{
   const a=2*PI*s,rings=2*PI*(t*32-t*t*4+.17*Math.sin(a+t*13)+.05*Math.sin(5*a))
   const r=.029*(1-t**1.77)**.782*(1+.036*Math.cos(rings)+.031*Math.sin(7*a+2*t+side))
   return centers[j].clone().addScaledVector(basis.normals[j],r*Math.cos(a)).addScaledVector(basis.binormals[j],.94*r*Math.sin(a)).toArray()
  })
  for(let j=0;j<5;j++){
   const a=1.99+j*.159
   const v=group(g,.128*Math.sin(a),-.011,.124*Math.cos(a));v.rotation.y=a
   shell(v,armor,0,0,0,.017,.111,.006,.003);rivet(v,0,.041,.003,.0028)
  }
 })
 shell(p,burn,0,-.006,-.126,.109,.141,.022,.01)
 shell(p,iron,0,-.006,-.138,.094,.134,.007,.008)
 shell(p,armor,0,-.006,-.143,.089,.129,.004,.007)
 shell(p,inner,0,-.006,-.146,.067,.119,.004,.005)
 for(let j=0;j<10;j++)box(p,j===0?gold:armor,0,.045-.011*j,-.151,.062,.005,.009).rotation.x=.43
 for(let j=0;j<18;j++){
  const a=.67*Math.sin(1.6*j)+.18,d=.18+.69*((j*.915)%1)
  grid(p,j%3?iron:burn,8,1,(s,t)=>dome(a+s*(.048+.09*Math.sin(j)),d+.037*s*Math.sin(j*9.1)+t*.004*(1-s),.00048))
 }
 batch(p)
}
function chest(p){
 loft(p,suit,[[-.048,.158,.117],[.115,.172,.125],[.247,.181,.128],[.385,.222,.135],[.498,.237,.125],[.556,.203,.105],[.61,.112,.089],[.642,.087,.08]],32,PI,0,.023)
 loft(p,wrap,[[.535,.144,.139],[.591,.129,.122],[.63,.109,.107],[.669,.097,.103]],28)
 // The breastplate wraps continuously from the sternum into the armpits.
 const hull=(u,y,z=0)=>{
  const a=u*1.33
  const width=.19+.065*smooth(y,.142,.424)-.034*smooth(y,.479,.59)
  const bulge=.159+.049*smooth(y,.122,.412)-.07*smooth(y,.457,.588)
  return [width*Math.sin(a),y,bulge*Math.cos(a)+z]
 }
 const top=u=>.536+.056*smooth(u,0,.576)-.051*smooth(u,.597,1)
 const ribs=(u,j)=>.364+.013*Math.cos(u*5.4)-.026*Math.sin(u*PI)+.037*u-j*.077
 pair(p,(g,k)=>{
  for(let j=0;j<4;j++){
   const panel=(u,t,d=0)=>hull(u,lerp(ribs(u,j),j?ribs(u,j-1):top(u),t),.009-j*.002+.009*Math.sin(t*PI)+d)
   grid(g,armor,36,14,(u,t)=>panel(u,t))
   grid(g,burn,36,2,(u,t)=>panel(u,t*.031,.002))
   grid(g,steel,36,2,(u,t)=>panel(u,.031+.009*t,.0011))
   grid(g,inner,36,2,(u,t)=>panel(u,0,-.02+.02*t))
   if(!j){
    grid(g,steel,36,2,(u,t)=>panel(u,.976+.022*t,.001))
    const seam=(s,t)=>panel(.73-.44*t+.008*s,t,.0018)
    grid(g,burn,2,20,seam)
    grid(g,inner,30,1,(u,t)=>panel(u,.531-.207*u+.006*t,.0014))
    grid(g,steel,30,1,(u,t)=>panel(u,.538-.207*u+.006*t,.0014))
    const bridge=group(g,.17,.563,.107);bridge.rotation.y=.56;bridge.rotation.x=-.63
    shell(bridge,iron,0,.012,.003,.106,.085,.016,.008)
    shell(bridge,armor,0,.012,.014,.091,.076,.012,.006)
   }
  }
  const back=group(g,0,0,-.158);back.rotation.y=-.32
  for(let j=0;j<4;j++)plate(back,armor,.005,.2+j*.078,0,.03,[0,-.009,.209,.017,.214,.091,.03,.095],.005)
  for(let i=0;i<4;i++)loft(g,armor,[[.083+.048*i,.184+.006*i,.143],[.128+.048*i,.195+.007*i,.153]],24,1.42,1.52)
 })
 // Off-white, hand-cut clan mark. All strokes lie on the curved plate.
 const sign=group(p,-.116,.49,.197);sign.rotation.y=-.342;sign.rotation.x=-.41
 for(let points of [
  [-.04,.017,-.022,.004,-.029,.023],[-.031,.034,-.018,.026,-.004,.012,-.01,.009],
  [-.014,.034,-.002,.038,-.007,.014,-.015,.014],[-.006,.007,.013,.039,.021,.041,.013,.026],
  [.002,.005,.018,.021,.031,.022,.025,.008,.02,.017,.013,.011],
  [.026,-.006,.036,.026,.04,.026,.034,.007],
  [-.006,-.002,.004,.009,.002,-.002,-.006,-.045,-.009,-.021],
  [-.015,-.018,-.01,-.009,-.014,-.04,-.017,-.045],
  [-.02,.008,-.015,.003,-.021,-.014]
 ])plate(sign,emblem,0,0,.001,.0004,points,0)
 for(const [w,z,m] of [[.035,.219,burn],[.032,.223,iron],[.027,.228,steel],[.022,.232,iron],[.015,.234,burn],[.011,.236,steel]]){
  const h=w*2.14
  plate(p,m,0,.459,z,.005,[-w*.56,h,w*.56,h,w,.76*h,w,-.49*h,.32*w,-h,-.32*w,-h,-w,-.49*h,-w,.76*h],.0017)
 }
 const knots=[[-.154,.053,.123],[-.112,.192,.158],[-.038,.297,.211],[.057,.408,.232],[.138,.522,.173],[.173,.59,.102],[.174,.611,.003],[.155,.583,-.114]]
 const belt=new T.CatmullRomCurve3(knots.map(v=>V(...v)))
 function stitch(u,t,d){
  const v=belt.getPoint(t),Tn=belt.getTangent(t)
  const width=V(.81,-.58,0).projectOnPlane(Tn).normalize()
  return v.addScaledVector(width,u).addScaledVector(width.cross(Tn),d)
 }
 for(let k of [-1,1]){
  grid(p,raw,9,52,(u,t)=>stitch((u-.5)*.068*k,t,k*.0065).toArray())
  const seam=k*.032
  pipe(p,raw,Array.from({length:24},(_,j)=>stitch(seam,j/23,0).toArray()),.0068)
  for(let j=0;j<40;j++){
   const t=.036+j*.016
   sweep(p,skin,[stitch(k*.027,t,.0072).toArray(),stitch(k*.027,t+.007,.0072).toArray()],[.00079,.00071],5)
  }
 }
 for(let t of [.297,.625]){
  const a=group(p);a.position.copy(stitch(0,t,.005))
  const up=belt.getTangent(t),right=V(.81,-.58,0).projectOnPlane(up).normalize()
  a.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,right.clone().cross(up)))
  for(let k of [-1,1]){
   shell(a,iron,0,k*.023,.006,.088,.009,.012,.002)
   shell(a,iron,k*.04,0,.006,.008,.046,.012,.002)
  }
  if(t<.4){
   shell(a,steel,0,0,.008,.085,.056,.018,.003)
   shell(a,raw,0,-.015,.02,.057,.024,.009)
  }else shell(a,iron,0,0,.007,.08,.007,.013)
  for(let j=0;j<3;j++)rivet(a,0,-.044-j*.015,.004,.0031)
 }
 batch(p)
}
function belt(p){
 loft(p,suit,[[-.131,.14,.109],[-.046,.195,.137],[.083,.178,.139]],32)
 loft(p,raw,[[-.01,.207,.165],[.082,.204,.164]],40)
 plate(p,armor,0,-.072,.128,.031,[-.092,.087,.092,.087,.054,-.092,-.054,-.092],.008)
 for(let j=0;j<10;j++){
  const a=j*2*PI/10,g=group(p,.203*Math.sin(a),.036,.166*Math.cos(a))
  g.rotation.y=a
  if(!j){
   plate(g,iron,0,0,.012,.016,[.018,.045,-.005,.045,-.04,.002,-.005,-.041,.018,-.041,-.019,.002],.002)
  }else{
   shell(g,raw,0,-.007,.025,.103,.124,.061,.013)
   plate(g,skin,0,.017,.058,.011,[-.048,.047,.048,.047,.042,-.023,.023,-.036,-.023,-.036,-.042,-.023],.004)
   shell(g,steel,0,-.017,.069,.013,.038,.008);rivet(g,0,-.025,.073,.004)
  }
 }
 batch(p)
}
function arm(a,b,k){
 loft(a,suit,[[-.36,.054,.06],[-.315,.07,.073],[-.23,.073,.079],[-.15,.076,.079],[-.04,.078,.08],[.048,.068,.064],[.081,.041,.039]],26,PI,0,.028)
 for(let j=0;j<3;j++)loft(a,wrap,[[-.295-.018*j,.072,.074],[-.283-.018*j,.075,.077],[-.274-.018*j,.068,.071]],28,PI,0,.028)
 // Distinct asymmetrical bells. Only the right one covers the biceps.
 const phase=k*PI*.5
 const sleeve=(s,t)=>{
  const v=(s-.5)*2*PI,r=.098-.012*t+.004*Math.cos(t*PI*2)
  return [r*Math.sin(v),-.232+.241*t-.009*Math.cos(v)*k,(r+.006)*Math.cos(v)]
 }
 grid(a,mail,64,16,sleeve)
 pipe(a,burn,Array.from({length:33},(_,i)=>sleeve(i/32,0)),.0041)
 const apron=k<0
 function bell(s,t,d=0){
  const v=(s-.5)*2,side=Math.abs(v)
  const foot=(apron?-.139:-.038)+.031*side*side
  const f=(t*PI*.493)
  const r=(apron?.13:.129)*Math.cos(f)+d+.006*(1-t)**7
  const angle=phase+v*(apron?1.28+.75*smooth(t,.27,.611):1.84)
  const y=foot+(.122-foot)*Math.sin(f)
  return [r*Math.sin(angle)+k*.012*t,y,(r+.008*(1-t))*Math.cos(angle)]
 }
 grid(a,armor,32,17,(s,t)=>bell(s,t))
 const cord=(fn,r,m,n=22)=>pipe(a,m,Array.from({length:n+1},(_,i)=>fn(i/n)),r)
 cord(s=>bell(s,0),.0063,iron)
 for(let s of [0,1]){
  cord(t=>bell(s,t),.007,iron)
  cord(t=>bell(s?.982:.018,t,.0004),.0021,burn)
 }
 if(apron){
  for(let i=0;i<2;i++)grid(a,paint,32,3,(s,t)=>bell(.13+s*.74,.115+i*.051+.023*t,.00164))
  cord(s=>bell(s,.266,.002),.0046,steel)
  grid(a,steel,32,3,(s,t)=>bell(s,.264+t*.025,.0036))
 }
 for(let j=0;j<42;j++){
  const start=.042+(j*.618034)% .82,y=.023+.68*((j*.21871)%1)**2
  grid(a,j%4?steel:burn,5,1,(s,t)=>bell(start+s*.065,y+.022*s*Math.sin(j*2.19)+.0038*t*(1.1-s),.0024))
 }
 soft(b,suit,0,0,0,.073,.075,.077)
 loft(b,suit,[[-.292,.045,.045],[-.226,.052,.055],[-.073,.075,.08],[.012,.069,.071]])
 // The gauntlet sweeps up to the outer elbow, with rolled metal edging.
 function cuff(s,t,d=0){
  const v=(s-.5)*PI*2,edge=Math.cos(v)
  const y=lerp(-.253-.017*Math.cos(v*2),-.065+.052*edge+.021*edge**4,t)
  const r=.061+.02*t+.01*t**4+.004*(1.-t)**6+d
  return [k*.005*t+r*Math.sin(v+phase),y,r*Math.cos(v+phase)]
 }
 grid(b,armor,44,12,(s,t)=>cuff(s,t))
 grid(b,burn,44,12,(s,t)=>cuff(1-s,t,-.003))
 const lip=(fn,r,m)=>pipe(b,m,Array.from({length:33},(_,i)=>fn(i/32)),r)
 for(let t of [0,1])lip(s=>cuff(s,t,.001),.0053,iron)
 for(let side of [-1,1])lip(t=>cuff(.5+side*(.169+.167*t*t),t,.001),.0028,steel)
 const s=group(b,.076*k,-.143,.001);s.rotation.y=k*PI/2;s.rotation.x=-.181*k
 shell(s,burn,0,-.004,.005,.065,.213,.023,.008)
 shell(s,steel,0,.039,.024,.045,.113,.015,.007)
 shell(s,iron,0,-.06,.024,.058,.069,.02,.007)
 shell(s,armor,0,-.056,.038,.036,.045,.009)
 for(let i=0;i<5;i++)box(s,i===1?blue:burn,0,.014+i*.013,.033,.036,.004,.002)
 plate(s,gold,0,-.128,.009,.013,[-.019,.031,.021,.031,.018,-.026,0,-.044,-.016,-.032])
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
 {
  const g=group(a);g.scale.x=k
  const skirt=(u,t)=>{
   const h=1-t,angle=-.103+u*2.164+h*.31,r=.132+h*.057
   return [r*Math.sin(angle),.064-(.316-.089*u)*h-.026*Math.sin(PI*u),(.152+.027*h)*Math.cos(angle)]
  }
  grid(g,raw,21,15,skirt)
  grid(g,burn,21,15,(u,t)=>{const [x,y,z]=skirt(1-u,t);return [.976*x,y,.975*z]})
  for(let x of [0,.08,.99])pipe(g,x===.08?skin:burn,Array.from({length:15},(_,j)=>skirt(x,j/14)),x===.08?.0027:.005)
  pipe(g,burn,Array.from({length:25},(_,j)=>skirt(j/24,0)),.006)
  grid(g,burn,16,6,(u,t)=>{
   const [x,y,z]=skirt(u,t*.42)
   return [x+.0012,y,z+.002]
  })

 }
 const thigh=group(a,0,-.081,-.014);thigh.rotation.y=k*.39;thigh.scale.y=.771
 plate(thigh,iron,0,-.252,.099,.02,[-.068,.108,-.023,.15,.064,.126,.089,.063,.071,-.089,.023,-.131,-.062,-.119],.006)
 plate(thigh,armor,0,-.251,.113,.011,[-.063,.098,-.022,.144,.058,.119,.081,.058,.064,-.081,.018,-.124,-.057,-.109],.004)
 const bag=group(a,.11*k,-.234,.003);bag.rotation.y=k*1.575;bag.scale.set(.88,.68,.66)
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
 const w=92,h=60,geo=new T.PlaneGeometry(1,1,w,h),pos=geo.attributes.position
 const cloth=mesh(p,geo,cloak,0,0,0);cloth.frustumCulled=false
 return (t,stride,motion)=>{
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const u=i/w-.5,v=j/h
   const wave=Math.sin(stride-v*3.63),eddy=Math.sin(4.5*t-v*6+u*2)
   const ripple=.60*Math.sin(26*u+1.6*v*wave+1.24*Math.sin(6*v+u*5+motion*wave))+.39*Math.sin(46*u+v*4.3+1.5*Math.sin(8*u))+.13*Math.sin(92*u+v*eddy)
   const hem=(.044*Math.sin(45*u)+.021*Math.sin(91*u)+.019*Math.cos(217*u)+.008*Math.sin(411*u))*v**9
   const x=.022+u*(.221+.616*v+.139*smooth(v,0,.4))+.077*v+.076*v*wave*motion+.022*Math.sin(v*7+u*3+t*2.3)*v
   const y=.561-.018*u-v*(1.139-.39*u+.041*Math.sin(20*u))+hem
   const z=-.194+.066*u*u-.024*smooth(v,0,.15)-.112*Math.sin(v*PI)-v*v*(.209+.227*motion)-(.004+.046*v)*ripple-.027*Math.sin(16*u-v*2)*smooth(v,0,.21)+(.014+.057*motion)*v*eddy
   pos.setXYZ(j*(w+1)+i,x,y,z)
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
}
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
export function hunter(){
 const root=group(),hips=group(root),trunk=group(hips),head=group(trunk,0,.748,.024)
 helmet(head);head.scale.setScalar(.976)
 const cuirass=group(trunk),waist=group(hips)
 chest(cuirass);belt(waist)
 const scarf=group(trunk)
 for(let j=0;j<3;j++)loft(scarf,wrap,[[.578+j*.016,.131,.121],[.595+j*.016,.127,.124],[.599+j*.016,.112,.115]],34,PI,0,.036)
 // The cloth is tucked under the collar and fastened to the backplate.
 for(let j=0;j<3;j++)grid(scarf,cloak,36,8,(s,t)=>{
  const a=PI+(s-.5)*2.69,r=.202-.024*j-.02*t+.014*Math.sin(t*PI)
  return [r*Math.sin(a),.521+.029*j+t*.047+.037*Math.sin(a)**2,r*Math.cos(a)-.028]
 })
 batch(scarf)
 const cape=mantle(trunk)
 const limbs=[]
 for(let k of [-1,1]){
  const upper=group(),lower=group(),hand=group()
  arm(upper,lower,k);glove(hand,k)
  trunk.add(upper);upper.position.set(.251*k,.493,.002)
  upper.add(lower);lower.position.y=-.327
  lower.add(hand);hand.position.y=-.289
  const femur=group(),shin=group(),foot=group()
  leg(femur,shin,foot,k);root.add(femur);femur.add(shin);shin.add(foot)
  shin.position.y=-.462;foot.position.y=-.447
  limbs.push({upper,lower,hand,femur,shin,foot,k})
 }
 ink(root,new Map([
  [armor,[0x33353e,.61]],[iron,[0xa6a6ae,.82]],[steel,[0x555a65,.6]],[edge,[0xd3d7db,.64]],
  [burn,[0x1d1f28,.31]],[black,[0x1d1e2b,.26]],[ivory,[0xbfa988,.19,1,3.4]],
  [mail,[0x74747b,.23,2]],[raw,[0x653f35,.12,3,3]],[skin,[0x85584b,.15,3,3]],
  [optic,[0x050a14,0,5]],[emblem,[0xe0e3dc,0,6,5]],[paint,[0x6def51,0,6,7]],
  [suit,[0x23202e,.04]],[wrap,[0x292333,.046]],[cloak,[0x301e26,.062,4]],[inner,[0x090c1c,.09]]
 ]))
 // Each foot stays on its world-space support point while the other swings.
 // Solve the two leg links in the sagittal plane, then level the sole.
 let action=null
 function pose(t,step=0,motion=0,look=0,display=false,poseTime=-1){
  const stride=step*PI,turn=Math.cos(stride)*motion,sway=Math.sin(stride)*motion
  const breath=Math.sin(t*2.29)
  const hipH=.956+.035*motion*Math.sin(stride)**2+.0018*breath
  hips.position.set(-.032*sway,hipH,0)
  hips.rotation.y=.092*turn
  trunk.rotation.set(.022+motion*.066+breath*.005,-.212*turn+.16*look,.031*sway)
  head.rotation.set(.035+.024*Math.sin(stride*2)*motion+.005*breath,-.48*look+.072*turn,.018*sway)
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
   upper.rotation.set(.068+.32*k*turn,.031*k,k*((display?.156:.146)+motion*.034),'ZXY')
   lower.rotation.set(-.215-.16*motion+.128*k*sway,0,-.053*k)
   hand.rotation.set(-.013+.098*k*sway,.18*k,.032*k)
  }
  if(display&&poseTime>=0){
   if(!action)action=readyStance(trunk)
   action.weapon.visible=true
   for(const l of limbs)l.hand.visible=false
   action.aim(limbs,head,t,smooth(poseTime,0,.69))
  }else if(action){
   action.weapon.visible=false
   for(const l of limbs)l.hand.visible=true
  }
 }
 pose(0)
 return {root,pose,soles:limbs.map(l=>l.foot)}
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
