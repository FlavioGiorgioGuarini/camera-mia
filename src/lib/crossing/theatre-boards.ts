import * as T from 'three'
import {pit,pianoFeet} from './theatre-instruments.ts'

interface Musician {role:string;space:T.Matrix4;lift:number}
const {max,min,ceil,floor}=Math

// Match the stage, three riser treads and conductor's rostrum. The rostrum
// has its own strip in the apron margin so the box never darkens its lid.
// X centre, Y above deck, Z centre, width, depth, atlas Z offset.
const decks=[
 [0,0,-14.85,16,3.696,0],
 [0,.175,-17.349,14.18,1.302,0],
 [0,.35,-18.651,14.18,1.302,0],
 [0,.525,-20.072,14.18,1.54,0],
 [0,.162,-14.35,1.065,.972,2.35]
]
export const receivers=decks.length

// Project the stationary parts of each silhouette once. The overhead key
// and warm front spill throw the shadows upstage, with wider penumbrae for
// objects further from the boards. The green channel leaves with the cast.
export function stageShadows(batch:T.InstancedMesh,cast:T.Group,high:boolean,players:Musician[],
 desks:T.InstancedMesh,drums:T.InstancedMesh,piano:T.Matrix4){
 const scale=high?32:16,w=16*scale,h=10*scale
 const data=new Uint8Array(2*w*h)
 const a=new T.Vector3(),b=new T.Vector3(),matrix=new T.Matrix4()
 type Point=[number,number,number]
 function project(space:T.Matrix4,from:Point,to:Point,r:number,opacity:number,live=0){
  a.fromArray(from).applyMatrix4(space);b.fromArray(to).applyMatrix4(space)
  for(const [x,step,z,width,depth,offset] of decks){
   const y=pit+step
   if(max(a.y,b.y)<y-.001||min(a.z,b.z)-r>z+depth*.5+2.9||max(a.z,b.z)+r+.4<z-depth*.5)continue
   const u=max(0,a.y-y),v=max(0,b.y-y)
   const ax=a.x+u*(.29+.057*(a.x+2)),az=a.z+u*(-.31+.053*(a.z+9))
   const bx=b.x+v*(.29+.057*(b.x+2)),bz=b.z+v*(-.31+.053*(b.z+9))
   const soft=.044+.165*max(u,v),outer=r+soft
   const left=ceil((max(x-width*.5,min(ax,bx)-outer)+8)*scale-.5)
   const right=floor((min(x+width*.5,max(ax,bx)+outer)+8)*scale-.5)
   if(right<left)continue
   const bottom=ceil((max(z-depth*.5,min(az,bz)-outer)+21+offset)*scale-.5)
   const top=floor((min(z+depth*.5,max(az,bz)+outer)+21+offset)*scale-.5)
   if(top<bottom)continue
   const dx=bx-ax,dz=bz-az,inv=1/max(.000001,dx*dx+dz*dz)
   const core=max(0,r*.58-soft*.5),edge=1/(outer*outer-core*core)
   for(let j=bottom;j<=top;j++){
    const pz=(j+.5)/scale-21-offset-az
    for(let i=left;i<=right;i++){
     const px=(i+.5)/scale-8-ax,t=min(1,max(0,(px*dx+pz*dz)*inv))
     const sx=px-t*dx,sz=pz-t*dz
     const f=(outer*outer-sx*sx-sz*sz)*edge
     if(f<=0)continue
     const k=2*(j*w+i)+live
     data[k]=max(data[k],opacity*(f>=1?1:f*f*(1.6-.6*f)))
    }
   }
  }
 }

 // Floor contact and the flank of the rostrum, beneath the conductor.
 const base=new T.Matrix4().makeTranslation(0,pit,-14.35)
 for(const s of [-1,1]){
  project(base,[s*.524,0,-.483],[s*.524,0,.483],.055,108)
  project(base,[-.531,0,s*.479],[.531,0,s*.479],.055,108)
 }
 project(base,[-.49,.148,-.466],[.511,.148,-.466],.087,136)
 project(base,[.501,.148,-.44],[.501,.148,.44],.061,126)
 for(let i=0;i<desks.count;i++){
  desks.getMatrixAt(i,matrix)
  project(matrix,[0,.02,0],[0,.85,0],.016,58)
  project(matrix,[-.184,.92,0],[.184,.92,0],.092,80)
 }
 for(let i=0;i<drums.count;i++){
  drums.getMatrixAt(i,matrix)
  project(matrix,[0,.23,0],[0,.66,0],.338,116)
 }
 for(const [x,z] of pianoFeet)project(piano,[x,.025,z],[x,.71,z],.063,101)
 project(piano,[.14,.706,-.57],[.14,.706,.57],.159,89)
 project(piano,[.46,.788,-.198],[.5,.788,.204],.472,113)
 project(piano,[.47,.803,.35],[1.84,.803,-.12],.294,99)
 project(piano,[.62,.813,-.29],[2.24,.813,-.29],.448,113)
 for(const {space,role,lift} of players){
  if(!lift){
   project(space,[-.154,.429,0],[.154,.429,0],.151,86)
   project(space,[-.17,.732,-.21],[.17,.732,-.21],.081,69)
   for(const s of [-1,1]){
    project(space,[s*.188,0,-.214],[s*.182,.76,-.219],.021,72)
    project(space,[s*.185,0,.183],[s*.182,.415,.183],.022,72)
   }
  }
  if(role==='cello'||role==='bass'){
   const k=lift?1.46:1
   project(space,[.038,.37*k,lift?.29:.37],[.115,.74*k,lift?.23:.27],.16*k,116)
  }
  const stand=lift>0
  for(const s of [-1,1]){
   project(space,[s*.11,.025,stand?s*.046:.407],[s*.111,.446,stand?0:.373],.061,112,1)
   if(!stand)project(space,[s*.11,.45,.367],[s*.091,.49,0],.075,98,1)
  }
  project(space,[0,.451+lift,0],[0,.892+lift,.012],.18,110,1)
  project(space,[-.174,.948+lift,.015],[.174,.948+lift,.015],.103,98,1)
  project(space,[0,1.047+lift,.013],[0,1.241+lift,.027],.102,91,1)
  if(role==='maestro'){
   project(space,[0,.033,0],[0,.431,0],.129,96,1)
   project(space,[.172,1.391,.02],[.384,1.36,.264],.068,74,1)
  }
 }

 const field=new T.DataTexture(data,w,h,T.RGFormat)
 field.name='IX · Ombre sul parquet'
 field.magFilter=T.LinearFilter;field.minFilter=T.LinearMipmapLinearFilter
 field.generateMipmaps=true;field.needsUpdate=true
 const flags=new Uint8Array(batch.instanceMatrix.count)
 for(const [x,step,z,width,depth,offset] of decks){
  const i=batch.count++
  matrix.makeScale(width,1,depth).setPosition(x,pit+step+.0025,z)
  batch.setMatrixAt(i,matrix)
  flags[i]=offset?2:1
 }
 batch.geometry.setAttribute('receiver',new T.InstancedBufferAttribute(flags,1))
 // Only this batch uses the two-channel field. Keep the shared contact map
 // for the original feet and fixtures, including its material ownership.
 const mat=(batch.material as T.MeshBasicMaterial).clone()
 batch.material=mat;mat.alphaMap=field
 const occupied={value:1}
 mat.onBeforeRender=()=>{occupied.value=Number(cast.visible)}
 mat.onBeforeCompile=shader=>{
  shader.uniforms.occupied=occupied
  shader.vertexShader='attribute float receiver; varying vec3 vBoard;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec2 boards=(instanceMatrix*vec4(position,1.)).xz;
   vBoard=vec3((boards+vec2(8.,receiver>1.5?23.35:21.))/vec2(16.,10.),receiver);
  `)
  shader.fragmentShader='varying vec3 vBoard; uniform float occupied;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   if(vBoard.z>.5){
    vec2 shadow=texture2D(alphaMap,vBoard.xy).rg;
    diffuseColor.a*=max(shadow.r,shadow.g*occupied);
   }else{
    #include <map_fragment>
   }
  `).replace('#include <alphamap_fragment>','')
 }
}
