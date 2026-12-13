import * as T from 'three'

type Point=[number,number,number]
type Profile=[number,number][]

// Dimensions and sections are in millimetres. Each assembly is batched into
// its own target by makeStudio, including the two independently angled cups.
export function headphones(root:T.Group,id:'aiaiai'|'ath',lite:boolean):void{
 const studio=id==='ath',turn=studio ? .074 : .133,stretch=studio?1.078:1
 const base=new T.Group()
 base.scale.setScalar(.001);root.add(base)
 const finish=(color:number,roughness:number,metalness=0)=>
  new T.MeshStandardMaterial({color,roughness,metalness})
 const shell=finish(studio?0x1d1d23:0x222328,studio ? .32 : .58)
 const suede=finish(0x15151a,.86),leather=finish(studio?0x242329:0x1d1d21,studio ? .43 : .7)
 leather.name='Cushion leather'
 const piping=finish(0x323137,.52),rubber=finish(0x09090d,.63)
 const steel=finish(studio?0xb5b0a7:0x656571,.34,.61),graphite=finish(0x444349,.29,.26)
 function place(parent:T.Group,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
  const mesh=new T.Mesh(g,m)
  mesh.position.set(x,y,z);parent.add(mesh)
  return mesh
 }
 function strand(path:Point[],r:number,m:T.Material,steps=lite?7:14){
  const spline=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)))
  place(base,new T.TubeGeometry(spline,steps,r,lite?4:6,false),m)
 }
 function axle(x:number,y:number,z:number,r:number,width:number,m:T.Material){
  place(base,new T.CylinderGeometry(r,r,width,lite?9:16),m,x,y,z).rotation.z=Math.PI/2
 }
 // Sweep a closed, rounded cross-section round the arch. The inner
 // cushion tapers towards the sliders, exposing the ends of the spine.
 // Rest the outer welt on the shelf even with the odd segment count on mobile.
 const centre=41.45*stretch*(lite?Math.cos(Math.PI/38):1)-37.5
 function band(section:Profile,r:number,m:T.Material,limit:number,taper=false){
  const cols=lite?17:36,rows=section.length
  const p:number[]=[],uv:number[]=[],index:number[]=[]
  for(let i=0;i<=cols;i++){
   const a=(2*i/cols-1)*limit,s=Math.sin(a),c=Math.cos(a)
   const size=taper ? .35+.65*Math.sqrt(Math.max(0,1-(a/limit)**4)):1
   for(let j=0;j<rows;j++){
    const [offset,height]=section[j],radius=r+offset*size
    p.push(radius*s,centre+height*size-9*c,-56-(radius+5)*c)
    uv.push(i/cols,j/rows)
    if(i===cols)continue
    const l=i*rows+j,n=i*rows+(j+1)%rows
    index.push(l,n,l+rows,n,n+rows,l+rows)
   }
  }
  for(const end of [0,cols*rows]){
   for(let j=1;j<rows-1;j++){
    if(end)index.push(end,end+j,end+j+1)
    else index.push(0,j+1,j)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  place(base,g,m)
 }
 const span=studio?61:59,w=studio?14:11
 band([[3,-w+2],[3,w-2],[2,w],[0,w],[-2,w-2],[-2,2-w],[0,-w],[2,-w]],span,shell,Math.PI/2)
 band([[1,-w+1],[1,w-1],[-1,w],[-5,w-1],[-8,w-5],[-9,0],[-8,5-w],[-5,1-w],[-1,-w]],span-2,leather,studio?1.24:1.04,true)
 if(!lite)for(const edge of [-1,1]){
  const path:Point[]=Array.from({length:15},(_,j)=>{
   const a=(j-7)*.208
   return [(span+2.7)*Math.sin(a),centre-9*Math.cos(a)+edge*(w-2),-56-(span+7.7)*Math.cos(a)]
  })
  strand(path,.49,piping,34)
 }
 for(const d of [-1,1]){
  const cup=new T.Group()
  cup.position.set(35*d,centre,-2)
  cup.rotation.y=(d<0?Math.PI:0)-d*turn
  base.add(cup)
  // The axis is X. x=0 on the centre plane between earpads. Lathed
  // sections keep the bevels legible even when the cups are edge-on.
  function lathe(profile:Profile,m:T.Material,soft=false){
   const g=new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r,x-35)),lite?19:40)
   g.rotateZ(-Math.PI/2)
   if(soft&&!lite){
    const p=g.getAttribute('position')
    for(let i=0;i<p.count;i++){
     const y=p.getY(i),z=p.getZ(i),a=Math.atan2(y,z)
     const fold=.5+.5*Math.sin(16*a+Math.sin(7*a)+.11*p.getX(i))
     const k=1-.009*fold**4*Math.cos(a)**2
     p.setXYZ(i,p.getX(i)+.33*fold,y*k,z*k)
    }
   }
   g.scale(1,stretch,1)
   place(cup,g,m)
  }
  // Inner cloth, memory foam surround, welt, mounting flange and shell.
  lathe([[0,25],[27,25],[30,27]],suede)
  lathe(lite?[[22,27],[21,11],[24,6],[32,5],[39,8],[41,14],[41,21],[38,27],[22,27]]:
   [[22,27],[21,23],[20,15],[21,10],[24,6],[28,4.7],[33,4.9],[37,6],[40,9],[41,13],[41,20],[40,24],[38,27],[22,27]],leather,true)
  lathe([[40,21],[41.45,22],[41.2,23],[40,23.5]],piping)
  lathe([[38,25],[39,26],[39,29],[37,30]],rubber)
  lathe(studio?[[36,29],[38,30],[38,32],[35,34],[34,42],[32,45],[28,46],[0,46]]:
   [[36,29],[38,30],[38,36],[37,39],[34,42],[28,44],[0,44]],shell)
  if(studio){
   lathe([[33,42],[34,43],[33,45],[31,46],[29.5,46],[29,45]],steel)
   lathe([[29,45],[29.6,46.6],[27,49],[19,51.4],[0,51.4]],shell)
   lathe([[23,50],[23,51],[22.6,51.3],[22.1,51]],graphite)
  }else{
   lathe([[26,43],[27,44],[26,45],[24,45],[24,44]],rubber)
   lathe([[20,44],[20,46],[18,47],[0,47]],shell)
  }
  // Sliding rails under the padded band, with different yokes.
  place(base,new T.BoxGeometry(4,studio?16:12,27),graphite,d*(span-.6),centre,-48)
  place(base,new T.BoxGeometry(7,studio?23:18,13),rubber,d*span,centre,-56)
  if(studio){
   for(const e of [-1,1]){
    strand([[61*d,centre,-36],[59*d,centre+e*21,-30],[48*d,centre+e*34,-19],[37*d,centre+e*38,-3]],3.2,shell)
    axle(38*d,centre+e*36,-4,4.9,12,graphite)
    axle(44*d,centre+e*36,-4,2.4,1.3,steel)
   }
   strand([[59*d,centre-8,-53],[52*d,centre-12,-48],[46*d,centre-10,-50],[41*d,centre-8,-36]],1.18,rubber)
  }else{
   strand([[59*d,centre,-43],[60*d,centre,-27],[58*d,centre,-6],[49*d,centre,0]],5,shell)
   axle(53*d,centre,0,13.3,16,shell)
   axle(61*d,centre,0,9.3,1.2,graphite)
   axle(62*d,centre,0,7.7,1.3,shell)
   strand([[57*d,centre-7,-50],[61*d,centre-13,-34],[50*d,centre-18,-18],[43*d,centre-14,-28]],1.5,rubber)
  }
  axle(span*d,centre,-56,3,8.5,graphite)
  if(!lite)for(let j=0;j<4;j++)axle((span+2)*d,centre,-48+j*4,1.1,1,rubber)
 }
 // Detachable lead. Socket and sleeve are on the left cup.
 const x=studio?-47:-46,y=studio?-10:-9,z=studio?49:51
 function jack(offset:number,r:number,length:number,m:T.Material){
  place(base,new T.CylinderGeometry(r,r,length,lite?10:16),m,x,y,z-offset).rotation.x=Math.PI/2
 }
 strand([[-37,y,25],[-41,y,31],[x,y,35],[x,y,39]],4.8,shell)
 jack(13,5.25,14,shell);jack(6,4.35,2,steel);jack(3,3.8,6,rubber)
 if(studio)jack(.25,2.35,.8,graphite)
 else for(let j=0;j<3;j++)jack(1.7+j*1.35,4,.65,shell)
}
