import * as T from './three.js'
import {group,tube,box,mesh,glow,steel,edge,dark,black,gold,batch,light} from './models.js?v=4'
function run(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 globe.append(renderer.domElement)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.01,20)
 cam.position.z=3.45;light(scene)
 function resize(){
 if(!globe.clientWidth)return
 const s=Math.min(1152,globe.clientWidth*devicePixelRatio)
 renderer.setSize(s,s,false)
 }
 new ResizeObserver(resize).observe(globe);resize()
 const n=512,raw=new Uint8Array(n*n)
 for(let i=0;i<raw.length;i++)raw[i]=Math.random()*256
 const noise=new T.DataTexture(raw,n,n,T.RedFormat)
 noise.magFilter=noise.minFilter=T.LinearFilter;noise.wrapT=noise.wrapS=T.RepeatWrapping;noise.needsUpdate=true
 const mat=new T.ShaderMaterial({uniforms:{noiseMap:{value:noise},city:{value:0}},
 vertexShader:`varying vec2 vUv;varying vec3 norm;
 void main(){norm=normalMatrix*normal;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec2 vUv;varying vec3 norm;uniform sampler2D noiseMap;uniform float city;
 float field(vec2 p){
 float h=0.;float a=.5;for(int i=0;i<9;i++){h+=a*texture2D(noiseMap,p/512.).r;p=p*2.+9.;a*=.51;}return h;}
 void main(){
 vec3 N=normalize(norm);
 vec2 p=vUv*vec2(16.,8.);
 float w=field(p+92.);
 float h=field(p+vec2(w,field(p+8.))*2.3);
 float cracks=abs(h-.48);
 float rock=field(p*5.+h);
 float cloud=field(p*vec2(2.,4.)+2.2*w);
 float rough=field(p*47.);
 vec3 base=mix(vec3(.025,.084,.116),vec3(.69,.79,.84),smoothstep(.44,.54,h+.065*rock));
 base*=.48+.59*rock+rough*.22;
 base=mix(base,vec3(.9,.9,1.),smoothstep(.51,.75,cloud)*.8);
 float relief=(rock*.13+h+rough*.035)*smoothstep(.4,.47,h);
 vec3 R=normalize(N+vec3(dFdx(relief),dFdy(relief),0.)*13.);
 vec3 L=normalize(vec3(-.72,.62,.3));
 float day=dot(L,N),lit=max(0.,day*.56+dot(L,R)*.44);
 float rim=pow(1.-max(0.,N.z),3.);
 vec3 tint=mix(vec3(.26,.64,1.),vec3(.65,.37,1.),city);
 vec3 surface=mix(base,base*.27+vec3(.07,.028,.09),city);
 vec3 c=surface*(.012+lit*1.6)+tint*(rim*.85+.02)*max(.09,day+.41);
 float roads=smoothstep(.84,.98,texture2D(noiseMap,p*.43).r)+.45*(1.-smoothstep(.0,.005,abs(fract(rock*1.5)-.68)));
 c+=vec3(1.,.43,.13)*roads*smoothstep(.44,.61,h)*(.02+city*1.9)*(1.-smoothstep(.05,.5,day));
 gl_FragColor=vec4(pow(c,vec3(.48)),1.);
 }`})
 const planet=mesh(scene,new T.SphereGeometry(1,128,96),mat,0,0,0)
 const lamp=glow(0xffad57),led=glow(0x8cdde9)
 function station(kind){
 const p=group()
 for(let j=0;j<(kind?2:1);j++){
 let ring=group(p,0,kind?j*.5-.25:0,0)
 for(let i=0;i<64;i++){
 const seg=group(ring);seg.rotation.y=i*Math.PI/32
 box(seg,i%4?dark:edge,.78,0,0,.23,.11,.074)
 box(seg,i%3?steel:black,.79,.073,0,.14,.036,.065)
 box(seg,i%4?lamp:led,.899,0,0,.01,.017,.05)
 if(i%8===0){
 box(seg,steel,.44,0,0,.73,.093,.09)
 box(seg,black,.81,.07,0,.31,.17,.15)
 box(seg,gold,.81,.16,0,.28,.031,.13)
 for(let k=0;k<4;k++)box(seg,led,.966,.117-k*.023,0,.017,.009,.125)
 }
 }}
 for(let i=0;i<27;i++){
 let r=.11+.22*Math.sin(i/26*Math.PI)**4+(i%4===0?.05:0)
 tube(p,i%5?steel:black,0,(i-13)*.045,0,.043,r,r,'y',24)
 }
 for(let i=0;i<14;i++)tube(p,i%4?dark:gold,.069*Math.cos(i),.6,.069*Math.sin(i),.12+Math.random()*.56,.006,.009,'y',6)
 return batch(p)
 }
 const dock1=station(false),dock2=station(true)
 scene.add(dock1,dock2)
 const rock=group(scene)
 for(let i=0;i<40;i++){
 const g=new T.IcosahedronGeometry(1,i?1:27),v=g.attributes.position
 const cache=new Map()
 for(let j=0;j<v.count;j++){
 const a=v.getX(j),b=v.getY(j),c=v.getZ(j),key=[a,b,c].join(',')
 if(!cache.has(key))cache.set(key,.8+.09*Math.sin(a*7+b*3)*Math.sin(b*6-c*3)+.07*Math.random()+.07*Math.cos(a*10+c*6))
 const d=cache.get(key);v.setXYZ(j,a*d,b*d*.79,c*d)
 }
 g.computeVertexNormals()
 const a=mesh(rock,g,i%2?dark:black,0,0,0)
 if(i){a.scale.setScalar(.012+Math.random()**3*.094);a.position.set(Math.cos(i)*1.08,(Math.random()-.5)*.53,Math.sin(i)*1.04)}
 }
 batch(rock)
 const worlds=[planet,dock1,planet,rock,dock2]
 let active,spin=0,speed=0,last=0,draw=true
 window.setWorld=i=>{
 for(const w of worlds)w.visible=false
 active=worlds[i];active.visible=true;draw=true
 mat.uniforms.city.value=i===2?1:0
 active.rotation.set([.14,.54,-.18,-.34,.27][i],i*.8+.4,[.22,-.43,.42,-.24,.36][i],'ZXY')
 }
 window.spinWorld=d=>{speed=d*.005;draw=true}
 setWorld(stopIndex)
 function render(t){
 requestAnimationFrame(render)
 if(document.hidden||location.hash||modal.open||!globe.clientWidth)return
 if(!draw&&less||t-last<32)return
 const dt=Math.min(100,t-last);last=t
 if(surf&&parseFloat(getComputedStyle(globe).opacity)<.01)return
 active.rotation.y+=speed+(less?0:dt*.000060)
 speed*=.84;draw=Math.abs(speed)>.0004
 renderer.render(scene,cam)
 }
 requestAnimationFrame(render)
}
try{run()}catch{globe.replaceChildren()}
