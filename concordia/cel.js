import * as T from './three.js'
// Brush atlas. Layered, torn strokes, shared by all parts. Sampling in joint
// space keeps the grain fixed to the moving figure as the camera travels.
function brushMap(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d')
 let seed=413
 const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 ctx.fillStyle='#808080';ctx.fillRect(0,0,1024,1024)
 for(const [count,length,breadth,alpha] of [[360,190,56,.25],[860,109,18,.165],[1970,56,5,.18],[2600,29,1.8,.23]]){
  for(let j=0;j<count;j++){
   const l=length*(.4+random()),w=breadth*(.18+random()),x=1024*random(),y=1024*random()
   const angle=(random()-.5)*.55+(j%6===1?-1.74:-.39)
   const c=Math.round(random()*239)
   ctx.fillStyle='rgba('+c+','+c+','+c+','+alpha+')'
   const tip=.09+random()*.23
   for(let dx of (x+l>1024?[0,-1024]:x<l?[0,1024]:[0]))for(let dy of (y<l?[0,1024]:y+l>1024?[0,-1024]:[0])){
    ctx.setTransform(1,0,0,1,x+dx,y+dy);ctx.rotate(angle)
    ctx.beginPath();ctx.moveTo(-.48*l,-.35*w);ctx.lineTo(.27*l,-.54*w);ctx.lineTo(.5*l,-.26*w)
    ctx.lineTo((.5-tip)*l,0);ctx.lineTo(.49*l,.03*w);ctx.lineTo(.32*l,.46*w)
    ctx.lineTo(-.3*l,.55*w);ctx.lineTo(-l*.47,w*.32);ctx.lineTo(-.39*l,0);ctx.closePath();ctx.fill()
   }
  }
 }
 const tex=new T.CanvasTexture(canvas)
 tex.wrapT=tex.wrapS=T.RepeatWrapping;tex.anisotropy=4
 return tex
}
const daylight={value:0},passage={value:0},sheet={value:null}
export function grade(warm,walking=-1){
 daylight.value=warm?1:0
 passage.value=walking<0?0:1+.4*Math.cos(walking*3.83)
}
const vs=`
 attribute float ambient;
 varying vec3 S,N,E;
 varying float ao;
 varying vec2 tex;
 void main(){
  vec4 v=modelViewMatrix*vec4(position,1.);
  ao=ambient;S=position;N=normalMatrix*normal;E=-v.xyz;tex=uv;
  gl_Position=projectionMatrix*v;
 }`
const fs=`
 uniform sampler2D atlas;
 uniform vec3 albedo;
 uniform float kind,gloss,daylight,passage,scale;
 varying vec3 S,N,E;
 varying float ao;
 varying vec2 tex;
 float stroke(vec2 coord){return texture2D(atlas,coord).r-.5;}
 float stripe(float x,float center,float w){return 1.-smoothstep(w*.46,w,abs(x-center));}
 void main(){
  vec3 eye=normalize(E),g=normalize(N);
  if(!gl_FrontFacing)g=-g;
  vec3 plane=normalize(cross(dFdx(-E),dFdy(-E)));
  vec3 n=normalize(mix(g,plane,.18));
  vec2 uv=vec2(S.x+.59*S.z,S.y-.46*S.z)*scale;
  float rough=stroke(uv)*.69+.25*stroke(vec2(uv.y,-uv.x)*2.56+.35);
  float scuff=stroke(uv*5.13);
  vec3 paint=albedo;
  vec3 key=normalize(mix(vec3(-.67,.69,.43),vec3(.79,.55,.39),daylight));
  vec3 side=mix(vec3(1.,.53,-.49),vec3(-1.,.34,-.39),daylight);
  vec3 K=mix(vec3(.85,.963,1.096),vec3(1.22,1.063,.766),daylight);
  vec3 F=mix(vec3(.425,.482,.558),vec3(.38,.497,.589),daylight);
  float shine=gloss,occlusion=1.;
  if(kind==1.){ // horn growth rings
   float t=tex.y;
   float v=t*32.-4.*t*t+.17*sin(6.283185*tex.x+13.*t)+.05*sin(31.*tex.x)+.32*rough;
   float band=smoothstep(.38,.48,abs(fract(v)-.5));
   paint*=mix(vec3(.43,.39,.38),vec3(1.19,1.12,1.),smoothstep(.03,.86,t));
   paint*=1.-(.24*band+.07*cos(6.28*v))*(1.-smoothstep(.82,.985,t));
  }else if(kind==2.){ // overlapping lozenges sewn onto the sleeves
   vec2 m=vec2(tex.x*16.+tex.y*5.,tex.x*16.-tex.y*5.);
   vec2 q=fract(m);
   float f=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
   float seam=smoothstep(.031,.092+min(.061,fwidth(f)*.22),f);
   float value=fract(sin(dot(floor(m),vec2(152.,37.)))*3355.1);
   paint*=mix(.19,.886+.252*value,seam);
   paint+=vec3(.17,.154,.155)*stripe(q.x,.115,.046)*seam;
   occlusion=.48+.456*smoothstep(0.,.77,1.-tex.y);
  }else if(kind==3.){ // weathered brown straps
   paint*=1.+.34*stroke(vec2(uv.x*7.,uv.y*.73));
  }else if(kind==4.){ // hem-to-shoulder changes of woven cloth
   rough=.42*stroke(tex*vec2(2.,1.5))+.25*stroke(tex*vec2(5.,4.));
   paint*=.79+.31*tex.y;
  }
  float diffuse=dot(n,key)+.33*rough;
  float light=.065+.24*smoothstep(-.285,-.20,diffuse)+.36*smoothstep(.074,.163,diffuse)+.34*smoothstep(.49,.56,diffuse)+.11*max(diffuse,0.);
  float grazing=1.-clamp(dot(eye,n),0.,1.);
  float edge=max(0.,dot(n,normalize(side)));
  float rim=smoothstep(.44,.92,edge+.20*rough);
  float hit=dot(n,normalize(eye+key))+.071*rough;
  float highlight=.063*smoothstep(.7,.76,hit)+.091*smoothstep(.863,.885,hit)+.154*smoothstep(.94,.956,hit)+.142*smoothstep(.983,.993,hit);
  float scratch=smoothstep(.14,.21,scuff+rough*.47);
  vec3 c=paint*(F+light*K*.71);
  c+=K*highlight*shine*(.85+1.6*rough);
  c*=1.+.69*rough+.14*scuff;
  c+=.17*scratch*shine;
  c*=occlusion;
  vec3 rimLight=mix(vec3(1.,.574,.33),vec3(.41,.78,1.),daylight);
  rimLight=mix(rimLight,vec3(.25,.71,1.),min(1.,passage));
  c+=rimLight*(rim*.34+smoothstep(.7,.86,edge)*.12)*(.51+shine*.55);
  c+=K*(.035+.26*smoothstep(.51,.74,grazing+rough*.31))*(.18+shine*.89)*max(.0,dot(n,normalize(key-vec3(0.,0.,.65))));
  if(kind==5.){ // deep smoked glass, two reflected strip lights
   vec3 R=reflect(-eye,n);
   float line=stripe(R.x,-.57,.042)+stripe(R.x,-.46,.014)+.68*stripe(R.x,.67,.038);
   c=vec3(.016,.02,.04)+vec3(.03,.044,.08)*tex.y;
   c+=K*(line*.209+.065*stripe(R.x,-.53,.24))*smoothstep(.15,.75,tex.y);
   c+=vec3(.041,.057,.093)*smoothstep(.6,.98,grazing);
  }else if(kind==6.){c=mix(paint,vec3(.09,.14,.19),smoothstep(.12,.21,scuff+rough*.47)*.96);}
  // Retain a reflected blue bounce in recesses, even in the darkest fold.
  c*=mix(vec3(.214,.24,.321),vec3(1.06),pow(clamp(kind==4.?max(.84,ao):ao,0.,1.),1.265));
  if(passage>.0){
   c*=vec3(.9,1.,1.067)*(.805+.185*passage);
   c+=vec3(.11,.151,.21)*smoothstep(4.,24.,length(E));
  }
  gl_FragColor=vec4(pow(max(vec3(0.),c),vec3(2.2)),1.);
  #include <colorspace_fragment>
 }`
// Batching happens before the material substitution. Hardware instancing,
// hands and rigid components keep the same local coordinate system.
const cache=new Map()
export function ink(root,paints,bake=true){
 if(!sheet.value)sheet.value=brushMap()
 const meshes=[]
 let count=0
 root.traverse(o=>{
  if(!o.isMesh)return
  const n=o.geometry.attributes.position.count
  const attr=new T.BufferAttribute(new Uint8Array(n).fill(243),1,true)
  o.geometry.setAttribute('ambient',attr);meshes.push([attr,count]);count+=n
  o.castShadow=o.receiveShadow=true
  const old=o.material
  if(cache.has(old)){o.material=cache.get(old);return}
  const [hex,shine=.59,kind=0,scale=2.2]=paints.get(old)||[old.color.getHex(),.45]
  const albedo=new T.Color(hex).convertLinearToSRGB()
  const m=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:old.side,uniforms:{
   atlas:sheet,daylight,passage,albedo:{value:albedo},kind:{value:kind},gloss:{value:shine},scale:{value:scale}
  }})
  o.material=m;cache.set(old,m)
 })
 // One byte per vertex, precomputed in the bind pose from 96 ray directions.
 // Ignore stale bakes if the topology changes or a cached download is partial.
 if(!bake)return
 fetch('occlusion.bin?v=8').then(r=>r.ok?r.arrayBuffer():null).then(data=>{
  if(!data||data.byteLength!==count)return
  for(let [attr,start] of meshes){
   attr.array.set(new Uint8Array(data,start,attr.count))
   attr.needsUpdate=true
  }
  dispatchEvent(new Event('finishmap'))
 }).catch(()=>{})
}
