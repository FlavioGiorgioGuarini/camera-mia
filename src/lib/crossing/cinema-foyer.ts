import {spans} from './cinema-camera'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {PI,sin,cos}=Math
const TAU=2*PI
function fabric(size:number,wall=false){
 const c=document.createElement('canvas');c.width=size;c.height=size
 const p=c.getContext('2d')!
 p.fillStyle=wall?'#35112b':'#57152c';p.fillRect(0,0,size,size)
 p.scale(size/512,size/512)
 for(let row=0;row<=(wall?6:4);row++){
  const n=wall?6:4,u=512/n
  for(let col=-1;col<=n;col++){
   p.save();p.translate((col+.5*(row%2))*u,row*u);p.scale(u/128,u/128)
   for(let j=0;j<2;j++){
    const a=59-11*j
    p.lineWidth=2;p.strokeStyle=wall?'#692737':'#86283e'
    p.beginPath();p.moveTo(0,-a);p.lineTo(a,0);p.lineTo(0,a);p.lineTo(-a,0);p.closePath();p.stroke()
   }
   for(let j=-4;j<=4;j++){
    const a=j*PI/12
    p.beginPath();p.moveTo(0,14);p.quadraticCurveTo(sin(a)*19,4,sin(a)*40,3-cos(a)*45)
    p.strokeStyle=wall?'#6a3034':'#963e40';p.lineWidth=j%2?1.8:3;p.stroke()
   }
   p.fillStyle=wall?'#aa6436':'#ca8952'
   p.beginPath();p.ellipse(0,14,4,8,0,0,TAU);p.fill()
   p.restore()
  }
 }
 if(!wall){
  for(const s of [-1,1]){
   p.save();p.translate(s===1?0:512,0);p.scale(s,1)
   p.fillStyle='#280d21';p.fillRect(0,0,42,512)
   for(const i of [3,7,30,39]){p.fillStyle='#bc7b47';p.fillRect(i,0,i===30?3:1,512)}
   for(let j=0;j<32;j++){
    p.beginPath();p.ellipse(18,j*16,3,7,.53,0,TAU);p.fill()
   }
   p.restore()
  }
 }
 const im=p.getImageData(0,0,size,size),a=im.data
 let seed=427
 for(let i=0;i<a.length;i+=4){
  const k=.74+.38*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let n=i;n<i+3;n++)a[n]*=k
 }
 p.putImageData(im,0,0)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(wall?19:1,wall?1:27);map.anisotropy=4
 return map
}
export function foyer(parent:T.Group,high:boolean){
 const runner=new T.Mesh(new T.PlaneGeometry(3.55,97),new T.MeshStandardMaterial({map:fabric(high?768:384),roughness:.959}))
 runner.rotation.x=-PI/2;runner.position.set(0,.026,-44);parent.add(runner)
 const paper=new T.MeshStandardMaterial({map:fabric(high?768:384,true),roughness:.77})
 const panels:T.BufferGeometry[]=[]
 for(const s of [-1,1]){
  function piece(at:number,width:number,y:number,height:number){
   const geo=new T.PlaneGeometry(width,height)
   const uv=geo.attributes.uv
   for(let j=0;j<uv.count;j++){
    const u=.5+((uv.getX(j)-.5)*width+s*(at+44))/97
    const v=(y+(uv.getY(j)-.5)*height+.01)/5.48
    uv.setXY(j,u,v)
   }
   panels.push(geo.rotateY(-s*PI/2).translate(s*3.165,y,at))
  }
  piece(-44,97,4.31,2.32)
  for(const bay of spans(s))piece(bay.middle,bay.length,1.57,3.16)
 }
 parent.add(new T.Mesh(mergeGeometries(panels),paper))
 panels.forEach(panel=>panel.dispose())
 const bronze=0x9d6138,gilt=0xcc9254,dark=0x361b29,black=0x140e1d
 const parts:T.BufferGeometry[]=[],lit:T.BufferGeometry[]=[]
 const color=new T.Color()
 function add(g:T.BufferGeometry,col:number,on=false){
  const n=g.attributes.position.count,cs=new Float32Array(n*3)
  color.setHex(col)
  for(let j=0;j<n;j++)color.toArray(cs,j*3)
  g.setAttribute('color',new T.BufferAttribute(cs,3))
  ;(on?lit:parts).push(g)
 }
 function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0,on=false){
  add(new T.BoxGeometry(w,h,d).rotateZ(a).translate(x,y,z),c,on)
 }
 // Repeat the entrance trim as instances to preserve the distal silhouettes.
 for(const s of [-1,1]){
  box(dark,s*2.99,2.53,0,.098,4.92,.403)
  for(const x of [2.77,2.851,2.927])box(bronze,s*x,2.47,.178,.025,4.9,.033)
  for(const y of [.123,.309,1.58,3.83,4.05]){
   box(black,s*2.88,y,0,.317,.196,.48)
   box(bronze,s*2.88,y+.044,0,.347,.042,.503)
   box(gilt,s*2.88,y+.092,0,.363,.026,.519)
  }
  for(const y of [2.57,2.99]){
   box(black,2.702*s,y,0,.236,.862,.255)
   box(bronze,2.645*s,y+.158,0,.211,.106,.293)
  }
  for(let j=-1;j<=1;j++){
   const h=.68-.136*Math.abs(j)
   box(0xffc57f,s*2.574,2.85,.074*j,.103,h,.052,0,true)
   for(const u of [-1,1])box(gilt,s*2.574,2.85+u*h/2,.074*j,.116,.044,.069)
  }
  for(let j=0;j<3;j++){
   const x=2.289-j*.171
   box(j===0?dark:bronze,s*x,4.425+j*.094,0,j===0?.37:.031,1.662,.326,-s*.816)
  }
  for(let j=0;j<6;j++){
   const a=j*.173
   box(gilt, s*(2.61-.496*cos(a)),4.081+.489*sin(a),.21,.04,.109+j*.054,.048,-s*(a+.59))
  }
 }
 box(bronze,0,4.99,0,2.668,.144,.553)
 box(black,0,4.938,0,2.302,.112,.474)
 for(let j=-7;j<=7;j++){
  const h=.161+.132*(1-Math.abs(j)/7)
  box(0xffd69f,j*.132,4.888-h/2,0,.099,h,.309,0,true)
  box(bronze,j*.132,4.875-h,0,.122,.042,.331)
 }
 for(const group of [parts,lit]){
  const base=mergeGeometries(group)
  group.forEach(geo=>geo.dispose())
  const painted=group===lit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.54})
  const m=new T.InstancedMesh(base,painted,19),mat=new T.Matrix4()
  for(let i=0;i<19;i++)m.setMatrixAt(i,mat.makeTranslation(0,0,2.25-i*5))
  parent.add(m)
 }
 // Localised diffusion and the edge of a cone of dust, additive with depth testing.
 const pool=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;
  void main(){
   float d=distance(vec2(.5,.91),v);
   float fall=pow(max(0.,1.-d*2.15),5.);
   float radius=.148+(.91-v.y)*.413;
   float scatter=(1.-smoothstep(.0,radius,abs(v.x-.5)))*smoothstep(.0,.84,v.y)*(1.-smoothstep(.87,.916,v.y));
   gl_FragColor=vec4(1.,.51,.21,fall*.147+scatter*.064);
  }`})
 const glow=new T.InstancedMesh(new T.PlaneGeometry(5.96,4.97),pool,19)
 for(let j=0;j<19;j++)glow.setMatrixAt(j,new T.Matrix4().makeTranslation(0,2.63,2.46-j*5))
 parent.add(glow)
 const shade=new T.MeshBasicMaterial({color:0x100710,transparent:true,opacity:.27,depthWrite:false})
 const smear=new T.InstancedMesh(new T.PlaneGeometry(5.9,.42).rotateX(-PI/2),shade,38)
 for(let i=0;i<38;i++)smear.setMatrixAt(i,new T.Matrix4().makeTranslation(0,.031,2.25-i*2.5))
 parent.add(smear)
}
