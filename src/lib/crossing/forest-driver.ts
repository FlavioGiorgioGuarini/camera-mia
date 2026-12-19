import * as T from 'three'

// On the cut to the back seat the front of the car is behind the viewer.
// Hold that reverse shot in reduced motion instead of sweeping through 180°.
export function turnView(camera:T.PerspectiveCamera,z:number,age:number,reduced:boolean){
 const stare=T.MathUtils.smoothstep(age,2.4,4.24)
 const turn=reduced?1:T.MathUtils.smoothstep(age,.57,2.4)
 const pull=reduced?0:stare
 camera.position.set(-1.28,1.61,z-.86)
 camera.lookAt(-1.1-9*Math.sin(turn*Math.PI),1.4+2.42*turn+.8*pull,z-9*Math.cos(turn*Math.PI)-5.8*pull)
 return stare
}

// Millimetres at the grip. Positive s follows the rim towards 12 o'clock,
// r runs out across the tyre, z points back at the driver.
type Section=[s:number,r:number,z:number,width:number,depth:number,shade?:number]
const grip=.714
const point=(s:number,r:number,z:number)=>{
 const a=grip+s/181
 return new T.Vector3((181+r)*Math.cos(a),(181+r)*Math.sin(a),z)
}
const along=new T.Vector3(-Math.sin(grip),Math.cos(grip),0)
const forward=new T.Vector3(0,0,1)
const wide=new T.Vector3(1,0,0)
const slate=0x485763,leather=0x35414a,edge=0x222933,hide=0x625246,thread=0xd08b4c

// One indexed surface per moving part. Join seams and pads into the same
// buffers as the finger sections. Instances share right-hand geometry.
function panels(high:boolean,origin=new T.Vector3(),sleeve=false){
 const positions:number[]=[],colors:number[]=[],indices:number[]=[]
 const raw=(s:number,r:number,z:number)=>sleeve?new T.Vector3(s,r,z):point(s,r,z)
 function seam(hex:number,sections:Section[],axis=sleeve?wide:along,sides=high?12:8){
  const rgb=new T.Color(hex),base=positions.length/3
  const path=sections.map(([x,y,z])=>raw(x,y,z))
  const a=axis.clone()
  for(let i=0;i<sections.length;i++){
   const [,,,w,h,shade=1]=sections[i]
   const tangent=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
   a.addScaledVector(tangent,-a.dot(tangent)).normalize()
   const b=new T.Vector3().crossVectors(tangent,a)
   for(let j=0;j<sides;j++){
    const angle=j*(2*Math.PI/sides)
    const p=path[i].clone().addScaledVector(a,w*Math.cos(angle)).addScaledVector(b,h*Math.sin(angle)).sub(origin)
    positions.push(p.x*.001,p.y*.001,p.z*.001)
    const k=shade*(.96+.04*Math.sin(i*53+j*19))
    colors.push(rgb.r*k,rgb.g*k,rgb.b*k)
    const cur=base+i*sides+j,next=base+i*sides+(j+1)%sides
    if(i>0)indices.push(cur-sides,next-sides,cur,next-sides,next,cur)
    if(j>0&&j<sides-1){
     if(i===0)indices.push(base,next,cur)
     if(i===sections.length-1)indices.push(cur-j,cur,next)
    }
   }
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.computeVertexNormals()
  return g
 }
 return {seam,finish}
}

function glove(high:boolean){
 const {seam,finish}=panels(high)
 // Palm, heel and the four knuckles. The middle and ring fingers reach
 // furthest underneath the rim. The little finger closes earlier.
 seam(leather,[
  [-39,-51,83,27,17,.43],[-32,-44,70,30,20,.62],[-25,-35,57,34,21],
  [-14,-22,43,41,20],[-5,-8,34,44,18],[0,3,28,43,14],
  [2,10,24,39,11],[2,15,19,32,5,.65]
 ])
 for(let j=0;j<4;j++){
  const x=33-21.4*j,w=[10.9,11.3,10.6,9.5][j],drop=j===3?4:0
  seam(leather,[
   [x-7,-9,32,w*.87,8,.64],[x-3,1,29,w,10],[x,10,25-drop,w,11,1.14],
   [x,18,18-drop,w*.93,9],[x,24,8-drop,w,10,1.13],
   [x,25,1-drop,w*.93,8,.78],[x,24,-6-drop,w,9.5],
   [x,18,-16,w*.91,8.5],[x,10,-22,w*.92,8,.83],
   [x,1,-24,w*.88,8],[x,-8+drop,-23,w*.74,7,.8],
   [x,-13+drop,-18,w*.53,5,.61],[x,-14+drop,-16,2,2,.52]
  ])
  seam(slate,[
   [x-8,-10,44,3,1,.65],[x-5,-3,42,w*.78,3],[x,9,36-drop,w*.86,3.8,1.15],
   [x,16,30-drop,w*.77,3],[x,21,24-drop,w*.56,1,.62]
  ])
  if(high){
   // Double rows of short, worn saddle stitches along the knuckle guards.
   for(const side of [-1,1])for(let n=0;n<3;n++){
    const s=x+side*w*.58-2+n,r=2+n*4.6,z=42.2-drop*.81-2.94*n
    seam(n===1?thread:hide,[[s,r,z,.65,.65],[s+.48,r+2.8,z-1.83,.65,.65]],along,5)
   }
  }
 }
 // The diagonal padded strip leaves an exposed flex channel by the thumb.
 seam(edge,[[-43,-32,65,4,2],[-39,-26,62,12,4],[-28,-16,55,17,4],[-20,-9,49,12,3],[-16,-6,44,4,1]])
 seam(hide,[[-41,-32,66,2,1],[-38,-27,64,9,3],[-28,-17,57,14,3],[-20,-10,50,9,2],[-17,-8,47,3,1]])
 for(const x of [1,11,20])seam(edge,[[x-9,-23,58,1,.8],[x-5,-15,54,1.3,1],[x,-8,49,1,.9]],along,5)
 return finish()
}
const saddle=point(14,-28,43)
function thumb(high:boolean){
 const {seam,finish}=panels(high,saddle)
 seam(leather,[
  [3,-36,53,13,9,.5],[12,-28,43,19,15],[24,-22,32,17,15],
  [34,-18,23,14,13],[45,-15,19,12,11,.8],[53,-10,21,12,10],
  [60,-6,21,10,9],[65,-4,20,7,6],[67,-3,19,3,3,.8]
 ],forward)
 seam(slate,[[27,-32,35,3,1],[33,-30,29,8,2],[40,-27,23,8,2],[45,-24,20,4,1]],forward)
 seam(hide,[[50,-14,29,2,1],[55,-11,30,6,2],[62,-7,29,5,2],[65,-5,25,2,1]],forward)
 return finish()
}

const wrist=point(-32,-44,70)
function jacket(high:boolean){
 const {seam,finish}=panels(high,undefined,true)
 seam(edge,[
  [0,0,-13,28,21,.58],[0,0,-7,35,30],[0,0,2,37,32],[0,0,7,35,30,.57],
  [0,0,12,37,32],[0,0,17,35,31,.64],[0,0,23,38,34],
  [2,0,29,42,38],[1,-1,35,43,41,.74],[0,-3,49,49,44,1.16],
  [1,2,64,44,43,.62],[1,1,84,48,45],[3,-3,99,51,48,1.3],
  [1,1,111,46,46,.58],[1,0,151,51,49],[0,0,189,54,51,.7]
 ],wide,high?18:12)
 seam(hide,[[0,0,-6,35,30],[0,0,-4,36,31],[0,0,0,37,32]])
 seam(thread,[[0,0,0,37.4,32.4],[0,0,1.3,37.4,32.4]])
 return finish()
}

export function driver(wheel:T.Group,high:boolean){
 const root=new T.Group()
 root.name='Litorale · presa';root.visible=false;wheel.add(root)
 const palm=glove(high),pad=thumb(high),sleeve=jacket(high)
 const material=new T.MeshPhongMaterial({
  vertexColors:true,shininess:18,specular:0x535655,emissive:0x07080a
 })
 const hands=[-1,1].map(side=>{
  const hand=new T.Group();hand.scale.x=side;root.add(hand)
  const digit=new T.Mesh(pad,material),arm=new T.Mesh(sleeve,material)
  digit.position.copy(saddle).multiplyScalar(.001)
  arm.position.copy(wrist).multiplyScalar(.001)
  hand.add(new T.Mesh(palm,material),digit,arm)
  return {side,digit,arm}
 })
 const toward=new T.Vector3()
 function update(steer:number,brake:number,time:number,reduced:boolean){
  const strain=reduced?0:Math.min(1,brake*1.35)
  const c=Math.cos(wheel.rotation.z),s=Math.sin(wheel.rotation.z)
  for(let i=0;i<2;i++){
   const {side,digit,arm}=hands[i]
   // Solve the cuff toward an elbow that stays in the seat as the rim turns.
   const x=.208+side*steer*.012,y=-.275
   toward.set(x*c+y*s*side,y*c-x*s*side,.338-strain*.018).sub(arm.position).normalize()
   arm.quaternion.setFromUnitVectors(forward,toward)
   const flex=reduced?0:strain*.064+.024*steer*side+.009*Math.sin(time*4.1+side)
   digit.rotation.set(flex,-flex*.53,flex*.39)
  }
 }
 update(0,0,0,false)
 return {root,update}
}
