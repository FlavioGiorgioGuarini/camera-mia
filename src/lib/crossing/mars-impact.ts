import * as T from 'three'
import type {World} from './api'
import {ease,group,put,random,tau,V} from './orbit'
import {sampleBed} from './mars-soil.ts'

// Keep the planet's existing shell and draw budget. The closest point on
// a view ray cuts a progressively thinner column above the solid radius.
// Attenuate the night side instead of drawing a uniformly bright outline.
export function entryLight(planet:T.Group,key:T.Vector3){
 const light=key.clone().normalize()
 planet.traverse(child=>{
  if(!(child instanceof T.Mesh)||!(child.material instanceof T.ShaderMaterial))return
  const air=child.material
  air.uniforms.sunward={value:light}
  air.fragmentShader=`
   varying vec3 v,n;
   uniform vec3 tint,sunward;
   void main(){
    vec3 surface=normalize(n),toSun=mat3(viewMatrix)*sunward;
    float mu=clamp(dot(surface,normalize(v)),0.,1.);
    float altitude=max(0.,50.82*sqrt(1.-mu*mu)-50.);
    float path=inversesqrt(.015+mu*mu);
    float column=exp(-4.6*altitude)*(1.-exp(-.235*max(0.,path-.985)));
    float light=smoothstep(-.21,.56,dot(surface,toSun));
    vec3 dust=mix(tint,vec3(1.,.53,.29),light);
    vec3 blue=vec3(.11,.29,.58)*smoothstep(.06,.68,altitude)*light;
    gl_FragColor=vec4(dust+blue,column*(.165+.76*light));
    #include <colorspace_fragment>
   }`
 })
}

// A buckled skin split along the rivet line. Exposed metal and the outer
// tear are separate faces, so heating does not turn the whole hull orange.
function plating(){
 const points:number[]=[],colors:number[]=[]
 const color=new T.Color()
 const rim=[[-.48,-.19],[-.32,-.27],[-.19,-.153],[-.041,-.231],[.014,-.085],
  [.146,-.194],[.39,-.08],[.48,-.105],[.52,.181],[.12,.25],[-.32,.196],[-.5,.129]]
 function corner(x:number,y:number,d:number,tint:number){
  color.setHex(tint)
  points.push(x+.28*y,y,d+.29*x*x-.085*y)
  colors.push(color.r,color.g,color.b)
 }
 for(let i=0;i<rim.length;i++){
  const [x,y]=rim[i],[a,b]=rim[(i+1)%rim.length]
  const hot=i<7?0xff6818:0x393042
  for(const s of [-1,1]){
   const face=s===1?0x8094a4:0x423e4c
   corner(0,.036,.027*s,face)
   corner(s===1?x:a,s===1?y:b,.027*s,face)
   corner(s===1?a:x,s===1?b:y,.027*s,face)
  }
  corner(x,y,-.027,hot);corner(a,b,-.027,hot);corner(a,b,.027,hot)
  corner(x,y,-.027,hot);corner(a,b,.027,hot);corner(x,y,.027,hot)
 }
 function rib(x:number,y:number,width:number,depth:number,thickness:number,tint:number){
  const box=new T.BoxGeometry(width,depth,thickness).translate(x,y,0).toNonIndexed()
  const p=box.attributes.position
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i)
   corner(u,v,p.getZ(i),tint)
  }
  box.dispose()
 }
 rib(-.32,-.042,.038,.449,.084,0xd1c2b0)
 rib(.14,.02,.031,.425,.078,0x363948)
 rib(.348,.04,.045,.276,.081,0xa09289)
 rib(-.149,.117,.38,.032,.105,0x85e4dc)
 const plate=new T.BufferGeometry()
 plate.setAttribute('position',new T.Float32BufferAttribute(points,3))
 plate.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 plate.computeVertexNormals()
 return plate
}

// Taper the luminous wake in three dimensions. Sides cool from yellow to rust.
function plasma(full:boolean){
 const geo=new T.CylinderGeometry(.02,1,1,full?6:5,full?4:3,true).translate(0,.5,0)
 const p=geo.attributes.position,colors:number[]=[]
 for(let i=0;i<p.count;i++){
  const t=p.getY(i)
  colors.push(1,.044+.63*(1-t)**4,.014+.24*(1-t)**6,(1-t)**2)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 return geo
}

// Small, deterministic, softly broken dust billow shared by all ejecta.
function dustMap(){
 const size=64,bytes=new Uint8Array(size*size*4),gen=random(821)
 for(let i=0;i<size*size;i++){
  const x=(i%size-31.5)/32,y=(Math.floor(i/size)-31.5)/32
  const swirl=Math.sin(13*x+Math.cos(9*y)*2)+Math.sin(14*y+3*x)
  const rim=1-Math.hypot(x,y)+.084*swirl
  const grain=.71+.14*swirl
  const shade=163+51*y-24*x+16*gen()
  bytes[4*i]=bytes[4*i+1]=bytes[4*i+2]=shade
  bytes[4*i+3]=255*ease(rim,.17,.69)*grain
 }
 const map=new T.DataTexture(bytes,size,size)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

/**
 * Call after the Mars camera is framed, with stage-local age in seconds.
 * Approach ends at 7.23 s. The crater clock restarts at zero on entry or skip.
 * Both groups belong to the chapter and are released by run.ts with its scene.
 */
export function impact(w:World,voids:T.Group,hall:T.Group){
 const flight=group(voids),ground=group(hall),full=w.high&&!w.touch
 const gen=random(621),pose=new T.Object3D(),axis=V(0,1,0),wake=V(),tear=V()
 function batch<M extends T.Material>(root:T.Group,geometry:T.BufferGeometry,material:M,count:number){
  const parts=put(root,new T.InstancedMesh(geometry,material,count))
  parts.frustumCulled=false
  parts.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return parts
 }
 function stamp(batch:T.InstancedMesh,index:number){
  pose.updateMatrix();batch.setMatrixAt(index,pose.matrix)
 }
 const fragments=batch(flight,plating(),new T.MeshStandardMaterial({vertexColors:true,metalness:.34,roughness:.58,flatShading:true}),full?12:7)
 fragments.material.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance*=.041+1.57*smoothstep(.15,.77,vColor.r-vColor.g);`)
 }
 const trails=batch(flight,plasma(full),new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending}),full?112:48)
 const shards=Array.from({length:trails.count},(_,i)=>({
  theta:2.4*i-.54+gen()*.45,delay:gen()*.32,depth:gen(),spin:(gen()-.5)*3,
  size:i<fragments.count?.072+.23*gen()**2:.003+.014*gen(),length:.22+.55*gen()
 }))
 const rocks=batch(ground,new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true,roughness:1}),full?72:31)
 const dust=batch(ground,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:dustMap(),transparent:true,depthWrite:false}),full?32:16)
 const hullCount=fragments.count,stoneCount=rocks.count
 const floor=hall.getObjectByName('Mars / basin')
 const height=floor instanceof T.Mesh&&floor.geometry instanceof T.PlaneGeometry?sampleBed(floor.geometry):()=>0
 const ejecta=Array.from({length:rocks.count+dust.count},(_,i)=>{
  const mist=i>=stoneCount,side=i%2?1:-1
  const tint=new T.Color(mist?(i%3?0xe18b55:0xffac66):(i%5?0x4d302a:0xb46643))
  tint.multiplyScalar(.52+.48*gen())
  const p={side,delay:.19*gen(),size:gen(),speed:.41+gen()*1.62,vy:2.3+gen()*4.1,z:.48-gen()*2.75,angle:tau*gen()}
  return {...p,mist,tint,base:height(.76*side,p.z)}
 })
 // Do not upload empty singular transforms before launch or after landing.
 // Keep the tint attached to its own fragment as the active prefix changes.
 const colors=new Int16Array(ejecta.length).fill(-1)
 for(const [m,i] of [[rocks,0],[dust,stoneCount]] as const){
  m.setColorAt(0,ejecta[i].tint)
  m.instanceColor!.setUsage(T.DynamicDrawUsage)
 }
 function active(m:T.InstancedMesh,id:number){
  const j=m.count++,offset=j+(m===rocks?0:stoneCount)
  stamp(m,j)
  if(colors[offset]!==id){
   colors[offset]=id
   m.setColorAt(j,ejecta[id].tint);m.instanceColor!.needsUpdate=true
  }
 }
 function commit(m:T.InstancedMesh){
  m.visible=m.count>0
  if(m.visible)m.instanceMatrix.needsUpdate=true
 }
 function approach(age:number){
  const heat=ease(age,2.1,5.86),drift=w.mild?.42:1
  const c=w.camera,half=Math.tan(c.fov*Math.PI/360)
  // Keep debris in front of the approaching radius-50 planet even at the cut.
  const clearance=118-117*ease(age,0,7.44)
  const reach=Math.min(14,clearance*.79)
  fragments.material.emissive.setHex(0xff490a).multiplyScalar((.13+.73*heat)*(w.mild?.42:1))
  trails.material.opacity=heat*(w.mild?.32:.78)
  fragments.count=trails.count=0
  for(let i=0;i<shards.length;i++){
   if(heat===0&&i>=hullCount)break
   const metal=i<hullCount,chip=metal&&i%3===2
   // Smaller pieces peel off an adjacent panel with inherited velocity,
   // then diverge along the torn edge. All ages are absolute, including seeks.
   const p=shards[chip?i-1:i],seed=shards[i]
   const start=p.delay*3.2+(chip?1.31:0)
   if(metal&&age<=start+.001)continue
   const split=chip?ease(age,start,start+1.51):0
   const phase=metal?ease(age,p.delay*5,7.62-p.delay):((p.delay*3+age*(.39+p.depth*.38)*drift)%1)
   const theta=p.theta+drift*(.42*phase+.3*heat+split*(.27+.25*seed.spin))
   const radius=metal?.35+.39*p.depth+.92*phase**2+.21*split:.19+1.28*phase**1.5
   const depth=reach*(.52+.46*p.depth)*(1-.44*phase)*(1-.22*split)
   const x=Math.cos(theta)*radius*c.aspect*half,y=Math.sin(theta)*radius*half
   const birth=metal?ease(age,start,start+(chip?.39:.67)):1
   const span=depth*p.size*Math.min(1,c.aspect)*birth*(chip?.42:1)
   pose.position.set(depth*x,depth*y,-depth)
   if(metal){
    const spin=age*p.spin*drift+split*(seed.spin*1.6+.57)
    pose.rotation.set(p.theta+spin,.55*spin,theta+phase*p.spin)
    if(chip){
     tear.set(-.24,-.17,.019).applyQuaternion(pose.quaternion)
     pose.position.addScaledVector(tear,depth*p.size*Math.min(1,c.aspect)*(1-split))
    }
    pose.scale.set(span,span*(.61+.82*seed.depth),span*(chip?1.75:1))
    stamp(fragments,fragments.count++)
   }
   if(heat===0)continue
   const intensity=metal?1:ease(phase,0,.19)*(1-ease(phase,.77,1))
   if(intensity<.016)continue
   wake.set(.32*x+.045*drift*p.spin,.32*y+.06,1).normalize()
   pose.quaternion.setFromUnitVectors(axis,wake)
   const radius0=span*(metal?.19:1)*intensity
   pose.scale.set(radius0,depth*p.length*intensity*heat,radius0)
   stamp(trails,trails.count++)
  }
  commit(fragments);commit(trails)
 }
 function touchdown(age:number){
  const roll=w.mild?.53:1
  rocks.count=dust.count=0
  dust.material.opacity=(w.mild?.26:.48)*(1-ease(age,.53,2.67))
  for(let i=0;i<ejecta.length;i++){
   const p=ejecta[i],t=age-p.delay
   if(t<=0)continue
   const x=p.side*(.76+p.speed*t*roll)
   if(p.mist){
    if(dust.material.opacity<.002)continue
    // A dense low front outruns the slower suspended fines. Keep the
    // central sightline free for the first speaker, even in portrait.
    const low=i%4<2,rise=1-Math.exp(-(low?4.2:1.55)*t)
    const a=x*(1+(low?.75:.24)*rise),z=p.z-(low?.86:.5)*t
    const lift=low?.18+rise*.54:.19+rise*p.vy*.66
    const width=Math.min(1.09*Math.abs(a),(.97+2.05*p.size)*rise)
    if(width<.003)continue
    pose.position.set(a,height(a,z)+lift,z)
    pose.quaternion.copy(w.camera.quaternion)
    pose.rotateZ(low?.046*Math.sin(p.angle):p.angle+.21*t*roll)
    pose.scale.set(width,width*(low?.48:1.06),1)
    active(dust,i)
   }else{
    // One ballistic hop at 3.71 m/s². Test against the same indexed
    // triangles as the crater, not a fictitious plane at zero altitude.
    const y=p.base+t*(p.vy-1.855*t),z=p.z-t*p.speed,gap=y-height(x,z)
    if(gap<=0)continue
    const size=Math.min(.59*gap,(.021+.102*p.size**3)*ease(gap,0,.19))
    if(size<.0005)continue
    pose.position.set(x,y,z)
    pose.rotation.set(p.angle+5*t*roll,p.angle-3*t*roll,p.side*4*t*roll)
    pose.scale.set(1.43*size,size,.71*size);active(rocks,i)
   }
  }
  commit(rocks);commit(dust)
 }
 return (stage:number,age:number)=>{
  flight.visible=stage===0&&!w.reduced
  ground.visible=stage===1&&!w.reduced&&age<3.7
  if(flight.visible)approach(age)
  if(ground.visible)touchdown(age)
 }
}
