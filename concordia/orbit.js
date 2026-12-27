import * as T from './three.js'
import {group,tube,box,mesh,glow,steel,edge,dark,black,gold,batch,light} from './models.js?v=6'
import {traffic} from './traffic.js?v=6'
function run(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 globe.append(renderer.domElement)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.01,20)
 cam.position.z=3.36;light(scene)
 function resize(){
 if(!globe.clientWidth)return
 const s=Math.min(2304,renderer.capabilities.maxTextureSize,Math.ceil(globe.clientWidth*Math.max(1.4,devicePixelRatio)))
 renderer.setSize(s,s,false)
 }
 new ResizeObserver(()=>{resize();refresh=true}).observe(globe);resize()
 const n=512,raw=new Uint8Array(n*n)
 for(let i=0;i<raw.length;i++)raw[i]=Math.random()*256
 const noise=new T.DataTexture(raw,n,n,T.RedFormat)
 noise.magFilter=noise.minFilter=T.LinearFilter;noise.wrapT=noise.wrapS=T.RepeatWrapping;noise.needsUpdate=true
 let refresh=true
 const load=new T.TextureLoader()
 function terrain(name){
 const tex=load.load(name+'.webp',()=>refresh=true)
 tex.wrapS=T.RepeatWrapping
 tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8)
 return tex
 }
 const albedo=terrain('glacial'),lights=terrain('ecumenopolis')
 const shared={noiseMap:{value:noise},city:{value:0},albedo:{value:albedo},lights:{value:lights},clock:{value:0}}
 const mat=new T.ShaderMaterial({uniforms:shared,
 vertexShader:`varying vec2 tex;varying vec3 norm;
 void main(){norm=normalMatrix*normal;tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`
 varying vec2 tex;varying vec3 norm;
 uniform sampler2D noiseMap,albedo,lights;
 uniform float clock,city;
 float cloudField(vec2 p){
 float a=.52,h=0.;
 for(int i=0;i<6;i++){h+=a*texture2D(noiseMap,p/512.).r;p=p*2.+.6;a*=.49;}
 return h;
 }
 void main(){
 vec3 N=normalize(norm);
 vec3 L=normalize(vec3(-.88,.52,.25));
 float sun=dot(N,L),day=smoothstep(-.16,.69,sun),dusk=exp(-9.*abs(sun));
 float edge=pow(1.-max(0.,N.z),3.);
 // Blend the longitude seam over the last few texels.
 vec2 uv=vec2(tex.x*.977,tex.y);
 float seam=smoothstep(.977,1.,tex.x);
 vec3 atlas=city>.5?texture2D(lights,uv).rgb:texture2D(albedo,uv).rgb;
 if(seam>0.){
 vec2 uv2=vec2(uv.x-.977,uv.y);
 atlas=mix(atlas,city>.5?texture2D(lights,uv2).rgb:texture2D(albedo,uv2).rgb,seam);
 }
 vec2 p=tex*vec2(32.,16.)+vec2(clock,0.);
 float warp=cloudField(p*.5);
 vec2 coord=p*vec2(1.,1.88)+vec2(warp,warp*.76)*3.8;
 float cloud=cloudField(coord);
 float bands=smoothstep(.465,.779,cloud)*smoothstep(.0,.09,min(tex.x,1.-tex.x));
 float micro=texture2D(noiseMap,tex*vec2(4.,2.)).r;
 vec3 haze=mix(vec3(.14,.58,1.),vec3(.49,.25,.95),city);
 vec3 c;
 if(city<.5){
 float ice=smoothstep(.12,.64,atlas.r);
 float relief=atlas.r*ice+micro*.024;
 vec3 R=normalize(N-vec3(dFdx(relief),dFdy(relief),0.)*1.58);
 float land=max(0.,dot(L,R))*.31+max(0.,sun)*.69;
 vec3 ground=pow(atlas,vec3(2.18))*mix(vec3(.46,.77,1.),vec3(.87,.94,1.),ice);
 c=ground*(land*1.1+.014+day*.064);
 vec3 H=normalize(L+vec3(0.,0.,1.));
 c+=vec3(.72,.88,1.)*.9*pow(max(0.,dot(H,N)),46.)*(1.-ice);
 c+=dusk*vec3(.005,.019,.049)*ice;
 }else{
 float lit=pow(max(atlas.r-atlas.b*.82,0.),1.35);
 vec3 night=pow(atlas,vec3(1.68))*vec3(1.61,1.34,1.35);
 c=night*(.9+.24*micro)+lit*vec3(.65,.24,.044);
 c+=day*(.09+atlas.b*.67+micro*.035)*vec3(.45,.38,.76);
 c+=vec3(.023,.037,.065)*max(0.,atlas.b-atlas.r);
 }
 float cc=bands*mix(.87,.49,city);
 c=mix(c,vec3(.81,.89,.99)*(.012+max(sun,0.)*.86),cc);
 c+=haze*(.14*day+.78*edge)*(.115+max(0.,sun))+.032*haze*day;
 c+=vec3(.54,.81,1.)*pow(edge,3.)*smoothstep(-.35,.48,sun)*1.16;
 c+=vec3(.005,.008,.016)*(.58+.42*micro);
 gl_FragColor=vec4(pow(max(c,0.),vec3(.48)),1.);
 }`})
 const planet=mesh(scene,new T.SphereGeometry(1,224,144),mat,0,0,0)
 // Additive scattering above the limb. Separate geometry lets the
 // ships disappear behind the terrain without clipping their trails.
 const air=new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:shared,vertexShader:`varying vec3 N; varying vec3 V;
 void main(){vec4 pos=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;V=-pos.xyz;gl_Position=projectionMatrix*pos;}`,
 fragmentShader:`varying vec3 N; varying vec3 V;uniform float city;
 void main(){
 float dist=abs(dot(normalize(N),normalize(V)));
 float glow=pow(clamp(dist/.398,0.,1.),5.6);
 float light=.12+max(0.,dot(normalize(N),normalize(vec3(-.88,.52,.05))));
 gl_FragColor=vec4(mix(vec3(.18,.64,1.),vec3(.74,.33,1.),city),glow*light*.9);
 }`})
 mesh(planet,new T.SphereGeometry(1.09,160,96),air,0,0,0)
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
 const fly=traffic(scene,less)
 let active,spin=0,speed=0,last=0,draw=true
 window.setWorld=i=>{
 for(const w of worlds)w.visible=false
 active=worlds[i];active.visible=true;draw=true
 fly(i,0,true)
 mat.uniforms.city.value=i===2?1:0
 active.rotation.set([.14,.54,-.18,-.34,.27][i],i*.8+.4,[.22,-.43,.42,-.24,.36][i],'ZXY')
 }
 window.spinWorld=d=>{speed=d*.005;draw=true}
 setWorld(stopIndex)
 function render(t){
 requestAnimationFrame(render)
 if(document.hidden||location.hash||modal.open||!globe.clientWidth)return
 if((!draw&&!refresh&&less)||t-last<22)return
 const dt=Math.min(300,t-last);last=t
 if(surf&&parseFloat(getComputedStyle(globe).opacity)<.01)return
 refresh=false
 fly(stopIndex,dt,false)
 if(!less)shared.clock.value+=dt*.00011
 active.rotation.y+=speed+(less?0:dt*.000046)
 speed*=.84;draw=Math.abs(speed)>.0004
 renderer.render(scene,cam)
 }
 requestAnimationFrame(render)
}
try{run()}catch{globe.replaceChildren()}
