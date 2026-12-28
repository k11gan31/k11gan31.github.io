import * as T from './three.js'
// Lens pass for the corridor. Depth is reconstructed in camera space so the
// circle of confusion follows the actor through the tracking shot.
export function cineLens(renderer){
 if(!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float'))return null
 let target
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,2)
 cam.position.z=1
 const size=new T.Vector2(),focus={value:5},fade={value:1},pixel={value:new T.Vector2()}
 const material=new T.ShaderMaterial({
  uniforms:{focus,fade,pixel,colour:{value:null},zMap:{value:null}},
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 coord;
   uniform sampler2D colour,zMap;
   uniform float focus,fade;
   uniform vec2 pixel;
   float depth(vec2 p){return 2./(100.-texture2D(zMap,p).x*99.98);}
   void main(){
    vec2 p=coord;
    float z=depth(p);
    vec3 base=texture2D(colour,p).rgb;
    float blur=smoothstep(.12,1.22,abs(focus/z-1.))*fade;
    if(z>focus)blur=smoothstep(.049,.61,1.-focus/z)*fade;
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    vec2 r=vec2(cos(6.28318*noise),sin(6.28318*noise));
    vec3 sum=base,bloom=vec3(0.);
    float n=1.,ao=0.;
    for(int i=0;i<16;i++){
     r=mat2(-.73737,.67549,-.67549,-.73737)*r;
     float t=(float(i)+noise)/16.;
     vec2 off=r*sqrt(t)*pixel;
     float nearZ=z-depth(p+off*clamp(91./z,4.,26.));
     ao+=smoothstep(.015,.2,nearZ)*(1.-smoothstep(.22,1.24,nearZ));
     vec2 coord2=p+off*blur*6.7;
     float w=1.-smoothstep(.58,1.24,z-depth(coord2));
     sum+=texture2D(colour,coord2).rgb*w;n+=w;
     vec3 c=texture2D(colour,p+off*17.).rgb;
     bloom+=max(c-.57,vec3(0.));
    }
    vec3 c=(sum/n)*(1.-ao*.041*fade)+bloom*.014*fade;
    c*=1.-.43*dot(p-.5,p-.5)*fade;
    c*=mix(vec3(1.),vec3(.996,1.035,1.08),fade);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(noise-.5)*.025*fade;
   }`
 })
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),material)
 plane.frustumCulled=false;scene.add(plane)
 function dispose(){
  if(target){target.depthTexture?.dispose();target.dispose();target=null}
 }
 return {dispose,draw(world,camera,subject,t){
  renderer.getDrawingBufferSize(size)
  if(!target||size.x!==target.width||size.y!==target.height){
   dispose()
   target=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(size.x,size.y),samples:2})
   pixel.value.set(Math.max(.65,size.y/900)/size.x,Math.max(.65,size.y/900)/size.y)
   material.uniforms.colour.value=target.texture;material.uniforms.zMap.value=target.depthTexture
  }
  const k=T.MathUtils.smoothstep(t,3.55,5.34)
  fade.value=1-T.MathUtils.smoothstep(t,5.35,6.79)
  camera.updateMatrixWorld()
  const point=subject.position.clone();point.y+=4.93
  point.lerp(new T.Vector3(0,0,.3),k)
  focus.value=-point.applyMatrix4(camera.matrixWorldInverse).z-.28*(1-k)
  renderer.setRenderTarget(target);renderer.render(world,camera)
  renderer.setRenderTarget(null);renderer.render(scene,cam)
 }}
}
