import * as T from 'three'

// Scale in millimetres. Paths were traced against the front of Flavio's
// photograph. The taper and the sides are estimates from the single view.
const {PI,sin,cos,abs}=Math
const TAU=2*PI
export function signet(target:T.Group,lite:boolean){
 const base=new T.Group();base.scale.setScalar(.001);target.add(base)
 // Hairline cuts and tarnish in the metal. Keep the pattern attached to
 // the cast surface under the moving lights.
 let seed=21347
 const noise=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
 const patina=document.createElement('canvas'),s=patina.getContext('2d')!
 patina.width=patina.height=256
 s.fillStyle='#ccc';s.fillRect(0,0,256,256)
 for(let i=0;i<32000;i++){
  s.fillStyle=i%3?'#1e120c26':'#ffffff65';s.fillRect(256*noise(),256*noise(),2.3*noise(),2.1*noise())
 }
 for(let i=0;i<82;i++){
  const x=256*noise(),y=256*noise()
  s.beginPath();s.moveTo(x,y);s.lineTo(x+28*noise(),y+(noise()-.5)*16)
  s.lineWidth=.6;s.strokeStyle='#4836215f';s.stroke()
 }
 const map=new T.CanvasTexture(patina);map.wrapS=map.wrapT=T.RepeatWrapping
 const alloy=(color:number,roughness:number,metalness=.89)=>new T.MeshStandardMaterial({
  color,roughness,metalness,map,roughnessMap:map,bumpMap:map,bumpScale:.000042,side:T.DoubleSide
 })
 const bright=alloy(0xdcd9bf,.39),silver=alloy(0x9a998e,.47,.86)
 const oxide=alloy(0x211e21,.59,.63),shadow=alloy(0x110e12,.63,.54)
 const n=lite?64:112
 function part(g:T.BufferGeometry,m:T.Material,z=0,roll=0){
  const pt=g.attributes.position
  for(let i=0;i<pt.count;i++){
   g.attributes.uv.setXY(i,(pt.getX(i)+.69*pt.getZ(i))/15,(pt.getY(i)+.25*pt.getZ(i))/15)
  }
  const piece=new T.Mesh(g,m);piece.position.z=z;piece.rotation.z=roll;base.add(piece)
 }
 // Circular bore, flattened shoulders and a crowned square table on one skin.
 // Close the section with rolled inner and polished outer edges.
 const height=(t:number)=>3.38+6.78*(1-T.MathUtils.smoothstep(abs(t),.51,2.36))
 function wall(t:number,dy:number,lift:number){
  const a=T.MathUtils.smoothstep(abs(t),.43,1.06)
  const z=T.MathUtils.lerp(12.37-.47*dy*dy,11.67*cos(t),a)
  const x=T.MathUtils.lerp(14.86,11.67,a)*sin(t)
  return new T.Vector3(x+sin(t)*lift,dy*height(t),z+cos(t)*lift)
 }
 const section=[
  [0,-.88,0],[0,.88,0],[0,.975,.18],[.2,1,-.04],[.92,1,-.04],[1,.96,-.12],
  [1,.91,.05],[1,.68,.12],[1,.36,.19],[1,0,.24],[1,-.36,.19],[1,-.68,.12],
  [1,-.91,.05],[1,-.96,-.12],[.92,-1,-.04],[.2,-1,-.04],[0,-.975,.18],[0,-.88,0]
 ]
 const band=new T.PlaneGeometry(1,1,n,section.length-1)
 const p=band.attributes.position
 for(let j=0;j<section.length;j++){
  const [mix,h,lift]=section[j]
  for(let i=0;i<=n;i++){
   const t=(i/n-.5)*TAU
   const v=new T.Vector3((9.46+lift)*sin(t),.97*h*height(t),(9.46+lift)*cos(t))
   v.lerp(wall(t,h,lift),mix)
   p.setXYZ(i+j*(n+1),v.x,v.y,v.z)
  }
 }
 band.computeVertexNormals()
 // The t=0 azimuth in a grid has reversed winding on the outer face.
 // DoubleSide also keeps the rounded bore visible from under the ring.
 part(band,silver)
 function cord(points:T.Vector3[],r:number,m:T.Material,roll=0){
  const curve=new T.CatmullRomCurve3(points)
  part(new T.TubeGeometry(curve,(lite?2:4)*points.length,r,lite?5:7),m,0,roll)
 }
 for(const s of [-1,1]){
  const rail=(a:number,b:number,count:number,dy:(k:number)=>number,lift:(k:number)=>number)=>
   Array.from({length:count},(_,i)=>wall(s*T.MathUtils.lerp(a,b,i/(count-1)),dy(i/(count-1)),lift(i/(count-1))))
  for(const d of [-1,1]){
   cord(rail(.17,2.28,24,()=>d*.903,()=>.074),.29,bright)
   const knot=(k:number)=>d*.57*sin(k*PI*3.16+.2)
   cord(rail(.753,2.309,36,knot,()=>.145),.92,oxide)
   cord(rail(.775,2.27,36,knot,k=>.73+.24*d*cos(k*PI*3.16)),.43,bright)
   cord(rail(.369,.827,8,k=>d*(.863-.478*k),()=>.074),.57,oxide)
   cord(rail(.38,.812,8,k=>d*(.86-.47*k),()=>.482),.24,bright)
  }
  for(const a of [.807,1.352,1.913]){
   const v=wall(s*a,0,.6)
   part(new T.OctahedronGeometry(a<1.5?1.31:.87).scale(.7,1.27,.39).rotateY(a*s).translate(v.x,v.y,v.z),bright)
  }
 }
 // Recessed bed for the chased metal. A gently turned rim catches the
 // window and LED reflections as the ring rolls.
 const bezel=new T.LatheGeometry([[0,12.33],[8.95,12.33],[9.54,12.56],[9.46,12.91],[9.23,13.07],
  [8.78,13.12],[8.46,12.81],[0,12.81]].map(([x,y])=>new T.Vector2(x,y)),n)
 part(bezel.rotateX(PI/2),shadow)
 for(const [radius,tube,m] of [[9.34,.27,silver],[8.98,.406,bright],[8.56,.171,oxide]] as const)
  part(new T.TorusGeometry(radius,tube,lite?7:12,n),m,13.04)
 // Sweep a flattened, rounded stamp between two guide curves. The
 // three lips arch over one another, then disappear below the next lip.
 type Path=[number,number][]
 function chased(outline:Path,inside:Path,roll:number){
  const curve=(points:Path)=>new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)))
  const A=curve(outline),B=curve(inside)
  const slices=lite?15:32
  const rim=[[-.01,-.36],[0,-.17],[.038,.017],[.117,.076],[.283,.14],[.5,.165],[.717,.14],[.883,.076],[.962,.017],[1,-.17],[1.01,-.36]]
  const mesh=new T.PlaneGeometry(1,1,slices,rim.length-1)
  for(let i=0;i<=slices;i++){
   const t=i/slices,a=A.getPointAt(t),b=B.getPointAt(t)
   const z=13+.65*Math.sin(PI*(.03+.965*t))-.54*T.MathUtils.smoothstep(t,.76,1)
   const squash=T.MathUtils.smoothstep(t,0,.07)
   for(let j=0;j<rim.length;j++){
    const [u,d]=rim[j]
    mesh.attributes.position.setXYZ(j*(slices+1)+i,T.MathUtils.lerp(a.x,b.x,u),T.MathUtils.lerp(a.y,b.y,u),z+d-.32*(1-squash))
   }
  }
  mesh.computeVertexNormals();part(mesh,bright,0,roll)
 }
 for(let j=0;j<3;j++){
  const a=-j*TAU/3
  chased([[-3.63,4.38],[-2.15,3.98],[-.83,3.19],[.31,2.08],[1.14,.6],[1.45,-.58]],
   [[-3.85,2.49],[-2.76,2.24],[-1.78,1.71],[-1.06,1.12],[-.56,.31],[-.16,-.58]],a)
  chased([[.4,3.19],[2.65,3.36],[4.74,2.67],[6.26,1.09],[6.83,-.93],[6.61,-3.12]],
   [[1.45,1.69],[2.84,1.72],[4.22,1.09],[5.49,-.13],[6.12,-1.47],[6.52,-3.05]],a)
  // Two interwoven filaments taper at the tips.
  for(const side of [-1,1]){
   const run=Array.from({length:23},(_,i)=>{
    const u=i/22,theta=u*9.425
    return new T.Vector3(-2.44+8.74*u,5.93-8*(u-.35)**2+side*.66*sin(theta),12.76+.41*sin(PI*u)+.25*side*cos(theta)*sin(PI*u))
   })
   cord(run,.209,bright,a)
  }
  const knot=Array.from({length:11},(_,i)=>{
   const u=i/10
   return new T.Vector3(-.25+3.03*u,5.59+1.4*sin(u*PI),12.69+.66*sin(PI*u))
  })
  cord(knot,.213,silver,a)
 }
}
