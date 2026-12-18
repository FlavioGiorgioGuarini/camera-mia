import * as T from 'three'
import {block,dice,glow,V,TAU} from './flight-world'

type Skin=[number,number,number]
type Row=[number,number,number,number]
type Point=[number,number,number]
type Sample=(u:number,v:number)=>Point
const {sin,cos,abs,exp,sqrt,PI}=Math
const {clamp,smoothstep}=T.MathUtils
const porcelain:Skin=[0xafa89b,.32,0],pearl:Skin=[0xc0c7ca,.82,0],steel:Skin=[0x566976,.88,0]
const iron:Skin=[0x293342,.59,0],graphite:Skin=[0x171b26,.24,0],pit:Skin=[0x09060c,.03,0]
const sinew:Skin=[0x682f32,.32,0],lip:Skin=[0x694348,.23,0],tooth:Skin=[0xe7d6ac,.19,0]
const seam:Skin=[0xeb4218,.38,.84],wick:Skin=[0xffbf79,.25,1.9],film:Skin=[0xdddad0,.42,.18]
const glint:Skin=[0xe3ffff,.55,2],amber:Skin=[0xda9453,.24,.63]
const wave=(a:number,b:number)=>Math.pow(a/b,2)
const dent=(x:number,y:number,w:number,h:number)=>exp(-wave(x,w)-wave(y,h))

// A repeatable, packed normal / roughness / oxide map, in the bind pose.
// No image requests, and the same grain sticks to the skin during articulation.
function patina(high:boolean){
 const n=high?256:128,bytes=new Uint8Array(n*n*4),noise=dice(1034)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(n*y+x),u=x*TAU/n,v=y*TAU/n
  const flake=cos(17*u+sin(7*v)*2.8+v*6)+sin(23*v-3*u+sin(4*u)*5)
  const pore=noise()**6,stria=sin(u*37+v*14+sin(u*5+v)*4)
  bytes[i]=128+44*flake+18*stria+32*(noise()-.5)
  bytes[i+1]=128+45*stria+51*(noise()-.5)+24*flake
  bytes[i+2]=clamp(166+41*flake-90*pore,0,255)
  bytes[i+3]=clamp(224+17*stria-94*pore-19*abs(flake),0,255)
 }
 const map=new T.DataTexture(bytes,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.needsUpdate=true
 return map
}

const vertex=`
attribute vec3 dye;
attribute vec2 alloy;
attribute vec4 joint;
uniform vec2 grasp;
uniform float blink;
varying vec3 tint,N,incident;
varying vec2 coat,grain;
void main(){
 vec3 p=position,n=normal;
 if(abs(joint.w)>.01){
  // Three successive hinges in bind space. Blending across each crease
  // keeps skin, nail bed and extensor cable continuous over the knuckles.
  float lengthY=abs(joint.w);
  float fist=joint.w>0.?grasp.x:grasp.y;
  float phalanx=(position.y-joint.y)/lengthY;
  // The little finger starts closing first. The lower-set thumb rotates
  // across the palm around its own root instead of bending in parallel.
  bool thumb=joint.y<45.;
  float lead=thumb?-.24:.008*joint.x;
  fist=clamp(fist+lead*fist*(1.-fist),0.,1.);
  for(int j=2;j>=0;j--){
   float k=j==2?.745:(j==1?.426:0.);
   float angle=(thumb?(j==2?0.:.68):(j==2?.91:(j==1?1.1:.88)))*fist*smoothstep(k-.10,k+.095,phalanx);
   vec2 pivot=joint.yz+vec2(lengthY*k,k*k*7.);
   mat2 twist=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   p.yz=pivot+twist*(p.yz-pivot);
   n.yz=twist*n.yz;
  }
  if(thumb){
   float a=-.98*fist*smoothstep(-.1,.24,phalanx);
   mat2 oppose=mat2(cos(a),sin(a),-sin(a),cos(a));
   p.xy=joint.xy+oppose*(p.xy-joint.xy);
   n.xy=oppose*n.xy;
  }
 }else if(joint.z<0.){
  p.yz=mix(p.yz,joint.xy,blink);
 }
 grain=(position.xy+position.z*vec2(.48,-.77))*.008;
 tint=dye;
 coat=alloy;
 N=normalMatrix*n;
 vec4 q=modelViewMatrix*vec4(p,1.);
 incident=-q.xyz;
 gl_Position=projectionMatrix*q;
}`

const fragment=`
varying vec3 tint,N,incident;
varying vec2 coat,grain;
uniform sampler2D hideMap;
uniform float cry;
void main(){
 vec4 grainA=texture2D(hideMap,grain);
 vec4 grainB=texture2D(hideMap,grain*.39+vec2(.11,.37));
 float metal=coat.x;
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 v=normalize(incident);
 vec2 pores=(grainA.xy-.5)*.24+(grainB.xy-.5)*.2;
 n=normalize(n+vec3(pores,pores.x*.6));
 vec3 r=reflect(-v,n);
 float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float day=clamp(.46+.52*n.y-.31*n.x,.06,1.);
 float rough=grainA.b*.5+grainB.b*.5;
 float h=r.y+r.x*.19;
 float city=.08+.21*fract(sin(floor(r.x*19.+r.z*21.))*189.85);
 vec3 sky=mix(vec3(.019,.028,.052),vec3(.39,.55,.72),smoothstep(city-.09,city+.19,h));
 sky+=vec3(.82,.46,.24)*exp(-17.*abs(h-.21));
 sky+=vec3(.12,.22,.35)*exp(-9.*abs(h+.44));
 vec3 key=normalize(vec3(-.69,.55,.68));
 vec3 rim=normalize(vec3(.78,.32,-.57));
 vec3 albedo=tint*(grainA.a*.78+grainB.a*.67);
 vec3 light=mix(vec3(.18,.22,.28),vec3(1.,.89,.78),day);
 light+=vec3(.34,.38,.4)*max(0.,dot(n,key));
 vec3 color=albedo*(light*(1.-metal*.65)+metal*1.72*sky);
 float polished=pow(max(0.,dot(r,key)),12.+rough*90.)*.96;
 float sheen=pow(max(0.,dot(r,rim)),10.+rough*32.);
 color+=vec3(1.,.84,.62)*polished*(.14+metal);
 color+=vec3(.38,.72,1.)*(.14+metal)*sheen;
 color+=edge*vec3(.19,.28,.38)*(.18+metal);
 color+=tint*coat.y*(.87+.37*cry);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`

// Each independently posed part is one indexed surface. Axial sections use
// [height, half width, half depth, depth bias]. Cables use [x,y,z,radius].
class Cast{
 private p:number[]=[]
 private c:number[]=[]
 private m:number[]=[]
 private j:number[]=[]
 private ix:number[]=[]
 joint:Row=[0,0,0,0]
 readonly high:boolean
 constructor(high:boolean){this.high=high}
 grid(skin:Skin,w:number,h:number,sample:Sample,wrap=true,shade?:(x:number,y:number,z:number)=>number){
  const first=this.p.length/3,cols=wrap?w:w+1
  const c=new T.Color(skin[0])
  for(let j=0;j<=h;j++)for(let i=0;i<cols;i++){
   const [x,y,z]=sample(i/w,j/h)
   const k=shade?shade(x,y,z):1
   this.p.push(x,y,z)
   this.c.push(c.r*k,c.g*k,c.b*k)
   this.m.push(skin[1],skin[2])
   this.j.push(...this.joint)
   if(j===h||i>=w)continue
   const a=first+j*cols+i,b=first+j*cols+(i+1)%cols
   this.ix.push(a,b,a+cols,b,b+cols,a+cols)
  }
 }
 loft(skin:Skin,rows:Row[],width=18){
  this.grid(skin,this.high?width:Math.max(7,width>>1),rows.length-1,(u,v)=>{
   const [y,rx,rz,z]=rows[Math.round(v*(rows.length-1))]
   const a=TAU*u,f=1+.026*Math.cos(6*a+v*6)
   return [sin(a)*rx*f,y,z+cos(a)*rz*f]
  })
 }
 rail(skin:Skin,points:Row[],detail=2,sides=7){
  const seg=(points.length-1)*(this.high?detail:1)
  const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z)))
  const spine=path.getPoints(seg),off=V(),dir=V(),b=V(),a=V(0,1,0)
  const sections=spine.map((p,i)=>{
   dir.subVectors(spine[Math.min(i+1,seg)],spine[Math.max(0,i-1)]).normalize()
   if(Math.abs(a.dot(dir))>.98)a.set(1,0,0)
   b.crossVectors(dir,a).normalize()
   a.crossVectors(b,dir).normalize()
   const t=i*(points.length-1)/seg,j=Math.min(points.length-2,Math.floor(t))
   const r=T.MathUtils.lerp(points[j][3],points[j+1][3],t-j)
   return {p,a:a.clone().multiplyScalar(r),b:b.clone().multiplyScalar(r)}
  })
  this.grid(skin,this.high?sides:Math.max(4,sides>>1),seg,(u,v)=>{
   const q=sections[Math.round(v*seg)]
   off.copy(q.p).addScaledVector(q.a,cos(TAU*u)).addScaledVector(q.b,sin(TAU*u))
   return [off.x,off.y,off.z]
  })
 }
 arc(skin:Skin,x:number,y:number,z:number,rx:number,ry:number,width:number,from=0,to=TAU){
  const steps=Math.max(6,Math.ceil((to-from)*(this.high?8:4)))
  this.grid(skin,steps,this.high?7:4,(u,v)=>{
   const a=from+u*(to-from),r=width*cos(TAU*v)
   return [x+(rx+r)*cos(a),y+(ry+r)*sin(a),z+width*sin(TAU*v)]
  },false)
 }
 mesh(owner:T.Group,material:T.Material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('dye',new T.Float32BufferAttribute(this.c,3))
  g.setAttribute('alloy',new T.Float32BufferAttribute(this.m,2))
  g.setAttribute('joint',new T.Float32BufferAttribute(this.j,4))
  g.setIndex(this.ix)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,material)
  owner.add(mesh)
  return mesh
 }
}

const cranium:Row[]=[
 [-36,48,54,10],[-29,55,67,9],[-21,60,74,7],[-8,67,81,3],
 [5,74,84,0],[22,76,82,-1],[40,78,87,-4],[63,79,85,-7],
 [84,72,78,-10],[101,60,66,-12],[115,41,46,-12],[123,19,23,-12],[126,.3,.2,-12]
]
function dimensions(y:number){
 let i=1
 while(i<cranium.length-1&&cranium[i][0]<y)i++
 const a=cranium[i-1],b=cranium[i],f=(y-a[0])/(b[0]-a[0])
 return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f]
}
// Add infraorbital hollows, malar ridges, nose, alae, glabella and folds to a
// single continuous cranium. Smaller tendon scars follow the actual relief.
function face(x:number,y:number){
 const [rx,rz,z]=dimensions(y),q=abs(x),side=Math.sign(x)
 const k=sqrt(Math.max(0,1-wave(q,rx)))
 const brow=y-39+.12*(q-29)+side*2
 const sockets=dent(q-32,y-20,20,13)
 const groove=q-14+Math.min(0,y+7)*.68
 const shape=14*dent(q-31,brow,24,7)-20*sockets
  +10*dent(q-47,y-2,21,9)-11*dent(q-46,y+17,13,13)
  +18*dent(q,y-12,9,27)+22*dent(q,y+2,10,9)
  +12*dent(q-11,y+5,6,5)-5*dent(q-8,y+9,4,3)
  -5*dent(groove,y+21,3,14)+6*dent(q-13,y+29,20,6)
  +3*dent(q-5,y-50,3,15)+1.2*sin(x*.13+y*.15)
 return z+rz*k+smoothstep(k,0,.4)*shape
}

// Two dental arches, with the lower cutting edges set behind the uppers.
// The lateral incisors and the chipped metal canine have different profiles.
function dentition(part:Cast,upper:boolean){
 const length=upper?[5.1,6.5,10.6,7.8,9,9.3,7.4,8.2,6.2,4.7]:[4.2,5.1,5.4,6.5,7.2,6.8,7.2,5.8,5.2,4.6]
 const arch=(x:number):Row=>{
  const q=wave(x,36)
  return [x,(upper?-34.4-3.1*q:-24.2-1.6*q)+.48*sin(x*.21),upper?80.6-18*q:75.2-15*q,3.8-.65*q]
 }
 part.rail(lip,Array.from({length:15},(_,j)=>arch((j-7)*5.35)),1,8)
 for(let i=0;i<length.length;i++){
  const [x,y,z]=arch((i-4.5)*(upper?6.7:6.16))
  const dir=upper?-1:1,canine=i===2||i===7,metal=upper&&i===7
  const h=length[i],tilt=sin(i*3.49)*.59
  part.grid(metal?steel:tooth,part.high?9:5,part.high?4:3,(u,v)=>{
   const a=dir*TAU*u,taper=1-(metal?.51:canine?.97:.24)*v**3
   const dx=sin(a)*taper*(upper?3.14:2.86)*(.8+.24*sin(v*PI))
   const dz=cos(a)*(2.32+.52*sin(v*PI))*(1-.98*v**3)
   const chip=metal?1.85*smoothstep(sin(a),-.2,.55):0
   return [x+dx+v*tilt,y+dir*(v*(h-chip)-1+v*dx*tilt*.3),
    z+dz-.025*x*dx+.62*sin(v*PI)-.45*v]
  },true,(_,y1)=>.61+.43*smoothstep(dir*(y1-y),0,h*.73))
 }
}

// Coordinates relative to the upper gum. The cavity turns in behind the
// teeth. Its sides narrow at the corners, keeping tension across the cheeks.
function vocalTract(high:boolean){
 const b=new Cast(high)
 const lining:Skin=[0x4c1823,.04,.12],fold:Skin=[0x8f393c,.14,.12]
 function surface(x:number,t:number):Point{
  const arc=sin(PI*t),r=x*x
  return [x*(37-5*t-6*arc),-20*t-r*(3-1.4*t),
   -15*r-(1-r)*arc*(37+2*sin(10*PI*t))-2*arc]
 }
 b.grid(lining,high?22:14,high?14:8,(u,v)=>surface(1-2*u,v),false,
  (x,y)=>.085+.63*wave(x,36)+.18*wave(y+10,10))
 // A divided, corrugated tongue rolls up from the floor of the mouth.
 b.grid(fold,high?16:9,high?5:3,(u,v)=>{
  const r=1-2*u,t=.64+.36*v-.056*(1-r*r)
  const [x,y,z]=surface(r*.83,t)
  return [x,y,z+.23+sin(v*PI)*(1-r*r)*(13-4*exp(-wave(r,.16))+sin(21*r))]
 },false,(x,y)=>.57+.25*wave(x,18)-.22*dent(x,y+15,3,7))
 for(const s of [-1,1]){
  // Pulled cheek corners veil the outer teeth and run into the jaw braces.
  b.grid(sinew,high?6:4,high?9:5,(u,v)=>{
   const f=s<0?u:1-u
   const [x,y,z]=surface(s,v)
   return [x+s*(f*16-1),y+f*(2-5*v),z+1.4+sin(PI*f)*7-f*19+1.45*sin(4*PI*f+v)]
  },false,(_,y,z)=>.62+.26*sin(y*.26+z*.8))
  b.rail(lip,[[s*34,-1,-11,2.1],[s*28,-11,-13,1.57],[s*30,-21,-14,2.5]],3,6)
  // Paired laryngeal cables are recessed behind the tongue.
  b.rail([0x944438,.35,.26],[[s*11,-5,-26,1],[s*5,-8,-31,2.2],[s*4,-11,-33,1.5],[s*8,-15,-24,.72]],2,6)
 }
 return b
}

function countenance(head:T.Group,high:boolean,mat:T.Material){
 const skull=new Cast(high)
 skull.grid(porcelain,high?132:80,high?93:54,(u,v)=>{
  const y=-36+162*v,[rx,rz,z]=dimensions(y),a=(u-.5)*TAU
  const x=rx*sin(a),d=cos(a)>0?face(x,y):z+rz*cos(a)
  return [x,y,d]
 },true,(x,y,z)=>{
  if(z<0)return .47
  const a=abs(x)
  return clamp(1-.94*dent(a-33,y-20,26,17)-.53*dent(a-50,y+19,16,19)
   -.45*dent(a-10,y+9,7,5)-.24*dent(a-63,y-42,14,51)+.055*sin(x*.51+y),.035,1.08)
 })
 const stare=block(head),eyes=new Cast(high),lids=new Cast(high)
 for(const s of [-1,1]){
  const scar=(skin:Skin,knots:[number,number][],r:number,lift=1.1)=>{
   skull.rail(skin,knots.map(([x,y],i)=>[s*x,y,face(s*x,y)+lift,i===0||i===knots.length-1?.14:r]),3)
  }
  // Orbital fold and tear trough, deep charcoal sealing compound in cracks.
  scar(iron,[[11,27],[20,33],[33,37-s*2],[48,34],[59,25]],2.6)
  scar(lip,[[14,12],[23,7],[37,5],[49,9],[56,16]],1.8)
  scar(iron,[[43,9],[41,2],[44,-11],[40,-19],[42,-28]],1.9)
  scar(sinew,[[23,9],[25,1],[27,-5],[26,-12]],1.3)
  scar(pit,[[3,-11],[6,-8],[11,-8],[15,-10]],2.6,1.7)
  scar(lip,[[14,-6],[18,-12],[23,-21],[34,-30],[38,-33]],1.7)
  scar(steel,[[7,29],[9,49],[19,64],[19,83],[13,103],[6,116]],1.8)
  scar(iron,[[58,1],[56,19],[60,45],[55,66],[47,86],[23,106]],3)
  if(high){
   for(let j=0;j<4;j++)scar(j===0?iron:steel,[[5+j,46],[14+j,60],[28+j*2,69],[44+j*2,72]],.68)
   scar(sinew,[[39,25],[42,40],[35,52],[41,58],[38,70],[45,84]],1)
  }

  // The lens is a convex almond, recessed beneath a separate moving lid.
  const cx=s*32,cy=20-s*1.1
  const optical=(u:number,v:number):Point=>{
   const dx=(2*u-1)*15,k=Math.max(.001,1-wave(dx,15))
   return [cx+dx,cy+(v-.47)*14*Math.pow(k,.72)+dx*s*.05,74+7*k*(1-wave(v-.5,.82))]
  }
  // The sclera is fixed to the socket, only the iris follows the gaze.
  skull.grid(film,high?27:16,high?11:6,optical,false)
  for(const [r,z,c,x,y] of [[6.5,81.3,graphite,0,0],[5.3,81.7,amber,0,0],[3.6,82.1,pit,0,0],[1.27,82.55,glint,-1.7,2.1]] as [number,number,Skin,number,number][]){
   eyes.grid(c,high?25:13,4,(u,v)=>[cx+x+r*v*cos(u*TAU),cy+y+r*v*sin(u*TAU),z+.34*(1-v*v)])
  }
  for(const side of [0,1]){
   const edge:Row[]=[]
   for(let j=0;j<=10;j++){
    const [x,y,z]=optical(j/10,side)
    edge.push([x,y,z+.48,j===0||j===10?.65:side?2.45:1.55])
   }
   skull.rail(side?graphite:lip,edge,2)
   // Lower lid rises less than the upper one descends. Their edges meet
   // below the pupil, following a convex cap over the cornea at full blink.
   lids.grid(side?iron:lip,high?22:14,side?3:2,(u,v)=>{
    const [x,y,z]=optical(u,side),[,closeY]=optical(u,.38)
    const span=1-wave(2*u-1,2.1)
    const rise=(side?1:-1)*1.2*(1-v)
    const top=side?1:-1
    const edgeZ=84.2-9*Math.pow(abs(2*u-1),4)
    lids.joint=[y+(closeY-y)*v+rise-.3*top*v,Math.max(z+.71,edgeZ+.45*v),-1,0]
    return [x,y+rise-.21*top*v*span,Math.max(z+.71,edgeZ-.71*v)]
   },false)
  }

  // Skull anchors and braided bundles pulled back through the temples.
  skull.arc(steel,s*73,6,-3,9,31,3.8)
  for(let j=0;j<(high?7:4);j++){
   const k=j*(high?1:2)
   skull.rail(j%2?steel:iron,[[s*(36+k),82-k*6,46,2],[s*(67+k),61-k*6,28,4],
    [s*(80+k),37-k*7,3,3.7],[s*(85+k),6-k*5,-34,3],[s*(71+k),-47-k*8,-66,2.8],[s*(90+k),-138-k*9,-71,.5]])
  }
  // Exposed maxillary braces.
  skull.rail(steel,[[s*67,9,15,7],[s*61,-19,38,10],[s*39,-29,67,6],[s*31,-35,71,3]],4,11)
  skull.rail(sinew,[[s*49,-24,52,4],[s*39,-37,55,6],[s*37,-55,38,5],[s*34,-67,16,2]])
 }
 // A diagonal repair across one side of the scalp.
 const cut=[[-35,94],[-26,83],[-29,69],[-19,53],[-20,39],[-14,29]]
 skull.rail(pit,cut.map(([x,y])=>[x,y,face(x,y)+1,1.6]),4)
 for(const [x,y] of cut.slice(1,-1))skull.rail(pearl,[[-4+x,y-2,face(x-4,y-2)+2,1.4],[x,y,face(x,y)+3.6,1.6],[4+x,y+2,face(x+4,y+2)+1,1.4]])
 eyes.mesh(stare,mat)
 lids.mesh(head,mat)

 const mandible=block(head,0,-28,3),jaw=new Cast(high)
 const throat=block(head)
 throat.matrixAutoUpdate=false
 for(const s of [-1,1]){
  jaw.rail(steel,[[s*64,18,4,5],[s*63,-11,17,13],[s*51,-35,33,12],[s*25,-53,57,12],[0,-60,60,7]],4,11)
  jaw.rail(iron,[[s*62,10,4,3],[s*55,-14,28,6],[s*47,-27,46,5],[s*38,-40,64,3]],4)
  jaw.rail(steel,[[s*38,-31,48,3],[s*23,-43,71,2.8],[s*9,-59,73,.8]],3)
 }
 jaw.loft(porcelain,[[-68,.1,.1,55],[-63,21,17,55],[-54,36,25,52],[-42,42,26,51],[-31,38,19,55],[-24,32,11,60]],28)
 dentition(skull,true)
 dentition(jaw,false)
 skull.mesh(head,mat)
 jaw.mesh(mandible,mat)
 vocalTract(high).mesh(throat,mat)
 return {stare,mandible,throat}
}

function shell(chest:T.Group,high:boolean,mat:T.Material,map:T.Texture){
 const trunk=new Cast(high)
 trunk.loft(iron,[[-262,18,16,-24],[-230,89,55,-12],[-187,108,58,-14],[-153,81,59,-18],[-121,88,54,-7],[-88,114,64,-6],[-18,158,92,-7],[49,176,93,-10],[101,165,83,-12],[124,139,71,-16],[154,73,53,-16],[183,44,41,-5],[236,39,47,2],[276,50,53,0]],38)
 for(const s of [-1,1]){
  // Clavicles, sternomastoids and exposed tracheal bands.
  trunk.rail(pearl,[[0,117,86,5],[s*48,134,83,12],[s*81,137,69,13],[s*138,120,54,10],[s*192,108,31,5]],4,11)
  trunk.rail(steel,[[s*6,117,74,7],[s*21,143,54,10],[s*39,193,39,13],[s*54,240,26,10],[s*57,281,34,4]],4,10)
  for(let i=0;i<5;i++){
   trunk.rail(i===2?sinew:i%2?graphite:steel,[
    [s*(143-i*21),96,51+i*6,5],[s*(84-i*9),129,38+i*6,6],
    [s*(51-i*5),181,15+i*8,5],[s*(51-i*3),220,16+i*9,3.8],
    [s*(42-i*4),274,40+i*7,4.7]],3)
  }
  for(let i=0;i<8;i++){
   const h=94-26*i,r=166-Math.max(0,i-2)*12
   const gap=33+42*Math.sin(i*.42)
   trunk.rail(i===1||i===6?pearl:steel,[[s*40,h+21,-76,4],[s*r*.77,h+15,-56,8],[s*r,h,-8,11],
    [s*r*.91,h-10,59,11],[s*r*.73,h-22,89,10],[s*gap,h-23,101,6.6],[s*(gap-9),h-18,104,.35]],4,11)
   if(i%2===0)trunk.rail(sinew,[[s*r,h-11,6,3],[s*(r*.86),h-25,69,4.6],[s*gap,h-31,92,3.9]],3)
  }
  for(let i=0;i<5;i++){
   const x=17+i*14
   trunk.rail(i%2?steel:graphite,[[s*(x+36),-51,72,5],[s*x,-124,63,8],[s*(x-9),-159,50,8],[s*(x+8),-230,33,5]],3)
  }
  trunk.rail(iron,[[s*72,-191,0,45],[s*90,-232,10,57],[s*107,-305,9,47],[s*129,-419,-24,24],[s*150,-582,-13,15]],3,13)
  trunk.rail(steel,[[s*104,-194,25,11],[s*72,-288,55,17],[s*101,-395,10,9],[s*150,-579,-1,1]],3)
 }
 for(let i=0;i<9;i++){
  const y=145+i*11
  trunk.rail(i%3?iron:steel,[[-24,y+3,31,3],[0,y,53,5],[24,y+3,31,3]])
 }
 trunk.mesh(chest,mat)

 const heart=block(chest,0,13,105),valves=new Cast(high)
 // A fractured turbine surrounds a hot, narrow fissure.
 valves.arc(iron,0,0,3,69,79,10)
 valves.arc(steel,0,0,12,59,67,3)
 valves.arc(seam,0,0,14,54,62,2)
 valves.grid(graphite,high?42:25,9,(u,v)=>[cos(u*TAU)*58*v,sin(u*TAU)*68*v,18+24*v*v],true)
 for(let j=0;j<13;j++){
  const a=TAU*j/13
  const p=(b:number,d:number,z:number,r:number):Row=>[cos(b)*d,sin(b)*d*1.1,z,r]
  valves.rail(j%4?steel:pearl,[p(a-.12,82,2,.4),p(a,62,28,8),p(a+.12,48,41,7),p(a+.27,33,38,.44)],3)
 }
 for(let i=0;i<5;i++){
  const r=10+i*4
  valves.arc(i===4?seam:iron,0,0,25+i*2,r,r*1.42,1.65)
 }
 valves.rail(wick,[[0,-31,39,.2],[0,-9,45,5],[0,9,45,6],[0,32,39,.2]],4)
 valves.mesh(heart,mat)
 const pulse=glow(heart,map,0xff562f,0,0,54,250,.52)
 return {heart,pulse}
}

function crown(chest:T.Group,high:boolean,mat:T.Material){
 const halo=block(chest,0,205,-133),orbit=new Cast(high)
 for(const [a,b] of [[-.19,1.37],[1.56,2.77],[3.18,4.16],[4.32,5.67],[5.76,6.01]]){
  orbit.arc(steel,0,0,0,281,281,7,a,b)
  orbit.arc(pearl,0,0,9,277,277,1.7,a,b)
  orbit.arc(seam,0,0,1,265,265,1.15,a+.07,b)
  for(let theta=a;theta<b;theta+=.176){
   const u=cos(theta),v=sin(theta)
   const tip=299+sin(theta*9)*7+36*(.5+.5*cos(theta*13))**4
   orbit.rail(steel,[[u*264,v*264,5,.3],[u*278,v*278,7,5.4],[u*294,v*294,10,3.4],[u*tip,v*tip,6,.22]])
  }
 }
 orbit.mesh(halo,mat)
 const fins:T.Group[]=[]
 for(const s of [-1,1]){
  const fan=block(chest,s*103,59,-72),blade=new Cast(high)
  fan.scale.x=s
  for(let i=0;i<8;i++){
   const a=1.16-i*.284,x=cos(a),y=sin(a),r=391-16*i
   const tip:Row=[r*x,r*y-16,-96+21*cos(i*4),.15]
   blade.rail(i%2?iron:steel,[[0,-13*i,0,16],[47*x,77*y-11*i,-12,19],[161*x,196*y-8*i,-72,9],[.76*r*x,.78*r*y,-55,4],tip],4,9)
   blade.rail(i%2?steel:sinew,[[18,-i*14,-7,4],[66*x,78*y-i*11,-3,6],[184*x,194*y-i*7,-58,3],tip],3)
  }
  blade.mesh(fan,mat)
  fins.push(fan)
 }
 return {halo,fins}
}

function limb(root:T.Group,side:number,high:boolean,mat:T.Material){
 const mount=block(root),upper=block(mount),radius=block(mount),hand=block(mount)
 mount.scale.x=side
 const arm=new Cast(high),fore=new Cast(high)
 arm.loft(steel,[[-51,1,1,0],[-46,30,30,0],[-24,55,58,4],[8,65,58,8],[31,65,49,6],[69,48,45,3],[91,41,38,1],[147,45,46,3],[190,32,31,3],[223,32,35,0],[245,38,42,0],[267,19,17,0],[270,1,1,0]])
 fore.loft(iron,[[-29,.3,.3,0],[-12,33,28,2],[35,52,47,4],[72,45,42,0],[162,32,31,-1],[208,29,25,2],[236,33,23,1],[246,1,1,1]])
 for(let j=0;j<(high?10:7);j++){
  const a=TAU*j/(high?10:7)
  const ray=(y:number,r:number,width:number,twist:number):Row=>[r*cos(a+twist),y,r*sin(a+twist),width]
  arm.rail(j%4===0?porcelain:j%2?iron:steel,[ray(-33,34,3,.12),ray(26,54,11,.17),ray(77,41,7,.01),ray(136,39,11,-.23),ray(202,32,3.6,-.16),ray(241,32,4,.02)],3)
  fore.rail(j%4===1?sinew:j%2?steel:pearl,[ray(0,27,3,0),ray(45,42,12,.51),ray(111,38,6,.46),ray(178,29,4,.16),ray(236,19,3,0)],3)
 }
 arm.mesh(upper,mat)
 fore.mesh(radius,mat)
 const palm=new Cast(high)
 palm.loft(steel,[[-15,5,4,0],[0,33,21,0],[26,47,21,0],[56,55,19,0],[80,51,17,0],[98,39,12,0],[101,5,5,0]],22)
 palm.rail(porcelain,[[-13,3,4,7],[-25,27,11,22],[-37,45,10,18],[-42,56,6,5]],4,10)
 palm.rail(iron,[[21,0,4,11],[31,28,8,17],[36,61,7,15],[36,76,9,6]],4)
 // Four asymmetric digits and an opposable, lower-set thumb. Extensors,
 // joint folds and tapered nail beds receive the same bend as each digit.
 for(let k=0;k<5;k++){
  const thumb=k===4
  const x=[-36,-11,14,37,-37][k],y=[87,95,89,75,27][k]
  const len=[108,124,111,89,78][k],splay=[-22,-7,12,31,-57][k]
  const scale=thumb?1.18:k===3?.85:1
  const axis=(f:number,r:number,z=0):Row=>[x+splay*f,y+len*f,3+f*f*7+z,r*scale]
  palm.rail(k%2?steel:iron,[[x*.4,0,-13,3],[x*.83,56,-17,4.2],[x,y,-11,5]],3)
  palm.joint=[x,y,3,len*side]
  palm.rail(porcelain,[axis(-.11,9),axis(0,13),axis(.19,9.8),axis(.34,8.5),axis(.418,10.7),axis(.49,9.6),axis(.65,7.8),axis(.748,8.8),axis(.82,7.3),axis(.937,6.7),axis(1,.35)],3,11)
  palm.rail(steel,[axis(-.11,5,-7),axis(.08,4.5,-11),axis(.39,3,-8),axis(.52,3.4,-9),axis(.78,2,-6.5)],3)
  for(const f of [.41,.74]){
   const [a,b,c]=axis(f,1)
   palm.rail(iron,[[a-8,b,c+3,1],[a,b,c+(f<.5?10:8),1.9],[a+8,b,c+4,1]],3)
  }
  palm.rail(iron,[axis(.81,3.4,-6),axis(.906,4.5,-6.2),axis(1.05,2,-3),axis(1.105,.18,.7)],3)
  palm.joint=[0,0,0,0]
 }
 const mesh=palm.mesh(hand,mat)
 // The bent silhouettes can leave the bind-pose bounds.
 mesh.frustumCulled=false
 const origin=V(176,100,0),elbow=V(),wrist=V(),delta=V(),up=V(0,1,0),axis=V(),pole=V()
 function point(g:T.Group,a:T.Vector3,b:T.Vector3){
  g.position.copy(a)
  delta.subVectors(b,a)
  g.quaternion.setFromUnitVectors(up,delta.normalize())
 }
 let follow=0,curl=0
 return (t:number,reach:number,phase:number,breath:number,cry:number,dt:number,gain:number)=>{
  const lunge=reach*(.88+.12*sin(t*2+side)),twist=sin(.91*t+side*2+.38*sin(.63*t))
  const leading=phase<1?side===1:side===-1
  follow=T.MathUtils.damp(follow,lunge,leading?10:6,dt)
  const impulse=(lunge-follow)*gain
  const push=lunge*.62+follow*.38
  wrist.set(Math.max(236,298+47*twist-52*push),-22+162*push+39*side*breath+32*impulse,241+81*push+27*phase)
  // The elbow moves on the intersection of two spheres. The eccentric pole
  // keeps the arm outside the central aperture during a change of lead.
  const length=axis.subVectors(wrist,origin).length()
  axis.multiplyScalar(1/length)
  const along=(245*245-232*232+length*length)/(2*length)
  pole.set(.91,-.94+.49*push,-.18+.16*twist)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  elbow.copy(origin).addScaledVector(axis,along).addScaledVector(pole,sqrt(Math.max(0,245*245-along*along)))
  point(upper,origin,elbow)
  point(radius,elbow,wrist)
  hand.position.copy(wrist)
  hand.rotation.set(.03+follow*.81+twist*.19,-.45-.32*push,.06+.42*follow+twist*.18-.25*impulse,'YXZ')
  const grip=clamp(.19+.15*twist+.53*push+.14*cry+.05*phase-.42*impulse,.045,1)
  curl=T.MathUtils.damp(curl,grip,grip>curl?13:7,dt)
  return curl
 }
}

export function keener(scene:T.Group,map:T.Texture,high=true){
 const body=block(scene),frame=block(body),chest=block(frame),head=block(frame,0,314,54)
 frame.scale.setScalar(.001)
 head.name='Keener · face'
 const grasp=new T.Vector2(),cry={value:0},blink={value:0}
 const mat=new T.ShaderMaterial({
  uniforms:{hideMap:{value:patina(high)},grasp:{value:grasp},cry,blink},
  vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide
 })
 const {stare,mandible,throat}=countenance(head,high,mat)
 const floor=V()
 const {heart,pulse}=shell(chest,high,mat,map)
 const {halo,fins}=crown(chest,high,mat)
 const left=limb(chest,-1,high,mat),right=limb(chest,1,high,mat)
 const random=dice(124),debris=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({color:0x647587,metalness:.41,roughness:.36}),high?82:36)
 debris.frustumCulled=false
 frame.add(debris)
 const slivers=Array.from({length:debris.count},()=>[TAU*random(),random()-.5,1.4+random()**3*9,360+random()*161])
 const m=new T.Object3D()
 let last=-1,voiceLevel=0,jaw=0,neck=0,throatOpen=0,gaze=0,gazeLag=0,brace=0
 function pose(clock:number,phase:number,reach:number,freeze:number,death:number,reduced:boolean,voice=0){
  const gain=reduced?.27:1,beat=clock*gain
  const dt=last<0||clock<last?1:clamp(clock-last,0,.1)
  last=clock
  voiceLevel=T.MathUtils.damp(voiceLevel,clamp(voice,0,1),voice>voiceLevel?43:16,dt)
  const strain=voiceLevel*(reduced?.54:1),breath=sin(clock*1.52+.46*sin(clock*.63))*gain
  const stress=clamp(.05+.18*reach+.26*freeze+.12*phase+.68*strain+.036*breath,0,1.12)
  cry.value=stress
  // The head counter-rotates as the lower jaw falls. The throat stretches
  // from its fixed upper attachment without scaling the teeth.
  const damp=T.MathUtils.damp
  jaw=damp(jaw,stress,stress>jaw?38:17,dt)
  throatOpen=damp(throatOpen,jaw,11,dt)
  neck=damp(neck,strain,6,dt)
  brace=damp(brace,reach,7,dt)
  const accent=(strain-neck)*gain
  const lock=clamp(reach+freeze+.57*strain,0,1)
  const survey=sin(beat*1.41+.71*sin(beat*.87))+.25*sin(beat*2.7)
  gaze=damp(gaze,clamp(survey*3,-1,1)*(1-lock)*gain,19,dt)
  gazeLag=damp(gazeLag,gaze,3.8,dt)
  head.rotation.set(.195+.15*reach-.092*neck-.066*accent+.025*breath,
   .086*breath+.093*gazeLag,.04*breath+.147*brace-.06*freeze-.046*gazeLag)
  head.position.y=314+breath*4-12*brace-5*phase-3.1*accent
  mandible.rotation.set(.025+.48*jaw,.038*(jaw-throatOpen),-.017*accent)
  // Shear the inner lining towards the actual lower gum, including its
  // retreat in Z. A simple scale left a black wall in front of the teeth.
  floor.set(0,-24,72).applyQuaternion(mandible.quaternion).add(mandible.position)
  throat.matrix.set(1+.108*(throatOpen-jaw),-floor.x/20,0,0,
   0,(-34-floor.y)/20,0,-34, 0,(75-floor.z)/20,1,75, 0,0,0,1)
  throat.matrixWorldNeedsUpdate=true
  stare.position.set(-.71*breath+2.42*gaze-1.6*gazeLag,-.96+.64*sin(beat*.68)-.94*lock,0)
  const blinkCycle=1.38*beat+.48*sin(beat*.69)+.15*sin(beat*1.89)
  blink.value=clamp(.06+.16*strain+Math.max(0,cos(blinkCycle+2.4))**141*(1-.83*lock),0,1)
  chest.scale.set(1+breath*.017,1+.019*breath+.034*strain,1+.02*breath)
  heart.scale.setScalar(1+breath*.022+.07*stress)
  heart.rotation.z=.08*beat+.1*stress
  pulse.material.opacity=clamp(.31+.1*breath+.38*stress,0,.88)
  halo.rotation.set(-.05*breath,.18*breath,-.066*beat+.23*phase)
  halo.scale.setScalar(1+.156*phase+.052*freeze)
  fins.forEach((v,i)=>{
   const s=i?1:-1,k=.15+.41*phase+.19*reach
   v.scale.set(s*k,k,k)
   v.rotation.z=s*(.11+.12*sin(beat*.62+i))
   v.rotation.y=s*(.1+.18*breath)
  })
  grasp.set(right(beat,reach,phase,breath,strain,dt,gain),left(beat,reach,phase,breath,strain,dt,gain))
  for(let i=0;i<slivers.length;i++){
   const [a,h,r,d]=slivers[i],q=a+beat*(i%2?.56:-.32)
   // Debris stays outside the central approach, even as the wings open.
   m.position.set((i%2?-1:1)*(237+abs(cos(q))*d+death*441),h*1040+29*sin(q),sin(q)*d*.65)
   m.scale.set(r*.35,r*1.92,r*.29)
   m.rotation.set(q,h+q,beat*.17)
   m.updateMatrix()
   debris.setMatrixAt(i,m.matrix)
  }
  debris.instanceMatrix.needsUpdate=true
  frame.scale.set(.001*Math.max(.004,1-death),.001*(1+death*.57),.001*Math.max(.004,1-death))
 }
 pose(0,0,0,0,0,false)
 return {body,pose}
}
