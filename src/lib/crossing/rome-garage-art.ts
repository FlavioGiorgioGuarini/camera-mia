import * as T from 'three'
import type {World} from './api'
import {elevator} from './rome-lift'

const {sin,cos,PI}=Math
const {smoothstep:step,lerp:mix,clamp}=T.MathUtils
const spacing=5.25, angle=.49
const bay=(i:number)=>(2-i)*spacing

// Project the arches and overhead luminaires onto the wet slab. Sampling the
// plane of each light from its virtual image keeps highlights moving with the
// lens without a mirror camera or an extra render of the five cars.
function basalt(random:()=>number){
 const grain=new T.DataTexture(Uint8Array.from({length:128*128},()=>random()*255),128,128,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.magFilter=grain.minFilter=T.LinearFilter
 grain.needsUpdate=true
 const focus={value:0},time={value:0},occupied={value:new Float32Array(5)}
 const material=new T.ShaderMaterial({
  uniforms:{grain:{value:grain},focus,time,occupied},
  vertexShader:`
   varying vec2 floorXZ;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    floorXZ=p.xz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform sampler2D grain;
   uniform float focus,time;
   uniform float occupied[5];
   varying vec2 floorXZ;
   const vec3 amber=vec3(1.,.29,.043),ice=vec3(.39,.8,1.);
   float lane(float x){return clamp(floor(x/${spacing}+.5),-2.,2.)*${spacing};}
   float box(vec2 p,vec2 size,float blur){
    vec2 d=abs(p)-size;
    return 1.-smoothstep(-blur,blur,max(d.x,d.y));
   }
   void main(){
    vec2 p=floorXZ;
    float x=lane(p.x);
    vec2 d=p-vec2(x,0.);
    float selected=1.-smoothstep(0.,4.,abs(focus-x));
    float n=texture2D(grain,p*vec2(.26,.64)).r;
    float wet=texture2D(grain,p*vec2(.012,.036)).r;
    vec2 r=p+(p-cameraPosition.xz)/max(.4,cameraPosition.y)*3.35;
    r+=vec2(n-.5,wet-.5)*vec2(.4,.85);
    vec2 q=r-vec2(lane(r.x),.65);
    float loop=abs(length(q)-1.96);
    float sheen=.045/(.06+loop*loop);
    float strip=abs(abs(q.x)-2.15);
    float gold=.085/(.17+strip*strip)/(1.+.085*(q.y-3.)*(q.y-3.));
    vec3 col=vec3(.014,.023,.032)*(.38+wet);
    col+=(ice*sheen+amber*gold)*(.12+.46*n)*wet;
    col+=mix(ice,amber,selected)*(.12+selected*.14)/(1.+dot(d,d)*.38);
    // Recessed plate edges, transverse expansion joints and parking stops.
    vec2 seam=abs(fract(p/vec2(${spacing},2.)+vec2(.5,.2))-.5);
    col*=.55+.45*smoothstep(.001,.006,.5-max(seam.x,seam.y));
    vec2 a=abs(d);
    col+=amber*.23*box(vec2(a.x-2.28,d.y),vec2(.014,3.),.012);
    col+=ice*.21*box(vec2(a.x-1.94,d.y+3.),vec2(.36,.018),.012);
    col+=amber*selected*box(vec2(d.x,d.y+3.26-a.x*.23),vec2(.76,.048),.015)*1.75;
    // Rotated contact shadow and a softer occlusion lobe under the chassis.
    vec2 local=mat2(${cos(angle)},-${sin(angle)},${sin(angle)},${cos(angle)})*d;
    float car=occupied[int(clamp(2.5-x/${spacing},0.,4.))];
    col*=1.-.77*car*box(local,vec2(1.02,2.1),.59);
    col*=1.-.7*car*box(local,vec2(.95,1.97),.17);
    // Light chases along the approach, then forks towards each lift bay.
    vec2 rail=vec2(abs(p.x)-.96,abs(fract(p.y+.5)-.5));
    vec2 branch=vec2(abs(fract(p.x+.5)-.5),p.y+4.);
    float path=step(p.y,-4.)*box(rail,vec2(.04,.18),.022);
    path+=step(abs(p.x),11.)*box(branch,vec2(.18,.04),.022);
    float pulse=.5+.5*cos((abs(p.x)+p.y)*.71-time*4.);
    col*=.62+.53*n;
    col+=ice*path*(.44+1.6*pulse);
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const floor=new T.Mesh(new T.PlaneGeometry(42,32),material)
 floor.rotation.x=-PI/2
 floor.position.z=-4
 return {floor,grain,focus,time,occupied}
}

export function garageArt(w:World){
 const {scene,camera}=w,old={fog:scene.fog,bg:scene.background,fov:camera.fov,cinematic:w.cinematic}
 const group=(parent:T.Object3D)=>{const g=new T.Group();parent.add(g);return g}
 const room=group(scene),hall=group(room),lift=elevator(room)
 const slots=Array.from({length:5},(_,i)=>{
  const g=group(hall);g.position.x=bay(i);g.rotation.y=-angle;return g
 })
 const fog=new T.FogExp2(0x10202b,.033)
 scene.fog=fog;scene.background=new T.Color(0x070d13)
 let seed=7103
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const {floor,grain,focus,time,occupied}=basalt(random)
 hall.add(floor)
 const key=new T.DirectionalLight(0xffebce,1.88),edge=new T.DirectionalLight(0x89dcff,2.14)
 const lamp=new T.PointLight(0xffe6c6,39,7.8,2)
 key.position.set(4,7,-4);edge.position.set(-5,3,7)
 room.add(key,edge,lamp,new T.HemisphereLight(0xbcd8ff,0x714330,1.14))

 // Four material batches cover the entire stationary arcade.
 const cube=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,0)
 const metal=new T.MeshLambertMaterial(),emitter=new T.MeshBasicMaterial({toneMapped:false})
 const basaltMat=new T.MeshLambertMaterial({flatShading:true})
 const plane=new T.PlaneGeometry()
 const pixels=new Uint8Array(32*32*4).fill(255)
 for(let i=0;i<1024;i++){
  const radius=Math.hypot((i%32)-15.5,Math.floor(i/32)-15.5)/16
  pixels[i*4+3]=255*Math.max(0,1-radius)**3
 }
 const soft=new T.DataTexture(pixels,32,32)
 soft.magFilter=soft.minFilter=T.LinearFilter;soft.needsUpdate=true
 const glow=new T.MeshBasicMaterial({map:soft,transparent:true,opacity:.35,depthWrite:false,
  side:T.BackSide,blending:T.AdditiveBlending,fog:false})
 const batches=new Map<T.Object3D,Map<T.Material,{matrix:T.Matrix4,color:number}[]>>()
 const dummy=new T.Object3D()
 function block(g:T.Object3D,c:number,x:number,y:number,z:number,sx:number,sy:number,sz:number,
   rz=0,mat:T.Material=metal,ry=0,rx=0){
  if(!batches.has(g))batches.set(g,new Map())
  const sets=batches.get(g)!
  if(!sets.has(mat))sets.set(mat,[])
  dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz)
  dummy.updateMatrix()
  sets.get(mat)!.push({matrix:dummy.matrix.clone(),color:c})
 }
 const iron=0x202c34,brass=0xb4763d,steel=0x51616a,ice=0xadf6ff,amber=0xff9949
 const sides=[-1,1]
 const strata=[0x302d2d,0x383c3e,0x444444,0x433934,0x242c32]
 // Broken faces of the excavation continue up past the arcade into the roof.
 for(let row=0;row<8;row++){
  for(let i=-13;i<=13;i++){
   const c=strata[Math.floor(random()*strata.length)]
   const x=i*1.48+random(),y=row*1.18
   block(hall,c,x,y,8.35+random(),2.45,1.6,2.2,random(),basaltMat,random(),random())
   block(hall,c,x,9.3+random(),6-row*2.35,2.5,1.7,2.8,random(),basaltMat,random())
   if(i%2===0)for(const s of sides)
    block(hall,c,s*(17+random()),y,i*1.65,2.5,1.8,3,random(),basaltMat,random(),random())
  }
 }
 for(let i=0;i<5;i++){
  const x=bay(i)
  block(hall,0x111921,x,2.8,5.46,4.52,5.6,.24)
  for(let j=0;j<20;j++)block(hall,iron,x,j*.22+.09,5.25,4.46,.125,.23,0,metal,0,-.32)
  for(const s of sides){
   for(let j=0;j<7;j++)
    block(hall,j%2?0x514639:0x665549,x+s*2.38,.21+j*.414,4.73,.45,.4,1.35)
   block(hall,brass,x+s*2.09,1.44,4.4,.15,2.88,.14)
   block(hall,amber,x+s*2.09,1.44,4.31,.048,2.88,.04,0,emitter)
   block(hall,amber,x+s*2.09,1.57,4.26,1.52,5.55,1,0,glow)
   block(hall,iron,x+s*2.35,2.38,1.16,.19,4.76,.22)
   block(hall,ice,x+s*2.35,1.48,1.04,.052,2.24,.025,0,emitter)
   block(hall,ice,x+s*2.35,1.48,.99,1.28,5,1,0,glow)
   block(hall,brass,x+s*2.35,.67,1.16,.33,.13,.33)
   block(hall,iron,x+s*2.35,4.94,.04,.32,.4,9.3)
   for(let j=0;j<3;j++)
    block(hall,j===1?brass:steel,x+s*(1.72+j*.175),5.24,.1,.11,.11,11.86)
  }
  for(let j=0;j<23;j++){
   const a=(j+.5)*PI/23
   block(hall,j===11?0x8e7453:0x625448,x+2.38*cos(a),2.89+2.38*sin(a),4.73,.47,.304,1.35,a)
   block(hall,amber,x+2.09*cos(a),2.89+2.09*sin(a),4.31,.048,.29,.04,a,emitter)
  }
  // The cut-out Roman numerals are part of the shutters, visible above the roofline.
  const id=['I','II','III','IV','V'][i]
  let u=x+(id.includes('V')?.34:0)+(id.length-1)*.185
  for(const ch of id){
   if(ch==='V')for(const s of sides)block(hall,amber,u+s*.176,2.49,5.05,.085,1.08,.04,-s*.34,emitter)
   else block(hall,amber,u,2.49,5.05,.085,1.02,.04,0,emitter)
   u-=.37
  }
  for(let j=0;j<40;j++){
   const a=j*PI/20,bx=x+1.96*sin(a),bz=.65+1.96*cos(a)
   block(hall,iron,bx,3.47,bz,.33,.18,.18,0,metal,a)
   block(hall,j%10===0?amber:ice,bx,3.35,bz,.298,.065,.13,0,emitter,a)
   if(j%10===0)block(hall,steel,bx,5.53,bz,.036,4,.036)
  }
  block(hall,ice,x,3.35,-1.45,7,1.93,1,0,glow)
  block(hall,amber,x,2.51,4.95,2.56,2.94,1,0,glow)
 }

 const meshes:T.InstancedMesh[]=[]
 for(const [parent,sets] of batches)for(const [mat,items] of sets){
  const mesh=new T.InstancedMesh(mat===basaltMat?stone:mat===glow?plane:cube,mat,items.length)
  const tint=new T.Color()
  items.forEach((v,i)=>{mesh.setMatrixAt(i,v.matrix);mesh.setColorAt(i,tint.setHex(v.color))})
  meshes.push(mesh);parent.add(mesh)
 }
 batches.clear()

 let center=NaN,speed=0
 function tick(age:number,selected:number,dt:number){
  const t=w.reduced?5.5:age
  const descent=15*(1-step(t,.18,3.2)),inspect=1-step(t,1.28,2.86)
  const exit=step(t,3.57,4.36),push=step(t,4.36,5.5)
  lift.tick(t)
  // Reveal the hall when the original cabin doors begin to open.
  hall.visible=t>=2.76
  if(hall.visible)for(let i=0;i<5;i++)occupied.value[i]=slots[i].children.length?1:0
  const target=bay(clamp(selected,0,4))
  // A critically damped tracking shot stays continuous through a reversal.
  if(w.reduced||!Number.isFinite(center)){center=target;speed=0}
  const delta=center-target,rate=speed+delta*10,fall=Math.exp(-10*dt)
  center=target+(delta+rate*dt)*fall
  speed=(speed-10*rate*dt)*fall
  const x=center*push
  focus.value=center;time.value=w.reduced?0:t
  lamp.position.set(x,descent+mix(2.65,3.18,exit),mix(-12.64,-1.69,exit))
  lamp.intensity=mix(4.5,39,exit)
  const aspect=clamp(camera.aspect,.3,2.3),narrow=1-step(aspect,.44,1.12)
  const distance=7.23+1.9*narrow
  const orbit=w.reduced?0:Math.sin(Math.max(t-5.5,0)*.35)
  const fov=mix(64+narrow*12,2*Math.atan(Math.max(2.04,2.88/aspect)/distance)*180/Math.PI,push)
  w.cinematic=true
  camera.position.set(x-.29*inspect+push*(.54+orbit*.74),descent+mix(1.59+.47*exit,1.19+orbit*.14,push),
   mix(mix(-13.07,-10.51,exit),-distance,push))
  camera.lookAt(x-1.6*inspect+.4*push,descent+mix(1.38+.58*inspect,.56,push),mix(-11.2,0,exit))
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
 }
 function dispose(){
  scene.remove(room);lift.dispose()
  for(const g of slots)g.clear()
  for(const mesh of meshes)mesh.dispose()
  for(const asset of [cube,stone,plane,soft,glow,metal,emitter,basaltMat,floor.geometry,floor.material,grain])asset.dispose()
  scene.fog=old.fog;scene.background=old.bg;w.cinematic=old.cinematic
  camera.fov=old.fov;camera.updateProjectionMatrix()
 }
 return {slots,tick,dispose,ready:lift.ready,failed:lift.failed}
}
