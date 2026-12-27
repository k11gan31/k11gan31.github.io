import * as T from './three.js'
export const PI=Math.PI
export function group(parent,x=0,y=0,z=0){
 const a=new T.Group();if(parent)parent.add(a);a.position.set(x,y,z);return a
}
function grain(wood){
 const c=document.createElement('canvas');c.width=c.height=512
 const g=c.getContext('2d')
 g.fillStyle=wood?'#ad7851':'#bbb';g.fillRect(0,0,512,512)
 for(let i=0;i<18000;i++){
  g.strokeStyle=Math.random()<.5?'#28150630':'#fff3';g.lineWidth=Math.random()*1.4
  const x=Math.random()*512,y=Math.random()*512
  g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*(wood?120:13),y+(Math.random()-.5)*(wood?3:14));g.stroke()
 }
 const m=new T.CanvasTexture(c);m.wrapS=m.wrapT=T.RepeatWrapping;m.colorSpace=T.SRGBColorSpace;return m
}
const scratches=grain(false),timber=grain(true)
function alloy(color,roughness=.32,metalness=.81,map=scratches){
 return new T.MeshStandardMaterial({color,metalness,roughness,map,bumpMap:map,bumpScale:.024})
}
export const steel=alloy(0x94a3b0),edge=alloy(0xe0e1de,.26),black=alloy(0x242c32,.51,.62),dark=alloy(0x485057),gold=alloy(0xdb9156,.27),leather=alloy(0x71402b,.62,.16),grip=alloy(0x222126,.85,.09)
const wood=alloy(0x995020,.58,.05,timber),burnt=alloy(0x381908,.72,.1,timber)
export const glow=c=>new T.MeshBasicMaterial({color:c})
export const blue=glow(0x88efff),red=glow(0xff5722),white=glow(0xffedc2)
export function mesh(p,geo,m,x,y,z){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o
}
const cube=new T.BoxGeometry()
export function box(p,m,x,y,z,a,b,c){
 const o=mesh(p,cube,m,x,y,z);o.scale.set(a,b,c);return o
}
export function tube(p,m,x,y,z,l,r,b=r,axis='x',n=24){
 const o=mesh(p,new T.CylinderGeometry(r,b,l,n),m,x,y,z)
 if(axis==='x')o.rotation.z=-PI/2
 if(axis==='z')o.rotation.x=PI/2
 return o
}
export function cut(p,m,x,y,z,w,pts,b=.022){
 const s=new T.Shape()
 for(let i=0;i<pts.length;i+=2)s[i?'lineTo':'moveTo'](pts[i],pts[i+1])
 s.closePath()
 return mesh(p,new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2}),m,x,y,z-w/2)
}
function shell(p,m,x,y,z,a,h,d,r=.04){
 const w=a/2,t=h/2;r=Math.min(r,t*.65,w*.65)
 return cut(p,m,x,y,z,d,[-w+r,-t,w-r,-t,w,-t+r,w,t-r,w-r,t,-w+r,t,-w,t-r,-w,-t+r],Math.min(.02,r*.5))
}
export function light(scene){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const g=c.getContext('2d');g.fillStyle='#282634';g.fillRect(0,0,512,256)
 for(let i=0;i<5;i++){g.fillStyle=['#ffefd5','#97b9ff','#fff','#ffe6cc','#7394af'][i];g.fillRect(i*105,20+i%2*70,55,70)}
 let env=new T.CanvasTexture(c);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;scene.environment=env
 scene.add(new T.HemisphereLight(0xfff3de,0x888da9,1.4))
 for(let [x,y,z,color,p] of [[-4,5,4,0xffd5a1,3],[3,1,-3,0xc7eaff,5],[4,1,4,0xb7dfff,1.4]]){
 const l=new T.DirectionalLight(color,p);l.position.set(x,y,z);scene.add(l)}
}
function screw(p,x,y,z){
 for(let k of [-1,1]){tube(p,edge,x,y,z*k,.022,.034,.034,'z',8);box(p,black,x,y,k*(z+.014),.045,.01,.005).rotation.z=.65}
}
function handle(p,x,y,l=1){
 const a=group(p,x,y);a.scale.setScalar(l)
 cut(a,black,0,0,0,.29,[-.24,0,.18,0,.38,-.96,.28,-1.03,-.09,-.98],.035)
 for(let k of [-1,1]){
 cut(a,grip,0,0,.168*k,.022,[-.16,-.12,.13,-.12,.28,-.88,-.04,-.85])
 for(let i=0;i<7;i++)box(a,dark,.008+i*.017,-.22-i*.082,.205*k,.24,.024,.012).rotation.z=-.12
 }
 screw(a,.11,-.82,.21)
 shell(a,steel,.12,-1,0,.52,.12,.35)
 box(a,black,-.44,-.45,0,.69,.065,.14)
 box(a,black,-.78,-.23,0,.06,.47,.14).rotation.z=-.18
 cut(a,gold,0,0,0,.065,[-.43,0,-.37,0,-.45,-.19,-.4,-.31,-.5,-.24],.012)
}
function muzzle(p,x,y,r=.14){
 tube(p,steel,x,y,0,.4,r,r*1.1,'x',12)
 for(let i=0;i<3;i++)tube(p,black,x-.04+i*.065,y,0,.03,r*1.09)
 tube(p,grip,x-.206,y,0,.015,r*.81)
 tube(p,red,x-.217,y,0,.009,r*.42)
}
// The grip rakes aft and the barrel points down the local -X axis.
function pistol(){
 const p=group()
 const satin=new T.MeshStandardMaterial({color:0xb5b0b3,roughness:.44,metalness:.76,envMapIntensity:1.42})
 const face=satin.clone();face.color.setHex(0xa9a9b0);face.roughness=.41
 const trim=satin.clone();trim.color.setHex(0xd6ced0);trim.roughness=.26
 const inlay=satin.clone();inlay.color.setHex(0x363842);inlay.roughness=.39
 const grooves=new T.MeshStandardMaterial({color:0x080a0c,roughness:.86})
 const brushed=document.createElement('canvas')
 brushed.width=512; brushed.height=512
 const ctx=brushed.getContext('2d')
 for(let y=0;y<512;y++){
  const a=Math.round(183+Math.random()*68)
  ctx.fillStyle='rgb('+a+','+a+','+a+')';ctx.fillRect(0,y,512,1)
 }
 const tex=new T.CanvasTexture(brushed);tex.wrapT=tex.wrapS=T.RepeatWrapping
 tex.repeat.set(1,.57)
 for(const m of [face,satin,trim])m.roughnessMap=tex
 // Recesses at the front end of the slab slide and two distinct exhaust cuts.
 cut(p,satin,0,0,0,.406,[-1.86,.332,-1.80,.365,-1.790,.205,-1.714,.205,-1.714,.365,-.15,.365,-.055,.405,1.34,.405,1.39,.34,1.39,.033,.78,.034,.62,-.018,.54,-.144,.476,-.355,-1.273,-.355,-1.30,-.22,-1.387,-.22,-1.387,-.355,-1.419,-.355,-1.419,-.22,-1.50,-.22,-1.50,-.355,-1.861,-.178],.012)
 for(const [x,y,l] of [[-1.75,.286,.172],[-1.46,-.285,.14],[-1.34,-.285,.14]])box(p,grooves,x,y,0,.09,l,.396)
 for(let side of [-1,1]){
  cut(p,face,0,0,side*.217,.007,[-1.694,.32,-.17,.32,-.053,.36,.714,.36,.922,.19,.668,.058,.598,.015,.513,-.14,-1.285,-.14,-1.69,.04],.005)
  cut(p,trim,0,0,side*.22,.005,[-.079,.388,.029,.397,1.32,.397,1.36,.35,.937,.35,.754,.342],.006)
  cut(p,inlay,0,0,side*.223,.018,[.751,.349,1.31,.349,1.333,.091,.945,.091,.913,.188],.004)
  cut(p,face,0,0,side*.238,.012,[.793,.34,1.298,.34,1.312,.107,.959,.107,.929,.209],.007)
  box(p,inlay,.736,.352,.223*side,.007,.085,.006).rotation.z=.8
  box(p,inlay,-.368,-.178,.215*side,1.80,.009,.009)
 }
 // Flush muzzle, narrow blade-like top ridge, solid lower chassis.
 tube(p,inlay,-1.874,.076,0,.013,.146)
 tube(p,grooves,-1.883,.076,0,.01,.119)
 tube(p,dark,-1.889,.076,0,.007,.064)
 tube(p,grip,-1.895,.076,0,.005,.05)
 box(p,trim,.62,.418,0,1.45,.01,.23)
 box(p,face,.87,-.269,0,.802,.076,.217)
 cut(p,trim,0,0,0,.052,[.735,.044,.802,.028,.856,-.121,.924,-.204,.819,-.151],.012)
 // Plain recessed brushed grip panels, continuous bevel around the backstrap.
 cut(p,satin,0,0,0,.35,[.925,.078,1.341,.071,1.802,-.987,1.269,-1.051,.86,-.023],.029)
 for(let side of [-1,1]){
  cut(p,inlay,0,0,.198*side,.018,[.917,.006,1.277,.006,1.69,-.887,1.332,-.936,.9,-.053],.016)
  cut(p,trim,0,0,.216*side,.015,[.935,-.012,1.255,-.012,1.661,-.87,1.352,-.907,.919,-.057],.014)
  cut(p,face,0,0,.23*side,.011,[.955,-.022,1.238,-.022,1.636,-.858,1.362,-.892,.941,-.068],.015)
 }
 cut(p,trim,0,0,0,.428,[1.251,-1.002,1.788,-.956,1.829,-1.041,1.295,-1.116],.018)
 box(p,satin,1.401,.223,0,.012,.288,.372)
 for(let j=0;j<3;j++)box(p,face,1.409,.17+j*.035,0,.005,.011,.185)
 return p
}
function rifle(long){
 const p=group(),s=long?1.8:1.38
 handle(p,.37,-.3,1.08)
 shell(p,dark,0,0,0,2.15,.65,.5,.1)
 cut(p,black,0,0,0,.34,[.85,.26,2.64,.27,2.67,-.64,2.43,-.64,2.14,-.24,1,-.1],.055)
 shell(p,grip,2.66,-.17,0,.19,1.14,.46)
 shell(p,steel,1.76,.29,0,1.48,.14,.37)
 for(let k of [-1,1]){
 box(p,steel,1.78,.025,.23*k,1.23,.088,.05)
 shell(p,steel,.06,.01,.29*k,1.66,.42,.06)
 shell(p,black,-.16,.06,.35*k,.88,.18,.05)
 box(p,gold,-.04,.07,.392*k,.52,.045,.01)
 for(let i=0;i<5;i++)box(p,black,.44+.078*i,-.04,.345*k,.031,.25,.02).rotation.z=-.23
 }
 screw(p,.88,.19,.34);screw(p,-.69,-.12,.35)
 shell(p,black,-.7,-.59,0,.45,.72,.38).rotation.z=-.14
 shell(p,steel,-.757,-.945,0,.49,.09,.41)
 tube(p,black,-1.41,.04,0,1.4,.22)
 tube(p,steel,-2.37,.04,0,long?4.6:1.28,.115)
 for(let i=0;i<12;i++)tube(p,i%3?dark:steel,-.98-i*.095,.04,0,.065,.246)
 if(!long){
 shell(p,dark,-1.9,-.07,0,1.77,.56,.52)
 for(let i=0;i<11;i++)box(p,black,-1.18-i*.136,-.052,0,.063,.39,.57).rotation.z=.21
 shell(p,steel,-2.71,-.055,0,.13,.62,.61)
 }
 const end=long?-4.7:-3.07
 muzzle(p,end,.04,long?.175:.22)
 for(let i=0;i<20;i++)box(p,steel,-1.07+i*.104,.386,0,.07,.072,.35)
 if(long){
 for(const x of [-.63,.55]){box(p,black,x,.56,0,.22,.31,.21);tube(p,steel,x,.79,0,.115,.237)}
 tube(p,black,0,.79,0,2.5,.18)
 tube(p,dark,-1.05,.79,0,.53,.19,.346)
 tube(p,steel,-1.39,.79,0,.22,.36)
 tube(p,grip,-1.51,.79,0,.04,.306)
 tube(p,blue,-1.535,.79,0,.014,.213)
 tube(p,steel,1.15,.79,0,.32,.242)
 tube(p,black,.05,1,0,.24,.169,.169,'y')
 tube(p,gold,.05,1.07,0,.032,.178,.178,'y')
 tube(p,dark,-3.75,.04,0,.24,.16)
 }else{
 for(let x of [.6,-2.5])shell(p,black,x,.5,0,.15,.29,.2)
 box(p,blue,.6,.59,0,.16,.043,.215)
 }
 return p
}
function bracer(){
 const p=group()
 const skin=new T.CylinderGeometry(.68,.49,2.38,24,1,true)
 const m=steel.clone();m.side=T.DoubleSide
 mesh(p,skin,m,0,0,0).rotation.z=-PI/2
 for(let i of [0,.34,1.78,2.37]){
 let r=.5+i*.08
 mesh(p,new T.TorusGeometry(r,.052,8,40),i===.34?gold:black,i-1.19,0,0).rotation.y=PI/2}
 shell(p,dark,-.01,.573,0,2.27,.29,.67)
 for(let k of [-1,1]){
 tube(p,black,-.23,.76,k*.205,2.09,.133)
 tube(p,steel,-.78,.76,k*.205,1.16,.143)
 tube(p,grip,-1.37,.76,k*.205,.03,.107)
 for(let i=0;i<4;i++)tube(p,gold,-.5+.135*i,.76,.205*k,.03,.15)
 shell(p,dark,.27,.04,k*.562,1.38,.41,.14)
 for(let i=0;i<4;i++)box(p,i?edge:red,.55-.17*i,.09,k*.66,.09,.149,.032)
 }
 return p
}
function blade(long){
 const p=group(),a=long?4.55:2.1
 cut(p,edge,0,0,0,.064,[-a,.045,-a+.7,.19,-.2,.19,.1,.134,0,-.193,-a+.78,-.153],.014)
 for(let k of [-1,1]){
 cut(p,long?dark:steel,0,0,k*.047,.016,[-a+.19,.05,-a+.79,.15,-.07,.15,-.07,-.07,-a+.86,-.08],.006)
 if(long)cut(p,blue,0,0,k*.069,.01,[-a+.41,.052,-2.3,.071,-1.96,-.018,-.23,-.018,-.23,.02,-1.95,.02,-2.3,.11],.003)
 }
 shell(p,black,0,0,0,.155,.62,.27)
 tube(p,leather,.69,0,0,1.3,.133)
 for(let i=0;i<12;i++)tube(p,i%4?grip:gold,.105+i*.107,0,0,.043,.15)
 tube(p,steel,1.36,0,0,.16,.183,.15,'x',10)
 return p
}
export function build(i){
 const p=[pistol,bracer,()=>rifle(false),()=>blade(true),()=>blade(false),()=>rifle(true)][i]()
 finishing(p,i)
 const bounds=new T.Box3().setFromObject(p),g=group()
 p.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-1);g.add(p)
 g.userData.width=bounds.max.x-bounds.min.x
 g.userData.origin=p.position.toArray()
 const bore=[[-1.90,.076,0],[-1.39,.76,.205],[-3.30,.04,0],null,null,[-4.93,.04,0]][i]
 if(bore)g.userData.muzzle=p.position.clone().add(new T.Vector3(...bore)).toArray()
 return g
}
function pad(p,m,x,y,z,a,b,c){
 const o=mesh(p,new T.SphereGeometry(1,14,10),m,x,y,z)
 o.scale.set(a,b,c);return o
}
export function glove(side){
 const rig=group(),hand=group(rig),p=group(hand),digits=[]
 hand.scale.x=side
 // Back of the glove faces the visor, thumb is medial.
 pad(p,grip,0,0,0,.462,.531,.197)
 shell(p,grip,0,-.012,0,.727,.73,.26,.1)
 cut(p,black,0,0,.128,.106,[-.34,.204,-.27,.33,.295,.307,.367,.15,.25,-.265,-.24,-.295,-.369,-.02],.035)
 cut(p,dark,0,0,.20,.036,[-.298,.18,-.237,.267,.244,.239,.316,.122,.219,-.185,.042,-.25,-.215,-.216],.019)
 for(let i=0;i<3;i++)box(p,i===1?gold:steel,0,.084-i*.083,.24,.242-i*.04,.027,.013).rotation.z=-.105
 for(let j=0;j<4;j++)pad(p,dark,-.283+j*.19,.334-.013*j,.138,.084,.127,.076)
 const sleeve=group(p,0,-.474,0)
 tube(sleeve,grip,0,-1.22,0,2.57,.318,.46,'y',18)
 tube(sleeve,grip,0,-3.22,0,2.75,.45,.62,'y',18)
 for(let j=0;j<9;j++)tube(sleeve,black,0,-2.09-.115*j,0,.051,.48+.01*j,.49+.01*j,'y',18)
 for(let i=0;i<5;i++)tube(sleeve,black,0,-.02-.077*i,0,.04,.331+i*.005,.329+i*.005,'y')
 tube(sleeve,dark,0,-1.13,0,1.66,.354,.49,'y',12)
 for(let y of [-.31,-.4,-1.73,-1.94])tube(sleeve,y===-.4?gold:steel,0,y,0,.049,.36+(-y-.3)*.085,.36+(-y-.3)*.085,'y',12)
 shell(sleeve,black,0,-.865,.333,.55,1.02,.145,.094)
 shell(sleeve,steel,0,-.81,.416,.45,.814,.048,.05)
 shell(sleeve,grip,0,-.85,.452,.373,.658,.032,.034)
 for(let j=0;j<6;j++)box(sleeve,j<2?blue:j===4?red:dark,0,-.61-.095*j,.484,.27,.047,.014)
 for(let k of [-1,1]){
 tube(sleeve,black,k*.27,-1.17,.262,1.31,.075,.11,'y',12)
 tube(sleeve,edge,k*.27,-.58,.262,.17,.077,.073,'y',12)
 }
 batch(p)
 for(let j=0;j<5;j++){
 const thumb=j===4,r=thumb?.116:j===3?.082:.093
 const a=group(hand,thumb?-.327:(j-1.5)*.20,thumb?-.12:[.35,.392,.366,.285][j],thumb?-.062:0)
 a.rotation.order='ZYX'
 const len=[.687,.764,.709,.576,.595][j]
 let seg=a
 const joints=[]
 for(let k=0;k<3;k++){
 const h=len*[.44,.31,.25][k]
 joints.push(seg)
 pad(seg,grip,0,h*.48,0,r*.99,h*.61,r*.95)
 pad(seg,black,0,0,0,r,r*.85,r)
 shell(seg,k===0?dark:black,0,h*.46,r*.65,r*1.42,h*.65,r*.58,.02)
 if(k<2)box(seg,steel,0,h*.35,r*.98,r*1.22,.014,.01)
 batch(seg)
 if(k<2)seg=group(seg,0,h,0)
 }
 digits.push(joints)
 }
 rig.userData.curl=(bend,point=0)=>{
 digits.forEach(([a,b,c],j)=>{
 const x=Math.max(0,Math.min(1,bend+(j-2)*.063))
 if(j===4){
 a.rotation.set(-.35-x*.36,.64,1.03-x*.33,'ZYX')
 b.rotation.x=-x*.89;c.rotation.x=-x*.83
 }else{
 a.rotation.z=(1.18-j)*(.112-.08*x)
 const k=j===0?x*(1-point):x
 a.rotation.x=-.1-k*1.10;b.rotation.x=-.07-k*1.29;c.rotation.x=-.06-k*.84
 }
 })
 }
 return rig
}
// Closed hands are placed in the local coordinates of each grip. Side
// mirrors the thumb and wrist, never the barrel or the firing direction.
export function firingHand(side,style){
 const p=group(),h=group(p)
 h.scale.z=-side
 const support=style==='support'
 const shift=support?-.075:0
 pad(h,grip,.1,-.035,.15,.403,.419,.212)
 shell(h,black,.124,-.041,.326,.48,.5,.09,.08)
 shell(h,dark,.13,-.014,.375,.384,.36,.047,.06)
 for(let i=0;i<3;i++)box(h,i?steel:gold,.117,.065-i*.066,.414,.19,.028,.02)
 for(let j=0;j<4;j++){
 const finger=group(h,-.235-.03*j+Math.max(0,j-1)*.062, .219-.176*j+shift,0)
 finger.rotation.z=-.08
 pad(finger,grip,.014,0,.17,.153,.107,.132)
 pad(finger,black,-.066,0,-.01,.123,.098,.21)
 pad(finger,grip,.097,0,-.172,.204,.095,.114)
 shell(finger,dark,.003,.012,.279,.163,.112,.054,.032)
 }
 pad(h,grip,.073,.189,-.236,.354,.133,.11).rotation.z=-.19
 pad(h,black,-.184,.25,-.232,.183,.112,.102)
 if(style!=='support'){
  pad(h,grip,.289,.002,0,.224,.362,.314).rotation.z=.22
  pad(h,black,.272,-.135,0,.24,.18,.316)
  pad(h,grip,.179,.178,-.23,.26,.144,.105).rotation.z=-.42
  pad(h,black,-.256,.23,.164,.226,.09,.113).rotation.z=-.22
  pad(h,grip,-.428,.273,.049,.095,.08,.177)
  for(let q=0;q<3;q++)pad(h,black,.304-.026*q,.095+q*.065,-.038,.151,.045,.236).rotation.z=.12
 }
 const arm=group(h,.225,-.13,.065)
 arm.rotation.z=-.7;arm.rotation.y=support?-.68:-.22
 tube(arm,grip,.738,0,0,1.26,.49,.29)
 for(let j=0;j<4;j++)tube(arm,black,.19+.081*j,0,0,.059,.33+.012*j)
 tube(arm,dark,1.51,0,0,2.17,.554,.373,'x',12)
 tube(arm,gold,.501,0,0,.036,.39,.39,'x',12)
 shell(arm,black,.96,.248,.207,.857,.197,.26,.057)
 for(let j=0;j<4;j++)box(arm,j<2?blue:steel,.701+.082*j,.356,.217,.044,.024,.154)
 return batch(p)
}
// Batch rigid parts by material, keeping moving joints separate.
export function batch(root){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),table=new Map()
 root.traverse(o=>{
 if(!o.isMesh)return
 const b=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 const transform=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)
 b.applyMatrix4(transform)
 // Baking a reflection into shared geometry also reverses its winding.
 if(transform.determinant()<0){
  for(const attr of Object.values(b.attributes)){
   const v=attr.array,n=attr.itemSize
   for(let t=0;t<v.length;t+=3*n)for(let j=t;j<t+n;j++){
    const save=v[j];v[j]=v[j+n];v[j+n]=save
   }
  }
 }
 const list=table.get(o.material)||[];list.push(b);table.set(o.material,list)
 })
 root.clear()
 for(const [m,list] of table){
 const geo=new T.BufferGeometry()
 for(const k of ['position','normal','uv']){
 let n=0
 for(const b of list)n+=b.attributes[k].array.length
 const buffer=new Float32Array(n)
 let offset=0
 for(const b of list){buffer.set(b.attributes[k].array,offset);offset+=b.attributes[k].array.length}
 geo.setAttribute(k,new T.BufferAttribute(buffer,k==='uv'?2:3))
 }
 root.add(new T.Mesh(geo,m))
 }
 return root
}
function finishing(p,i){
 const azure=glow(0x68ddf5),amber=glow(0xffb850)
 // Raised shell seams, worn witness marks and recessed bolt heads.
 function rail(x,y,z,w,h,m){for(let k of [-1,1])box(p,m,x,y,z*k,w,h,.013)}
 function rivets(x,y,z,count,d){for(let j=0;j<count;j++)screw(p,x+j*d,y,z)}
 function band(x,y,r,w,m=edge){tube(p,m,x,y,0,w,r,r,'x',32)}
 if(i===1){
 for(let k of [-1,1]){
 const unit=group(p,-.08,.32,.49*k)
 unit.rotation.x=k*.69
 shell(unit,black,0,0,0,1.9,.29,.236)
 shell(unit,steel,.31,.161,0,.92,.069,.21)
 for(let j=0;j<8;j++)box(unit,dark,.015+j*.09,.21,0,.037,.025,.225)
 for(let j=0;j<3;j++)box(unit,j===2?amber:red,-.3-j*.185,.16,0,.12,.042,.145)
 tube(unit,edge,-.92,.12,0,.43,.096)
 tube(unit,black,-1.15,.12,0,.04,.075)
 }
 for(let j=0;j<13;j++){
 const g=group(p);g.rotation.x=j*PI*2/13
 box(g,grip,0,.508,0,2.26,.046,.18).rotation.z=.075
 }
 for(let x of [-1.16,1.15])mesh(p,new T.TorusGeometry(x<0?.455:.642,.026,6,40),leather,x,0,0).rotation.y=PI/2
 rivets(-.32,-.07,.66,6,.21)
 }
 if(i===2||i===5){
 rail(1.68,.127,.214,1.29,.033,gold)
 rail(.04,-.212,.359,1.27,.022,black)
 rail(.13,-.204,.374,.8,.014,edge)
 for(let k of [-1,1]){
 cut(p,dark,0,0,k*.225,.021,[1.16,-.062,2.37,-.073,2.58,-.52,2.4,-.52,2.1,-.19,1.37,-.15],.015)
 for(let j=0;j<7;j++)box(p,grip,2.69,-.53+j*.13,k*.241,.15,.045,.038)
 for(let j=0;j<6;j++)box(p,dark,-.76+j*.014,-.83+j*.083,k*.218,.34,.029,.018).rotation.z=-.105
 for(let j=0;j<4;j++)box(p,j<3?azure:black,-.33+j*.104,.07,k*.409,.059,.04,.022)
 }
 shell(p,black,1.83,.407,0,1.06,.079,.375)
 rivets(1.3,.046,.261,4,.36)
 rivets(-.44,.26,.29,3,.19)
 if(i===5){
 for(let j=0;j<10;j++)band(-1.445+j*.043,.79,.362-j*.014,.017,j===0?gold:black)
 for(let j=0;j<8;j++)band(.916+j*.046,.79,.253,.022,grip)
 for(let k of [-1,1]){
 tube(p,steel,.056,.8,k*.21,.184,.143,.143,'z',18)
 tube(p,black,.056,.8,k*.314,.041,.132,.132,'z',30)
 tube(p,gold,.056,.8,k*.34,.012,.088,.088,'z',32)
 }
 const glass=new T.MeshPhysicalMaterial({color:0x104152,metalness:.46,roughness:.12,clearcoat:1})
 band(-1.543,.79,.294,.01,glass)
 band(1.321,.79,.204,.02,glass)
 band(-1.55,.79,.07,.02,azure)
 for(let j=0;j<11;j++)band(-3.35+j*.087,.04,.132,.045,dark)
 for(let j=0;j<3;j++)band(-4.5+j*.05,.04,.145,.024,gold)
 shell(p,dark,-2.11,-.22,0,.54,.132,.36)
 rail(-2.183,-.226,.214,.22,.04,gold)
 }else{
 rail(-1.924,.11,.303,1.42,.035,steel)
 rivets(-2.51,-.182,.304,5,.276)
 rail(-1.99,-.294,.275,1.43,.054,black)
 shell(p,black,.2,.54,0,.66,.12,.37)
 for(let k of [-1,1])box(p,dark,.24,.72,k*.142,.25,.29,.058)
 shell(p,steel,.24,.891,0,.285,.062,.36)
 box(p,red,.24,.709,0,.05,.043,.048)
 }
 }
 if(i===3||i===4){
 const n=i===3?14:9,L=i===3?4.55:2.1
 for(let k of [-1,1]){
 cut(p,i===3?edge:dark,0,0,k*.069,.009,[-L+.34,.049,-L+.79,.137,-.19,.137,-.19,.105,-L+.82,.098],.003)
 for(let j=0;j<n;j++)box(p,gold,-.28-j*.071,.05,k*.084,.022,.066,.005).rotation.z=-.56
 cut(p,black,0,0,.089*k,.016,[-.06,-.15,-.51,-.15,-.32,-.091,-.08,-.061],.007)
 }
 for(let j=0;j<11;j++){
 const g=group(p,.135+j*.11,0,0)
 mesh(g,new T.TorusGeometry(.15,.018,5,21),i===3?leather:dark,0,0,0).rotation.y=1.21
 }
 rivets(-.238,-.109,.116,1,0)
 band(1.299,0,.161,.036,gold)
 if(i===3){
 for(let k of [-1,1]){
 shell(p,steel,-.09,.289*k,0,.33,.066,.255)
 box(p,blue,-.13,.29*k,0,.139,.031,.3)
 }
 }else{
 mesh(p,new T.TorusGeometry(.097,.027,8,32),steel,1.527,0,0)
 for(let j=0;j<6;j++)box(p,black,-.4-j*.075,.181,0,.044,.048,.11)
 }
 }
}
