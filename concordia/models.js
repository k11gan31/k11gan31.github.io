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
function pistol(){
 const p=group()
 handle(p,.6,-.14)
 cut(p,steel,0,0,0,.35,[-1.35,.2,-1.2,.31,.85,.33,1.06,.23,1.06,-.09,.9,-.21,-.34,-.21,-.7,-.39,-1.33,-.27],.04)
 shell(p,dark,-.34,.32,0,1.98,.11,.26)
 muzzle(p,-1.32,.02,.18)
 for(let k of [-1,1]){
 cut(p,dark,0,0,.22*k,.025,[-1.3,.16,-.7,.18,-.4,.03,.19,.03,.04,-.12,-.67,-.26,-1.29,-.2])
 shell(p,black,.57,.07,.22*k,.72,.23,.04)
 box(p,gold,.54,.08,.262*k,.41,.05,.02)
 for(let i=0;i<4;i++)box(p,black,-1.19+i*.126,.09,.26*k,.05,.21,.018).rotation.z=-.32
 }
 screw(p,-.61,-.08,.264);screw(p,.82,.1,.27)
 shell(p,black,.75,.39,0,.25,.125,.23);box(p,blue,.74,.41,0,.27,.035,.24)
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
 return g
}
export function glove(){
 const p=group(),f=[]
 shell(p,grip,0,0,0,.98,1.07,.34,.145)
 shell(p,dark,0,-.06,.19,.85,.7,.13,.09)
 for(let j=0;j<5;j++){
 const a=group(p,j===4?-.46:(j-1.5)*.239,j===4?-.1:.47,0)
 a.rotation.z=j===4?.88:(1.55-j)*.08
 const b=group(a,0,.39,0)
 for(let part of [a,b]){
 shell(part,grip,0,.18,0,.19,.355,.224)
 shell(part,steel,0,.183,.119,.16,.23,.046)}
 b.scale.y=[1,1.14,1,.69,.86][j];f.push(b)
 }
 shell(p,black,0,-1.41,0,.89,1.78,.72)
 shell(p,dark,0,-1.24,.12,1,1.28,.71)
 for(let j=0;j<3;j++)box(p,j===0?blue:edge,0,-.91-j*.14,.49,.55,.055,.04)
 p.userData.fingers=f
 return p
}
// Batch rigid parts by material, keeping moving joints separate.
export function batch(root){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),table=new Map()
 root.traverse(o=>{
 if(!o.isMesh)return
 const b=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 b.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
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
 if(i===0){
 for(let k of [-1,1]){
 cut(p,black,0,0,k*.215,.013,[-.97,-.15,-.69,-.26,-.34,-.11,.1,-.07,.19,-.145,-.22,-.18,-.76,-.33,-1.07,-.25],.009)
 for(let j=0;j<6;j++)box(p,edge,-.25+j*.09,.212,k*.228,.038,.11,.027).rotation.z=-.4
 for(let j=0;j<9;j++)box(p,leather,.60+j*.017,-.345-j*.075,k*.214,.25,.029,.018).rotation.z=.3
 box(p,steel,.71,-.64,k*.221,.084,.13,.015).rotation.z=.2
 }
 rail(-.68,.268,.217,1.12,.018,edge)
 rail(-.68,-.23,.27,.23,.021,gold)
 rail(.4,.069,.28,.084,.041,azure)
 rivets(-1.13,-.116,.27,2,.21)
 shell(p,black,-1.04,.411,0,.17,.1,.11)
 box(p,amber,-1.04,.449,0,.179,.03,.035)
 band(-1.47,.02,.199,.017,gold)
 }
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
