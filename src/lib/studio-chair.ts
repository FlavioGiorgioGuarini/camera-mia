import * as T from 'three'
import type {contact} from './contact'

const {PI,sin,cos,abs}=Math
const tau=2*PI
const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const round=(t:number,p=.53)=>Math.sign(t)*abs(t)**p
const bell=(x:number)=>Math.exp(-x*x)
type Row=[height:number,width:number,depth:number,shade:number]
type Point=[T.Vector3,number]

// Surfaces of revolution, upholstered lofts and bent supports share an
// indexed buffer per finish. All coordinates are metres from the swivel.
function finish(root:T.Group,name:string,opts:T.MeshStandardMaterialParameters){
 const pos:number[]=[],tint:number[]=[],index:number[]=[]
 const color=new T.Color()
 function loft(n:number,rows:number,hex:number,point:(angle:number,i:number)=>Point){
  color.setHex(hex)
  const first=pos.length/3
  const add=(p:T.Vector3,k:number)=>{
   pos.push(p.x,p.y,p.z);tint.push(color.r*k,color.g*k,color.b*k)
  }
  for(let i=0;i<rows;i++){
   for(let j=0;j<n;j++){
    const a=first+i*n+j,b=first+i*n+(j+1)%n
    add(...point(tau*j/n,i))
    if(i>0)index.push(a-n,b-n,a,b-n,b,a)
   }
  }
  // Opposite points define the cap centre even on a bowed crest.
  for(const i of [0,rows-1]){
   const [center,k]=point(0,i)
   center.lerp(point(PI,i)[0],.5)
   const top=pos.length/3
   add(center,k)
   for(let j=0;j<n;j++){
    const a=first+i*n+j,b=first+i*n+(j+1)%n
    if(i)index.push(top,a,b)
    else index.push(top,b,a)
   }
  }
 }
 function done(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(index);g.computeVertexNormals()
  const normal=Array.from(g.getAttribute('normal').array)
  if(opts.map){
   // Project each face onto its widest plane. A fixed front projection
   // collapses the weave to a line at the edges of a cushion. Keep the
   // smooth normals computed before cutting the UV seams.
   const uv:number[]=[],charts=new Int32Array(pos.length).fill(-1)
   const a=vec(0,0,0),b=a.clone(),c=a.clone()
   for(let f=0;f<index.length;f+=3){
    a.fromArray(pos,index[f]*3)
    b.fromArray(pos,index[f+1]*3).sub(a)
    c.fromArray(pos,index[f+2]*3).sub(a)
    const n=b.cross(c),x=abs(n.x),y=abs(n.y),z=abs(n.z)
    const axis=x>y&&x>z?0:y>z?1:2
    for(let k=f;k<f+3;k++){
     const v=index[k],i=v*3
     if(charts[i+axis]<0){
      let out=v
      if(uv[v*2]!==undefined){
       out=pos.length/3
       for(const values of [pos,tint,normal])values.push(values[i],values[i+1],values[i+2])
      }
      charts[i+axis]=out
      uv[out*2]=pos[i+(axis===0?2:0)]*18
      uv[out*2+1]=pos[i+(axis===1?2:1)]*18
     }
     index[k]=charts[i+axis]
    }
   }
   g.setIndex(index)
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  // Keep the dark thread values in linear space at 16 bit precision.
  g.setAttribute('color',new T.BufferAttribute(Uint16Array.from(tint,v=>Math.round(v*65535)),3,true))
  g.setAttribute('normal',new T.BufferAttribute(Int16Array.from(normal,v=>Math.round(v*32767)),3,true))
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({...opts,vertexColors:true}))
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 }
 return {loft,done}
}

// Subtle alternating warp and weft, including on the curved sides.
function twill(){
 const side=128,bytes=new Uint8Array(side*side*4)
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  const u=x*PI*.5,v=y*PI*.5
  const raised=((x>>2)+(y>>2))%2===0
  const value=226+Math.round(13*cos(raised?u:v)+6*sin((raised?v:u)*.5)+5*cos(17*u+13*v))
  bytes.set([value,value,value,255],4*(y*side+x))
 }
 const t=new T.DataTexture(bytes,side,side)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true
 return t
}

export function studioChair(seat:T.Group,lite:boolean){
 const weave=twill()
 const fabric=finish(seat,'Swivel · stitched twill',{roughness:.89,map:weave,bumpMap:lite?null:weave,bumpScale:.0003})
 const shell=finish(seat,'Swivel · graphite',{roughness:.53,metalness:.16})
 const steel=finish(seat,'Swivel · satin steel',{roughness:.31,metalness:.82})
 const rim=lite?32:60,sides=lite?8:14
 // Back profile from the scan. Shoulder width 54 cm, top at 1.15 m.
 // A pinched welt joins the two panels across the visible rear.
 const rows:Row[]=[
  [.362,.148,.021,.42],[.369,.207,.04,.57],[.39,.229,.053,.74],
  [.438,.24,.055,.78],[.51,.249,.057,.84],[.58,.254,.066,.98],
  [.638,.256,.07,1],[.696,.255,.066,.97],[.75,.254,.062,1],
  [.82,.256,.059,.98],[.858,.26,.061,1],[.869,.259,.06,.94],
  [.873,.256,.057,.54],[.875,.256,.056,.38],[.878,.259,.06,1.23],
  [.884,.262,.062,1.07],[.911,.265,.063,1.02],[.968,.269,.064,1.02],
  [1.035,.271,.063,1.03],[1.079,.268,.062,1.02],[1.104,.26,.058,.99],
  [1.126,.238,.05,.97],[1.141,.196,.035,.92],[1.148,.134,.019,.88],
  [1.15,.058,.006,.84]
 ]
 function profile(a:number,i:number):Point{
  const [y,w,d,k]=rows[i],u=round(sin(a),.64),v=round(cos(a),.51)
  const shoulder=bell((y-.994)/.12),waist=bell((y-.656)/.124)
  const pull=bell((abs(u)-.87)/.14)
  const crease=i===0||i===rows.length-1?0:pull*(sin(50*y+u)+.67*sin(86*y-3*u))
  const tuck=.013*bell((abs(u)-.68)/.079)*Math.max(0,v)*(waist+shoulder)*(w/.27)**2
  const z=-.192-.144*(y-.42)+d*v+.037*(u*w/.27)**2+.013*waist*Math.max(0,v)
  return [vec(w*u,y-.014*(u*w/.27)**2*shoulder,z+.0022*crease*v-tuck),k*(1+.051*crease-13*tuck)]
 }
 fabric.loft(rim,rows.length,0x353639,profile)
 // The back panel rolls into a pair of narrow raised side seams.
 for(const side of [-1,1]){
  const edge=rows.slice(1,-1).map((_,i)=>profile(side*tau*Math.round(rim*.32)/rim,i+1)[0])
  shell.loft(lite?5:7,edge.length,0x292a2c,(a,i)=>{
   const p=edge[i].clone()
   p.x+=.0017*sin(a);p.z+=.0017*cos(a)
   return [p,1]
  })
 }
 if(!lite){
  // Sew into the actual polygon edges so a short thread never floats over
  // a facet. Work along the horizontal join from right to left.
  for(let j=20;j<40;j++){
   const a=profile(tau*j/rim,15)[0],b=profile(tau*(j+1)/rim,15)[0]
   const count=Math.max(1,Math.round(a.distanceTo(b)/.006))
   for(let k=0;k<count;k++)shell.loft(4,2,0x656159,(q,i)=>{
    const p=a.clone().lerp(b,(k+.16+i*.68)/count)
    p.y+=.00049*cos(q);p.z-=.0003+.00049*sin(q)
    return [p,1]
   })
  }
 }
 const pad:Row[]=[
  [.392,.169,.174,.35],[.396,.212,.211,.61],[.41,.247,.232,.73],
  [.434,.257,.241,.91],[.459,.261,.243,.95],[.471,.26,.242,.98],
  [.474,.258,.24,.46],[.477,.26,.242,1.24],[.487,.258,.241,1],
  [.508,.241,.217,1.02],[.515,.206,.187,1],[.511,.174,.163,.93],
  [.503,.143,.126,.9],[.498,.084,.067,.9],[.497,.033,.031,.89]
 ]
 fabric.loft(rim,pad.length,0x313236,(a,i)=>{
  const [y,w,d,k]=pad[i],u=round(sin(a)),v=round(cos(a)),x=u*w,z=d*v
  const lift=(.021*(x/.26)**2-.013*(z/.24)**4)*Math.min(1,i/2)
  return [vec(x,y+lift,z),k*(1-.64*bell((z+.205)/.062))]
 })
 // Tube frames transported along the splines. A flat oval section keeps the
 // spokes slim in side view, and gives the arms a broad padded top.
 function bend(path:T.Vector3[],width:number,height:number,hex:number,along:number,batch=shell,n=sides){
  const c=new T.CatmullRomCurve3(path),frame=c.computeFrenetFrames(along,false)
  const points=c.getPoints(along)
  batch.loft(n,along+1,hex,(a,i)=>{
   const p=points[i].clone().addScaledVector(frame.normals[i],width*cos(a)).addScaledVector(frame.binormals[i],height*sin(a))
   return [p,1]
  })
 }
 for(const s of [-1,1]){
  const side=(x:number,y:number,z:number)=>vec(s*x,y,z)
  bend([side(.212,.424,.103),side(.269,.45,.095),side(.278,.613,.089),side(.272,.656,.049),
   side(.268,.653,-.117),side(.25,.611,-.172),side(.22,.476,-.162)],.017,.017,0x17181b,lite?13:24)
  const cushion:Row[]=[[-.169,.016,.009,.46],[-.153,.029,.016,.68],[-.12,.032,.02,.94],
   [.052,.035,.019,1],[.117,.032,.017,.95],[.139,.026,.014,.77],[.149,.013,.008,.63]]
  fabric.loft(lite?12:20,cushion.length,0x202126,(a,i)=>{
   const [z,w,d,k]=cushion[i]
   // Occlusion from the frame, confined to the underside of each arm pad.
   const v=round(sin(a))
   return [vec(s*(.269+.027*z)+w*round(cos(a)),.676-.63*z*z+d*v,z),k*(1+.31*Math.min(0,v))]
  })
 }
 function lathe(base:T.Vector3,axis:T.Vector3,rings:number[][],hex:number,batch=shell,n=sides){
  const x=abs(axis.y)>.9?vec(1,0,0):vec(0,1,0),z=x.clone().cross(axis)
  batch.loft(n,rings.length,hex,(a,i)=>{
   const [h,r]=rings[i]
   return [base.clone().addScaledVector(axis,h).addScaledVector(x,r*sin(a)).addScaledVector(z,r*cos(a)),1]
  })
 }
 const y=vec(0,1,0),origin=vec(0,0,0)
 lathe(origin,y,[[.069,.026],[.077,.046],[.119,.057],[.15,.052],[.165,.031],[.268,.028]],0x19191b)
 lathe(origin,y,[[.262,.03],[.277,.03],[.279,.019],[.367,.019]],0xacafb3,steel)
 lathe(origin,y,[[.35,.034],[.355,.058],[.387,.132],[.412,.135]],0x141519)
 bend([vec(.07,.38,.01),vec(.143,.366,.022),vec(.18,.355,.043)],.006,.006,0x9d9c99,4,steel)
 bend([vec(.168,.357,.037),vec(.217,.356,.063),vec(.239,.355,.073)],.012,.012,0x161719,4)
 const marks:Parameters<typeof contact>[6]=[[0,0,.365,.36,.53]]
 const tire=[
  [-.024,.024,.72],[-.021,.032,1.12],[-.007,.032,1],[-.004,.017,.41],
  [.004,.017,.41],[.007,.032,1],[.021,.032,1.12],[.024,.024,.72]
 ]
 const fork:Row[]=[
  [.047,.012,.0033,.68],[.0642,.016,.0047,.81],[.068,.017,.016,.96],[.101,.016,.016,1]
 ]
 const n=lite?12:20,bottom=n*3/4
 for(let i=0;i<5;i++){
  const a=i*tau/5,x=cos(a),z=sin(a)
  const wheel=vec(.301*x,.032,.301*z),axle=vec(-z,0,x)
  const along=lite?6:11
  shell.loft(sides,along+1,0x27282b,(q,j)=>{
   const t=j/along,r=.029+.27*t,h=.132-.043*t*t,w=(.014*t-.029)*round(cos(q))
   return [vec(r*x-z*w,h+(.026-.011*t)*round(sin(q)),r*z+x*w),.82+.18*sin(q)]
  })
  // The fork starts inside the axle hub. It only opens to the width of
  // the swivel after clearing both tires at 64 mm above the floor.
  shell.loft(lite?6:10,fork.length,0x1e1e21,(q,row)=>{
   const [height,radial,lateral,k]=fork[row]
   const p=wheel.clone().addScaledVector(axle,lateral*cos(q))
   p.x+=x*radial*sin(q);p.z+=z*radial*sin(q);p.y=height
   return [p,k]
  })
  // Split the bottom meridian of each tread into two points under load.
  // Both shoulders now meet the floor in a narrow patch, with the hub
  // and rolled sidewalls retaining their original radii.
  shell.loft(n+1,tire.length,0x151619,(q,row)=>{
   const [offset,r,k]=tire[row],j=Math.round(q*(n+1)/tau)
   const atFoot=j===bottom||j===bottom+1
   // loft samples PI separately to locate the cap centres.
   const angle=q===PI?PI:atFoot?1.5*PI+(j===bottom?-.12:.12):tau*(j>bottom?j-1:j)/n
   const p=wheel.clone().addScaledVector(axle,offset)
   p.x+=x*r*cos(angle);p.z+=z*r*cos(angle)
   p.y=atFoot&&r===.032?0:p.y+r*sin(angle)
   return [p,k*(.61+.39*T.MathUtils.smoothstep(p.y,0,.031))]
  })
  // The footprint uses the same radial and axle directions as the tires.
  // Paint it into the existing map so it follows the chair on its rail.
  marks.push([wheel.x,wheel.z,.054,.047,.29,a])
  for(const offset of [-.014,.014]){
   const p=wheel.clone().addScaledVector(axle,offset)
   marks.push([p.x,p.z,.019,.012,.67,a])
  }
  lathe(wheel,axle,[[-.026,.009],[.026,.009]],0x6a6b6d,steel)
 }
 fabric.done();shell.done();steel.done()
 return marks
}
