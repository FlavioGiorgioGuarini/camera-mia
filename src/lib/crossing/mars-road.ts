import type {surface} from './mars-surface'
import * as T from 'three'
import {group,mesh,pigment,neon,shape,flare,line,ease,limit,V,random,tau,put,ship} from './orbit'
import {vision} from './mars-beast'
import {meter} from './mars-meter'
import {placeWitness} from './mars-launch'
export function rider(root:T.Group,high:boolean,soil:Awaited<ReturnType<typeof surface>>){
 const {dragon,lady,animate}=vision(root,high),g=group(root),path=group(g)
 const metal=pigment(0x131320,.64,.31),aqua=neon(0xb3ffff),jade=neon(0x48ed9c)
 const rim=pigment(0xf6a065,.7,.28)
 const gate=group(g,0,9,-260)
 for(let i=0;i<8;i++){
  const arc=mesh(gate,new T.TorusGeometry(11+.7*i,.22,6,80,5.51),i%2?aqua:rim)
  arc.rotation.z=i*2.514
 }
 const hole=mesh(gate,new T.CircleGeometry(11,70),aqua)
 flare(gate,0x8ffaff,0,0,1,71)
 const bike=group(g)
 // Leave the bottom arc and directional cue in sight when the bike leans.
 shape(bike,metal,0,.298,0,.55,.242,1.76)
 for(const s of [-1,1]){
  const rail=line(bike,rim,.054,[[s*.342,.41,1.2],[s*.52,.67,.33],[s*.57,.76,-.81],[s*.25,.22,-1.44]])
  shape(bike,metal,.49*s,.76,-.18,.451,.1,.132,true)
  shape(bike,aqua,.48*s,.82,-.18,.224,.022,.045,true)
  line(bike,aqua,.023,[[s*.14,.38,1.41],[s*.53,.75,.22],[s*.27,.54,-1.35]])
  const wing=mesh(bike,new T.OctahedronGeometry(1),metal,s*.49,.25,.31)
  wing.scale.set(.36,.18,1.65);wing.rotation.y=s*.23
 }
 const readout=meter(bike,metal,rim,aqua,high)
 soil.sky(root)
 const sand=soil.ground.clone()
 sand.displacementMap=null
 const bed=new T.PlaneGeometry(2000,1950)
 const uv=bed.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*250,uv.getY(i)*243.75)
 const floor=mesh(path,bed,sand,0,-.01,-266)
 floor.rotation.x=-Math.PI*.5
 const rocky=new T.InstancedMesh(soil.rock(high?1:0),soil.basalt,high?1100:480)
 path.add(rocky);rocky.frustumCulled=false
 const rand=random(3287),o=new T.Object3D()
 let previous=NaN
 const rocks=Array.from({length:rocky.count},(_,i)=>{
  const x=(i%2?1:-1)*(6.7+rand()**2*154),z=rand()*460,r=.21+rand()**4*18
  o.position.set(x+Math.sign(x)*(7+r*1.83),-r*.23,18-z)
  o.scale.set(Math.min(r,Math.abs(x)*.37),r*1.41,r);o.rotation.set(0,i,i*.31)
  o.updateMatrix();rocky.setMatrixAt(i,o.matrix)
  return z
 })
 const streaks=new T.InstancedMesh(new T.BoxGeometry(),aqua,120);streaks.frustumCulled=false;path.add(streaks)
 for(let i=0;i<streaks.count;i++){
  o.position.set((i%2?-1:1)*(5+i%13),.04+i%4*.11,10-(i*28+180)%180)
  o.scale.set(.053,.03,3+i%9*.41);o.rotation.set(0,0,0);o.updateMatrix();streaks.setMatrixAt(i,o.matrix)
 }
 const rings=Array.from({length:4},()=>mesh(g,new T.TorusGeometry(2.64,.077,7,48),aqua))
 dragon.scale.setScalar(100);dragon.position.set(-210,-99,-1350)
 lady.position.set(-2.51,0,-11)
 function tick(t:number,ride:boolean,travel:number,lane:number,side:number,s:number,exit:number,reduced:boolean,mach=0,aspect=1){
  readout?.(ride,mach,lane,side,s)
  floor.position.z=-266+travel%8
  animate(t,ride?.91:.4)
  const k=ride?ease(t,0,1.4):0
  bike.position.set(ride?side*3.48:1.04,.37+(reduced?0:.048*Math.sin(t*5)),ride?0:-2.7)
  bike.rotation.y=ride?0:-.7
  bike.rotation.z=reduced?0:-.13*side
  // Keep the seven silhouettes above the gate on tall displays. Only the
  // apparition changes framing. Road, rider and gate remain at world scale.
  const span=Math.min(1,1.35*aspect)
  const wide=ease(span,.63,1)
  dragon.scale.setScalar(100*span)
  dragon.position.set((-86-245*k)*wide,-156+(1-span)*(454-140*k)+(1-k)*(27+350*(1-span)),-1210-420*k)
  dragon.visible=exit<.36
  placeWitness(lady,ride,travel,reduced)
  gate.position.set(ride?0:3,ride?1.84:5,ride?-315+exit*318:-39)
  gate.rotation.z=reduced?0:t*.27
  rings.forEach((v,i)=>{
   v.visible=ride&&exit===0
   v.position.set(lane*3.48,1.64,-(1-s)*76-i*.87)
  })
  // Every pose except depth is constant. Keep the same seed, orientation,
  // scale and wrapping distance without rebuilding 1,100 matrices per frame.
  if(previous!==travel){
   previous=travel
   const dz=travel%460,target=rocky.instanceMatrix.array
   for(let i=0;i<rocks.length;i++)target[i*16+14]=18-(rocks[i]-dz+460)%460
   rocky.instanceMatrix.needsUpdate=true
  }
  streaks.visible=ride&&!reduced
  if(streaks.visible){
   const dz=travel%180,target=streaks.instanceMatrix.array
   for(let i=0;i<streaks.count;i++)target[i*16+14]=10-(i*28-dz+180)%180
   streaks.instanceMatrix.needsUpdate=true
  }
 }
 return {tick}
}
