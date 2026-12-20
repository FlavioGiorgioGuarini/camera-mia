import * as T from 'three'
import {ascension,reversalShot} from './ascension'
import {monster} from './cinema-monsters'
import {release} from './scene-release'
import {trials,type DuelFrame} from './cinema-duel'
import {pivot,studio,tau} from './cinema-sculpt'
const {cos,sin,PI}=Math
const ease=(x:number)=>T.MathUtils.smoothstep(x,0,1)
const dark=0x1d1920,brass=0x9f7753,iron=0x474044

// Behind the silver screen. The vault is built once on first use, then
// relit for each negative. Never keep seventeen articulated rigs resident.
function vault(parent:T.Group,high:boolean){
 const {layer}=studio(high)
 const ribs=layer(parent),trim=layer(parent,'wet')
 const box=(c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>
  ribs.append(new T.BoxGeometry(w,h,d).translate(x,y,z),c)
 const arch=(x:number,y:number,z:number,r:number,wire:number,c:number)=>{
  trim.append(new T.TorusGeometry(r,wire,6,high?42:25,PI).translate(x,y,z),c)
 }
 for(let i=0;i<5;i++){
  const z=4-i*4.6
  for(const s of [-1,1]){
   const x=s*5.45
   box(dark,x,3,z,.87,6.4,1.04)
   for(const dx of [-.32,0,.32]){
    ribs.append(new T.CylinderGeometry(.136,.17,6.2,9).translate(x+dx,3.1,z+.55),iron)
   }
   for(const y of [.29,.57,4.4,5.77,6]){
    box(y===4.4?brass:iron,x,y,z,1.18,.15,1.54)
   }
   box(0x261219,x+s*.23,4,z-2.33,.16,8,4.7)
   for(let j=0;j<7;j++){
    const dx=x+s*.02
    box(j%2?0x471925:0x340e18,dx,3.2,z-j*.49-.7,.42,6.2,.26)
   }
  }
  arch(0,6,z,5.42,.41,dark)
  arch(0,6,z+.38,5.38,.096,brass)
  arch(0,6,z+.33,5.08,.115,iron)
 }
 box(0x17141c,0,5,-15,21,17,.4)
 for(let i=-2;i<=2;i++){
  const z=-9.2,x=3.12*i
  for(const s of [-1,1]){
   box(iron,x+s*1.41,2.52,z,.29,5.3,.42)
   box(brass,x+s*1.4,4.85,z+.29,.37,.11,.08)
  }
  arch(x,5,z,1.43,.16,iron)
  arch(x,5,z+.13,1.31,.055,brass)
 }
 // Circles engraved around the projection pit.
 for(const r of [2.26,2.34,3.66,3.71]){
  trim.append(new T.TorusGeometry(r,.024,5,96).rotateX(-PI/2).translate(0,.01,0),brass)
 }
 for(let i=0;i<48;i++){
  const a=i/48*tau
  trim.append(new T.BoxGeometry(.046,.026,i%4?.11:.26).translate(0,.014,3.49).rotateY(a),iron)
 }
 ribs.finish();trim.finish()
 // Catenaries with alternating real links. All six strands share one draw.
 const links=new T.InstancedMesh(new T.TorusGeometry(.081,.022,5,10),
  new T.MeshStandardMaterial({color:0x837873,roughness:.48,metalness:.36}),6*45)
 const o=new T.Object3D()
 let n=0
 for(const s of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<45;j++){
  const u=j/44,a=(u-.5)*2
  o.position.set(s*(5.6-5.1*u),4.63+.8*i+a*a*1.82+u*1.25,-2.5-i*3)
  o.rotation.set(0,j%2?1.19:.11,Math.atan2(7.28*a+1.25,-5.1*s),'ZXY')
  o.scale.set(1.48,.76,1);o.updateMatrix();links.setMatrixAt(n++,o.matrix)
 }
 links.frustumCulled=false;parent.add(links)
 return links
}

// A tiled, wet stage catches the coloured spill, with contact shadows and
// an expanding shockwave in the floor plane instead of a screen flash.
function stone(parent:T.Group,tint:T.Color){
 const uniforms={tint:{value:tint},foot:{value:new T.Vector2()},shock:{value:0},side:{value:0},charge:{value:0}}
 const mat=new T.ShaderMaterial({uniforms,
  vertexShader:`varying vec2 tile;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);tile=p.xz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`varying vec2 tile;
   uniform vec3 tint;
   uniform vec2 foot;
   uniform float charge,shock,side;
   float hash(vec2 p){return fract(sin(dot(p,vec2(71.37,17.27)))*1234.567);}
   void main(){
    vec2 p=tile;
    float d=length(p-foot);
    vec2 t=p*vec2(.82,1.23); t.x+=mod(floor(t.y),2.)*.5;
    float grain=hash(floor(p*95.))+hash(floor(p*37.));
    float stone=hash(floor(t));
    vec2 seam=abs(fract(t)-.5);
    float joint=1.-smoothstep(.481,.499,max(seam.x,seam.y));
    float reflected=exp(-abs(p.x+.16*grain-.19)*(.95+stone));
    float shade=1.-.94*exp(-d*d*.46);
    vec3 col=(vec3(.033,.029,.031)+tint*(.06+.55*reflected))*shade;
    col*=.21+joint*(.31+.39*stone+.16*grain);
    float arc=length(p-vec2(side*1.73,2.65));
    col+=mix(vec3(.94,.12,.028),vec3(.25,1.,.51),step(.5,abs(side)))*
     (.072+smoothstep(1.78,1.84,arc)*(1.-smoothstep(1.84,1.89,arc)))*charge*exp(-arc*.33);
    col+=tint*exp(-abs(d-shock*7.)*12.)*shock*(1.-shock)*3.;
    gl_FragColor=vec4(col*exp(-length(p)*.18),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const plane=new T.Mesh(new T.PlaneGeometry(34,34),mat)
 plane.rotation.x=-PI/2;parent.add(plane)
 return uniforms
}
function aperture(parent:T.Group,tint:T.Color){
 const plate=pivot(parent,0,2.5,-3.6)
 const ring=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.56,depthWrite:false})
 ring.color=tint
 for(const radius of [2.44,2.68,3.05]){
  const wheel=new T.Mesh(new T.RingGeometry(radius-.026,radius,96),ring)
  plate.add(wheel)
 }
 const teeth=new T.InstancedMesh(new T.BoxGeometry(.062,1,.04),ring,96)
 const mark=new T.Object3D()
 for(let j=0;j<96;j++){
  const a=j*tau/96
  mark.position.set(2.85*sin(a),2.85*cos(a),0)
  mark.rotation.z=-a;mark.scale.y=j%8?.115:.47
  mark.updateMatrix();teeth.setMatrixAt(j,mark.matrix)
 }
 plate.add(teeth)
 const halo=new T.Mesh(new T.PlaneGeometry(13,13),new T.ShaderMaterial({
  uniforms:{glow:{value:tint}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform vec3 glow;
   void main(){float d=length(v);float a=.51*exp(-9.*d*d)+.32*exp(-55.*abs(d-.205));
    gl_FragColor=vec4(glow,a*(1.-smoothstep(.28,.5,d)));}`
 }))
 halo.position.z=-.2;plate.add(halo)
 return plate
}
function motes(parent:T.Group,high:boolean){
 const n=high?450:144
 const vertices=new Float32Array(n*3)
 for(let i=0;i<n;i++){
  vertices[3*i]=6*sin(i*7.54);vertices[3*i+1]=3.62+3.4*cos(i*1.17);vertices[3*i+2]=5*cos(i*18.77)-1
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(vertices,3))
 const dust=new T.Points(g,new T.PointsMaterial({color:0xfcdab2,size:.018,transparent:true,depthWrite:false,opacity:.5}))
 parent.add(dust);return dust
}

// One pool of slivers for a parry, a broken seal or the final cut.
// The last burst takes on the shape of the room's closing shot.
function fragments(parent:T.Group,high:boolean,tint:T.Color){
 const pool=new T.InstancedMesh(new T.BoxGeometry(1,1,1),
  new T.MeshBasicMaterial({color:0xffe6be}),high?96:44)
 const o=new T.Object3D()
 pool.frustumCulled=false;pool.visible=false
 parent.add(pool)
 return (id:number,style:number,t:number,final:boolean,parry:boolean)=>{
  pool.visible=t>0&&t<1
  if(!pool.visible)return
  pool.material.color.setHex(parry?0x8cffe1:0xffe7ac).lerp(tint,parry?0:.74*t)
  pool.count=final?pool.instanceMatrix.count:Math.floor(pool.instanceMatrix.count*.4)
  for(let i=0;i<pool.count;i++){
   const k=i/pool.count,a=i*2.39996+id*.43
   const speed=1+.64*sin(i*31.61)
   const r=(final?3.9:1.9)*t*speed
   const spin=a+t*(id%2?1:-1)*PI
   let x=r*cos(a),y=2.21+r*sin(a)+t*(.86-2.37*t),z=.76+r*.47*cos(i*71)
   if(final)switch(style){
    case 0:y+=t*2.3;break
    case 1:y=3.72+sin(i)*.78-5*t*t;break
    case 2:x=r*cos(spin);y=2.4+r*sin(spin);break
    case 3:x+=1.38*t;y+=.42*cos(spin);break
    case 4:z+=2.8*t;x*=.64;break
   }
   o.position.set(x,Math.max(.034,y),z)
   o.rotation.set(i+t*8,a+4*t,spin)
   const size=(.65+k)*(1-t*t)
   o.scale.set(size*(final?.066:.029),size*(.15+.09*sin(i)),size*.014)
   o.updateMatrix();pool.setMatrixAt(i,o.matrix)
  }
  pool.instanceMatrix.needsUpdate=true
 }
}

export function negative(scene:T.Scene,high:boolean,cycle=0){
 const root=pivot(scene)
 root.name='CINE XVII · Negativo'
 const chains=vault(root,high),tint=new T.Color()
 const tile=stone(root,tint),wheel=aperture(root,tint),dust=motes(root,high)
 const splinters=fragments(root,high,tint)
 const rim=new T.PointLight(0xffcc88,68,11)
 rim.position.set(1.4,4.6,-2.6)
 const key=new T.PointLight(0xffdbac,29,8)
 key.position.set(-2.2,4.1,2.9)
 root.add(rim,key)
 let actor:ReturnType<typeof monster>|undefined
 let anatomy:ReturnType<typeof ascension>|undefined
 let id=0
 function enter(i:number){
  if(actor)leave()
  id=i;tint.setHex(trials[i][7]);rim.color.copy(tint)
  actor=monster(i,high)
  root.add(actor.root);root.visible=true
 }
 function frame(f:DuelFrame,camera:T.PerspectiveCamera,reduced:boolean,mild:boolean){
  if(!actor)return
  const {fraction:u,phase,time:t,expected}=f
  const [, , ,yaw,height,range,style]=trials[id]
  const intro=phase==='intro',arrival=intro?ease(u*1.31):1
  const wind=phase==='wind'?ease(u):0
  const strike=phase==='strike'?Math.max(.001,u):0
  const cut=phase==='cut'?1-u:0
  const event=phase==='evolve'?reversalShot(id,f.extra,u,reduced):undefined
  const dying=phase==='won'?1:phase==='death'||phase==='hush'?u:event?.body??0
  const push=sin(PI*strike),sway=reduced?0:mild?.42:1
  const drift=intro?(1-arrival)*sway:0,body=actor.root
  const end=ease(dying)*sway
  const parry=phase==='strike'&&f.success&&expected===0
  splinters(id,style,reduced?0:dying||(cut?u:parry?2*u-1:0),dying>0,parry)
  const resp=(phase==='strike'||phase==='wind')?f.response??0:0
  const lean=resp*(phase==='strike'?1-ease((u-.39)/.61):1)
  const stagger=phase==='open'?(1-.44*ease(u)):0
  const angle=(id%2?1:-1)*PI*drift
  // Hoist, trapdoor, iris, whip-pan and rear approach. Placement is
  // independent of the joints so a skipped entrance can snap cleanly.
  body.position.set((style===3?3.5*drift:0)-expected*wind*.36,
    (style===1?3.64:style===0?-3.82:0)*drift-.25*stagger,
    (style===4?-4*drift:0)+sway*(push*1.33-wind*.31-.34*cut))
  body.rotation.set(.16*stagger-.14*cut,angle*(style===2?1:.27)+.14*expected*wind,
    .08*expected*push+(style===3?drift*.51:0))
  body.scale.setScalar(Math.max(.001,(1-ease((dying-.42)/.58))*(style===2?1-drift*.91:1)))
  if(event){
   body.position.y+=event.lift
   body.position.z+=event.lunge
   body.rotation.z+=event.roll
  }
  actor.animate(t,reduced?1:arrival,wind,strike,cut,dying,reduced)
  if(f.extra)anatomy??=ascension(actor.chest,'cinema',id,cycle,high,reduced)
  anatomy?.tick(t,event?.growth??f.extra,wind,push,cut,dying,-expected)
  tile.foot.value.set(body.position.x,body.position.z)
  tile.side.value=expected;tile.charge.value=wind;tile.shock.value=reduced?0:Math.max(strike,dying,cut?1-cut:0)
  wheel.rotation.z=reduced?0:t*(id%2?.057:-.057)+angle*.41+dying*.51
  wheel.scale.setScalar(1+sway*(wind*.084+dying*.28))
  chains.rotation.z=reduced?0:sin(t*1.18)*.019+push*.023
  dust.rotation.y=reduced?0:t*.045
  dust.position.y=reduced?0:.46*sin(t*.71)
  key.intensity=28+13*cut+11*stagger;rim.intensity=71+24*wind+31*dying+54*(event?.spill??0)
  const lens=Math.tan(camera.fov*PI/360)/camera.zoom
  const dist=Math.max(2.98/lens,1.98/(lens*camera.aspect),3.7)*(1+.087*(event?.growth??f.extra))
  const travel=intro?(1-ease((u-.26)/.74))*sway:0
  const orbit=yaw*(travel-.68*end)+.18*lean*sway+(event?.pan??0)
  const r=Math.max(2.34,dist*(1+(range-1)*travel-.13*cut*sway+end*(.23-range*.25))-.23*push*sway)
  camera.position.set(sin(orbit)*r,1.51+(height-1.51)*travel+.16*cut*sway+end*(2.45-height*.52),cos(orbit)*r)
  camera.lookAt(body.position.x*.56,1.94+(height>2.5?.92:.28)*travel-.17*stagger-.85*end,0)
  if(!reduced)camera.rotateZ(.035*lean*sway-.034*push*expected*sway)
 }
 function leave(){
  anatomy?.dispose();anatomy=undefined
  if(actor)release(actor.root)
  actor=undefined;root.visible=false
 }
 return {enter,frame,leave}
}
