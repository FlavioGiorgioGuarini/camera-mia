import * as T from 'three'

// In bow space X follows the stick, Z points away from the hair. Grip
// dimensions are in millimetres. Each ring turns with the next phalanx.
type Ring=[number,number,number,number,number,number]
const {sin,cos,PI}=Math
export const heel=[.01,.036,-.054] as const
const flexion=.034,pivot=.019

export function bowHand(high:boolean){
 const position:number[]=[],triangles:number[]=[],pigments:number[]=[]
 const across:number[]=[],along:number[]=[],curl:number[]=[],pads:number[]=[]
 const colour=new T.Color()
 function loft(rows:Ring[],palm=false,cello?:Ring[]){
  const n=palm?(high?16:8):(high?10:6)
  const first=position.length/3
  for(let j=0;j<rows.length;j++){
   const [x,y,z,rx,ry,degrees]=rows[j],pitch=degrees*PI/180
   const other=cello?.[j]
   // Full forearm deflection under the cuff. The knuckles stay planted.
   const weight=palm?T.MathUtils.smoothstep(-z,0,54):0
   for(let i=0;i<n;i++){
    const angle=i*2*PI/n-PI/2,side=cos(angle),r=sin(angle)
    const a=x+rx*side,b=y+ry*r*cos(pitch),c=z+ry*r*sin(pitch)
    position.push(.001*a,.001*b,.001*c)
    across.push(-weight*flexion,0,0)
    along.push(0,-weight*flexion,0)
    // Let the palm rock over the frog, while the finger pads oppose
    // that roll. The little finger balances near the axis itself.
    const lock=palm||cello?0:T.MathUtils.smoothstep(j,2,5)
    pads.push(0,(c*.001-pivot)*lock,-b*.001*lock)
    if(other){
     const [u,v,w,width,d,tilt]=other
     curl.push((u+width*side-a)*.001,(v+d*r*cos(tilt*PI/180)-b)*.001,(w+d*r*sin(tilt*PI/180)-c)*.001)
    }else curl.push(0,0,0)
    const nail=!palm&&high&&j>=rows.length-2&&r>.74
    colour.setHex(nail?0xfffaf8:palm?0xffefdf:j===rows.length-1?0xe99d83:0xffdfcd)
    colour.multiplyScalar(nail?1.32:.87+.13*r+(j===2&&!palm?.067:0))
    pigments.push(colour.r,colour.g,colour.b)
    if(!j)continue
    const base=first+(j-1)*n,l=base+i,h=base+(i+1)%n
    triangles.push(l,h,l+n,h,h+n,l+n)
   }
  }
  const last=first+(rows.length-1)*n
  for(let i=1;i<n-1;i++)triangles.push(first,first+i+1,first+i,last,last+i,last+i+1)
 }
 // A continuous wrist, thenar pad and metacarpals. Sink the first
 // ring into the shirt rather than closing the wrist against its rim.
 loft([[10,36,-78,21,15,0],[10,36,-54,26,17,0],[11,35,-40,29,18,0],
  [13,34,-23,38,19,0],[12,35,-5,42,18,0],[11,35,10,40,14,7],[11,32,21,33,9,16]],true)
 // Index hooks over the winding. Middle and ring fingers wrap the
 // frog, opposing the thumb on the other side of the ebony.
 for(const [x,s,z] of [[53,11,15],[30,7,10],[8,3,11]]){
  loft([[x-s,35,7,10,11,4],[x-.72*s,32,24,10.1,10,33],[x-.26*s,17,36,9.3,9,70],
   [x,0,37,8.7,8.3,110],[x+1,-13,28,8.4,8.1,148],[x,x===53?-13.45:-14.9,z,7.8,7.6,185],
   [x,-14,z-5,5.1,4.7,195]])
 }
 // The little finger balances the violin stick from above, but
 // hangs down over the frog of the upright cello.
 const knuckle:Ring[]=[[-18,34,4,9,10,0],[-17,32,19,9,9,31],[-16,22,32,8,8,61]]
 loft([...knuckle,[-16,13,39,7.5,7.6,86],[-16,4,39,7,7,130],
  [-16,0,32,6.6,6.6,167],[-16,0,25.55,4,4,180]],
  false,[...knuckle,[-15,7,35,7.6,7.5,96],[-14,-8,31,7.4,7.2,133],
   [-14,-14.6,19,7,7,164],[-14,-14.6,12,4,4,180]])
 loft([[25,32,-40,10,10,0],[32,30,-32,14,13,8],[42,27,-25,14,12,18],
  [48,21,-16,11,10,23],[46,17,-6,9,9,20],[39,15.5,6,9,9,11],[37,14.4,13,6,7,7]])
 const geometry=new T.BufferGeometry()
 const attribute=(v:number[])=>new T.Float32BufferAttribute(v,3)
 geometry.setAttribute('position',attribute(position))
 geometry.setAttribute('color',attribute(pigments))
 geometry.setIndex(triangles)
 geometry.computeVertexNormals()
 geometry.morphTargetsRelative=true
 geometry.morphAttributes.position=[attribute(across),attribute(along),attribute(curl),attribute(pads)]
 return geometry
}

// Update only changed poses. The batch must be full before setMorphAt
// allocates its texture for every instance on the first frame.
export function wristPose(hands:T.InstancedMesh){
 const pose=new T.Mesh(hands.geometry),weights=pose.morphTargetInfluences!
 const values=new Float32Array(hands.instanceMatrix.count*4)
 const reach=new T.Vector3()
 let changed=false
 function aim(i:number,axis:T.Vector3,cello:boolean,roll:number){
  const k=i*4,x=Math.fround(axis.x),y=Math.fround(axis.y),z=Number(cello),r=Math.fround(roll)
  if(values[k]!==x||values[k+1]!==y||values[k+2]!==z||values[k+3]!==r){
   values[k]=x;values[k+1]=y;values[k+2]=z;values[k+3]=r
   changed=true
  }
  return reach.set(heel[0]-x*flexion,heel[1]-y*flexion,heel[2])
 }
 function commit(){
  if(!hands.count||!changed)return
  for(let i=0;i<hands.count;i++){
   for(let j=0;j<4;j++)weights[j]=values[i*4+j]
   hands.setMorphAt(i,pose)
  }
  hands.morphTexture!.needsUpdate=true
  changed=false
 }
 return {aim,commit}
}
