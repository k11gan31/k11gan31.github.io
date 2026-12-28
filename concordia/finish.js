import * as T from './three.js'
import {RGBELoader} from './RGBELoader.js'
import {texture,scratches,hide} from './models.js?v=6'
const rigid=new Set(),lit=new Set()
function alloy(color,roughness,metalness,type='metal'){
 const m=new T.MeshStandardMaterial({color,roughness,metalness,map:type==='leather'?hide:scratches})
 m.bumpMap=m.map;m.bumpScale=type==='leather'?.00083:.00046
 m.envMapIntensity=type==='bone'?.25:.73
 m.customProgramCacheKey=()=>type
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   vec3 worn=texture2D(map,vMapUv).rgb;
   float pits=texture2D(map,vMapUv*3.31+.11).r;
   float polish=smoothstep(.49,.69,worn.r+.33*(pits-.4));
   ${type==='leather'?`
   diffuseColor.rgb*=vec3(1.72,2.43,2.62)*worn+vec3(.11,.06,.05);
   `:type==='bone'?`
   float v=vMapUv.y;
   float vein=sin(28.*vMapUv.x+10.*worn.r+v*12.)*.055;
   float groove=sin(6.2831853*(v*32.-v*v*4.+.17*sin(vMapUv.x*6.283+v*13.)+.05*sin(31.*vMapUv.x)));
   diffuseColor.rgb*=mix(vec3(.06,.055,.05),vec3(.81,.75,.72),pow(v,1.36))*(worn.r*2.55+vein)*(.8+.23*groove);
   diffuseColor.rgb*=1.-.51*smoothstep(.91,1.,v);
   `:`
   float oxide=clamp(worn.r*3.85-.67+.8*(pits-.41),.19,1.83);
   diffuseColor.rgb*=oxide;
   float scrape=smoothstep(.534,.665,worn.r+.26*(pits-.42));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.59,.62,.67),scrape*.85);
   ${type==='paint'?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.041,.048),1.-smoothstep(.26,.334,worn.r+(pits-.4)*.34));':''}
   `}
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  roughnessFactor=clamp(roughnessFactor+(.41-worn.r)*.69-.15*polish+.18*(pits-.45),.19,.96);`)
 }
 if(type!=='bone')rigid.add(m)
 lit.add(m);return m
}
export const armor=alloy(0x343f4a,.407,.78),iron=alloy(0x78818a,.32,.82),burn=alloy(0x18212a,.48,.68)
export const raw=alloy(0x442b25,.74,.06,'leather'),skin=alloy(0x714735,.62,.07,'leather')
export const paint=alloy(0x55b757,.59,.23,'paint'),ivory=alloy(0xa29b94,.55,.06,'bone')
export const optic=new T.MeshPhysicalMaterial({color:0x060d14,clearcoat:.22,clearcoatRoughness:.19,metalness:.94,roughness:.138,envMapIntensity:.53})
lit.add(optic)
const textile=texture('wool.jpg')
function wool(color,scale,sheen){
 const m=new T.MeshPhysicalMaterial({color,side:T.DoubleSide,roughness:.92,sheen,sheenColor:0x72666b,sheenRoughness:.86,normalMap:textile,normalScale:new T.Vector2(scale,scale)})
 lit.add(m);return m
}
export const cloak=wool(0x20161b,.71,.22),wrap=wool(0x17171a,.58,.16),suit=wool(0x15181c,.39,.16)
// Project the finish at a fixed scale in joint space, including bevels.
export function prepare(root){
 root.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=true;o.receiveShadow=true
  if(!rigid.has(o.material))return
  const {position:p,uv:u}=o.geometry.attributes
  const ab=new T.Vector3(),ac=new T.Vector3(),a=new T.Vector3()
  const sz=o.material===paint?6.3:o.material===skin||o.material===raw?5.4:2.5
  for(let j=0;j<p.count;j+=3){
   a.fromBufferAttribute(p,j)
   ab.fromBufferAttribute(p,j+1).sub(a).cross(ac.fromBufferAttribute(p,j+2).sub(a))
   const x=Math.abs(ab.x),y=Math.abs(ab.y),z=Math.abs(ab.z)
   for(let k=j;k<j+3;k++){
    const s=(x>y&&x>z?p.getZ(k):p.getX(k))*sz
    const t=(y>x&&y>z?p.getZ(k):p.getY(k))*sz
    u.setXY(k,s+.104*t+.25,t-.104*s+.03)
   }
  }
 })
 new RGBELoader().load('foundry.hdr',tex=>{
  tex.mapping=T.EquirectangularReflectionMapping
  for(const m of lit){m.envMap=tex;m.needsUpdate=true}
  dispatchEvent(new Event('finishmap'))
 },undefined,()=>{})
}
