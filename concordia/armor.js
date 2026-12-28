import * as T from './three.js'
import {group,mesh,box,tube,cut,metal,scratches,hide,sweep,surface,steel,edge,black,dark,leather,grip,gold,blue,red,batch,glow,PI} from './models.js?v=6'
const V=(x,y,z)=>new T.Vector3(x,y,z)
import {armor,iron,burn,ivory,paint,optic,suit,cloak,wrap,raw,skin,prepare} from './finish.js?v=7'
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
function helmet(p){
 loft(p,burn,[[-.121,.062,.086],[-.117,.109,.099],[-.09,.124,.109],[.04,.13,.125],[.081,.125,.137]],52,1.72,PI)
 loft(p,inner,[[-.133,.094,.093],[-.099,.103,.099],[.07,.112,.112]],56)
 const dome=(a,b,d=0)=>[Math.sin(a)*(.132+d)*Math.cos(b),.068+(.147+d)*Math.sin(b),(.148+d)*Math.cos(a)*Math.cos(b)-.006]
 grid(p,armor,96,30,(s,t)=>dome((s-.5)*2*PI,t*PI/2))
 for(const [x0,x1,d,m] of [[-.019,.019,.002,iron],[-.016,.016,.004,burn],[-.013,.013,.005,armor],[-.019,-.016,.008,iron],[.016,.019,.008,iron]]){
  grid(p,m,4,84,(s,t)=>{
   let x=x0+(x1-x0)*s,f=Math.sqrt(1-(x/.132)**2)
   return [x,.068+(.147*f+d)*Math.sin(t*PI),(.148*f+d)*Math.cos(t*PI)-.006]
  })
 }
 // Turn down the sidewalls of both raised centre rails.
 for(const side of [-1,1])for(const edge of [1,-1]){
  const x=(edge===1?.019:.016)*side,f=Math.sqrt(1-(x/.132)**2)
  grid(p,burn,2,78,(u,t)=>{
   const h=.008*(edge*side>0?1-u:u)
   return [x,(.147*f+h)*Math.sin(t*PI)+.068,(.148*f+h)*Math.cos(t*PI)-.006]
  })
 }
 for(const [y,r,z,h,m] of [[.049,.134,.153,.021,burn],[.068,.134,.15,.005,iron],[.071,.133,.149,.004,armor],[.055,.136,.159,.004,iron],[.059,.136,.156,.007,armor]]){
  loft(p,m,[[y-.001,r-.002,z-.003],[y,r,z],[y+h,r,z],[y+h+.001,r-.002,z-.002]],96)
 }
 pair(p,(g,side)=>{
  const lower=s=>.011+.028*s**1.18,chin=s=>-.131+.052*s**1.6
  grid(g,optic,48,8,(s,t)=>[.134*Math.sin(1.49*s),lower(s)-.006+(.065-lower(s))*t,.157*Math.cos(1.49*s)-.002+.0007*Math.sin(t*PI)])
  grid(g,optic,12,16,(s,t)=>[s*(.018+.002*t),-.131+.155*t,.149+.006*t-.002*s*s])
  const face=(u,t,d=0)=>{
   const a=1.49*(.071+u*.929),y=chin(u)*(1-t)+lower(u)*t
   const trough=.026*Math.sin(PI*u)**1.25*Math.sin(PI*t**1.55)**.68
   const r=.135-.011*(1-t)+d-trough
   return [r*Math.sin(a)+.003*(1-u),y,(r+.023)*Math.cos(a)+.004+.007*t-.018*Math.sin(PI*u)*(1-t)]
  }
  grid(g,burn,48,18,(u,t)=>face(u,t))
  grid(g,burn,3,22,(s,t)=>{
   const [x,y,z]=face(0,t,.004)
   return [x-.0014*(1-s),y,z-.012*(1-s)]
  })
  const strip=(m,l,r,d,n=18)=>grid(g,m,12,n,(s,t)=>face(l(t)*(1-s)+r(t)*s,t,d))
  const ridge=t=>.091+.077*t+.658*t**6.4
  strip(armor,()=>0,ridge,.0036)
  strip(iron,t=>ridge(t)-.012,ridge,.0044,32)
  strip(iron,()=>0,()=>.012,.0046)
  strip(armor,t=>.24+.56*t**1.95,()=>1,.001)
  strip(iron,t=>.24+.56*t**1.95,t=>.247+.56*t**1.95,.0019)
  grid(g,iron,48,2,(u,t)=>face(u,1-.016*(1-t),.0046))
  grid(g,iron,48,2,(u,t)=>face(u,.021*t,.0025))
  for(let j=0;j<3;j++){
   const u=.829+.056*j
   grid(g,inner,2,16,(s,t)=>face(u+s*.014,.16+.46*t,.002))
  }
  const ear=group(g,.124,.007,-.01);ear.rotation.y=PI/2
  shell(ear,burn,0,-.012,.006,.08,.19,.014,.009)
  shell(ear,iron,0,-.014,.014,.064,.181,.009,.009)
  shell(ear,armor,0,-.02,.02,.061,.166,.006,.005)
  for(let i=0;i<6;i++)box(ear,black,0,-.058-i*.006,.024,.043,.003,.002)
  for(let [d,r,m] of [[.022,.044,burn],[.027,.041,iron],[.03,.038,armor],[.034,.033,burn],[.037,.03,iron]])tube(ear,m,0,.028,d,.007,r,r,'z',40)
  for(let i=0;i<6;i++)rivet(ear,Math.cos(i*PI/3)*.035,.028+Math.sin(i*PI/3)*.035,.032,.0028)
  const path=new T.CatmullRomCurve3([[.157,.038,-.021],[.186,.009,.018],[.197,-.044,.087],[.176,-.079,.142],[.13,-.087,.18],[.086,-.069,.193],[.062,-.035+side*.003,.186]].map(a=>V(...a)))
  const basis=path.computeFrenetFrames(152,false),centers=path.getSpacedPoints(152)
  grid(g,ivory,32,152,(s,v,i,j)=>{
   const a=2*PI*s,ring=2*PI*(v*32-v*v*4+.17*Math.sin(a+v*13)+.05*Math.sin(5*a))
   const r=.0298*(1-v**1.86)**.86*(1+.048*Math.cos(ring)+.021*Math.sin(11*a+2*v+side)+.017*Math.cos(4*ring+.8*side))
   return centers[j].clone().addScaledVector(basis.normals[j],r*Math.cos(a)).addScaledVector(basis.binormals[j],r*Math.sin(a)).toArray()
  })
  const spur=[[.066,.174,.041],[.091,.18,.054],[.117,.195,.061],[.134,.224,.058],[.138,.241,.051]]
  sweep(g,burn,spur,[.03,.024,.017,.008,0],24,1,4)
  sweep(g,armor,spur.slice(0,2),[.031,.027,.0248],24)
  for(let j=0;j<3;j++){
   const a=1.9+.097*j
   pipe(g,burn,[dome(a,.05,.001),dome(a,.32,.001),dome(a,.67,.001)],.0017)
  }
  pipe(g,iron,[dome(.98,.01,.0003),dome(.98,.36,.0004),dome(.98,.72,.0004),dome(.98,1.08,.0004),dome(.98,1.37,.0004)],.00089)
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
 for(let k of [-1,1])for(let j of [0,1])tube(p,iron,.038*k,.044-j*.101,-.147,.004,.003,.003,'z',6)
 // Interrupted scratches cut across the brow band, with brighter exposed metal
 // along the outer lip than in the recess above the visor.
 for(let j=0;j<83;j++){
  const a=-1.45+2.9*((j*.61803)%1),b=.007+.026*((j*.32322)%1)
  grid(p,j%5?iron:burn,5,1,(s,t)=>{
   const angle=a+s*b
   return [.13645*Math.sin(angle),.056+.0013*(j%5)+.001*Math.sin(j)*s+.00084*t*(1.13-s),.1567*Math.cos(angle)]
  })
 }
 for(let j=0;j<12;j++){
  const a=.44*Math.sin(1.6*j)+.18,d=.26+.59*((j*.915)%1)
  grid(p,j%3?iron:burn,8,1,(s,t)=>dome(a+s*(.048+.09*Math.sin(j)),d+.037*s*Math.sin(j*9.1)+t*.004*(1-s),.00027))
 }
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
   plate(chest,iron,.102,.452,.061,.001,[-.051,.032,-.017,.018,.016,.034,.043,.019,.018,.024,-.007,.002,-.018,.008],.0002)
   for(let j=0;j<4;j++)plate(chest,edge,.081+j*.014,.46,.059,.001,[-.003,.016,.008,.02,.004,-.01,.003,-.035,.001,-.012],.0005).rotation.z=j%2?.39:-.33
  }
  const back=group(g,0,0,-.158);back.rotation.y=-.32
  for(let j=0;j<4;j++)plate(back,armor,.005,.202+j*.078,.0,.034,[0,-.009,.209,.017,.214,.091,.03,.095],.007)
 })
 for(let [w,z,m] of [[.042,.215,iron],[.034,.221,edge],[.029,.224,inner],[.018,.227,steel],[.012,.23,black]]){
  const h=w*1.74
  plate(p,m,0,.437,z,.008,[-w*.56,h,w*.56,h,w,.62*h,w,-.51*h,.4*w,-h,-.4*w,-h,-w,-.51*h,-w,.62*h],.001)
 }
 // Weathered bandolier and buckles.
 // Curved leather sling with rolled edges, running stitch and two buckles
 const knots=[[-.17,.098,.097],[-.127,.182,.156],[-.034,.29,.215],[.048,.394,.232],[.126,.512,.18],[.169,.582,.104],[.17,.61,.012],[.15,.586,-.113]]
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
  for(let j=0;j<56;j++){
   const t=.036+j*.012
   pipe(p,skin,[stitch(k*.027,t,.0069).toArray(),stitch(k*.027,t+.007,.0069).toArray()],.00079)
  }
 }
 for(let t of [.241,.613]){
  const a=group(p);a.position.copy(stitch(0,t,.005))
  const up=belt.getTangent(t),right=V(.81,-.58,0).projectOnPlane(up).normalize()
  a.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,right.clone().cross(up)))
  for(let k of [-1,1]){
   shell(a,iron,0,k*.023,.006,.088,.009,.012,.002)
   shell(a,iron,k*.04,0,.006,.008,.046,.012,.002)
  }
  shell(a,burn,0,0,.007,.08,.007,.013)
  for(let j=0;j<3;j++)rivet(a,0,-.044-j*.015,.004,.0031)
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
 // Bias-cut quilting on both sleeves
 grid(a,suit,96,38,(u,t)=>{
  const v=PI*2*u,y=-.321+t*.21,r=.074+.025*t+.0034*Math.abs(Math.sin(10*v+13*t)*Math.sin(10*v-13*t))
  return [r*Math.sin(v),y,(r+.007)*Math.cos(v)]
 })
 for(let j=0;j<3;j++)tube(a,burn,0,-.322+j*.01,0,.007,.081,.081,'y',32)
 const phase=k*1.53
 loft(a,iron,[[-.147,.131,.138],[-.137,.134,.141],[-.012,.116,.128],[.074,.084,.094],[.107,.039,.043],[.109,.004,.006]],40,1.99,phase)
 loft(a,armor,[[-.137,.136,.145],[-.054,.129,.137],[.036,.115,.121],[.087,.074,.082],[.105,.034,.04]],40,1.99,phase)
 loft(a,iron,[[-.001,.126,.137],[.007,.126,.136],[.065,.102,.115],[.106,.056,.069],[.112,.01,.015]],36,1.56,phase)
 loft(a,armor,[[.009,.129,.139],[.061,.113,.122],[.102,.074,.08],[.116,.036,.042],[.117,0,0]],36,1.52,phase)
 // Curved painted stripes hug the right pauldron.
 if(k<0)for(let j=0;j<2;j++)grid(a,paint,56,5,(s,t)=>{
  let v=phase+(s-.5)*2.68,y=-.096+j*.024+.012*t
  let u=(y+.137)/.083
  return [(.1369-.007*u)*Math.sin(v),y,(.146-.008*u)*Math.cos(v)]
 })
 for(let [y,r,d,mat] of [[-.142,.135,.144,iron],[-.133,.136,.145,burn],[.001,.127,.136,iron],[.01,.129,.14,burn]]){
  const seq=Array.from({length:28},(_,i)=>{const a=phase+(i/27-.5)*(y<0?3.94:3.05);return [r*Math.sin(a),y,d*Math.cos(a)]})
  pipe(a,mat,seq,.0034)
 }
 for(let side of [-1,1]){
  const v=phase+side*1.58,trim=group(a,.132*Math.sin(v),-.071,.141*Math.cos(v));trim.rotation.y=v
  for(let i of [-1,1])rivet(trim,0,i*.041,.002,.0042)
 }
 for(let j=0;j<76;j++){
  const r=(j*.618034)%1,d=(j*.43032)%1
  const v=phase+(r-.5)*3.24,y=-.134+.082*d*d
  grid(a,j%4?iron:burn,5,1,(s,t)=>{
   const h=y+.007*s*Math.sin(j*2.19)+.0011*t*(1.1-s)
   const q=(h+.137)/.083,angle=v+(.082+.056*Math.sin(4*j))*s
   return [(.1372-.007*q)*Math.sin(angle),h,(.14631-.008*q)*Math.cos(angle)]
  })
 }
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
 const w=92,h=60,geo=new T.PlaneGeometry(1,1,w,h),pos=geo.attributes.position
 const cloth=mesh(p,geo,cloak,0,0,0);cloth.frustumCulled=false
 return (t,stride,motion)=>{
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const u=i/w-.5,v=j/h
   const wave=Math.sin(stride-v*3.63),eddy=Math.sin(4.5*t-v*6+u*2)
   const ripple=.60*Math.sin(26*u+1.6*v*wave+1.24*Math.sin(6*v+u*5+motion*wave))+.39*Math.sin(46*u+v*4.3+1.5*Math.sin(8*u))+.13*Math.sin(92*u+v*eddy)
   const hem=(.044*Math.sin(45*u)+.021*Math.sin(91*u)+.019*Math.cos(217*u)+.008*Math.sin(411*u))*v**9
   const x=.061+u*(.394+.436*v)+.077*v+.076*v*wave*motion+.022*Math.sin(v*7+u*3+t*2.3)*v
   const y=.601-.031*u-v*(1.139-.39*u+.041*Math.sin(20*u))+hem
   const z=-.185-.115*Math.sin(v*PI)-v*v*(.209+.227*motion)-(.011+.039*v)*ripple-.027*Math.sin(16*u-v*2)+(.014+.057*motion)*v*eddy
   pos.setXYZ(j*(w+1)+i,x,y,z)
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
}
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
export function hunter(){
 const root=group(),hips=group(root),trunk=group(hips),head=group(trunk,0,.741,.029)
 helmet(head);head.scale.setScalar(.986)
 const cuirass=group(trunk),waist=group(hips)
 chest(cuirass);belt(waist)
 const scarf=group(trunk)
 // Loosely wrapped neck guard with overlapping hems
 for(let j=0;j<6;j++){
  grid(scarf,j<3?cloak:wrap,88,14,(u,t)=>{
   const a=2*PI*u,r=.196-j*.014+.013*Math.sin(PI*t)+.006*Math.cos(9*a+j*.63)+.002*Math.sin(15*a+2*t)
   const y=.548+.016*j+.041*t+.014*Math.sin(a*3+j*.43)-.043*Math.cos(a-.4)+.006*Math.sin(6*a+2*t+.5*j)+.028*Math.max(0,Math.cos(a))
   return [r*1.096*Math.sin(a),y,r*Math.cos(a)-.024-.038*Math.max(0,Math.cos(a))]
  })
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
 prepare(root)
 // Each foot stays on its world-space support point while the other swings.
 // Solve the two leg links in the sagittal plane, then level the sole.
 function pose(t,step=0,motion=0,look=0,display=false){
  const stride=step*PI,turn=Math.cos(stride)*motion,sway=Math.sin(stride)*motion
  const breath=Math.sin(t*2.29)
  const hipH=.956+.035*motion*Math.sin(stride)**2+.0018*breath
  hips.position.set(-.032*sway,hipH,0)
  hips.rotation.y=.092*turn
  trunk.rotation.set(.022+motion*.066+breath*.005,-.212*turn+.16*look,.031*sway)
  head.rotation.set(-.043+.024*Math.sin(stride*2)*motion+.005*breath,-.48*look+.072*turn,.018*sway)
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
   upper.rotation.set(.068+.32*k*turn,.031*k,k*((display?.196:.146)+motion*.034),'ZXY')
   lower.rotation.set(-.228-.144*motion+.128*k*sway,0,-.053*k)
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
