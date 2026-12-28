import * as T from './three.js'
import {group,mesh,box,cut,tube,glow,batch} from './models.js?v=6'

const tau=Math.PI*2
const v=(...p)=>new T.Vector3(...p)
function turn(p,angle){
 const o=group(p)
 o.rotation.y=angle
 return o
}
function around(angle,r,y){return v(r*Math.sin(angle),y,r*Math.cos(angle))}

// A hollow surface of revolution. Adjacent profile segments have crisp
// normals, including the underside and the inward-facing walls of the shaft.
function shell(p,m,profile,start=0,arc=tau,steps=72){
 const pos=[],uv=[],idx=[]
 for(let i=1;i<profile.length;i++){
  const a=profile[i-1],b=profile[i]
  for(let j=0;j<=steps;j++){
   const t=start+arc*j/steps, x=Math.sin(t),z=Math.cos(t),k=pos.length/3
   for(const [r,y] of [a,b]){pos.push(r*x,y,r*z);uv.push(j/steps,y+r)}
   if(j)idx.push(k-2,k,k+1,k-2,k+1,k-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return mesh(p,g,m,0,0,0)
}
function belt(p,m,y,r,w,h,angle=0,length=tau,n=72){
 const t=y+h*.5,b=y-h*.5,d=r-w
 return shell(p,m,[[d,b],[r,b],[r,t],[d,t],[d,b]],angle,length,n)
}

function panels(rng){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#787675';ctx.fillRect(0,0,1024,1024)
 for(let y=0;y<1024;y+=64){
  for(let x=0;x<1024;){
   const w=(rng()<.5?64:rng()<.7?128:192),tone=184+Math.floor(65*rng())
   ctx.fillStyle='rgb('+tone+','+tone+','+tone+')';ctx.fillRect(x+1,y+1,w-2,62)
   ctx.fillStyle='#ffffffa8';ctx.fillRect(x+2,y+1,w-4,2)
   if(rng()<.39){
    ctx.fillStyle='#14171980'
    for(let i=0;i<6;i++)ctx.fillRect(x+7,y+8+i*5,24,3)
   }
   ctx.fillStyle='#3737378f'
   for(let i of [x+5,x+w-7])for(let j of [y+5,y+56])ctx.fillRect(i,j,2,2)
   x+=w
  }
 }
 for(let i=0;i<17000;i++){
  const x=1024*rng(),y=1024*rng()
  ctx.fillStyle=i%3?'#171b221a':'#ffffff60'
  ctx.fillRect(x,y,1+rng()*1.5,rng()**4*38+1)
 }
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=2
 return map
}
function haloMap(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [t,a] of [[0,1],[.06,.87],[.175,.38],[.38,.115],[.69,.03],[1,0]])gr.addColorStop(t,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}

// Paint the key, blue edge light and reflected shaft glow at vertices.
// The fragment pass only reads the panel pattern, including on mobile.
function plate(map,color,roughness,metalness){
 return new T.ShaderMaterial({
  uniforms:{atlas:{value:map},albedo:{value:new T.Color(color)},roughness:{value:roughness},metal:{value:metalness}},
  vertexShader:`
    uniform vec3 albedo;
    uniform float metal,roughness;
    varying vec2 tile;
    varying vec3 pigment,shine;
    void main(){
     vec4 pos=modelViewMatrix*vec4(position,1.);
     vec3 N=normalize(normalMatrix*normal);
     vec3 V=normalize(-pos.xyz);
     vec3 key=normalize(vec3(-.83,1.,.78));
     vec3 edge=normalize(vec3(.88,.28,-.96));
     float facing=max(0.,dot(N,V));
     float rim=pow(1.-facing,3.);
     float k=dot(N,key),e=max(0.,dot(N,edge));
     float lit=smoothstep(-.09,.62,k)*.32+.62*max(0.,k);
     vec3 light=vec3(.134,.188,.264)*(.79+.28*N.y)
        +vec3(1.14,.87,.62)*lit+vec3(.18,.54,.69)*e*e;
     float inner=(1.-smoothstep(.39,.575,length(position.xz)))*(1.-step(.32,length(modelMatrix[3].xyz)));
     float deck=smoothstep(-.38,.25,position.y);
     float low=1.-smoothstep(-.21,.045,position.y);
     float cavity=smoothstep(.36,.74,length(position.xz));
     float ao=(1.-.52*inner*(1.-deck))*(1.-.39*low*(1.-cavity));
     pigment=albedo*light*ao;
     float spec=pow(max(0.,dot(N,normalize(key+V))),mix(84.,9.,roughness));
     float ice=pow(max(0.,dot(N,normalize(edge+V))),30.);
     shine=(vec3(1.,.76,.51)*spec*.4+vec3(.31,.95,1.)*ice
        +vec3(.213,.49,.68)*e*rim*(.48+dot(albedo,vec3(.46))))
        *metal*ao+vec3(.007,.16,.151)*inner*deck*(.56+.42*normal.y);
     tile=uv;
     gl_Position=projectionMatrix*pos;
    }`,
  fragmentShader:`
    varying vec3 pigment,shine;
    varying vec2 tile;
    uniform sampler2D atlas;
    void main(){
     vec3 plate=texture2D(atlas,tile).rgb;
     gl_FragColor=vec4(pigment*plate+shine*(plate*.77+.23),1.);
     #include <colorspace_fragment>
    }`
 })
}

export function deepWell(){
 let seed=7393
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const root=group(),frame=group(root),apron=group(root),map=panels(rng),glint=haloMap()
 const metal=(color,roughness=.49,metalness=.45)=>plate(map,color,roughness,metalness)
 const bone=metal(0xe2d9be),slate=metal(0x67767f),rust=metal(0xd35829),iron=metal(0x364653)
 const copper=metal(0xc08650,.35,.56),deep=metal(0x13202c),shadow=metal(0x091019,.85,.1)
 const amber=glow(0xffad50),pearl=glow(0xfff6d3),mint=glow(0x89ffed),red=glow(0xff481c),glass=glow(0x287a84)
 const signals=[]
 function bloom(parent,pos,diameter,color,h=1,alpha=.91){
  const light=new T.Sprite(new T.SpriteMaterial({map:glint,color,opacity:alpha,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
  light.scale.set(diameter,diameter*h,1);light.position.copy(pos);parent.add(light)
  return light
 }
 function beacon(pos,d=.137){
  signals.push(bloom(root,pos,d,0xff370d))
  box(frame,red,pos.x,pos.y,pos.z,.013,.012,.013)
 }
 // Use a constant texel scale across curved armour and machined plates.
 function bake(p){
  batch(p)
  for(const o of p.children){
   if(!o.material.isShaderMaterial)continue
   const {position:a,uv,normal:n}=o.geometry.attributes
   for(let i=0;i<a.count;i+=3){
    const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i))
    for(let j=i;j<i+3;j++){
     const u=(x>z?a.getZ(j):a.getX(j)),w=y>Math.max(x,z)?(x>z?a.getX(j):a.getZ(j)):a.getY(j)
     uv.setXY(j,u/.66,w/.66)
    }
   }
  }
 }
 const pipe=(p,m,x,y,z,len,r,axis='y')=>tube(p,m,x,y,z,len,r,r,axis,8)
 const pod=(p,m,y,len,r,t=r,n=24)=>tube(p,m,0,y,0,len,r,t,'y',n)
 function mast(p,x,y,z,len){
  pipe(p,iron,x,y+len*.14,z,len*.29,.014)
  pipe(p,bone,x,y+len*.42,z,len*.34,.008)
  pipe(p,copper,x,y+len*.785,z,len*.43,.0035)
  box(p,red,x,y+len,z,.009,.009,.009)
 }
 // The central bore goes all the way down into the lift machinery.
 shell(frame,iron,[[.166,-.762],[.275,-.593],[.327,-.314],[.56,-.125],[.642,.019],[.66,.283],[.58,.324],[.471,.324]])
 shell(frame,shadow,[[.471,.324],[.46,.24],[.384,.085],[.32,-.092],[.243,-.16],[.191,-.28],[.182,-.41],[0,-.41]])
 for(let j=0;j<10;j++){
  const y=.305-j*.063,r=[.47,.46,.43,.396,.379,.353,.33,.279,.233,.21][j]
  belt(frame,j%2?slate:iron,y,r,.036,.02)
  belt(frame,j===0||j===2||j===4?mint:glass,y-.012,r-.008,.028,.0065)
  if(j>2)belt(frame,glass,y-.023,r-.02,.016,.005)
 }
 for(let i=0;i<52;i++){
  const a=i*tau/52,s=turn(frame,a)
  box(s,i%4?iron:slate,0,.212,.416,.022,.225,.027).rotation.x=.393
  if(!(i%4)){
   box(s,mint,0,.225,.403,.01,.099,.005).rotation.x=.393
   bloom(root,around(a,.387,.201),.266,0x27ffe5,1,.65)
  }
 }
 bloom(root,v(0,.068,0),.96,0x03cbbf,1,.28)
 for(let j=0;j<36;j++){
  const a=tau*j/36,s=turn(frame,a)
  box(s,j%3?iron:slate,0,.014,.337,.016,.173,.019).rotation.x=.36
  box(s,j%3?glass:mint,0,-.024,.311,.008,.069,.012).rotation.x=.36
  if(j%3===0)belt(frame,mint,-.124,.274,.032,.007,a,.109,3)
 }
 // Segmented crown, luminous clerestory and inset cargo galleries.
 belt(frame,deep,.17,.708,.073,.216)
 belt(frame,iron,.294,.737,.235,.055)
 belt(frame,slate,.254,.728,.067,.021)
 belt(frame,copper,.228,.708,.017,.009)
 belt(frame,bone,.082,.719,.084,.026)
 belt(frame,deep,.026,.701,.1,.099)
 belt(frame,slate,-.023,.713,.144,.035)
 belt(frame,iron,-.075,.648,.108,.093)
 belt(frame,rust,-.116,.615,.116,.022)
 belt(frame,bone,.322,.503,.041,.027)
 for(let i=0;i<36;i++){
  const a=i*tau/36,s=turn(frame,a)
  const cap=i%9===3||i%9===4?rust:i%6===2?slate:bone
  shell(frame,cap,[[.691,.238],[.752,.26],[.752,.319],[.694,.353],[.537,.353],[.51,.327],[.509,.301]],a-.084,.168,4)
  box(s,iron,0,.354,.62,.062,.008,.08)
  for(let j=0;j<5;j++)box(s,j===0?copper:slate,0,.36,.587+j*.016,.058,.007,.008)
  if(i%3===1){
   for(const k of [-1,1])box(s,amber,k*.039,.355,.557,.011,.006,.036)
  }
  box(s,slate,.058,.172,.708,.013,.132,.026)
  box(s,i%3?slate:rust,0,.025,.702,.106,.051,.029)
  for(let j=0;j<5;j++)box(s,deep,(j-2)*.017,.026,.719,.008,.035,.006)
  if(i%3!==0)continue
  for(const k of [-1,1]){
   const q=turn(frame,a+k*.049)
   box(q,iron,0,.146,.711,.028,.275,.046)
   box(q,cap,0,.198,.743,.021,.172,.03)
   box(q,slate,0,.049,.733,.035,.078,.06)
  }
  box(s,deep,0,.124,.739,.048,.115,.067)
  box(s,amber,0,.147,.774,.024,.01,.004)
  if(i%9===0)beacon(around(a,.743,.319))
 }
 for(let i=0;i<216;i++){
  const s=turn(frame,i*tau/216)
  for(let l=0;l<3;l++){
   if(rng()<.27)continue
   box(s,rng()<.19?mint:rng()<.55?pearl:amber,0,.13+.031*l,.71,.008+.01*rng(),.006,.005)
  }
 }
 // Lower decks converge on the power spindle. Each rib carries two
 // coolant lines, with a tank and a service hatch in the space between.
 for(let i=0;i<12;i++){
  const a=i*tau/12,p=turn(frame,a)
  const sill=cut(p,i%3?slate:bone,0,0,0,.093,[.275,-.564,.353,-.562,.402,-.274,.66,-.148,.723,-.018,.49,.029,.337,-.161],.004)
  sill.rotation.y=-Math.PI/2
  box(p,i%3?iron:rust,0,-.155,.537,.11,.322,.05).rotation.x=1.073
  for(let k of [-1,1]){
   pipe(p,i%2?slate:copper,k*.061,-.17,.51,.411,.012).rotation.x=1.036
   pipe(p,slate,k*.061,-.399,.341,.271,.013).rotation.x=.121
  }
  for(let j=0;j<7;j++)box(p,j===2?amber:deep,0,-.294-j*.034,.407-j*.006,.064,.013,.012)
  const c=turn(frame,a+tau/24)
  const tank=group(c,0,-.358,.329)
  pod(tank,i%2?rust:slate,0,.353,.072,.069,12)
  pod(tank,iron,-.199,.051,.067,.032,12)
  for(let j of [-1,1])pod(tank,j<0?bone:iron,.129*j,.029,.076)
  for(let j=0;j<3;j++)box(c,amber,(j-1)*.034,-.089,.649,.021,.009,.008)
  if(i%3!==0)continue
  const fin=cut(p,iron,0,0,0,.116,[.337,-.615,.415,-.615,.582,-.278,.734,-.124,.716,.069,.366,-.188],.002)
  fin.rotation.y=-Math.PI/2
  for(let k of [-1,1])box(p,slate,k*.054,-.409,.518,.019,.465,.033).rotation.x=.47
  for(let j=0;j<10;j++)box(p,j%4?deep:rust,0,-.239-j*.035,.612-j*.018,.105,.016,.035)
 }
 for(let j=0;j<10;j++){
  const y=-.54-j*.035,r=.328-.018*j
  pod(frame,j%2?deep:slate,y,.037,r,r-.019,48)
  if(!(j%3))belt(frame,j===0?amber:mint,y,r+.004,.024,.006)
 }
 for(let j=0;j<18;j++){
  const p=turn(frame,j*tau/18),len=.053+rng()*.167
  pipe(p,j%3?slate:bone,0,-.843-len*.5,.149,len,.0055)
  box(p,j%4?deep:amber,0,-.842-len,.149,.012,.022,.015)
 }
 pod(frame,slate,-.895,.135,.145,.052)
 pod(frame,rust,-.967,.045,.047)
 pod(frame,iron,-1.017,.097,.027,.014)
 beacon(v(0,-1.074,0),.203)

 // The infirmary sits in a pale cantilevered tower at the rear.
 const wardAngle=-2.42,ward=turn(frame,wardAngle)
 const b=group(ward,0,0,.605)
 pod(b,iron,.4,.571,.088,.17,8)
 for(let k of [-1,1]){
  box(b,bone,k*.124,.402,.008,.047,.416,.169).rotation.z=.117*k
  pipe(b,rust,k*.125,.382,.093,.364,.018)
 }
 for(let j=0;j<4;j++){
  const y=.469+j*.063,r=.156-.005*j
  pod(b,deep,y,.052,r,r,12)
  pod(b,j===1?rust:bone,y+.023,.025,r+.001,r+.011,12)
  for(let k=0;k<24;k++){
   const q=turn(b,k*tau/24)
   box(q,k%5===1?amber:j%2?mint:pearl,0,y-.009,r-.002,.026,.009,.005)
  }
 }
 pod(b,bone,.732,.077,.115,.151,12)
 pod(b,slate,.777,.023,.106,.106,12)
 pod(b,rust,.76,.012,.128,.134,12)
 pod(b,iron,.794,.02,.084,.093,12)
 for(let i=0;i<12;i++){
  if(i===0||i===6)continue
  const f=turn(b,tau*i/12)
  box(f,slate,0,.616,.16,.012,.177,.013)
  if(i%3===0)box(f,amber,0,.781,.102,.019,.009,.005)
 }
 for(let k of [-1,1]){
  box(b,rust,0,.581,k*.151,.118,.135,.019)
  box(b,pearl,0,.583,k*.162,.066,.019,.006)
  box(b,pearl,0,.583,k*.162,.02,.066,.006)
 }
 mast(b,.041,.782,.009,.202);mast(b,-.036,.782,.029,.111)
 mast(b,-.013,.782,-.04,.159)
 beacon(v(.041,.984,.614).applyAxisAngle(v(0,1,0),wardAngle),.125)
 // Sloping external cargo shafts. The nearest carriage actually travels
 // between two stops with a brief dwell at the ends of the tracks.
 const shaftAngle=-.764
 const lane=turn(root,shaftAngle),lift=group(lane)
 for(let i=0;i<3;i++){
  const a=shaftAngle+i*tau/3,s=turn(frame,a)
  const truss=group(s,0,-.057,.708)
  truss.rotation.x=.268
  box(truss,iron,0,0,0,.221,.934,.126)
  box(truss,deep,0,-.003,.071,.16,.799,.039)
  for(let k of [-1,1]){
   box(truss,i===2?slate:bone,k*.104,0,.031,.061,.84,.142)
   box(truss,rust,k*.104,.236,.032,.062,.095,.148)
   box(truss,slate,k*.104,-.267,.035,.063,.042,.147)
   pipe(truss,copper,k*.059,-.007,.109,.806,.009)
   box(truss,iron,k*.137,-.01,.026,.009,.686,.098)
   for(let j=0;j<12;j++){
    box(truss,j===2||j===8?rust:slate,k*.141,.302-j*.055,.024,.017,.038,.074)
    if(j%3===1)box(truss,j%2?amber:mint,k*.151,.302-j*.055,.024,.006,.011,.06)
   }
   pipe(truss,copper,k*.121,-.018,-.028,.732,.014)
   box(truss,glass,k*.082,0,.109,.007,.85,.007)
   box(truss,amber,k*.109,.352,.108,.022,.012,.008)
  }
  for(let j=0;j<25;j++)box(truss,slate,0,.38-j*.031,.095,.088,.008,.011)
  for(let k of [-1,1]){
   const head=group(truss,0,k*.434,.004)
   head.scale.y=k
   cut(head,iron,0,0,0,.18,[-.143,-.047,.143,-.047,.143,.023,.114,.059,-.114,.059,-.143,.023],.004)
   cut(head,i===1?rust:bone,0,0,.094,.018,[-.139,-.014,.139,-.014,.139,.019,.111,.056,-.111,.056,-.139,.019],.002)
   for(let d of [-1,1]){
    box(head,copper,d*.094,.058,.003,.019,.016,.162)
    box(head,amber,d*.101,.014,.105,.027,.008,.006)
   }
   box(head,deep,0,.058,.004,.163,.012,.152)
   for(let j=-2;j<=2;j++)box(truss,deep,j*.032,k*.503,.007,.014,.011,.119)
  }
  if(i!==0)continue
  box(lift,deep,0,0,0,.151,.147,.097)
  box(lift,rust,0,.019,.037,.139,.096,.046)
  box(lift,iron,0,.015,.064,.106,.067,.008)
  for(let j=-2;j<=2;j++)box(lift,j===2?amber:slate,0,.014+j*.013,.069,.094,.006,.003)
  for(let k of [-1,1])box(lift,pearl,k*.061,.019,.065,.008,.09,.012)
  box(lift,amber,0,-.06,.046,.141,.01,.014)
  lift.rotation.x=.268
  bake(lift)
  bloom(lift,v(0,-.06,.056),.238,0xff7c21,.57)
 }

 // Overhead crane with triangulated boom and suspended cargo.
 function crane(a,height,length){
  const p=turn(frame,a),jib=group(p,0,.35,.58)
  pod(jib,iron,.064,.168,.049,.082,8)
  pod(jib,rust,.151,.024,.075)
  pipe(jib,slate,0,.17+height*.5,0,height+.04,.028)
  box(jib,bone,0,.176,.009,.131,.059,.137)
  box(jib,deep,0,.192,.08,.101,.016,.006)
  box(jib,mint,0,.193,.085,.073,.008,.004)
  const arm=group(jib,0,.212,0)
  for(let i=0;i<3;i++)box(arm,slate,0,.017,-.171+i*.034,.11,.067,.015)
  box(arm,iron,0,0,length*.5-.102,.057,.029,length+.204)
  box(arm,rust,0,0,-.142,.101,.087,.125)
  for(let k of [-1,1]){
   box(arm,copper,k*.025,.055,length*.5-.041,.011,.012,length+.091)
   for(let j=0;j<8;j++)box(arm,rust,k*.026,.029,(j+.5)*length/8,.008,.074,.009).rotation.x=.78*(j%2?1:-1)
   pipe(arm,iron,k*.018,-.095,length-.023,.19,.004)
   const cable=pipe(arm,slate,k*.017,height*.51,.39*length,Math.hypot(height,.78*length),.004)
   cable.rotation.x=-Math.atan2(.78*length,height)
  }
  const cargo=group(arm,0,-.21,length-.024)
  box(cargo,rust,0,0,0,.095,.061,.068)
  for(let j=0;j<5;j++)box(cargo,copper,.018*j-.036,0,0,.006,.064,.074)
  beacon(around(a,.58+length,.615),.137)
 }
 crane(2.04,.203,.404)
 crane(-1.585,.135,.295)
 // Bay 03: the threshold is recessed behind the octagonal pressure frame.
 const dockAngle=.48,port=turn(frame,dockAngle),deck=group(port,0,.17,.682)
 const arch=[-.212,-.142,.212,-.142,.262,-.06,.262,.083,.18,.159,-.18,.159,-.262,.083,-.262,-.06]
 cut(deck,iron,0,0,.051,.166,arch,.009)
 cut(deck,bone,0,0,.137,.021,arch,.004)
 cut(deck,deep,0,0,.154,.014,arch.map(x=>x*.875),.002)
 cut(deck,amber,0,0,.163,.005,arch.map(x=>x*.786),0)
 cut(deck,shadow,0,0,.167,.005,arch.map(x=>x*.746),0)
 for(let j=0;j<7;j++){
  box(deck,iron,0,.066-j*.017,.172,.301,.007,.006)
  box(deck,j===0?mint:glass,0,.072-j*.017,.177,j===0?.283:.231,.004,.003)
 }
 for(let k of [-1,1]){
  for(let j=0;j<4;j++){
   box(deck,slate,k*.27,.088-j*.046,.051,.027,.019,.152)
   box(deck,copper,k*.181,.142,.01+j*.039,.03,.02,.013)
  }
  box(deck,slate,.234*k,.018,.106,.071,.185,.185)
  box(deck,rust,.235*k,.027,.2,.066,.069,.015)
  box(deck,pearl,.234*k,.031,.21,.042,.011,.006)
  box(deck,slate,k*.145,.144,.071,.082,.052,.184)
  box(deck,rust,k*.145,.171,.072,.077,.003,.091)
  box(deck,iron,k*.141,-.139,.212,.053,.072,.302)
  box(deck,bone,k*.141,-.098,.247,.044,.025,.269)
  box(deck,slate,k*.123,-.185,.128,.032,.048,.349).rotation.x=-.471
  for(let i=0;i<7;i++)box(deck,amber,.139*k,-.084,.179+i*.031,.015,.005,.015)
  bloom(root,v(.137*k,.091,1.033).applyAxisAngle(v(0,1,0),dockAngle),.134,0xff9c21)
 }
 box(deck,iron,0,-.116,.253,.294,.041,.201)
 box(deck,deep,0,-.093,.25,.219,.006,.197)
 for(let i=0;i<4;i++)box(deck,pearl,0,-.089,.182+i*.045,.006,.002,.022)
 for(const k of [-1,1])box(deck,copper,k*.097,-.088,.256,.008,.004,.183)
 bloom(root,around(dockAngle,.88,.231),.476,0x44fff3,.25)
 // Two segmented numerals on the bay roof, legible from orbit.
 box(deck,deep,0,.18,.067,.161,.038,.14)
 for(let k of [-1,1]){
  const x=.034*k
  for(let side of [-1,1]){
   box(deck,pearl,x,.201,.067+side*.047,.05,.004,.009)
   if(k<0||side>0)box(deck,pearl,x+side*.021,.201,.067,.009,.004,.086)
  }
  if(k>0)box(deck,pearl,x,.201,.067,.045,.004,.008)
 }
 // A small hauler remains on the apron as a scale reference.
 apron.rotation.y=dockAngle
 const hauler=group(apron,0,.132,.95)
 const fuselage=cut(hauler,bone,0,0,0,.056,[-.046,.075,-.059,.014,-.031,-.063,.031,-.063,.059,.014,.046,.075],.004)
 fuselage.rotation.x=Math.PI/2
 for(const k of [-1,1]){
  box(hauler,iron,k*.028,.031,.047,.022,.012,.032)
  box(hauler,amber,k*.03,.015,.079,.013,.006,.004)
 }
 box(hauler,rust,0,.032,.017,.088,.008,.017)
 box(hauler,deep,0,.029,-.029,.045,.024,.045).rotation.x=-.26
 for(let k of [-1,1]){
  pipe(hauler,iron,k*.053,.001,.028,.111,.016,'z')
  pipe(hauler,mint,k*.053,.001,.085,.005,.011,'z')
  box(hauler,iron,k*.029,-.032,.011,.007,.021,.054)
 }
 bake(hauler)
 for(const k of [-1,1])bloom(hauler,v(.053*k,.001,.093),.109,0x44cefc)
 bake(frame)
 root.scale.setScalar(.978)
 return {
  root,
  // Camera pitch and local yaw frame each signal, even from the far side.
  markers:[[root,around(wardAngle,.77,.578),'Лазарет',[.21,1.96]],
           [root,around(dockAngle,.855,.17),'Шлюз 03',[.293,-.13]],
           [lift,v(0,0,.069),'Грузовой лифт',[.201,.49]]],
  tick(t){
   const travel=.287*Math.tanh(1.91*Math.cos(t*.714+.89))
   lift.position.set(0,-.057+.965*travel-.038,.708+.2648*travel+.142)
   signals.forEach((s,i)=>s.material.opacity=.23+.75*Math.max(0,Math.cos(3.75*t+i*2.21))**6)
  }
 }
}
