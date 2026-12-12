import {ferry} from './ferry'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Factory} from './api'
import dialogue from './dialogue.json'
import {base} from '../catalog'

const noise=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*n(p);p=mat2(1.71,1.18,-1.18,1.71)*p+.41;a*=.5;}return f;}
`
const sky=`
vec3 sun=normalize(vec3(-.44,.093,-1.));
vec3 sky(vec3 d){
 float y=clamp(d.y,0.,1.);float l=max(dot(d,sun),0.);
 vec3 h=mix(vec3(.48,.6,.61),vec3(.023,.055,.086),smoothstep(.0,.54,y));
 h+=vec3(.69,.31,.16)*pow(l,14.);
 return h;
}`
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
 c*=.93+.064*n(gl_FragCoord.xy);gl_FragColor=vec4(c,1.);
}`
// Four travelled components are also sampled by the boat's keel at the bow and stern.
const waves=[[.58,.65,1.18,.19],[-.76,.94,1.61,.12],[.2,1.9,2.1,.063],[2.5,-1.1,2.6,.035]]
const components=waves.map(([a,b,c,h])=>'h+='+h+'*sin('+a+'*p.x+'+b+'*p.y+'+c+'*tm);').join('\n')
const oceanVertex=noise+`
uniform float tm;uniform float wall;varying vec3 v;varying float foam;
float ocean(vec2 p){float h=0.;${components}
 h+=.036*sin(p.y*4.2+p.x*2.2+tm*3.)+.017*sin(p.y*7.9-p.x*3.1+tm*4.);
 return h;}
void main(){
 vec2 p=position.xz; p*=1.+pow(length(p)*.021,2.)*4.;
 float front=p.y+1.6*n(p*.26+tm*.24)+.005*p.x*p.x-wall;
 float surge=exp(-front*front*.031)*smoothstep(66.0,72.5,tm);
 float lip=15.*surge*(.94+.14*fbm(p*.85+vec2(0,tm)));
 v=vec3(p.x,ocean(p)+lip,p.y+surge*3.1);
 foam=smoothstep(.35,1.,surge);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
}`
const oceanFragment=noise+sky+`
varying vec3 v;varying float foam;uniform float tm;
void main(){
 vec3 eye=normalize(cameraPosition-v);float dist=length(v-cameraPosition);
 vec3 N=normalize(cross(dFdx(v),dFdy(v)));if(N.y<0.)N=-N;
 vec2 p=v.xz*3.+vec2(0.,v.y*2.);
 vec2 q=vec2(fbm(p*vec2(.71,1.73)+tm*.84),fbm(p*vec2(1.2,3.8)-tm*.8));
 vec3 bump=vec3(q.x-.48,0.,q.y-.48)*.64;
 N=normalize(N+bump);vec3 R=reflect(-eye,N);
 float glint=max(dot(R,sun),0.);float F=.045+.94*pow(1.-clamp(dot(N,eye),0.,1.),4.);
 vec3 C=mix(vec3(.003,.043,.059),vec3(.057,.215,.23),smoothstep(-.25,.84,v.y)*.86);
 C=mix(C,sky(R)*.81,F);
 C+=vec3(1.,.64,.35)*(1.7*pow(glint,280.)+.29*pow(glint,38.));
 C=mix(C,vec3(.69,.87,.91),clamp(smoothstep(.33,.67,q.x)*foam+smoothstep(.67,.87,q.y)*.37,0.,1.));
 C=mix(C,sky(-eye),smoothstep(20.,115.,dist)*.81);
 gl_FragColor=vec4(C,1.);
}`
export const create:Factory=w=>{
 const s=w.scene,c=w.camera,copy=ferry(w.lang??(w.it?"it":"en"))
 w.cinematic=true;w.music('sea')
 const tm={value:0},wall={value:-120},uniforms={tm,wall}
 const skybox=new T.Mesh(new T.SphereGeometry(218,32,24),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyFragment}))
 const res=w.high?488:238
 const sea=new T.Mesh(new T.PlaneGeometry(90,90,res,res).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:oceanVertex,fragmentShader:oceanFragment}))
 sea.frustumCulled=false;s.add(skybox,sea)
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
 const ice=new T.MeshBasicMaterial({color:0xadffff}),halo=new T.MeshBasicMaterial({color:0x71edeb,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false})
 const crown=new T.Group();g.add(crown)
 mesh(crown,new T.IcosahedronGeometry(.17,2),silver).scale.set(.82,1.28,.96)
 for(let i=-3;i<=3;i++)mesh(crown,new T.BoxGeometry(.012,.116-Math.abs(i)*.021,.013),ice,i*.029,.001,.169-.006*i*i)
 const orbits=Array.from({length:5},(_,i)=>mesh(crown,new T.TorusGeometry(.25+i*.041,i===4?.008:.003,8,96),i%2?bronze:halo))
 for(let i=0;i<9;i++)mesh(g,new T.TorusGeometry(.07+i*.016,.013,6,36),i%3?silver:halo,0,-.214-i*.035,0).rotation.x=1.57
 for(const d of [-1,1]){
  mesh(g,new T.SphereGeometry(.109,24,16),silver,.23*d,-.37,0)
  for(const j of [-1,1])cable(g,[v(.2*d,-.38,.05*j),v(.39*d,-.64,.08*j),v(.26*d,-.84,.33+.028*j)],.025,bronze)
  mesh(g,new T.DodecahedronGeometry(.07),silver,.26*d,-.84,.33)
  for(let j=0;j<5;j++)cable(g,[v(.26*d,-.84,.322+j*.013),v(.19*d,-.885,.42+j*.016),v(.214*d,-.91,.488+j*.016)],.009,silver)
 }
 const filaments:T.BufferGeometry[]=[]
 for(let i=0;i<84;i++){
  const a=i/84*2*Math.PI
  filaments.push(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:9},(_,j)=>{
   const rad=.104+j*.039
   return v(rad*Math.cos(a+.15*j),-.34-j*.133+Math.sin(a*7+j)*.024,rad*.66*Math.sin(a+.08*j))
  })),22,.004,4))
 }
 mesh(g,mergeGeometries(filaments),halo);filaments.forEach(x=>x.dispose())
 const spray=new T.BufferGeometry(),pts=new Float32Array((w.high?6300:2300)*3)
 let seed=68;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<pts.length;i+=3){pts[i]=(rand()-.5)*36;pts[i+1]=rand()*19;pts[i+2]=rand()*8}
 spray.setAttribute('position',new T.BufferAttribute(pts,3))
 const drops=new T.Points(spray,new T.PointsMaterial({color:0xd9fcfd,size:.071,transparent:true,opacity:.53,depthWrite:false}));s.add(drops)
 const height=(x:number,z:number,time:number)=>waves.reduce((h,[a,b,c,d])=>h+Math.sin(x*a+z*b+time*c)*d,0)
 // A second skiff signals across the swells. Answer the lantern before it fades.
 const skiff=new T.Group();s.add(skiff)
 const hull=mesh(skiff,new T.SphereGeometry(1,32,14),tar);hull.scale.set(1.63,.37,.45)
 mesh(skiff,new T.CylinderGeometry(.026,.036,2.4,8),wood,0,1.3,0)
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
  skiff.position.y=.23+height(skiff.position.x,skiff.position.z,t);skiff.rotation.z=.074*Math.sin(t*2.7)+.043*Math.sin(t*4.31)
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
  wall.value=Math.max(-120,-65+Math.max(0,t-67)*5.91)
  drops.visible=t>70;drops.position.z=wall.value;drops.position.y=-1.85+Math.sin(t*5)*.51
  const slope=Math.atan2(height(0,-1.7,t)-height(0,1.7,t),3.4)
  boat.rotation.set(slope*.83*sw,Math.sin(t*.21)*.056,Math.atan2(height(.94,0,t)-height(-.94,0,t),1.88)*.74*sw)
  boat.position.y=height(0,0,t)*.85*sw
  g.position.y=1.46+Math.sin(t*1.23)*.045
  crown.rotation.y=Math.sin(t*.79)*.135
  orbits.forEach((m,i)=>{m.rotation.x=Math.sin(t*.3+i*8)*.89;m.rotation.y=Math.cos(t*.5+i*2)*.75;m.rotation.z=t*.24})
  blue.intensity=idx>=0&&dialogue[idx][2]==='guide'?2.15+Math.sin(21*t)*.55:1.04
  const push=T.MathUtils.smoothstep(t,3,44)-T.MathUtils.smoothstep(t,63,73)
  const rise=T.MathUtils.smoothstep(t,68,76)
  const crash=T.MathUtils.smoothstep(t,impact-.69,impact+.63)
  if(t>impact-1.6&&!hit){hit=true;w.sound('rush',.21);w.sound('impact')}
  c.position.set(.16-.39*push,1.24+.16*push,1.51-.82*push)
  boat.localToWorld(c.position);c.position.y-=crash*4
  destination.set(0,1.12+.27*push+rise*3.65,-1.15);boat.localToWorld(destination)
  c.lookAt(destination);c.rotateZ(sw*(.52*boat.rotation.z+crash*2))
  if(crash>.61){s.fog=new T.FogExp2(0x03141a,crash*2.9);skybox.visible=false}
  if(t>impact+1.05)w.done()
 }}
}
