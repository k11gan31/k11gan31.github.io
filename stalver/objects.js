// Small convex meshes in model space, projected with a movable orthographic camera.
function model(n){return '<div class="object"><canvas id="model" width="1080" height="520" aria-label="'+gear[n][0]+'. Вращайте пальцем или стрелками." tabindex="0"></canvas><div class="actions">'+btn('↶','rotateObject(-.4)')+btn('↷','rotateObject(.4)')+btn('Сбросить','rotateObject(0)')+([4,5].includes(n)?btn('Активировать','ignite(this)'):'')+'</div></div>'}
let rotateObject,ignite
function mount(n){
 const c=$('#model'),ctx=c.getContext('2d'),faces=[],gold=[190,137,62],dark=[51,55,62],steel=[139,155,170],red=[127,31,23],silver=[204,209,212]
 const edges=[[-1,-1],[1,-1],[1,1],[-1,1]]
 function prism(x,y,z,w,h,d,col,r=0,seg=0,taper=1){
  const loop=seg?Array.from({length:seg},(_,j)=>[Math.cos(j*2*Math.PI/seg),Math.sin(j*2*Math.PI/seg)]):edges
  const layer=k=>loop.map(([a,b])=>{let u=k*w/2,v=a*h/2*(k===1?taper:1);return [x+u*Math.cos(r)-v*Math.sin(r),y+u*Math.sin(r)+v*Math.cos(r),z+b*d/2*(k===1?taper:1)]})
  let A=layer(-1),B=layer(1);faces.push([A,col],[B,col]);A.forEach((v,j)=>{let k=(j+1)%A.length;faces.push([[v,A[k],B[k],B[j]],col])})
 }
 function cross(x,y,z,r,col){
  for(let j=0;j<4;j++){let a=j*Math.PI/2;prism(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,z,r,r*.32,.05,col,a,0,2.6)}
 }
 function grip(x,w,y=0,r=0){prism(x,y,0,w,.38,.38,red,r,12);for(let j=-w/2;j<=w/2;j+=.14)prism(x+j*Math.cos(r),y+j*Math.sin(r),0,.045,.41,.41,dark,r,12)}
 if(n===3){
  prism(-.45,.4,0,5.5,1.78,1.08,dark);prism(-.8,.54,0,4.86,1.24,1.16,[35,38,45]);prism(-.4,1.36,0,5.3,.16,.75,steel)
  for(let j=0;j<18;j++)prism(-2.91+j*.29,1.48,0,.13,.12,.67,dark)
  prism(-2.6,-1.12,0,1.9,.65,.66,dark,1.28);prism(-1.79,-1.26,0,1,.12,.2,steel);prism(-1.3,-.85,0,.9,.12,.2,steel,1.6);prism(-1.9,-.72,0,.55,.13,.11,gold,1.3)
  for(let i=0;i<9;i++)prism(.7+.006*i*i,-.52-i*.19,0,1.29,.22,.79,i%3?dark:steel,.055*i)
  prism(2,.44,0,.83,1.85,1.22,steel);prism(2.97,.75,0,1.22,.91,.91,dark,0,18);prism(3.48,.75,0,.4,1,1,steel,0,20);prism(3.69,.75,0,.03,.67,.67,[7,8,10],0,20);prism(2.8,-.06,0,.8,.48,.48,steel,0,14)
  for(let s of [-1,1]){cross(-.8,.52,.6*s,.55,silver);for(let j=0;j<4;j++)prism(1.73+j*.18,.6,.62*s,.1,1.07,.04,dark);prism(-2.38,.5,.61*s,1,.27,.07,steel)}
 }else if(n===6){
  grip(-1.9,3.4);prism(.98,0,0,3.3,.39,.39,[115,69,36],0,12);prism(2.41,0,0,1.24,2.8,1.18,dark);for(let s of [-1,1]){prism(2.41,1.36*s,0,1.42,.38,1.31,steel);prism(2.41,.94*s,0,1.3,.12,1.25,gold);cross(2.41,0,.62*s,.49,gold)}
 }else{
  grip(-2.85,1.96);prism(-4,0,0,.48,.58,.58,gold,0,10,.77)
  for(let x of [-3.8,-3.65,-2,-1.83])prism(x,0,0,.1,.54,.54,gold,0,12)
  for(let s of [-1,1]){prism(-1.67,s*.73,0,1.45,.26,.35,gold,s*1.69);prism(-1.78,s*1.44,0,.36,.4,.42,gold,s*.35);prism(-1.52,0,s*.24,.61,.64,.15,gold,.78);cross(-1.52,0,s*.34,.3,dark)}
  for(let s of [-1,1])for(let u of [-1,1]){
    let a=[-1.48,0,s*.17],b=[-1.48,u*.43,0],d=[3.08,u*.35,0],e=[3.08,0,s*.11],tip=[4.44,0,0],col=n===5?[43,47,61]:steel
    faces.push([[a,b,d,e],col],[[e,d,tip],col],[[b,d,[3.08,u*.3,s*.018],[-1.48,u*.37,s*.025]],silver])
  }
  for(let s of [-1,1])for(let j=0;j<6;j++)prism(-1.04+j*.33,0,s*(.17-j*.004),.16,.064,.014,gold,.6)
 }
 let yaw=-.28,pitch=.28,tilt=n===3?-.05:.19,power=false,drag
 function draw(){
  let cs=Math.cos(yaw),sn=Math.sin(yaw),co=Math.cos(pitch),si=Math.sin(pitch)
  function project([x,y,z]){let a=x*cs+z*sn,b=z*cs-x*sn,d=y*co-b*si;return [540+110*(a*Math.cos(tilt)-d*Math.sin(tilt)),260-110*(a*Math.sin(tilt)+d*Math.cos(tilt)),b*co+y*si]}
  ctx.clearRect(0,0,c.width,c.height)
  if(power){ctx.shadowColor='#8eeaff';ctx.shadowBlur=30;ctx.strokeStyle='#88eaff';ctx.lineWidth=15;for(let u of [-1,1]){ctx.beginPath();[[-1.3,u*.43,0],[3.08,u*.35,0],[4.44,0,0]].map(project).forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()}ctx.shadowBlur=0}
  let polys=faces.map(([f,col])=>{let pts=f.map(project);return {pts,col,z:pts.reduce((a,v)=>a+v[2],0)/pts.length}}).sort((a,b)=>a.z-b.z)
  for(let {pts,col} of polys){
   let [p,q,r]=pts,sub=v=>[(v[0]-p[0])/110,(v[1]-p[1])/110,v[2]-p[2]], [a,b,d]=sub(q),[x,y,z]=sub(r),nx=b*z-d*y,ny=d*x-a*z,nz=a*y-b*x
   let light=.38+Math.abs((nx*.29-ny*.63+nz*.8)/(Math.hypot(nx,ny,nz)||1))
   ctx.beginPath();pts.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle='rgb('+col.map(v=>Math.min(255,v*light)).join(',')+')';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#ffffff29';ctx.stroke()
  }
 }
 rotateObject=d=>{if(!d){pitch=.28;yaw=-.28}else yaw+=d;draw()}
 ignite=b=>{power=!power;b.textContent=power?'Отключить':'Активировать';tone(180);draw()}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
 c.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.014;pitch=drag[3]+(e.clientY-drag[1])*.018;draw()}}
 c.onlostpointercapture=()=>drag=null
 c.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();if(e.key==='ArrowUp'||e.key==='ArrowDown')pitch+=e.key==='ArrowUp'?.25:-.25;else yaw+=e.key==='ArrowRight'?.25:-.25;draw()}}
 draw()
}
