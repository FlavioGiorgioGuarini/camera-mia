import type {surface} from './mars-surface'
import * as T from 'three'
import {group,mesh,pigment,neon,shape,flare,line,ease,limit,V,random,tau,put,ship} from './orbit'
import {vision} from './mars-beast'
export function rider(root:T.Group,high:boolean,soil:Awaited<ReturnType<typeof surface>>){
 const {dragon,lady,animate}=vision(root,high),g=group(root),path=group(g)
 const metal=pigment(0x131320,.64,.31),aqua=neon(0xb3ffff),lava=neon(0xfa6b32)
 const rim=pigment(0xf6a065,.7,.28)
 const gate=group(g,0,9,-260)
 for(let i=0;i<8;i++){
  const arc=mesh(gate,new T.TorusGeometry(11+.7*i,.22,6,80,5.51),i%2?aqua:rim)
  arc.rotation.z=i*2.514
 }
 const hole=mesh(gate,new T.CircleGeometry(11,70),aqua)
 flare(gate,0x8ffaff,0,0,1,71)
 const bike=group(g)
 shape(bike,metal,0,.33,0,.55,.321,1.76)
 for(const s of [-1,1]){
  const rail=line(bike,rim,.054,[[s*.342,.41,1.2],[s*.52,.67,.33],[s*.57,.76,-.81],[s*.25,.22,-1.44]])
  shape(bike,metal,.49*s,.76,-.18,.451,.1,.132,true)
  shape(bike,aqua,.48*s,.82,-.18,.224,.022,.045,true)
  line(bike,aqua,.023,[[s*.14,.38,1.41],[s*.53,.75,.22],[s*.27,.54,-1.35]])
  const wing=mesh(bike,new T.OctahedronGeometry(1),metal,s*.49,.25,.31)
  wing.scale.set(.36,.18,1.65);wing.rotation.y=s*.23
 }
 const dial=mesh(bike,new T.TorusGeometry(.164,.019,8,39),aqua,0,.727,-.64)
 dial.rotation.x=-.67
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
 const rocks=Array.from({length:rocky.count},(_,i)=>({x:(i%2?1:-1)*(6.7+rand()**2*154),z:rand()*460,r:.21+rand()**4*18}))
 const streaks=new T.InstancedMesh(new T.BoxGeometry(),aqua,120);streaks.frustumCulled=false;path.add(streaks)
 const rings=Array.from({length:4},()=>mesh(g,new T.TorusGeometry(2.64,.077,7,48),aqua))
 dragon.scale.setScalar(100);dragon.position.set(-210,-99,-1350)
 lady.position.set(-2.51,0,-11)
 function tick(t:number,ride:boolean,travel:number,lane:number,side:number,s:number,exit:number,reduced:boolean){
  floor.position.z=-266+travel%8
  animate(t,ride?.91:.4)
  const k=ride?ease(t,0,1.4):0
  bike.position.set(ride?side*3.48:1.04,.37+(reduced?0:.048*Math.sin(t*5)),ride?0:-2.7)
  bike.rotation.y=ride?0:-.7
  bike.rotation.z=reduced?0:-.13*side
  dragon.position.set(-86-245*k,-156,-1210-420*k)
  dragon.visible=exit<.36
  lady.visible=!ride||t<1.38
  lady.position.z=-10+Math.min(16,travel)
  gate.position.set(ride?0:3,ride?1.84:5,ride?-315+exit*318:-39)
  gate.rotation.z=t*.27
  rings.forEach((v,i)=>{
   v.visible=ride&&exit===0
   v.position.set(lane*3.48,1.64,-(1-s)*76-i*.87)
  })
  rocks.forEach(({x,z,r},i)=>{
   o.position.set(x+Math.sign(x)*(7+r*1.83),-r*.23,18-(z-travel%460+460)%460)
   o.scale.set(Math.min(r,Math.abs(x)*.37),r*1.41,r);o.rotation.set(0,i,i*.31)
   o.updateMatrix();rocky.setMatrixAt(i,o.matrix)
  })
  rocky.instanceMatrix.needsUpdate=true
  streaks.visible=ride&&!reduced
  for(let i=0;i<120;i++){
   o.position.set((i%2?-1:1)*(5+i%13),.04+i%4*.11,10-(i*28-travel%180+180)%180)
   o.scale.set(.053,.03,3+i%9*.41);o.rotation.set(0,0,0);o.updateMatrix();streaks.setMatrixAt(i,o.matrix)
  }
  streaks.instanceMatrix.needsUpdate=true
 }
 return {tick}
}
