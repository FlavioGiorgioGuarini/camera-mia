import * as T from 'three'

// Keep material identity across the pair for the room's rigid merge pass.
const finishes=new WeakMap<T.Object3D,T.MeshStandardMaterial[]>()
const {sin,cos,PI,abs}=Math
const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const signed=(a:number,p:number)=>Math.sign(a)*abs(a)**p

// Indexed patches and sweeps go into one buffer per finish, with no textures.
function batch(){
 const positions:number[]=[],colors:number[]=[],uv:number[]=[],indices:number[]=[]
 const tint=new T.Color()
 function patch(nx:number,ny:number,wrap:boolean,color:number,
  sample:(u:number,v:number,x:number,y:number)=>[T.Vector3,number,number?]){
  const first=positions.length/3,stride=nx+(wrap?0:1)
  tint.setHex(color)
  for(let y=0;y<=ny;y++)for(let x=0;x<stride;x++){
   const u=x/nx,v=y/ny,[p,tone,alpha=1]=sample(u,v,x,y)
   positions.push(p.x,p.y,p.z);uv.push(u,v)
   colors.push(tint.r*tone,tint.g*tone,tint.b*tone,alpha)
   if(y===ny||x===nx)continue
   const a=first+y*stride+x,b=first+y*stride+(x+1)%stride
   indices.push(a,b,a+stride,b,b+stride,a+stride)
  }
 }
 function tube(path:T.Vector3[],r:number|number[],sides:number,color:number,alpha=1){
  // Parallel transport keeps a circular section through the tight bends.
  const axis=vec(0,0,0),across=vec(0,0,0),normal=vec(1,0,0)
  const tangent=vec(0,0,0),rot=new T.Quaternion(),last=path.length-1
  patch(sides,last,true,color,(u,_v,x,y)=>{
   if(!x){
    tangent.subVectors(path[Math.min(y+1,last)],path[Math.max(0,y-1)]).normalize()
    if(!y){
     if(abs(tangent.x)>.8)normal.set(0,1,0)
     normal.addScaledVector(tangent,-normal.dot(tangent)).normalize()
    }else normal.applyQuaternion(rot.setFromUnitVectors(axis,tangent))
    axis.copy(tangent);across.crossVectors(axis,normal)
   }
   const a=2*PI*u,k=typeof r==='number'?r:r[y]
   const p=path[y].clone().addScaledVector(normal,k*cos(a)).addScaledVector(across,k*sin(a))
   return [p,1,alpha]
  })
 }
 function add(parent:T.Group,material:T.Material){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
  geo.setIndex(indices);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,material)
  mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
 }
 return {patch,tube,add}
}

export function reverseChair(parent:T.Group,lite:boolean,draped:boolean){
 const owner=parent.parent??parent
 let mats=finishes.get(owner)
 if(!mats){
  mats=[
   new T.MeshStandardMaterial({vertexColors:true,metalness:.89,roughness:.177,envMapIntensity:1.55}),
   new T.MeshStandardMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,
    forceSinglePass:true,roughness:.24,metalness:.035,envMapIntensity:1.2}),
   new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.944})
  ]
  finishes.set(owner,mats)
 }
 const metal=batch(),opal=batch(),cloth=batch()
 const sides=lite?8:12,bend=lite?4:8,chrome=0xc5c9ca
 const floor=draped?-.444:-.441,rail=floor+.015
 // One continuous bent tube carries the seat. The rear crosspiece is at
 // floor level. Four narrow glides, rather than the chrome, touch the floor.
 const railSide=(s:number)=>[vec(s*.183,-.021,-.177),vec(s*.183,-.021,.18),
  vec(s*.2,rail,.212),vec(s*.201,rail,-.184)]
 const corners=[...railSide(-1),...railSide(1).reverse()],rod=[corners[0]]
 for(let i=1;i<corners.length-1;i++){
  const c=corners[i],r=i===3||i===4?.038:.048
  const a=c.clone().lerp(corners[i-1],r/c.distanceTo(corners[i-1]))
  const b=c.clone().lerp(corners[i+1],r/c.distanceTo(corners[i+1]))
  for(let j=0;j<=bend;j++){
   const u=j/bend
   rod.push(a.clone().multiplyScalar((1-u)**2).addScaledVector(c,2*u*(1-u)).addScaledVector(b,u*u))
  }
 }
 rod.push(corners[corners.length-1])
 metal.tube(rod,.0116,sides,chrome)
 for(const s of [-1,1]){
  for(const z of [-.103,.122]){
   const glide=[-.021,-.018,.018,.021].map(d=>vec(s*(.2005-.003*(z+d)),rail,z+d))
   metal.tube(glide,[.0115,.015,.015,.0115],sides,0x41403f)
   // Ferrules underneath the injection-moulded seat.
   const fix=[-.018,-.012,-.009,.006,.008].map(y=>vec(s*.183,y,z))
   metal.tube(fix,[.011,.016,.018,.018,.0001],sides,0xa3a5a5)
  }
  metal.tube([-.171,-.179,-.184].map(z=>vec(s*.183,-.021,z)),[.0118,.0116,.001],sides,0x494848)
 }
 metal.add(parent,mats[0])

 // The shell rolls down at the front and cups the lower back. Each station
 // specifies its half-width, height and depth along the mould's centreline.
 const profile=new T.CatmullRomCurve3([
  vec(.188,-.024,.216),vec(.211,.001,.205),vec(.218,.006,.176),vec(.221,.001,.09),
  vec(.214,-.004,-.046),vec(.209,.005,-.133),vec(.214,.035,-.173),vec(.221,.109,-.193),
  vec(.224,.211,-.201),vec(.22,.312,-.223),vec(.215,.347,-.23),vec(.188,.363,-.234)
 ])
 const nx=lite?14:28,ny=lite?16:30
 function shell(u:number,v:number){
  const p=profile.getPoint(v),x=u*2-1,wrap=T.MathUtils.smoothstep(v,.4,.68)
  p.x*=x
  p.y+=x*x*(.014*(1-wrap)-.019*T.MathUtils.smoothstep(v,.73,1))
  p.z+=x*x*(.035*wrap-.021*(1-T.MathUtils.smoothstep(v,0,.24)))
  return p
 }
 opal.patch(nx,ny,false,0xe3edfa,(u,v)=>{
  const edge=(2*u-1)**6
  return [shell(u,v),.87+.11*edge,.43+.23*edge+.08*cos(v*PI*2)]
 })
 const lip:T.Vector3[]=[]
 for(let j=0;j<nx;j++)lip.push(shell(j/nx,0))
 for(let j=0;j<ny;j++)lip.push(shell(1,j/ny))
 for(let j=nx;j>0;j--)lip.push(shell(j/nx,1))
 for(let j=ny;j>=0;j--)lip.push(shell(0,j/ny))
 opal.tube(lip,.0048,lite?5:8,0xdae4ed,.73)
 opal.add(parent,mats[1])

 // Compressed folds in the lower layers give way to a loosely rolled sleeve.
 // Use differently directed warp and crease lines for each piece of fabric.
 function fold(c:number,x:number,y:number,z:number,w:number,h:number,d:number,yaw:number,phase:number){
  const ca=cos(yaw),sa=sin(yaw)
  function surface(u:number,v:number):[T.Vector3,number]{
   const a=u*2*PI,b=(v-.5)*PI,r=Math.max(1e-8,cos(b))**.61
   const l=signed(sin(a),.73)*r,q=signed(cos(a),.78)*r
   const wave=sin(9*l+1.8*sin(q*2.7+phase)+phase)+.36*sin(17*q+2*l)
   const crease=(.5+.5*cos(13*l-2*q*q+phase))**3
   const X=w*(l+.036*wave*r+.045*q),Z=d*(q+.055*r*sin(6*l+phase)+.029*wave*r)
   const Y=h*(signed(sin(b),.68)+v*(.14*wave-.21*crease+.1*q))
   return [vec(x+ca*X+sa*Z,y+Y,z-sa*X+ca*Z),(.59+.44*v)*(.96+.09*wave-.29*crease)]
  }
  const n=lite?18:36
  cloth.patch(n,lite?9:16,true,c,surface)
  if(lite&&y<.09)return
  const seam=Array.from({length:n+1},(_,i)=>surface(i/n,.49+.038*sin(4*PI*i/n+phase))[0])
  cloth.tube(seam,.0018,lite?3:5,c)
 }
 const bias=draped?1:-1
 fold(draped?0x503439:0x907667,.006,.034,.045,.195,.023,.156,-.08*bias,.47)
 fold(0x1d1b22,-.015*bias,.078,.049,.189,.044,.147,.165*bias,2.1)
 fold(draped?0x292a2c:0x171820,.027*bias,.126,.024,.159,.039,.096,-.23*bias,5.4)
 fold(0x29272b,-.018*bias,.098,.161,.155,.037,.053,.21*bias,1.3)

 if(draped){
  // A single cloth crosses the crest and hangs much lower behind the
  // chair. The folds fan out again below the narrow contact at the top.
  const spine=new T.CatmullRomCurve3([
   vec(.221,.046,-.093),vec(.219,.107,-.116),vec(.215,.237,-.142),vec(.222,.35,-.164),
   vec(.228,.379,-.181),vec(.233,.391,-.218),vec(.232,.38,-.254),vec(.228,.351,-.269),
   vec(.22,.242,-.264),vec(.225,.053,-.251),vec(.234,-.125,-.256)
  ])
  function cover(u:number,v:number):[T.Vector3,number]{
   const p=spine.getPoint(v),a=u*2-1,crown=Math.exp(-((v-.5)**2)*63)
   const side=1-2*T.MathUtils.smoothstep(v,.4,.61)
   const s=a+.086*(v-.47)*sin(5*a+2)+.032*sin(8*v+3*a)
   const ridge=sin(17*s+.38*sin(v*11))+.42*sin(33*s+.9)+.16*cos(58*s-2*v)
   const fold=.011*ridge+.008*sin(6*s+v*3)
   p.x=p.x*a-.013+.011*sin(v*5.7)
   p.y+=crown*(.53*fold-.014*a*a)+(1-crown)*(.039*a+.018*sin(6*a+v)-.034*a**4)
   p.z+=side*fold+.012*a*a
   return [p,(.8+.146*ridge+.044*sin(53*s))*(.8+.21*crown)]
  }
  const across=lite?32:56,along=lite?20:36
  cloth.patch(across,along,false,0xa89381,cover)
  for(const end of [0,1]){
   cloth.tube(Array.from({length:along+1},(_,j)=>cover(end,j/along)[0]),.0031,lite?4:6,0x97816f)
   cloth.tube(Array.from({length:across+1},(_,j)=>cover(j/across,end)[0]),.0038,lite?4:6,0x9e8776)
  }
 }
 cloth.add(parent,mats[2])
}
