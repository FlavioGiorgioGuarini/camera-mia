import * as T from 'three'

// Folded temples carry the frame. The optically clear inserts share a
// single pass. Environment reflections come from the studio light probe.
export function glasses(g:T.Group,ink:T.Material,silver:T.Material,lite:boolean){
 const steps=lite?24:36
 function metal(geometry:T.BufferGeometry,material:T.Material){
  const piece=new T.Mesh(geometry,material)
  piece.castShadow=piece.receiveShadow=true;g.add(piece)
  return piece
 }
 function tube(points:T.Vector3[],radius:number,length:number,material:T.Material,loop=false){
  return metal(new T.TubeGeometry(new T.CatmullRomCurve3(points,loop),length,radius,lite?5:6,loop),material)
 }
 const vertices:number[]=[],faces:number[]=[]
 const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
 for(const k of [-1,1]){
  function lens(angle:number,r:number){
   const a=Math.cos(angle),b=Math.sin(angle)
   const x=k*(.034+.025*r*a*(1+.065*b)),z=.0188*r*b*(1+.074*a)
   const y=.0099+.0027*(1-r*r)-.0018*(x/.06)**2
   return V(x,y,z)
  }
  const rim=Array.from({length:steps},(_,i)=>lens(i*2*Math.PI/steps,1))
  tube(rim,.00165,steps,ink,true).name='Spectacle rim'
  const first=vertices.length/3
  vertices.push(...lens(0,0))
  for(const distance of [.53,1])for(let i=0;i<steps;i++)vertices.push(...lens(i*2*Math.PI/steps,distance))
  const triangle=(a:number,b:number,c:number)=>faces.push(a,k>0?c:b,k>0?b:c)
  for(let i=0;i<steps;i++){
   const j=first+i+1,n=first+(i+1)%steps+1
   triangle(first,j,n);triangle(j,j+steps,n+steps);triangle(j,n+steps,n)
  }
  const hinge=metal(new T.BoxGeometry(.0048,.0048,.0057),ink)
  hinge.position.set(k*.0603,.0066,0)
  const pin=metal(new T.CylinderGeometry(.00092,.00092,.00535,8),silver)
  pin.position.set(k*.0603,.0066,0)
  const pad=metal(new T.SphereGeometry(.0025,8,5),silver)
  pad.scale.set(.85,1.25,1.62);pad.position.set(k*.009,.0059,.003)
  const temple=tube([
   V(k*.0603,.0063,0),V(k*.0605,.0039,k*.007),V(k*.0505,.0029,k*.0118),
   V(k*.029,.0022,k*.011),V(-k*.018,.0015,k*.009),V(-k*.046,.0015,k*.012),
   V(-k*.056,.002,k*.017)
  ],.00145,lite?16:27,silver)
  // Different tube tessellation on compact GPUs changes the lowest point.
  temple.geometry.computeBoundingBox()
  temple.position.y=-temple.geometry.boundingBox!.min.y
  temple.name='Folded temple'
  const tip=metal(new T.SphereGeometry(.00158,8,4),ink)
  tip.position.set(-k*.056,.002+temple.position.y,k*.017)
  tip.scale.set(2.1,1,1.15);tip.rotation.y=.48
 }
 tube([V(-.009,.0099,0),V(-.004,.011,-.003),V(.004,.011,-.003),V(.009,.0099,0)],.00175,10,ink)
 const lens=new T.BufferGeometry()
 lens.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 lens.setIndex(faces);lens.computeVertexNormals()
 const glass=new T.MeshStandardMaterial({color:0x9bbdb7,metalness:.18,roughness:.093,
  envMapIntensity:1.55,side:T.DoubleSide,transparent:true,opacity:.27,depthWrite:false})
 glass.forceSinglePass=true
 const panes=new T.Mesh(lens,glass)
 panes.name='Lens pair';panes.raycast=()=>{};g.add(panes)
}

// Local near-contact shadows supplement the broad table and bottle marks.
// One unlit mesh, no extra textures, and no interaction with the picking ray.
export function bedsideShadows(top:T.Group){
 const positions:number[]=[],ink:number[]=[],faces:number[]=[]
 const steps=16
 function mark(anchor:T.Group,y:number,u:number,v:number,rx:number,rz:number,alpha:number){
  const a=anchor.rotation.y,c=Math.cos(a),s=Math.sin(a),first=positions.length/3
  function vertex(x:number,z:number,weight:number){
   positions.push(anchor.position.x+c*x+s*z,y,anchor.position.z+c*z-s*x)
   ink.push(.014,.009,.018,weight*alpha)
  }
  vertex(u,v,1)
  for(const r of [.49,1])for(let i=0;i<steps;i++){
   const angle=i*Math.PI*2/steps
   vertex(u+r*rx*Math.cos(angle),v+r*rz*Math.sin(angle),r<1?.61:0)
  }
  for(let i=0;i<steps;i++){
   const j=first+i+1,n=first+(i+1)%steps+1
   faces.push(first,n,j,j,n+steps,j+steps,j,n,n+steps)
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(ink,4));geo.setIndex(faces)
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
  const shade=new T.Mesh(geo,mat)
  shade.name='Bedside contact';shade.layers.set(1);shade.renderOrder=-1;shade.raycast=()=>{}
  top.add(shade)
 }
 return {mark,finish}
}
