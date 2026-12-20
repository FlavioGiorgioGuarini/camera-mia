import * as T from 'three'
import type {trial} from './theatre-trial'

type Frame=ReturnType<typeof trial>['frame']
const pi=Math.PI
// Owned by the duel group. One draw call for the warning and the broken
// seal, even on the waterfront. The cue always marks the *danger* side.
export function omens(id:number,hue:number,high:boolean,quiet:boolean,cycle:number){
 const n=high?72:36,stamp=new T.Object3D()
 const metal=new T.MeshStandardMaterial({emissive:hue,emissiveIntensity:.42,roughness:.27,metalness:.55})
 const mesh=new T.InstancedMesh(new T.OctahedronGeometry(),metal,n)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false
 const gold=new T.Color(0xffd186),cold=new T.Color(0xd3faff),ink=new T.Color(hue),tone=new T.Color()
 for(let i=0;i<n;i++)mesh.setColorAt(i,tone.copy(ink).lerp(cycle>=8?cold:gold,i%3===0?.97:.32))
 mesh.visible=false
 function tick(a:Frame,chest:T.Group){
  const veil=a.step==='hush',opening=a.step==='evolve'&&!!a.extra&&!a.retry
  const wind=a.step==='wind'&&!!a.extra
  mesh.visible=wind||opening||veil
  if(!mesh.visible)return
  const u=a.u,s=-a.side,stage=a.extra||1
  const g=wind?a.gesture:stage-1
  const pulse=Math.sin(pi*u)
  const power=wind?u*u*(3-2*u):pulse
  const force=(quiet?.25:1)*power
  const hand=s*force
  // Added after the rig's absolute pose, so neither the slant nor the
  // recoil is integrated across frames. No camera shake is needed.
  switch(id){
   case 0: chest.rotation.x+=force*(g===0?.52:g===1?.17:-.28);chest.rotation.y+=hand*(g===1?.71:.13);break
   case 1: chest.position.y+=force*(g===0?.63:.22);chest.rotation.z+=hand*(g===1?.38:-.19);break
   case 2: chest.rotation.y+=hand*(g+1)*.31;chest.position.y+=force*(g===2?-.48:.21);break
   case 3: chest.rotation.z-=hand*(g===0?.47:.19);chest.rotation.x+=force*(g===2?.44:-.18);break
   case 4: chest.rotation.x+=force*(g===2?.55:-.18);chest.rotation.y-=hand*(g===1?.62:.18);break
   case 5: chest.position.z+=force*(g===1?.38:-.23);chest.rotation.z+=hand*(g===0?.39:-.17);break
   case 6: chest.rotation.x+=force*(g===2?-.35:.28);chest.position.y+=force*(g===0?.47:.09);break
   case 7: chest.rotation.z+=hand*(g===1?.34:-.14);chest.rotation.x+=force*(g===2?.42:-.25);break
  }
  const swell=wind?.38+.62*power:pulse
  metal.emissiveIntensity=.33+(quiet?.22:.68)*swell
  const travel=quiet?.52:veil?1-u:power
  for(let i=0;i<n;i++){
   const k=i/(n-1),t=pi*k,b=i%3-1
   const spread=wind?1:1.26
   const sign=wind?s:i%2?1:-1
   const q=stage*.1+travel*.26
   let x=0,y=0,z=0,roll=0,size=1
   switch(id){
    case 0: // Two banks of horns rake the parquet.
     x=.45+.94*k+.12*b;y=.06+(g===2?.64:.23)*k*k;z=.94+1.91*k+q;roll=-.83*k+.18*g;size=.38+k;break
    case 1: // Flight feathers bank and descend above the wing.
     x=.69+1.02*Math.sin(t*.72);y=3.46-1.42*k-travel*(g===0?.92:.36);z=.41+k*k*1.52;roll=t*.61-1.13+g*.32;break
    case 2: // Separate organ ranks close like bars around the shade.
     x=1.84-.68*travel+.18*b;y=.23+2.42*k;z=.74+.48*Math.cos(t*(g+1));roll=g===1?0:.28*b;size=1.26;break
    case 3: // Crossed sickles with a scissor pivot.
     x=1.28+.58*Math.cos(t);y=.42+k*2.15;z=1.03+b*.12+q;roll=(b||1)*(.46+q+g*.27);break
    case 4: // Branch forks sprout one tier at a time.
     x=.93+.87*k+b*k*.31;y=.12+k*(1.15+g*.39)+b*k*.49;z=1.58-.81*k;roll=-.38+b*.52;size=1.41-.76*k;break
    case 5: // Hooked tail uncoils from the floor.
     x=.49+1.15*Math.sin(t*.87);y=.13+(1.46+q)*k;z=.96+.67*Math.cos(2*t)+q;roll=t*.85-1.52+g*.19;size=.51+k;break
    case 6: // Scales turn into a spiral of embers.
     x=1.03+.49*Math.cos(4*t+q*5);y=2.57-k*(1.4+.41*g)+b*.09;z=.43+k*2.26;roll=.58*Math.sin(4*t)+q;size=.51+k;break
    case 7: // A wall of spray breaks across one side of the road.
     x=2.14+.7*b+.55*Math.sin(3*t+q);y=.74+(1.9+g*.8)*k*k;z=-4-k*17+2*travel;roll=.43*Math.cos(t+q);size=2.3;break
   }
   stamp.position.set(sign*x*spread,y,z)
   const r=size*swell*(i%3===0?1.19:.76)
   stamp.scale.set(.037*r,.18*r,.052*r)
   stamp.rotation.set(.25*b+.27*g,.21*i,sign*roll)
   stamp.updateMatrix();mesh.setMatrixAt(i,stamp.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
 return {mesh,tick}
}
