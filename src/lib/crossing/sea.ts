import {ferryman} from './ferryman'
import {ferry} from './ferry'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Factory} from './api'
import dialogue from './dialogue.json'
import {base} from '../catalog'

import {noise,sky,openWater,level as height} from './ocean'
const skyFragment=noise+sky+`
varying vec3 v;uniform float tm;
void main(){
 vec3 d=normalize(v);float l=max(dot(d,sun),0.);
 vec2 p=d.xz/(max(.0,d.y)+.062)*.77;
 float f=fbm(p+vec2(tm*.022,.06*tm)+fbm(p*2.7));
 vec3 c=sky(d);
 c=mix(c,mix(vec3(.018,.035,.057),vec3(.25,.36,.405),f)*(.23+.52*pow(l,4.)),smoothstep(.29,.69,f)*smoothstep(.00,.2,d.y)*1.3);
 c+=vec3(1.,.51,.24)*pow(l,430.)*(1.-smoothstep(.38,.56,f)*.89);
 c+=vec3(1.,.81,.51)*smoothstep(.99979,.99985,l)*(1.-smoothstep(.33,.51,f)*.95);
 c*=.93+.064*n(gl_FragCoord.xy);c*=1.-.69*smoothstep(65.,74.,tm);gl_FragColor=vec4(c,1.);
}`
export const create:Factory=w=>{
 const s=w.scene,c=w.camera,copy=ferry(w.lang??(w.it?"it":"en"))
 w.cinematic=true;w.music('sea')
 const tm={value:0},uniforms={tm}
 const skybox=new T.Mesh(new T.SphereGeometry(218,32,24),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyFragment}))
 s.add(skybox)
 const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
 const boat=new T.Group();s.add(boat)
 const tex=new T.TextureLoader().load(base+'materials/oak-albedo.webp');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const wood=new T.MeshStandardMaterial({map:tex,color:0x744332,roughness:.4})
 const tar=new T.MeshStandardMaterial({color:0x241d19,roughness:.45})
 const bronze=new T.MeshStandardMaterial({color:0xa96a38,metalness:.3,roughness:.41})
 const glow=new T.MeshBasicMaterial({color:0xffbc62})
 function mesh(p:T.Object3D,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
  const a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a
 }
 const plank=(x:number,y:number,z:number,a:number,b:number,d:number,m:T.Material)=>mesh(boat,new T.BoxGeometry(a,b,d),m,x,y,z)
 function cable(p:T.Group,points:T.Vector3[],r:number,m:T.Material){
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),44,r,8),m)
 }
 const breadth=(z:number)=>.96*(1-.89*(z/2.63)**2)
 for(let i=-5;i<=5;i++)plank(i*.13,.066,0,.127,.07,4.58-.075*i*i,wood)
 for(const dir of [-1,1]){
  // Horizontal strakes follow the changing beam. Fine black caulking between them.
  for(let i=0;i<=6;i++){
   const geo=new T.PlaneGeometry(1,1,44,1),p=geo.attributes.position
   for(let j=0;j<p.count;j++){
    const z=p.getX(j)*5.35,k=i+p.getY(j)+.5
    p.setXYZ(j,dir*breadth(z)*(.67+.056*k),k*.113-.092+.022*z*z,z)
   }
   geo.computeVertexNormals();wood.side=tar.side=T.DoubleSide
   mesh(boat,geo,i===6?tar:wood)
  }
  for(const z of [-2.4,-1.84,-1.2,-.55,.1,.84,1.5,2.12]){
   const x=breadth(z)*dir
   cable(boat,[v(x*.56,.07,z),v(x*.83,.39,z),v(x*1.03,.695+z*z*.022,z)],.039,tar)
   mesh(boat,new T.SphereGeometry(.017,8,6),bronze,x*.98,.645+z*z*.022,z)
  }
  cable(boat,Array.from({length:18},(_,i)=>{const z=(i/17-.5)*5.3;return v(breadth(z)*dir*1.06,.711+.022*z*z,z)}),.04,wood)
 }
 for(const z of [-1.52,-.72,1.09,2.12])plank(0,.462,z,breadth(z)*1.845,.087,.33,wood)
 for(let i=0;i<11;i++)mesh(boat,new T.TorusGeometry(.23-i*.012,.008,7,48),bronze,.031,.13+i*.004,.02).rotation.x=1.57
 const light=new T.PointLight(0xff9a4f,1.5,3.3),blue=new T.PointLight(0x66e9e9,1.9,4.1)
 light.position.set(-.56,.76,.14);blue.position.set(0,1.32,-1.04);boat.add(light,blue)
 const lamp=new T.Group();lamp.position.copy(light.position);boat.add(lamp)
 for(let j of [-.14,.14])mesh(lamp,new T.CylinderGeometry(.094,.12,.064,16),tar,0,j,0)
 mesh(lamp,new T.CylinderGeometry(.069,.09,.22,20),glow)
 for(let i=0;i<6;i++)mesh(lamp,new T.CylinderGeometry(.007,.007,.255,6),bronze,Math.sin(i*1.047)*.091,0,Math.cos(i*1.047)*.091)
 const moon=new T.DirectionalLight(0xffd0a6,2.7);moon.position.set(-5,2,-5)
 s.add(new T.HemisphereLight(0xacd4ec,0x44636f,1.26),moon)
 // A weathered brass ferry automaton. In place of a face, an impossible orrery.
 const g=new T.Group();boat.add(g);g.position.set(.03,1.44,-1.22)
 const silver=new T.MeshStandardMaterial({color:0x476367,metalness:.6,roughness:.3,emissive:0x09292e})
 const halo=new T.MeshBasicMaterial({color:0x71edeb,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false})
 const crown=new T.Group();g.add(crown)
 const pose=ferryman(boat,g,crown,wood,bronze,silver,w.high)
 const orbits=Array.from({length:5},(_,i)=>mesh(crown,new T.TorusGeometry(.25+i*.041,i===4?.008:.003,8,96),i%2?bronze:halo))
 for(let i=0;i<9;i++)mesh(g,new T.TorusGeometry(.07+i*.016,.013,6,36),i%3?silver:halo,0,-.214-i*.035,0).rotation.x=1.57
 const filaments:T.BufferGeometry[]=[]
 for(let i=0;i<84;i++){
  const a=i/84*2*Math.PI
  filaments.push(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:9},(_,j)=>{
   const rad=.104+j*.039
   return v(rad*Math.cos(a+.15*j),-.34-j*.133+Math.sin(a*7+j)*.024,rad*.66*Math.sin(a+.08*j))
  })),22,.004,4))
 }
 const veil=halo.clone();veil.opacity=.089;veil.color.setHex(0x7bbec5)
 mesh(g,mergeGeometries(filaments),veil);filaments.forEach(x=>x.dispose())
 const waves=openWater(s,boat,w.high,tm)
 const deep=new T.FogExp2(0x020d14,0)
 const blackWater=new T.Color(0x020d14)
 // A second skiff signals across the swells. Answer the lantern before it fades.
 const skiff=new T.Group();s.add(skiff)
 // Tapered hull, stays, a reefed sail and an old cage lantern on the other boat.
 const framing:T.BufferGeometry[]=[]
 const stay=(p:T.Vector3[],r:number)=>framing.push(new T.TubeGeometry(new T.CatmullRomCurve3(p),20,r,5))
 for(const side of [-1,1]){
  const skin=new T.PlaneGeometry(1,1,24,4),p=skin.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)*2,k=p.getY(i)+.5
   p.setXYZ(i,1.71*x*(.84+.16*k),-.49+.71*k+.22*x*x,side*(.04+(.23+.35*k)*(1-x*x)))
  }
  skin.computeVertexNormals();framing.push(skin)
  stay([v(-1.69,.448,.04*side),v(0,.224,.62*side),v(1.69,.448,.04*side)],.038)
  stay([v(side*1.6,.416,0),v(side*.84,1.11,0),v(0,2.13,0)],.014)
  stay([v(side*.138,2.21,0),v(side*.15,2.4,0),v(side*.137,2.53,0)],.014)
 }
 for(const y of [2.209,2.554])framing.push(new T.CylinderGeometry(.152,.163,.053,10).translate(0,y,0))
 framing.push(new T.ConeGeometry(.186,.13,10).translate(0,2.635,0))
 mesh(skiff,mergeGeometries(framing),tar);framing.forEach(g=>g.dispose())
 mesh(skiff,new T.CylinderGeometry(.026,.05,2.4,8),wood,0,1.05,0)
 const canvas=new T.PlaneGeometry(1,1,16,10),cloth=canvas.attributes.position
 const sail=new T.MeshStandardMaterial({color:0x9e7756,roughness:.89,side:T.DoubleSide})
 mesh(skiff,canvas,sail)
 const billow=(t:number)=>{
  for(let i=0;i<cloth.count;i++){
   const a=i%17/16,b=Math.floor(i/17)/10,crease=Math.sin(a*18+t*1.6-b*4)
   const edge=(.08+.063*Math.sin(71*a)+.14*(a>.75?1:0))*b**9
   cloth.setXYZ(i,-.04-1.08*a*b,2.097-1.46*b+.22*a*b+edge,.042+.32*b*Math.sin(a*Math.PI)+.053*crease*a*b)
  }
  cloth.needsUpdate=true;canvas.computeVertexNormals()
 }
 billow(0)
 const flare=new T.MeshBasicMaterial({color:0xffe6a8})
 const bulb=mesh(skiff,new T.SphereGeometry(.14,16,8),flare,0,2.4,0)
 const bitmap=document.createElement('canvas');bitmap.width=bitmap.height=128
 const ctx=bitmap.getContext('2d')!,shade=ctx.createRadialGradient(64,64,1,64,64,64)
 shade.addColorStop(0,'#fffbd9');shade.addColorStop(.14,'#ffc460a0');shade.addColorStop(1,'#ff630000')
 ctx.fillStyle=shade;ctx.fillRect(0,0,128,128)
 const bmap=new T.CanvasTexture(bitmap)
 const flareSprite=new T.Sprite(new T.SpriteMaterial({map:bmap,opacity:.91,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
 bulb.add(flareSprite);flareSprite.scale.set(2.83,2.83,1)
 const lampGlow=flareSprite.clone();lampGlow.scale.set(.84,.84,1);lamp.add(lampGlow)
 let answer=-1,heard=-1,received=0,lastResponse=-5
 function signals(t:number,press:boolean){
  const window=[10,20,30,40,50,59].findIndex(x=>t>=x&&t<x+4.4)
  const ready=window>=0&&answer!==window&&received<3
  const returning=received===3?T.MathUtils.smoothstep(t,lastResponse,lastResponse+10):0
  skiff.position.set(6.7+returning*16,0,-18-returning*23)
  if(c.aspect<.81)skiff.position.x*=.57
  const {x,z}=skiff.position,port=height(x-1.24,z,t),starboard=height(x+1.24,z,t)
  skiff.position.y=.17+(port+starboard+2*height(x,z,t))*.25
  skiff.rotation.z=Math.atan2(starboard-port,2.48)
  skiff.rotation.y=.27+.14*Math.sin(t*.41)
  billow(t)
  bulb.visible=ready||received===3
  flareSprite.material.opacity=ready?.79+.17*Math.sin(5.6*t):.45
  if(ready&&heard!==window){w.sound('pulse',.66);heard=window}
  if(ready&&press){answer=window;received++;lastResponse=t;w.sound('chime',-.54)}
  light.intensity=1.41+.082*Math.sin(t*23)+Math.exp(-Math.max(t-lastResponse,0)*2.7)*6
  lampGlow.scale.setScalar(.29+light.intensity*.098)
  glow.color.setHex(received===3?0xabffef:0xffcb70)
  if(received===3)flare.color.setHex(0x84f0e2)
  if(ready&&answer!==window)w.hud('',copy.signals[0]+'   ·   '+received+'/3',copy.signals[1])
  else if(t-lastResponse<3)w.hud('',received===3?copy.signals[2]:'✓   '+received+'/3')
  else w.hud('')
 }
 let line=-1,storm=false,hit=false
 const destination=v(0,0,0)
 c.fov=c.aspect<1?79:55;c.updateProjectionMatrix()
 return {tick(f){
  if(f.skip){w.done();return}
  const t=tm.value=f.time,impact=77.6,sw=w.reduced?.14:1
  const idx=dialogue.findIndex(([a,b])=>t>=+a&&t<+b)
  if(idx>=0&&idx!==line){line=idx;const [,end,who,words]=dialogue[idx];w.say((who==='guide'?'CODEX  /  ':'')+(copy.speech?.[idx]??words),+end-t)}
  signals(t,f.pressed)
  if(t>67&&!storm){storm=true;w.music('wave');w.sound('rush',-.6)}
  waves(t,f.dt,sw)
  moon.intensity=2.7-2.27*T.MathUtils.smoothstep(t,65,73)
  g.position.y=1.46+Math.sin(t*1.23)*.045
  pose(t,idx>=0&&dialogue[idx][2]==='guide',sw)
  orbits.forEach((m,i)=>{m.rotation.x=Math.sin(t*.3+i*8)*.89;m.rotation.y=Math.cos(t*.5+i*2)*.75;m.rotation.z=t*.24*sw})
  blue.intensity=idx>=0&&dialogue[idx][2]==='guide'?.29+Math.sin(16*t)*.056:.17
  const push=T.MathUtils.smoothstep(t,3,44)-T.MathUtils.smoothstep(t,61,71)
  const rise=T.MathUtils.smoothstep(t,70.5,76.8)
  const crash=T.MathUtils.smoothstep(t,impact-.69,impact+.63)
  if(t>impact-1.6&&!hit){hit=true;w.sound('rush',.21);w.sound('impact')}
  c.position.set(.16-.39*push*sw,1.24+.16*push*sw,1.51-.74*push*sw)
  boat.localToWorld(c.position);c.position.y-=crash*4
  destination.set(0,1.12+.25*push*sw+rise*2.54,-1.15);boat.localToWorld(destination)
  c.lookAt(destination);c.rotateZ(sw*(.39*boat.rotation.z+crash*1.35))
  if(crash>.18){
   s.fog=deep;deep.density=crash*2.9;skybox.visible=false;s.background=blackWater
  }
  if(t>impact+1.05)w.done()
 }}
}
