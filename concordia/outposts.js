import * as T from './three.js'
import {group,mesh,tube,box,cut,glow,batch,PI,scratches} from './models.js?v=6'
const tau=PI*2
function seed(start){
 let i=start
 return ()=>{i=(Math.imul(i,1664525)+1013904223)>>>0;return i/4294967296}
}
const metal=(color,m=.56,r=.49)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,map:scratches,bumpMap:scratches,bumpScale:.001})
const ash=metal(0x5d6870),nickel=metal(0xbac2c2),rust=metal(0xb4522b),bronze=metal(0xbd8b52),dark=metal(0x232932),coal=metal(0x10151a)
const lamp=glow(0xffb061),ice=glow(0x98e5ff),red=glow(0xff401e),white=glow(0xfff2d1)
const V=(...a)=>new T.Vector3(...a)
function glowMap(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),r=ctx.createRadialGradient(64,64,0,64,64,64)
 for(let [k,v] of [[0,1],[.065,.89],[.17,.39],[.35,.13],[.62,.045],[1,0]])r.addColorStop(k,'rgba(255,255,255,'+v+')')
 ctx.fillStyle=r;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
const map=glowMap()
function flare(parent,pos,size,color,aspect=1){
 const s=new T.Sprite(new T.SpriteMaterial({map,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.89}))
 s.position.copy(pos);s.scale.set(size,size*aspect,1);parent.add(s);return s
}
function spoke(p,a){
 const s=group(p);s.rotation.y=a;return s
}
function radial(r,a,y){return V(r*Math.cos(a),y,-r*Math.sin(a))}
function torus(p,m,y,r,t,n=128){
 const o=mesh(p,new T.TorusGeometry(r,t,8,n),m,0,y,0);o.rotation.x=PI*.5;return o
}
function lathe(p,m,profile,n=128){
 const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n)
 mesh(p,geo,m,0,0,0)
}
// Three decks enclose a floodlit open arena. The traffic ring rotates
// independently of the rigid spoke assembly and the lower spindle.
export function crossroads(){
 const rng=seed(7702),root=group(),hub=group(root),outer=group(root),signals=[]
 const ring=group(outer)
 lathe(ring,ash,[[.709,-.086],[.784,-.108],[.85,-.08],[.886,-.042],[.886,.04],[.83,.076],[.731,.073],[.699,.032],[.699,-.043],[.709,-.086]])
 lathe(ring,dark,[[.886,-.035],[.899,-.028],[.899,.027],[.886,.036]])
 for(const y of [-.038,.036])torus(ring,nickel,y,.886,.006)
 for(const y of [-.056,.058])torus(ring,bronze,y,.715,.006)
 torus(ring,coal,.073,.803,.012)
 torus(ring,lamp,.077,.782,.003)
 for(let i=0;i<112;i++){
  const p=spoke(ring,tau*i/112)
  // Curtain wall, maintenance channels and discontinuous ribbons of windows
  box(p,i%7===0?rust:i%3?ash:nickel,.846,.052,0,.084,.026,.045)
  box(p,i%6?nickel:bronze,.756,.08,0,.041,.018,.039)
  for(let j=0;j<3;j++){
   if(rng()<.18)continue
   box(p,rng()<.12?ice:rng()<.63?lamp:white,.9,.016*(j-1),.004*rng(),.0025,.004,.009+.027*rng())
  }
  if(i%2===0)box(p,dark,.853,.077,0,.042,.029+rng()*.015,.009)
  if(i%7)continue
  const length=i%14?.17:.224
  box(p,dark,.85,.007,0,length,.199,.107)
  box(p,ash,.86,.083,0,length,.078,.092)
  box(p,i%14?bronze:rust,.875,.124,0,.1,.01,.08)
  box(p,nickel,.805,.143,0,.045,.055,.067)
  box(p,coal,.855+length*.5,-.005,0,.018,.095,.085)
  for(let k of [-1,1]){
   box(p,ice,.865+length*.5,.033*k-.006,0,.003,.006,.076)
   box(p,nickel,.866+length*.5,-.005,.051*k,.041,.127,.01)
   tube(p,ash,.839,.158,k*.027,.078+rng()*.065,.003,.006,'y',6)
  }
  if(i%14===0){
   const pos=radial(.981,i*tau/112,-.007)
   flare(outer,pos,.232,0x51baff);flare(outer,pos,.204,0x80e2ff,.12)
  }
 }
 batch(ring)
 const hull=group(hub)
 for(let j=0;j<8;j++){
  const a=tau*j/8,p=spoke(hull,a)
  box(p,dark,.518,-.031,0,.392,.094,.074)
  for(let k of [-1,1]){
   box(p,nickel,.51,.012,k*.042,.355,.017,.019)
   tube(p,rust,.516,-.074,k*.038,.41,.012,.012,'x',8)
   const beam=box(p,ash,.416,-.197,k*.024,.65,.04,.023)
   beam.rotation.z=.456
   for(let i=0;i<9;i++)box(p,i%4?lamp:white,.372+i*.036,-.023,.04*k,.019,.005,.007)
  }
  for(let i=0;i<7;i++)box(p,i===5?rust:ash,.382+i*.05,.013,0,.036,.018,.06)
  box(p,coal,.37,0,0,.088,.21,.121)
  box(p,nickel,.369,.089,0,.081,.093,.104)
  for(let k=0;k<4;k++)box(p,ice,.358+.011*k,.137,0,.005,.005,.083)
  flare(hub,radial(.36,a,.149),.252,0x66d8ff)
 }
 lathe(hull,ash,[[.058,-.457],[.102,-.339],[.177,-.297],[.211,-.19],[.338,-.128],[.37,.02],[.368,.089],[.321,.136],[.303,.135],[.23,.051],[.196,.034],[0,.034]])
 for(let [y,r,d,m] of [[.113,.342,.016,bronze],[.091,.366,.007,ash],[.05,.368,.004,ice],[.015,.373,.02,dark],[-.058,.37,.01,nickel],[-.08,.354,.004,lamp],[-.119,.344,.008,ash],[.136,.309,.006,lamp],[.037,.19,.005,lamp],[.036,.133,.003,rust],[.036,.066,.003,lamp]])torus(hull,m,y,r,d)
 for(let j=0;j<7;j++)torus(hull,j%2?coal:rust,.053+j*.011,.236+j*.011,.0079)
 for(let i=0;i<80;i++){
  const g=spoke(hull,tau*i/80)
  box(g,i%5?lamp:ice,.37,.072,0,.007,.011,.012+rng()*.01)
  box(g,i%3?nickel:rust,.369,-.033,0,.02,.044,.018)
  if(i%5===0){
   tube(g,dark,.326,.178,0,.154,.01,.022,'y',8)
   box(g,nickel,.33,.246,0,.036,.029,.048)
   box(g,white,.309,.25,0,.01,.022,.036)
   if(i%10===0)signals.push(flare(hub,radial(.313,tau*i/80,.253),.111,0xffb253))
  }
 }
 for(let i=0;i<15;i++){
  const r=.173-.0072*i+(i%3===0?.027:0)
  tube(hull,i%5?i%2?dark:ash:bronze,0,-.296-i*.027,0,.03,r,r*.95,'y',40)
  if(i%3===0)torus(hull,lamp,-.312-i*.027,r-.004,.0028,60)
 }
 for(let i=0;i<14;i++){
  const p=spoke(hull,i*tau/14),len=.114+.205*rng()
  tube(p,ash,.054,-.648-len/2,0,len,.007,.002,'y',6)
 }
 tube(hull,bronze,0,-.795,0,.365,.046,.009,'y')
 signals.push(flare(hub,V(0,-.984,0),.163,0xff4b1d))
 batch(hull)
 flare(hub,V(0,.062,0),.61,0xff7820)
 root.scale.setScalar(1.04)
 return {root,markers:[[hub,V(0,.057,0),'Арена'],[outer,V(.981,0,0),'Док 01'],[hub,V(0,-.77,0),'Маяк']],
 tick(t){outer.rotation.y=-t*.026;signals.forEach((o,i)=>o.material.opacity=.62+.31*Math.cos(t*2.8+i*.84))}}
}

// Fractures, craters and strata are functions of a 3D direction: shared
// vertices on different icosahedron faces meet at exactly the same height.
function relief(x,y,z){
 let r=.79+.06*Math.sin(x*3.9-y*2.7)*Math.cos(z*4.26-x*2)+.066*Math.sin(z*4+y*2.43)
 for(let i=0,f=4.5,a=.091;i<6;i++,f*=2.11,a*=.503){
  const vein=Math.sin((x+y*.43)*f+1.18)*Math.cos((z-x*.3)*f)*Math.sin((y+z*.26)*f-1.53)
  r+=a*(.32-Math.abs(vein))
 }
 for(const [u,v,w,R] of pits){
  const d=((x-u)**2+(y-v)**2+(z-w)**2)/(R*R)
  if(d<1.85)r+=R*(.079*Math.exp(-18*(d-.84)**2)-.288*Math.max(0,1-d)**1.73)
 }
 return r
}
const pits=[[.25,.41,.877,.307],[-.42,-.485,.766,.19],[-.817,.36,.45,.172],[.65,-.19,.735,.115],[.12,.9,-.43,.29],[.76,.47,-.45,.17],[-.29,-.78,-.559,.323],[-.46,.23,-.86,.15]]
const rockShader=`
 varying vec3 pt,ng;
 uniform sampler2D colour,detail;
 uniform mat3 rotation;
 uniform float scale;
 vec3 readTriplanar(sampler2D tex, vec3 v, vec3 w){
   return texture2D(tex,v.yz).rgb*w.x+texture2D(tex,v.zx).rgb*w.y+texture2D(tex,v.xy).rgb*w.z;
 }
 void main(){
   vec3 n=normalize(ng),w=pow(abs(n),vec3(5.));
   w/=w.x+w.y+w.z;
   vec3 p=pt*scale;
   vec3 rock=readTriplanar(colour,p,w);
   vec3 small=readTriplanar(colour,p*3.92,w);
   vec3 t1=texture2D(detail,p.yz).xyz*2.-1.;
   vec3 t2=texture2D(detail,p.zx).xyz*2.-1.;
   vec3 t3=texture2D(detail,p.xy).xyz*2.-1.;
   vec3 q=normalize(n+vec3(0.,t1.xy)*w.x+vec3(t2.y,0.,t2.x)*w.y+vec3(t3.xy,0.)*w.z);
   vec3 N=normalize(rotation*q);
   vec3 base=normalize(rotation*n);
   vec3 L=normalize(vec3(-.82,.69,.125));
   float day=max(0.,dot(N,L)*.79+.21*dot(base,L));
   float rim=pow(1.-max(0.,base.z),3.);
   float bone=dot(rock,vec3(.44,.45,.11));
   vec3 pigment=mix(rock,vec3(bone),.64);
   pigment*=.49+1.35*small.r;
   float cavity=smoothstep(.52,.927,length(pt*vec3(.93,1.31,1.05)));
   vec3 c=pigment*(day*vec3(1.35,1.1,.87)+vec3(.093,.133,.195)*(.53+.47*max(0.,N.y)))*(.46+.79*cavity);
   c+=.49*vec3(1.,.54,.189)*rim*day;
   c+=pow(max(0.,dot(N,normalize(vec3(.93,-.12,-.67)))),3.)*vec3(.21,.079,.028);
   c+=vec3(.08,.085,.091)*pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),18.);
   gl_FragColor=vec4(c,1.);
 }`
function stone(geo,colour,detail,scale){
 const s=new T.ShaderMaterial({
  uniforms:{colour:{value:colour},detail:{value:detail},rotation:{value:new T.Matrix3()},scale:{value:scale}},
  vertexShader:`varying vec3 pt,ng;
    void main(){pt=position;ng=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:rockShader
 })
 const a=new T.Mesh(geo,s)
 a.onBeforeRender=()=>s.uniforms.rotation.value.setFromMatrix4(a.matrixWorld).multiplyScalar(1/a.matrixWorld.getMaxScaleOnAxis())
 return a
}
// Shattered carrier. The keel is local X, its broken frames exposed at x=0.
function shipwreck(parent,rng){
 for(let k of [-1,1]){
  const ship=group(parent,.061*k,.431-.029*k,.646-.016*k)
  ship.rotation.set(-.32*k,.245*k,-.04+.214*k)
  const ribs=group(ship)
  ribs.scale.x=k
  const len=k===1?.72:.532
  for(let i=0;i<11;i++){
   const h=.145*(k<0?.87+.017*i:1-.065*i),x=.031+i*len/11
   box(ribs,i%2?coal:dark,x,0,0,len/10,h*.97,h*1.21)
   for(let side of [-1,1]){
    box(ribs,i===3?rust:ash,x,h*.49,side*h*.24,len/11.9,.023,h*.45)
    box(ribs,i%4===0?bronze:nickel,x,h*.39,h*.631*side,len/11.4,.018,.019).rotation.x=-.64*side
    box(ribs,i===3?rust:ash,x,-.025,h*.674*side,len/11.55,h*.32,.014)
    if(i%4!==0)box(ribs,dark,x,.012,h*.66*side,len/11.7,h*.156,.016)
    if(i===3||i===7)box(ribs,red,x,.014,h*.671*side,.012,.004,.012)
   }
   for(let n=0;n<4;n++){
    box(ribs,rng()<.3?nickel:dark,x+.036*(rng()-.5),.5*h+.012,(rng()-.5)*h,.011+rng()*.014,.014+.027*rng(),.009+.014*rng())
   }
  }
  for(let i=0;i<28;i++){
   const y=(rng()-.5)*.13,z=(rng()-.5)*.16
   box(ribs,i%3?ash:rust,-.013,y,z,.028+.045*rng(),.004+rng()*.009,.006).rotation.y=.63*(rng()-.5)
  }
  for(let side of [-1,1]){
   const fin=group(ribs);fin.scale.z=side
   const plate=cut(fin,ash,0,-.018,0,.017,[.013,.052,.08,.168,.137,.17,len-.066,.054,.25,.012],.002)
   plate.rotation.x=PI/2
   for(let j=0;j<8;j++){
    const x=.066+j*.045,z=.16-.011*j
    box(fin,j%3?nickel:rust,x,-.012,z,.035,.024,.008).rotation.y=.24
    if(j<5)box(fin,lamp,x,-.021,z+.005,.008,.003,.004)
    tube(fin,ash,x,.012,z-.042,.029,.011,.016,'y',8)
   }
  }
  for(let j=0;j<16;j++){
   const y=(rng()-.5)*.135,z=(rng()-.5)*.135
   box(ribs,j%4?rust:lamp,-.021,y,z,.008,.005,.008)
  }
  if(k<0){
   for(let j of [-1,1]){
    tube(ribs,ash,.52,-.011,j*.083,.21,.061,.048,'x',18)
    for(let u=0;u<4;u++)tube(ribs,u===3?nickel:dark,.568+u*.018,-.011,j*.083,.009,.063,.063,'x',18)
    tube(ribs,coal,.628,-.011,j*.083,.032,.048,.048,'x',18)
    tube(ribs,dark,.649,-.011,j*.083,.009,.033,.032,'x',18)
   }
   tube(ribs,ash,.38,.126,0,.144,.044,.099,'y',6)
   for(let j=0;j<4;j++)box(ribs,j===3?rust:dark,.38,.111+j*.019,0,.169-.015*j,.014,.108)
   for(let j=0;j<6;j++)box(ribs,ash,.295+j*.022,.227,.013,.012,.019,.129)
   box(ribs,dark,.374,.194,0,.14,.042,.19)
   box(ribs,ash,.374,.214,0,.134,.015,.187)
   for(let j=0;j<6;j++)box(ribs,j%3?bronze:lamp,.337+j*.016,.197,.096,.012,.005,.006)
   for(let i=0;i<5;i++)tube(ribs,ash,.38,.259,(i-2)*.033,.119*rng(),.002,.003,'y',6)
  }else{
   for(let i of [-1,1])tube(ribs,ash,.676,.01,i*.021,.191,.007,.013,'x',8)
  }
  batch(ship)
 }
}
export function graveyard(refresh){
 const root=group(),rocks=group(root),rng=seed(1712),debris=group(root)
 const load=path=>{
  const t=new T.TextureLoader().load(path,refresh)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
  return t
 }
 const colour=load('basalt.jpg'),detail=load('basalt-normal.jpg')
 const geo=new T.IcosahedronGeometry(1,69),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),r=relief(x,y,z)
  pos.setXYZ(i,r*(1.031*x+.045*y),r*.791*y,r*.932*z)
 }
 // Average adjoining face normals before projection. Do not interpolate
 // per-face coordinates at the icosahedron boundaries.
 const normals=geo.attributes.normal,avg=new Map(),keys=[]
 for(let i=0;i<pos.count;i++){
  const k=(Math.round(pos.getX(i)*1e5)*2e5+Math.round(pos.getY(i)*1e5))*2e5+Math.round(pos.getZ(i)*1e5)
  if(!avg.has(k))avg.set(k,V(0,0,0))
  keys.push(avg.get(k))
 }
 const a=V(),b=V(),c=V()
 for(let j=0;j<pos.count;j+=3){
  a.fromBufferAttribute(pos,j);b.fromBufferAttribute(pos,j+1);c.fromBufferAttribute(pos,j+2)
  b.sub(a).cross(c.sub(a))
  keys[j].add(b);keys[j+1].add(b);keys[j+2].add(b)
 }
 for(const n of avg.values())n.normalize()
 keys.forEach((n,i)=>normals.setXYZ(i,n.x,n.y,n.z))
 const body=stone(geo,colour,detail,1.39)
 rocks.add(body)
 const hull=group(root)
 shipwreck(hull,rng)
 const beacons=[flare(hull,V(-.046,.488,.709),.316,0xff6c12),flare(hull,V(.064,.402,.722),.21,0xff8222)]
 const chips=group(debris),scrap=group(debris)
 for(let i=0;i<89;i++){
  const a=i*2.3999632,d=.96+.151*rng()
  const part=new T.IcosahedronGeometry((.004+.083*rng()**4),i%3===1?2:1)
  const v=part.attributes.position
  for(let n=0;n<v.count;n++){
   const x=v.getX(n),y=v.getY(n),z=v.getZ(n)
   const r=.93+.155*Math.sin(x*91.4+1.47*i)*Math.sin(y*120.3)+.084*Math.cos(z*140.1-1.3*i)
   v.setXYZ(n,x*r,y*r,z*r)
  }
  part.computeVertexNormals()
  const o=mesh(chips,part,ash,d*Math.cos(a),.386*Math.sin(2*a)+.24*(rng()-.5),d*Math.sin(a))
  o.scale.set(.51+rng()*.65,.37+rng()*.58,1);o.rotation.set(a,i*.39,i)
 }
 const blocks=stone(batch(chips).children[0].geometry,colour,detail,4.72)
 chips.clear();debris.add(blocks)
 const dust=[]
 for(let j=0;j<1100;j++){
  const a=rng()*tau,r=.73+.462*rng(),x=r*Math.cos(a),z=r*Math.sin(a),y=.365*Math.sin(a*2)+(rng()-.5)*.302
  if(j<39)box(scrap,j%3?dark:bronze,x,y,z,.008,.004,.012+rng()*.067).rotation.set(j,j*.2,j*.4)
  dust.push(x,y,z)
 }
 batch(scrap)
 const sparks=new T.BufferGeometry()
 sparks.setAttribute('position',new T.Float32BufferAttribute(dust,3))
 debris.add(new T.Points(sparks,new T.PointsMaterial({size:.009,color:0xffbc78,opacity:.54,transparent:true,depthWrite:false})))
 // The concealed ship's navigation lamps show through the wreckage.
 const hideout=group(root,.199,-.064,.855)
 tube(hideout,dark,0,0,0,.219,.021,.049,'x',8)
 const delta=cut(hideout,ash,0,0,0,.018,[-.109,-.128,-.036,-.116,.101,-.031,.101,.031,-.036,.116,-.109,.128,-.063,0],.002)
 delta.rotation.x=PI/2
 box(hideout,ash,-.024,0,0,.103,.028,.176)
 tube(hideout,nickel,.068,.015,0,.133,.014,.033,'x',10)
 box(hideout,coal,.079,.038,0,.045,.014,.032)
 box(hideout,ice,.088,.045,0,.019,.003,.029)
 hideout.rotation.set(.31,-.48,.21)
 for(let i of [-1,1]){
  tube(hideout,ash,-.036,0,i*.075,.139,.017,.024)
  tube(hideout,ice,-.106,0,i*.075,.005,.014)
  flare(hideout,V(-.116,0,i*.075),.136,0x68aaff)
 }
 root.scale.setScalar(.991)
 return {root,markers:[[hull,V(-.42,.59,.55),'Дредноут'],[hideout,V(0,0,0),'Ледяной ветер'],[rocks,V(.62,-.149,.432),'Склеп дроидов']],
 tick(t){debris.rotation.y=t*.042;beacons.forEach((b,i)=>b.material.opacity=.49+.31*Math.cos(t*1.73+i)+.11*Math.sin(23*t))}}
}
