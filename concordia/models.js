import * as T from './three.js'
export const PI=Math.PI
export function group(parent,x=0,y=0,z=0){
 const a=new T.Group();if(parent)parent.add(a);a.position.set(x,y,z);return a
}
const loader=new T.TextureLoader()
export function texture(url){
 const t=loader.load(url,()=>dispatchEvent(new Event("finishmap")))
 t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
export const scratches=texture('patina.webp'),hide=texture('hide.webp')
export function metal(color,r=.39,m=.68,map=scratches){
 return new T.MeshStandardMaterial({color,metalness:m,roughness:r,map,bumpMap:map,bumpScale:.007,envMapIntensity:1.08})
}
export const steel=metal(0x87919a),edge=metal(0xced0cd,.29),black=metal(0x202225,.5,.53),dark=metal(0x44494f),gold=metal(0xaf7040,.33),leather=metal(0xad8164,.65,.05,hide),grip=metal(0x252326,.81,.08,hide)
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
// A swept cross-section with UVs proportional to distance along the path.
export function sweep(p,m,points,radii,segments=12,flatten=1,ridges=0){
 const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 const n=Math.max(points.length*3,Math.floor(ridges*3)), frame=path.computeFrenetFrames(n,false)
 const pos=[],uv=[],id=[]
 for(let i=0;i<=n;i++){
  const t=i/n,a=path.getPointAt(t),j=Math.min(radii.length-2,Math.floor(t*(radii.length-1)))
  const r=T.MathUtils.lerp(radii[j],radii[j+1],t*(radii.length-1)-j)*(1+.055*Math.cos(t*ridges*PI*2))
  for(let k=0;k<=segments;k++){
   const angle=PI*2*k/segments
   const v=a.clone().addScaledVector(frame.normals[i],r*Math.cos(angle)).addScaledVector(frame.binormals[i],r*flatten*Math.sin(angle))
   pos.push(...v.toArray());uv.push(k/segments,t)
   const l=pos.length/3-1
   if(i&&k)id.push(l-segments-2,l-segments-1,l,l-segments-2,l,l-1)
  }
 }
 return surface(p,m,pos,uv,id)
}
export function surface(p,m,pos,uv,id){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals()
 return mesh(p,g,m,0,0,0)
}
const silver=metal(0xbcc2ca,.37,.74)
const nickel=metal(0x77726b,.42,.67)
const obsidian=metal(0x121318,.58,.36)
const glass=new T.MeshPhysicalMaterial({color:0x14222f,metalness:.57,roughness:.09,clearcoat:1})
const shine=new T.MeshStandardMaterial({color:0xe0f1ff,roughness:.22,metalness:.66,emissive:0x7e9ab1,envMapIntensity:2.31})
function band(p,x,y,r,w,m,b=r,z=0){return tube(p,m,x,y,z,w,r,b,'x',40)}
function slot(p,x,y,z,w,h,mat=black,angle=0){
 for(let k of [-1,1])shell(p,mat,x,y,z*k,w,h,.008,.019).rotation.z=angle
}
function bracer(){
 const p=group()
 const liner=obsidian.clone();liner.side=T.BackSide
 for(let s of [0,1]){
  const r=s?.035:0
  mesh(p,new T.CylinderGeometry(.622-r,.455-r,2.5,64,1,true),s?liner:silver,0,0,0).rotation.z=-PI/2
 }
 for(let x of [-1.25,1.25]){
  const r=x<0?.455:.622
  for(const [width,d,m] of [[.027,0,steel],[.014,.02,edge]])mesh(p,new T.TorusGeometry(r-d,width,10,60),m,x,0,0).rotation.y=PI/2
 }
 for(let side of [-1,1]){
  box(p,black,0,-.03,side*.538,2.51,.022,.018).rotation.y=-side*.066
  for(let j=0;j<4;j++)tube(p,nickel,-.92+j*.61,-.052,side*(.48+j*.041),.484,.034)
  const rail=group(p,0,.353,.369*side)
  rail.rotation.x=side*.72
  cut(rail,steel,0,0,0,.268,[-1.03,-.104,-1,.13,-.74,.193,.807,.226,1.21,.17,1.21,-.045],.02)
  box(rail,dark,.09,.197,0,1.44,.011,.17)
  for(let j=0;j<3;j++)tube(rail,edge,-.6+j*.21,.209,0,.014,.033,.033,'y')
 }
 cut(p,steel,0,0,0,.577,[-1.03,.39,-1.06,.5,-.82,.626,.46,.679,.62,.75,1.18,.747,1.25,.55,1.23,.39],.031)
 shell(p,black,-.905,.592,0,.318,.074,.378)
 for(let j=0;j<3;j++)box(p,j===2?red:gold,-.92+j*.073,.638,0,.046,.019,.295)
 // Two distinct dorsal assemblies, ribbed launcher with a perforated cap.
 for(let [x,len,r,b,m] of [[.956,.46,.144,.177,dark],[.58,.35,.18,.178,nickel],[.152,.507,.18,.18,black],[-.27,.306,.187,.183,steel],[-.52,.24,.079,.181,gold],[-.735,.2,.033,.069,steel],[-.842,.05,.005,.04,shine]])band(p,x,.799,r,len,m,b)
 for(let j=0;j<24;j++){
  const a=j*2*PI/24,g=group(p);g.rotation.x=a;g.position.y=.799
  box(g,steel,.11,.18,0,.617,.014,.019)
  if(j%2===0){
   tube(g,obsidian,-.485,.149,0,.032,.019,.019,'y').rotation.z=.43
   tube(g,obsidian,-.562,.108,0,.024,.012,.012,'y').rotation.z=.43
  }
 }
 for(let x of [-.38,-.325,.413,.71,.737,.793,1.136])band(p,x,.799,.194,.018,x===.71?black:edge)
 const a=group(p,.068,.412,.44)
 a.rotation.x=.68
 for(const [x,w,r,b,m] of [[.01,2.29,.107,.106,black],[.574,1.26,.135,.135,steel],[-.997,.366,.145,.108,dark],[-1.237,.18,.04,.143,silver],[-1.34,.09,.006,.046,edge]])band(a,x,.159,r,w,m,b)
 for(let i=0;i<12;i++)band(a,-.78+.058*i,.159,.124,.025,edge)
 for(let i=0;i<5;i++)band(a,.34+.118*i,.159,.145,.025,nickel)
 const b=group(p,0,.35,-.414);b.rotation.x=-.72
 band(b,0,.218,.113,2.36,black)
 for(let i=0;i<18;i++)band(b,-.84+i*.065,.218,.124,.034,steel)
 shell(b,steel,-1.05,.2,0,.35,.32,.37)
 for(let j=0;j<6;j++)box(b,obsidian,-1.236,.209,-.125+.05*j,.012,.207,.021)
 return p
}
function chassis(p,x,y,s){
 const h=group(p,x,y);h.scale.setScalar(s)
 cut(h,black,0,0,0,.23,[-.21,.05,.135,.077,.133,-.294,.279,-.878,.313,-.948,-.114,-.94,-.243,-.27],.03)
 for(let k of [-1,1]){
  cut(h,grip,0,0,.134*k,.033,[-.162,-.154,.086,-.154,.181,-.81,-.078,-.81],.013)
  for(let j=0;j<18;j++)box(h,dark,-.03+j*.0064,-.24-j*.032,k*.168,.201,.01,.005)
 }
 slot(h,.07,-.94,.117,.468,.065,dark)
 screw(h,.006,-.345,.16)
 sweep(h,black,[[-.13,-.39,0],[-.536,-.395,0],[-.678,-.311,0],[-.76,.04,0]],[.041,.039,.04,.045],16,1.7)
 sweep(h,nickel,[[-.29,.05,0],[-.336,-.094,0],[-.356,-.213,0],[-.401,-.248,0]],[.04,.034,.027,.012])
}
function westar(){
 const p=group()
 chassis(p,.69,-.24,1.03)
 // Skeleton stock on twin rails, narrow receiver and chamfered barrel shroud.
 for(const y of [.216,-.161]){
  band(p,1.85,y,.049,1.75,dark)
  for(const x of [1.23,1.33,2.24,2.32])band(p,x,y,.073,.064,black)
 }
 cut(p,dark,0,0,0,.327,[2.307,.224,2.416,.361,2.688,.361,2.729,-.646,2.51,-.66,2.42,-.323,2.311,-.228],.022)
 for(let k of [-1,1]){
  cut(p,steel,0,0,.164*k,.012,[2.35,.196,2.439,.292,2.633,.292,2.65,-.545,2.544,-.55,2.491,-.259,2.35,-.19],.017)
 }
 for(let j=0;j<15;j++)box(p,grip,2.747,-.59+j*.064,0,.038,.034,.312)
 for(let x of [2.41,2.565])screw(p,x,.186,.201)
 cut(p,dark,0,0,0,.41,[-.893,.222,.509,.237,.56,.372,1.198,.372,1.308,.262,1.308,-.18,.961,-.18,.838,-.287,-.805,-.303],.027)
 for(let k of [-1,1]){
  cut(p,steel,0,0,.215*k,.031,[.596,.305,1.137,.308,1.21,.233,1.21,-.073,.97,-.073,.86,-.19,.575,-.192,.495,-.105],.014)
  tube(p,black,.735,-.052,k*.262,.04,.06,.06,'z')
  tube(p,nickel,.735,-.052,k*.289,.025,.038,.038,'z')
 }
 slot(p,.884,.19,.254,.47,.064,black)
 slot(p,.88,.195,.269,.387,.019,edge)
 slot(p,-.132,-.088,.218,1.234,.122,black)
 slot(p,-.102,-.061,.233,1.135,.026,steel)
 slot(p,-.06,.071,.218,1.218,.025,obsidian)
 for(const x of [-.755,.405,1.126])screw(p,x,-.201,.239)
 cut(p,steel,0,0,0,.46,[-2.996,.247,-1.1,.247,-.77,.21,-.69,-.28,-1.446,-.271,-2.739,-.211,-2.763,-.156,-2.985,-.15],.018)
 for(let k of [-1,1]){
  cut(p,dark,0,0,.24*k,.011,[-2.967,.017,-1.91,.016,-1.651,-.25,-2.673,-.188,-2.701,-.125,-2.967,-.123],.008)
  cut(p,nickel,0,0,.247*k,.009,[-1.947,.193,-1.083,.194,-.966,.055,-1.98,.057],.006)
  shell(p,dark,-2.26,-.016,k*.255,.218,.318,.036)
  for(let j=0;j<5;j++){
   const x=-2.855+j*.094
   box(p,obsidian,x,.176,k*.253,.045,.224,.028).rotation.z=-.436
   box(p,edge,x-.024,.176,k*.261,.009,.22,.006).rotation.z=-.436
  }
 }
 slot(p,-1.77,.026,.252,1.83,.017,black)
 slot(p,-1.132,.003,.26,.017,.476,dark)
 screw(p,-2.591,-.121,.26)
 band(p,-2.985,.045,.126,.225,steel);band(p,-3.107,.045,.102,.024,obsidian)
 band(p,-3.132,.045,.054,.028,dark)
 shell(p,black,-2.78,.34,0,.16,.18,.122)
 shell(p,dark,-.047,.3,0,1.304,.112,.345)
 shell(p,silver,.102,.42,0,.884,.154,.36)
 slot(p,.127,.419,.185,.529,.054,black)
 for(let x of [-.398,.342,.92]){
  shell(p,black,x,.498,0,.272,.114,.247)
  for(let s of [-1,1])tube(p,steel,x,.51,s*.114,.069,.044,.044,'z')
 }
 for(let j=0;j<8;j++)box(p,grip,-.2+j*.061,.533,0,.038,.04,.221)
 screw(p,.47,.401,.195);screw(p,-.227,.401,.195)
 return p
}
function marksman(){
 const p=group()
 chassis(p,.61,-.234,.708)
 cut(p,dark,0,0,0,.305,[-2.046,.206,1.09,.206,1.174,-.117,.819,-.184,.7,-.23,-.574,-.23,-.786,-.16,-2.046,-.137],.017)
 cut(p,black,0,0,0,.234,[.24,-.164,.112,-.342,-.503,-.281,-.664,-.18],.015)
 // Recurved shoulder brace and stepped butt pad.
 cut(p,black,0,0,0,.228,[.947,.173,2.534,.214,2.597,-.615,2.346,-.61,2.279,-.373,2.136,-.247,1.759,-.156,1.203,-.128],.027)
 for(let k of [-1,1]){
  cut(p,nickel,0,0,k*.126,.011,[1.328,.017,2.414,.028,2.442,-.484,2.356,-.46,2.304,-.323,2.153,-.192,1.783,-.099,1.328,-.074],.012)
  cut(p,dark,0,0,k*.15,.008,[1.72,-.003,2.349,.004,2.348,-.186,2.26,-.206,2.1,-.129],.006)
 }
 shell(p,steel,1.83,.157,0,1.461,.108,.267)
 shell(p,grip,2.585,-.195,0,.121,.87,.297)
 for(let i=0;i<12;i++)box(p,black,2.659,-.581+i*.067,0,.037,.032,.286)
 for(let x of [1.18,1.41,2.34])screw(p,x,.11,.165)
 // NT long vented handguard and fine exposed barrel with a slotted nose.
 slot(p,-1.333,.032,.163,1.356,.279,nickel)
 for(let s of [-1,1])for(let i=0;i<9;i++){
  const x=-1.891+i*.135
  tube(p,edge,x,.04,.174*s,.015,.057,.057,'z',24)
  tube(p,obsidian,x,.04,.184*s,.012,.05,.05,'z',24)
  tube(p,black,x,.032,.191*s,.005,.035,.037,'z',24)
 }
 for(let j=0;j<14;j++)box(p,steel,-1.96+j*.085,-.183,0,.047,.056,.187)
 band(p,-3.19,.04,.064,2.49,steel)
 for(let [x,r,w,m] of [[-2.06,.134,.143,dark],[-2.159,.098,.092,black],[-4.15,.092,.064,dark],[-4.236,.126,.123,steel],[-4.511,.098,.431,dark],[-4.789,.058,.199,nickel],[-4.893,.048,.014,black]])band(p,x,.04,r,w,m)
 shell(p,nickel,-4.281,.045,0,.233,.235,.229)
 for(let i=0;i<12;i++){
  const g=group(p,0,.04);g.rotation.x=2*PI*i/12
  box(g,black,-4.57,.094,0,.23,.014,.027)
 }
 cut(p,dark,0,0,0,.127,[-2.182,.113,-2.09,.327,-2.056,.337,-1.947,.152],.008)
 mesh(p,new T.TorusGeometry(.069,.013,8,32),steel,-2.078,.338,0).rotation.y=PI/2
 band(p,-.503,.235,.078,2.551,black)
 for(let i=0;i<18;i++)band(p,-1.703+i*.053,.235,.109,.027,steel)
 for(let i=0;i<8;i++)band(p,1.196+i*.081,.232,.082,.075,dark)
 band(p,1.496,.229,.063,.82,steel)
 slot(p,.041,.029,.156,1.21,.131,black)
 slot(p,.1,.048,.17,.872,.034,nickel)
 for(let x of [-.484,.444,.852])screw(p,x,-.089,.167)
 shell(p,dark,.646,.276,0,.989,.107,.241)
 for(let x of [.259,.918]){
  shell(p,black,x,.391,0,.137,.243,.221);band(p,x,.544,.158,.099,steel)
  screw(p,x,.36,.131)
 }
 band(p,.516,.544,.116,1.518,black)
 band(p,-.171,.544,.216,.381,dark,.112)
 band(p,-.392,.544,.232,.241,steel,.214)
 band(p,-.523,.544,.234,.038,black)
 band(p,-.544,.544,.193,.009,glass)
 band(p,1.251,.544,.15,.326,steel,.164);band(p,1.42,.544,.169,.068,black)
 band(p,1.458,.544,.124,.014,glass)
 for(let j=0;j<8;j++){
  band(p,1.107+.031*j,.544,.166,.013,black)
  band(p,-.481+.021*j,.544,.239-j*.002,.01,dark)
 }
 for(let k of [-1,1]){
  tube(p,steel,.644,.544,k*.136,.144,.091,.091,'z')
  tube(p,black,.644,.544,k*.216,.026,.093,.093,'z')
  tube(p,nickel,.644,.544,k*.238,.021,.059,.059,'z')
 }
 tube(p,dark,.644,.69,0,.16,.106,.104,'y')
 for(let j=0;j<4;j++)tube(p,steel,.644,.667+.026*j,0,.01,.11,.11,'y')
 return p
}
// Blade stations go from tang to point. The final vertex of each bevel
// lies on the centre plane, giving a real edge even in silhouette.
function blade(long){
 const p=group(), L=long?5.26:2.59
 const steelCore=metal(long?0x465968:0xabb1b7,.29,.77)
 const blueWire=glow(0xd4f8ff)
 function section(u){
  if(long){
   const curve=Math.pow(Math.max(0,(u-.81)/.19),2.65)
   return [.16+.071*u**3,-.171+.071*u**3+.331*curve,.042*(1-u**11)]
  }
  const tip=Math.max(0,(u-.71)/.29)
  return [.17-.176*tip,-.178+.172*tip,.043*(1-u**5)]
 }
 const fractions=long?[0,.078,.72,.917,1]:[0,.26,.61,.942,1]
 for(let k of [-1,1]){
  for(let j=0;j<4;j++){
   const pos=[],uv=[],indices=[]
   for(let n=0;n<=66;n++){
    const t=n/66,[top,bot,w]=section(t)
    for(let s of [j,j+1]){
     const y=T.MathUtils.lerp(top,bot,fractions[s]),z=k*w*[long?.73:0,1,1,.15,0][s]
     pos.push(-t*L,y,z);uv.push(t*2,fractions[s]*.17)
    }
    const a=2*n
    if(n)indices.push(a-2,a,a+1,a-2,a+1,a-1)
   }
   if(k<0)indices.reverse()
   surface(p,[silver,steelCore,edge,shine][j],pos,uv,indices)
  }
  if(long){
   const traces=[[[.025,.117],[.28,.117],[.317,.043],[.438,.043],[.468,.107],[.826,.129],[.928,.18]],
     [[.034,.065],[.216,.065],[.277,-.028],[.422,-.028],[.453,.024],[.777,.032],[.891,.101]],
     [[.049,-.039],[.217,-.039],[.245,-.081]]]
   for(const line of traces){
    for(let w=1;w<line.length;w++){
     const [a,b]=line[w-1],[c,d]=line[w]
     const x=L*(c-a),y=d-b
     box(p,blueWire,-L*(a+c)*.5,(b+d)*.5,k*.044,Math.hypot(x,y),.011,.004).rotation.z=-Math.atan2(y,x)
    }
   }
   for(let j=0;j<5;j++)tube(p,blueWire,-.18-j*.062,-.004,k*.044,.004,.012,.012,'z')
  }else{
   cut(p,obsidian,0,0,k*.044,.002,[-.112,-.015,-.136,.017,-1.78,.017,-1.99,-.022],.001)
   cut(p,steel,0,0,k*.048,.009,[-.094,-.002,-.197,.082,-1.306,.077,-1.64,.018],.003)
   cut(p,nickel,0,0,k*.058,.031,[-.441,.07,-.876,.23,-1.066,.195,-1.23,.022,-.953,.121,-.78,-.037],.007)
   tube(p,steel,-.796,.043,k*.083,.043,.068,.068,'z')
   tube(p,dark,-.796,.043,k*.107,.009,.041,.041,'z')
  }
 }
 if(long){
  const spine=[]
  for(let j=0;j<=26;j++)spine.push([-L*j/26,section(j/26)[0],0])
  sweep(p,edge,spine,[.031,.03,.03,.028,.026,.025,0],9)
  band(p,-.009,0,.18,.094,dark);band(p,.041,0,.215,.043,nickel)
  band(p,.114,0,.181,.122,black,.105)
  const l=band(p,.811,0,.117,1.311,leather,.101);l.scale.z=.735
  for(let j=0;j<16;j++){
   const a=mesh(p,new T.TorusGeometry(.112-j*.00087,.009,8,24),j%4?grip:gold,.19+j*.081,0,0)
   a.rotation.y=PI/2;a.rotation.x=.45
  }
  for(let z of [-1,1])cut(p,edge,0,0,z*.087,.012,[.161,.085,.338,.102,.418,.004,1.19,-.018,1.423,.038,1.449,.014,1.202,-.054,.388,-.029],.002)
  band(p,1.482,0,.112,.115,steel,.084);band(p,1.548,0,.082,.032,nickel)
 }else{
  cut(p,steel,0,0,0,.122,[-.1,.136,.08,.163,1.22,.159,1.271,.111,1.226,-.181,-.046,-.182],.014)
  for(let k of [-1,1]){
   cut(p,leather,0,0,k*.085,.052,[.088,.138,1.175,.132,1.202,.092,1.176,-.071,.095,-.085],.024)
   for(let x of [-.023,1.167]){
    tube(p,dark,x,-.136,k*.069,.062,.075,.075,'z')
    tube(p,edge,x,-.136,k*.107,.012,.051,.051,'z')
    tube(p,black,x,-.136,k*.117,.009,.024,.024,'z',6)
   }
  }
  shell(p,dark,.021,.025,0,.044,.298,.168,.013)
  for(let j=0;j<3;j++)box(p,steel,-.095,.095-j*.051,0,.075,.022,.158)
 }
 return p
}
export function build(i){
 const p=[pistol,bracer,westar,()=>blade(true),()=>blade(false),marksman][i]()
 const bounds=new T.Box3().setFromObject(p),g=group()
 p.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-1);g.add(p)
 g.userData.width=bounds.max.x-bounds.min.x
 g.userData.origin=p.position.toArray()
 const bore=[[-1.90,.076,0],[-1.32,.536,.54],[-3.142,.045,0],null,null,[-4.90,.04,0]][i]
 if(bore)g.userData.muzzle=p.position.clone().add(new T.Vector3(...bore)).toArray()
 return g
}
