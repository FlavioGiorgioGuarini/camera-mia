import * as T from 'three'

// The mirror sits on the parent. Every finger keeps a positive local scale.
// Coordinates in the tailoring patterns are millimetres, +Z is the back
// of the hand. Both hinges flex a single continuous pressurised sleeve.
export const suitDepth='gl_Position.z=mix(-gl_Position.w,gl_Position.z,.026);'
const vertex=`
 varying vec3 vN,vColor,vP,vEye;
 varying vec2 vFinish;
 #ifndef USE_INSTANCING_COLOR
  attribute vec3 dye;
 #endif
 #if defined(USE_INSTANCING) && !defined(USE_INSTANCING_COLOR)
  attribute vec2 flexion;
  void bend(inout vec3 p,inout vec3 n,float hinge,float a){
   float ang=a*smoothstep(hinge-8.,hinge+8.,position.y);
   mat2 rot=mat2(cos(ang),sin(ang),-sin(ang),cos(ang));
   vec2 joint=vec2(hinge,0.);
   p.yz=rot*(p.yz-joint)+joint;
   n.yz=rot*n.yz;
  }
 #endif
 void main(){
  vec3 p=position,n=normal;
  vP=p;
  #ifdef USE_INSTANCING_COLOR
   vColor=instanceColor;
  #else
   vColor=dye;
  #endif
  #ifdef USE_INSTANCING
   #ifndef USE_INSTANCING_COLOR
    // The index has a woven safety band above its first knuckle.
    float indexBand=step(-40.,instanceMatrix[3].x)*step(instanceMatrix[3].x,-32.);
    if(position.y>30.&&position.y<33.)vColor=mix(vColor,vec3(.61,.225,.043),indexBand);
    vP.x+=instanceMatrix[3].x;
    bend(p,n,56.,flexion.y);
    bend(p,n,32.,flexion.x);
   #endif
   p=(instanceMatrix*vec4(p,1.)).xyz;
   mat3 m=mat3(instanceMatrix);
   n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
  #endif
  // Warm canvas, cool alloy and dark elastomer use different lobes.
  float cloth=step(vColor.b,vColor.r)*smoothstep(.045,.19,vColor.r);
  float alloy=(1.-cloth)*smoothstep(.12,.31,vColor.r);
  vFinish=vec2(cloth,alloy);
  vN=normalize(normalMatrix*n);
  vec4 eye=modelViewMatrix*vec4(p,1.);
  vEye=-eye.xyz;
  gl_Position=projectionMatrix*eye;
  ${suitDepth}
 }`

// Camera-local key and rim keep the chalk canvas, graphite pads and brushed
// seals legible against either side of the void. Fade the weave at distance.
const fragment=`
 varying vec3 vN,vColor,vP,vEye;
 varying vec2 vFinish;
 void main(){
  vec3 n=normalize(vN),eye=normalize(vEye);
  vec2 warp=vP.xy+vec2(.65,-.36)*vP.z,footprint=fwidth(warp);
  float thread=sin(warp.x*1.67)*sin(warp.y*1.93);
  float cloth=vFinish.x,alloy=vFinish.y;
  float weave=1.+.16*thread*cloth*(1.-smoothstep(.62,1.9,max(footprint.x,footprint.y)));
  vec3 sun=normalize(vec3(.64,.58,.52));
  float key=max(0.,dot(n,sun));
  float rim=max(0.,dot(n,normalize(vec3(-.88,.37,-.13))));
  float grazing=1.-clamp(dot(n,eye),0.,1.);
  float sheen=pow(max(0.,dot(n,normalize(sun+eye))),mix(22.,6.,cloth)+alloy*35.);
  vec3 sky=mix(vec3(.13,.11,.14),vec3(.24,.38,.59),n.y*.5+.5);
  vec3 col=vColor*(sky+key*vec3(1.05,.74,.47))*weave;
  col+=vec3(1.,.84,.66)*sheen*(mix(.16,.054,cloth)+.42*alloy);
  col+=vec3(.09,.24,.46)*(rim*rim*.69+grazing*grazing*grazing*(.5+.32*alloy));
  if(vColor.g>.75&&vColor.r<.15)col+=vec3(.07,.53,.29);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`

const chalk=0xdedacc,fold=0x8c8a83,slate=0x485462,seal=0x18202d,
 glass=0x0d1822,steel=0x9caab2,mint=0x48ed9c
type Section=[y:number,rx:number,rz:number,z:number,color:number,x?:number]
const curve=(a:number,k:number)=>Math.sign(a)*Math.pow(Math.abs(a),k)

class Pattern{
 private points:number[]=[]
 private colors:number[]=[]
 private indices:number[]=[]
 // Rounded rectangles for the dorsal guards, oval sections for textile.
 tube(sides:number,k:number,rows:Section[],piping=false){
  const first=this.points.length/3,color=new T.Color()
  rows.forEach(([y,rx,rz,z,c,x=0],j)=>{
   color.setHex(c)
   for(let i=0;i<sides;i++){
    const a=2*Math.PI*i/sides,u=curve(Math.sin(a),k),v=curve(Math.cos(a),k)
    const seam=piping&&(i===1||i===sides-1)
    const shade=(seam?.63:1)*(.78+.22*v)
    this.points.push(x+rx*u,y,z+rz*v+(seam?.38:0))
    this.colors.push(color.r*shade,color.g*shade,color.b*shade)
    if(j){
     const l=first+(j-1)*sides+i,r=first+(j-1)*sides+(i+1)%sides
     this.indices.push(l,r,l+sides,r,r+sides,l+sides)
    }
   }
  })
 }
 geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.points,3))
  g.setAttribute('dye',new T.Float32BufferAttribute(this.colors,3))
  g.setIndex(this.indices)
  g.computeVertexNormals()
  return g
 }
}

function finger(high:boolean){
 const b=new Pattern()
 // Compressed bellows follow the two knuckles. Darker rows bake contact
 // into the creases and the rolled lip around the silicone fingertip.
 b.tube(high?12:8,.79,[
  [-12,4,5,0,slate],[-5,12,12,0,fold],[2,12.4,12.4,0,chalk],
  [9,11.8,11.5,0,chalk],[17,11.3,11.2,0,chalk],[23,10.6,10.3,0,fold],
  [25,11.6,11.8,0,chalk],[27,10.2,10.6,0,fold],[29,11.6,12.1,0,chalk],
  [31.6,10.4,10.9,0,slate],[34.6,11.7,12.3,0,chalk],[37,10.5,10.3,0,fold],
  [41,10.8,11.2,0,chalk],[47,10.6,10.6,0,chalk],[50,10.1,10.2,0,fold],
  [53,10.8,11.4,0,chalk],[55,9.7,10.1,0,slate],[57.5,10.7,11,0,fold],
  [59,10.9,11.2,0,seal],[60,11.2,11.4,0,slate],[61.5,10.6,10.8,0,seal],
  [69,10.1,10.4,-.4,seal],[74,9.6,9.1,-.8,seal],[78,7.3,6.6,-1.7,slate],
  [80,4.2,3.8,-2.3,seal],[81.5,.1,.1,-2.3,seal]
 ],true)
 b.tube(8,.46,[
  [61,6,1,8.1,seal],[63,7.2,1.8,9.5,slate],[69,6.5,1.9,8.9,slate],
  [73,5.6,1.6,7.75,seal],[75,4.6,.6,6,seal]
 ])
 return b.geometry()
}

function gauntlet(high:boolean,sign:number){
 const b=new Pattern(),n=high?24:16
 const tape=sign<0?0x409fae:0xd88a45
 // Soft sleeve breaks, restraint tape and narrow machined lock at the wrist.
 b.tube(n,.96,[
  [-314,91,92,0,chalk],[-203,86,79,0,fold],[-181,86,84,1,chalk],
  [-168,77,73,3,fold],[-153,84,83,4,chalk],[-139,75,72,1,fold],
  [-128,81,79,0,chalk],[-123,74,71,0,fold],[-109,76,77,1,chalk],
  [-104,69,67,0,seal],[-101,72,70,0,slate],[-92,72,70,0,seal],
  [-90,72,70,0,mint],[-85,72,70,0,mint],[-83,72,70,0,seal],
  [-81,74,73,0,steel],[-77,74,73,0,slate],[-73,71,71,0,seal],
  [-56,70,69,0,slate],[-53,73,72,0,tape],[-50,73,72,0,tape],
  [-48,70,68,0,seal],[-44,68,65,0,seal],[-42,49,41,0,slate],
  [-38,44,37,0,seal],[-31,36,26,0,seal]
 ])
 // Offset median ridge, palm heel and thenar web, tapering to the little digit.
 b.tube(n,.81,[
  [-44,49,40,0,fold],[-36,49,38,-1,chalk],[-31,45,33,-2,fold],
  [-25,48,34,-1,chalk],[-20,46,30,-2,fold],[-11,50,31,-1,chalk,-2],
  [2,54,30,-1,chalk,-3],[17,56,30,-2,chalk,-4],[29,55,31,-3,chalk,-3],
  [39,51,29,-4,chalk,-1],[49,49,24,-4,fold,-1],[55,44,18,-5,chalk,-4],
  [60,33,12,-5,fold,-9],[65,22,6,-5,slate,-15],[66,4,1,-5,seal,-15]
 ])
 b.tube(12,.9,[
  [-24,7,7,-4,fold,-34],[-9,19,19,-6,chalk,-39],[7,23,22,-9,chalk,-44],
  [18,22,17,-11,chalk,-47],[28,19,15,-14,fold,-48],[38,6,6,-13,slate,-47]
 ])
 // Four heel-to-knuckle runs taper under a curved dorsal plate.
 for(let i=0;i<4;i++){
  const x=(i-1.5)*24,y=[54,58,54,47][i],z=24-.0059*x*x
  b.tube(high?12:8,.68,[
   [13,9,7,13,slate,x*.86],[21,11,8,z-3,fold,x*.9],
   [y-18,11.9,8,z-1,chalk,x*.95],[y-11,12.4,8.2,z-3,i===0?tape:slate,x*.98],
   [y-8,12.6,8.3,z-5,steel,x],[y-1,12,8,z-8,chalk,x],
   [y+3,11,7,z-12,fold,x],[y+5,9,5,z-15,seal,x]
  ],true)
 }
 // A wearable tally, sloped steel bezel, inset bulkhead and twin catches.
 b.tube(n,.28,[
  [-26,23,4,24,seal],[-21,34,8,26,seal],[-18,38,10,26,slate],
  [-15,39,11,26,steel],[-13,39,11,26,slate],[-10,38,10,26,seal],
  [-7,37,9.5,26,glass],[15,37,10,26,glass],[17,38,11,26,steel],
  [20,38,11,26,tape],[24,35,10,25,slate],[28,25,7,24,seal],
  [30,18,3,21,seal]
 ])
 for(const s of [-1,1]){
  const x=s*34
  b.tube(8,.33,[[-15,2,2,30,seal,x],[-12,4,3.8,31,steel,x],
   [15,4,4,31,steel,x],[18,3,2,30,seal,x]])
 }
 return b.geometry()
}

export function glove(camera:T.Camera,sign:number,high:boolean){
 const root=new T.Group(),joints=new T.Group()
 root.add(joints);camera.add(root)
 joints.scale.set(sign*.001,.001,.001)
 const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment})
 const sleeve=new T.Mesh(gauntlet(high,sign),material)
 const hinges=new T.InstancedBufferAttribute(new Float32Array(10),2)
 const digits=new T.InstancedMesh(finger(high),material,5)
 digits.geometry.setAttribute('flexion',hinges)
 hinges.setUsage(T.DynamicDrawUsage)
 digits.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const tally=new T.InstancedMesh(new T.BoxGeometry(),material,17)
 const tmp=new T.Object3D(),color=new T.Color()
 for(let i=0;i<17;i++){
  tmp.scale.set(2.42,i%4===0?13.4:10.8,2.1)
  tmp.position.set((i-8)*3.29,4,36)
  tmp.updateMatrix()
  tally.setMatrixAt(i,tmp.matrix)
 }
 for(const m of [digits,tally,sleeve]){m.frustumCulled=false;m.renderOrder=81;joints.add(m)}
 const xs=[-36,-12,12,35],ys=[54,58,54,47],zs=[-5,-2,-4,-10]
 const widths=[1,.98,.93,.8],lengths=[1,1.1,1.02,.82]
 const rest=[.04,.12,.19,.28],curl=[.14,.46,.78,.96]
 const phase=[.06,.92,1.41,2.1]
 const {lerp,smoothstep}=T.MathUtils
 let flex=-1,lit=-1
 function grip(amount:number,kept:number,time=0){
  if(lit!==kept){
   lit=kept
   for(let j=0;j<17;j++)tally.setColorAt(j,color.setHex(j<kept?mint:slate))
   tally.instanceColor!.needsUpdate=true
  }
  const bend=Math.round(amount*128)/128
  const close=smoothstep(bend,.23,.96)
  // Quantise only the slow drift. The two hands don't open in lockstep.
  const wave=close===1?0:Math.round(time*16)
  const state=bend+wave*2
  if(state===flex)return
  flex=state
  for(let i=0;i<4;i++){
   const drift=.053*Math.sin(wave*.095+phase[i]+sign*.92)
   const loose=rest[i]+drift+.04*sign+(i===0?0:bend*.28)
   const t=smoothstep(close,0,.99-.08*i)
   const fan=(i-1.42)*(.077+.23*drift)
   tmp.position.set(xs[i],ys[i],zs[i])
   tmp.scale.set(widths[i],lengths[i],widths[i])
   tmp.rotation.set(lerp(-.065-loose,-.068-.11*i,t),.15-.12*i,lerp(-fan,.082-.059*i,t),'ZXY')
   tmp.updateMatrix();digits.setMatrixAt(i,tmp.matrix)
   hinges.setXY(i,-lerp(.13+loose*1.14,curl[i],t),-lerp(.048+.54*loose,.07+.115*i,t))
  }
  const opposition=smoothstep(close,0,1)
  tmp.position.set(-52+2*opposition,10,-10+10*opposition)
  tmp.scale.set(1.22,.84,1.22)
  tmp.rotation.set(lerp(-.26+.087*sign,.46,opposition),-.68,lerp(.74+.068*sign,.92,opposition),'ZXY')
  tmp.updateMatrix();digits.setMatrixAt(4,tmp.matrix)
  hinges.setXY(4,-.205-.295*opposition,-.08-.28*opposition)
  hinges.needsUpdate=digits.instanceMatrix.needsUpdate=true
 }
 grip(0,0)
 // In the closed pose the sheet passes between the index and thumb pads
 // at 78 mm inward and 33.5 mm above the wrist in the edge's tangent frame.
 const brace=new T.Quaternion().setFromEuler(new T.Euler(-.015,sign*.42,sign*.42))
 const target=new T.Quaternion(),basis=new T.Matrix4(),point=new T.Vector3(),offset=new T.Vector3()
 const along=new T.Vector3(),up=new T.Vector3(),normal=new T.Vector3()
 function bracePage(sheet:T.Mesh,size:number,turn:number,hold:number){
  const t=smoothstep(hold,.06,.965)
  if(t===0)return
  const y=sign<0?-.295:-.327
  const bend=sign<0?0:turn*.12
  const bow=.019+bend*(y+.5)
  const slope=sign*2*bow/.375
  along.set(1,0,slope).normalize()
  normal.set(-slope,-bend,1).normalize()
  up.crossVectors(normal,along)
  basis.makeBasis(along,up,normal)
  target.setFromRotationMatrix(basis).premultiply(sheet.quaternion)
  // The lower-detail paper has seven spans instead of fourteen. Allow
  // for its coarser chord along the temporarily lifted right edge.
  const clearance=sign>0?turn*(high?.00018:.0009):0
  offset.set(sign*.078,0,-.0335+clearance).multiplyScalar(root.scale.x).applyQuaternion(target)
  point.set(sign*.375,y,bow).multiplyScalar(size).applyQuaternion(sheet.quaternion).add(sheet.position).add(offset)
  root.position.lerp(point,t)
  root.quaternion.slerp(target.multiply(brace),t)
 }
 return {root,grip,bracePage}
}
