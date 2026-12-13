import * as T from 'three'
import {opticalEye} from './forest-eye.ts'
import {elmSound} from './forest-elm-sound.ts'
import {elmSite as site,oldGrowth} from './forest-elm-wood.ts'
import type {World,Frame} from './api'
const {cos,sin,pow,exp,atan2,hypot,PI}=Math
const {smoothstep,clamp,damp}=T.MathUtils
const forward=sin(site.yaw),across=cos(site.yaw)

// The two margins of the knot are looms of living cable. The same cross
// section follows two different paths, so the strands part without stretching
// the cornea. Baked morphs keep the vertex and shadow work off the CPU.
function weave(fine:boolean){
 const position:number[]=[],open:number[]=[],lag:number[]=[],color:number[]=[],uv:number[]=[],index:number[]=[]
 const tint=new T.Color()
 const strand=(steps:number,n:number,tone:number,line:(u:number,v:number)=>[number,number,number,number],delay=0)=>{
  const first=position.length/3
  for(let i=0;i<steps;i++)for(let j=0;j<n;j++){
   const k=first+i*n+j,l=first+i*n+(j+1)%n
   index.push(k,l,k+n,l,l+n,k+n)
  }
  for(const [array,spread] of [[position,0],[open,1]] as const){
   const spine=new T.Vector3(),right=new T.Vector3(),normal=new T.Vector3()
   for(let i=0;i<=steps;i++){
    const u=i/steps
    const [x,y,z,r]=line(u,spread)
    const [a,b,c]=line(u+.001,spread)
    spine.set(a-x,b-y,c-z).normalize()
    right.set(spine.y,-spine.x,0).normalize()
    normal.crossVectors(right,spine)
    for(let j=0;j<n;j++){
     const angle=2*PI*j/n
     const A=r*sin(angle),B=r*cos(angle)
     array.push(x+A*right.x+B*normal.x,y+A*right.y+B*normal.y,z+B*normal.z)
     if(!spread){
      lag.push(delay*sin(PI*u))
      uv.push((x+y*.22+z*.44)*1.57,(y-x*.22+z*.28)*.14)
      tint.setHex(tone).multiplyScalar((.38+.51*sin(u*PI))*(.69+.29*cos(angle)))
      color.push(tint.r,tint.g,tint.b)
     }
    }
   }
  }
 }

 // The border of the lens is flush with the cornea at rest. Outside
 // the corners both eyelids slip into the same recess under the bark.
 function cover(x:number,sign:number,v:number,t:number){
  const u=Math.min(1,Math.abs(x)/.59)
  const bow=Math.max(0,1-pow(u,1.58))
  const width=(sign>0?.267:.224)*v*bow
  const y=sign*(width+t*(1-.47*v*bow))+.049*x+.019*sin(x*9+.5)
  const z=1.062-.408*u*u-width*.58-t*.51+.018*cos(8*x)
  return [y,z]
 }
 for(const s of [-1,1]){
  const n=fine?50:30,rows=fine?16:10
  // Continuous, corrugated dermis below the moving fibres. There is
  // no gap between the white of the eye and the back of the hollow.
  const first=position.length/3
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
   const k=first+i*(n+1)+j,l=k+n+1
   if(s>0)index.push(k,k+1,l,l,k+1,l+1)
   else index.push(k,l,k+1,k+1,l,l+1)
  }
  for(const [array,v] of [[position,0],[open,1]] as const){
   for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
    const a=2*i/n-1,r=Math.abs(a),t=j/rows
    const x=a*.786
    const [y,z]=cover(x,s,v,.88*t)
    const crease=sin(29*x+1.6*sin(s*7*y)+4*t)
    array.push(x,y,z-.061-.42*pow(r,6)+crease*.019)
    if(!v){
     lag.push(0)
     const shade=(.74+.21*crease)*(.92-.6*r)*(.92-.74*t)
     tint.setHex(0x743121).multiplyScalar(shade)
     color.push(tint.r,tint.g,tint.b);uv.push(x*1.77,y*.226)
    }
   }
  }
  const count=fine?19:13
  for(let i=0;i<count;i++){
   const seed=i*2.319,wide=1-i/count
   const dye=[0x76221b,0x242329,0x4e1915,0x271415,0x241d1c,0x643423][i%6]
   strand(fine?42:25,fine?9:6,dye,(u,v)=>{
    const a=2*u-1,curl=sin(9*u+seed),g=sin(7*u+1.79*i)
    const r=(.029+sin(seed)*.008)*(fine?1:1.55)
    const x=.784*a+.009*curl+.028*s*g*v
    const [y,z]=cover(x,s,v,.021+.85*(1-wide))
    const braid=(1-wide)*2
    return [x,y+.068*g*braid,
      z+.022*curl-.43*pow(Math.abs(a),6)+.038*sin(i*9)-.023*braid*g,r]
   },.04+.72*(1-wide))
  }
  for(let i=0;i<(fine?27:16);i++){
   const a=i*2.4,dir=i%2?1:-1
   strand(fine?36:20,6,i%3?0x361211:0x702d1c,(u,v)=>{
    const arc=sin(u*PI),r=.012+.005*sin(4*a+u*13)
    const x=(u-.5)*1.32
    const [y,z]=cover(x,s,v,.05+.69*i/27)
    return [x,y+.12*arc*sin(8*u+a),z-.29*(1-arc)+.081*arc*cos(6*u+a),r]
   },.55+.33*sin(a))
   // The long fibres bury both ends in the wood. Some of them cross
   // the rim on the side where the pages were pinned.
   strand(fine?31:21,6,i%4?0x251714:0x56372b,(u,v)=>{
    const pulse=sin(u*PI)
    const h=(u-.5)*2
    return [s*(.47+sin(7*u+a)*.131+.115*pulse*v+.038*sin(u*19+a)),
      h*(1.71+.51*sin(a))+.094*sin(a+4*u),
      .04+.706*pulse+.107*cos(5*u+a)-.048*pulse*v,.016+.009*sin(u*21+a)]
   },.7+.3*sin(a))
  }
 }

 // Wet fibrils bridge the inside corners. They lengthen as the socket
 // dilates, casting very thin shadows on the tissue below.
 for(const s of [-1,1])for(let i=0;i<(fine?11:6);i++){
  const h=sin(i*4.156),edge=.372+.104*h
  strand(11,4,i%3?0xb87a4a:0x722e1e,(u,v)=>{
   const x=s*(edge+.084*sin(3*i+u*1.52)+v*.048*sin(u*PI))
   const [top,z1]=cover(x,1,v,.055)
   const [bottom,z2]=cover(x,-1,v,.08)
   return [x,bottom+u*(top-bottom),z2+(z1-z2)*u+.028*sin(PI*u),
    (.0034+.0017*h)*(1.69-.95*sin(u*PI))]
  })
 }
 const g=new T.BufferGeometry()
 g.setIndex(index);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.computeVertexNormals()
 const alt=new T.BufferGeometry()
 alt.setIndex(g.index)
 alt.setAttribute('position',new T.Float32BufferAttribute(open,3))
 alt.computeVertexNormals()
 // Two positive morph weights. Skin reacts first. The longer, outer
 // cables take up the remaining tension with their own inertia.
 function phases(key:string){
  const A=g.getAttribute(key),B=alt.getAttribute(key)
  const early=new Float32Array(A.count*3),late=new Float32Array(early.length)
  for(let i=0;i<late.length;i++){
   const k=lag[Math.floor(i/3)],d=B.array[i]-A.array[i]
   early[i]=d*(1-k);late[i]=d*k
  }
  return [new T.BufferAttribute(early,3),new T.BufferAttribute(late,3)]
 }
 g.morphTargetsRelative=true
 g.morphAttributes.position=phases('position')
 g.morphAttributes.normal=phases('normal')
 g.computeBoundingSphere()
 return g
}

export function hollow(woods:T.Group,pine:T.MeshStandardMaterial,w:World,read:boolean){
 const tree=new T.Group()
 tree.name='Olmo cavo';tree.position.set(site.x,0,site.z);tree.rotation.y=site.yaw;woods.add(tree)
 const oak=pine.clone()
 oak.vertexColors=true;oak.color.setScalar(.78)
 const wood=new T.Mesh(oldGrowth(w.high),oak)
 wood.castShadow=wood.receiveShadow=true;wood.name='Cambium';tree.add(wood)
 const knot=new T.Group()
 knot.position.set(0,site.height,-.014)
 knot.scale.setScalar(.91)
 tree.add(knot)
 const skin=new T.MeshStandardMaterial({vertexColors:true,metalness:.26,roughness:.78,
  normalMap:pine.normalMap,normalScale:new T.Vector2(.56,.56),roughnessMap:pine.roughnessMap})
 const ligaments=new T.Mesh(weave(w.high),skin)
 ligaments.name='Suture';ligaments.castShadow=ligaments.receiveShadow=true
 knot.add(ligaments)
 const pupil=new T.Group()
 knot.add(pupil)
 const globe=opticalEye(pupil,w.high)
 const fx=elmSound(w.audio)
 let aroused=false,opening=read ? .48 : 0,heat=0,age=read?9:-1,after=opening
 let lastPan=0,time=0
 function tick(f:Frame){
  const x=w.pos.x-site.x,z=w.pos.z-site.z,d=hypot(x,z)
  tree.visible=d<74
  w.beam=115
  if(age>=0)age+=f.dt
  const side=x*across-z*forward,depth=x*forward+z*across
  knot.visible=d<20&&depth>.19
  if(!knot.visible)return
  const offset=atan2(x,z)-w.yaw
  const dx=w.eye+w.pos.y-site.height
  const lit=f.light&&cos(offset)>.93&&Math.abs(w.pitch+atan2(dx,d))<.41
  const focus=depth/d>.56&&lit&&d<13
  lastPan=-sin(offset)
  if(!aroused&&focus&&age<0){
   aroused=true
   fx.play('wake',lastPan,w.mild)
  }
  const quiet=w.reduced
  if(!quiet)time+=f.dt
  const release=age>=0&&age<3.2
  const snap=release?(1-smoothstep(age,.46,1.67)):0
  const breath=quiet?0:sin(time*2.1)*.025
  const iris=focus?1:0
  // The drawing on the back of page II is the warning. Only a sliver of
  // the pupil is visible before the paper leaves the scene.
  const peeled=age>=0 ? .43+.39*iris : .036+.207*iris
  const blink=quiet?0:smoothstep(time%5.77,5.32,5.49)*(1-smoothstep(time%5.77,5.49,5.74))
  const reveal=.025+.972*smoothstep(age,.185,w.mild ? .93 : .445)
  const target=release?T.MathUtils.lerp(reveal,peeled,smoothstep(age,2.1,3.2)):peeled+breath
  opening=quiet?peeled:damp(opening,target*(1-.934*blink),release?23:6,f.dt)
  heat=quiet?iris:damp(heat,iris,8,f.dt)
  ligaments.morphTargetInfluences![0]=clamp(opening,0,1)
  after=quiet?opening:damp(after,opening,release?7.3:4.7,f.dt)
  ligaments.morphTargetInfluences![1]=after
  skin.emissive.setRGB(.002*opening,.0003*opening,.0002*opening)
  // Pull the beam down near the membrane. It would otherwise overexpose
  // both the bark and the page almost within reach of the viewer.
  const hot=smoothstep(depth/d,.54,.91)*smoothstep(cos(offset),.756,.96)
  w.beam=115-hot*(1-smoothstep(d,1.52,6.65))*92
  const stress=snap*(w.mild||quiet?0:1)
  const scale=1.47+.123*opening+.046*stress
  pupil.position.set(0,-.042,.313+.043*opening+.027*stress)
  pupil.scale.set(scale,scale,scale*.79)
  const lookX=clamp(-atan2(dx,depth),-.26,.26),lookY=clamp(atan2(side,depth),-.44,.44)
  const delay=quiet?1:1-exp(-f.dt*(release&&age<.52?3:12))
  pupil.rotation.set(T.MathUtils.lerp(pupil.rotation.x,lookX,delay),
    T.MathUtils.lerp(pupil.rotation.y,lookY,delay),0,'YXZ')
  pupil.visible=opening>.14
  globe.update(time,.56*heat+.4*stress)
 }
 return {tick,pause:fx.silence,dispose:fx.dispose,reveal(){
  if(age>=0)return
  age=0;time=0;opening=after=.02
  fx.play('release',lastPan,w.mild)
 }}
}
