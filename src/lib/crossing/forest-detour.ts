import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One retroreflective sheet for the whole road. The three broad chevrons
// survive mipmapping when the next gate is just a few pixels high.
function enamel(high:boolean){
 const width=high?1024:512,height=width*13/64
 const pixels=new Uint8Array(width*height*4)
 let seed=726
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let row=0;row<height;row++){
  const y=row/(height-1)*2-1,v=Math.abs(y)
  const scrape=random()<.11?random()*1.7-1:-2
  for(let col=0;col<width;col++){
   const x=col/(width-1)*2-1,u=Math.abs(x)
   // X points to the right as seen through the windscreen. The entire
   // subassembly is reflected for a left exit, including the end strips.
   const cell=(x-.155+.29*v)/.534
   const arrow=Math.abs(Math.round(cell))<=1&&Math.abs(cell-Math.round(cell))<.247
   const tape=(x*9-y*1.1+16)%2<1
   const edge=Math.max(v,u*5-4)
   const paint=edge>.978?0x35312d:edge>.913?0xffead1:u>.844?(tape?0xff5824:0xfff1cc):
    u>.816?0x161b22:arrow?0x11151d:0xffb52b
   const scuff=Math.abs(x-scrape)<.072&&random()<.63
   const color=scuff?0xb2a58a:edge>.875&&random()<.072?0x625448:paint
   const factor=.96+.11*random()-.16*Math.max(0,.35-y)**2
   const i=(row*width+col)*4
   pixels[i]=Math.min(255,(color>>16)*factor)
   pixels[i+1]=Math.min(255,(color>>8&255)*factor)
   pixels[i+2]=Math.min(255,(color&255)*factor)
   pixels[i+3]=255
  }
 }
 const texture=new T.DataTexture(pixels,width,height)
 texture.colorSpace=T.SRGBColorSpace
 texture.generateMipmaps=true
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.magFilter=T.LinearFilter
 texture.anisotropy=high?4:2
 texture.needsUpdate=true
 return texture
}

function join(parts:T.BufferGeometry[]){
 const joined=mergeGeometries(parts)
 for(const g of parts)g.dispose()
 return joined
}

// All hardware shares a single draw. The plate, lenses and wet glare each
// have one material, shared by every gate. Nothing allocates during a hit.
function sawhorse(map:T.Texture,high:boolean){
 const metal:T.BufferGeometry[]=[],lights:T.BufferGeometry[]=[],spill:T.BufferGeometry[]=[]
 const facets=high?20:10
 function tint(parts:T.BufferGeometry[],g:T.BufferGeometry,color:number){
  const n=g.getAttribute('normal'),rgb=new T.Color(color)
  const values=new Float32Array(3*n.count)
  for(let j=0;j<n.count;j++){
   const a=parts===metal ? .81+.19*n.getY(j) : 1
   values[3*j]=rgb.r*a;values[3*j+1]=rgb.g*a;values[3*j+2]=rgb.b*a
  }
  g.setAttribute('color',new T.BufferAttribute(values,3));parts.push(g)
 }
 function bar(c:number,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0){
  tint(metal,new T.BoxGeometry(w,h,d).rotateX(tilt).translate(x,y,z),c)
 }
 const rubber=0x221f23,galvanized=0x849396,oxide=0x733928
 bar(0x675343,0,.865,0,4.7,.98,.11)
 for(const y of [.387,1.343])bar(galvanized,0,y,0,4.7,.029,.135)
 bar(oxide,0,.209,-.146,4.05,.072,.054)
 for(const side of [-1,1]){
  const x=side*1.964
  // Two splayed legs, rubber ballast and a horizontal locking brace.
  bar(rubber,x,.004,0,.39,.092,.89)
  bar(0x535456,x,.069,0,.276,.055,.794)
  bar(galvanized,x,.327,0,.068,.045,.58)
  bar(galvanized,x,1.203,-.121,.156,.136,.162)
  for(const s of [-1,1]){
   bar(oxide,x,.633,.107*s-.138,.112,1.21,.081,-s*.183)
   bar(galvanized,x,.633,.107*s-.138,.118,1.198,.044,-s*.183)
   bar(rubber,x,.863+s*.42,.067,.078,.078,.029)
   if(high)tint(metal,new T.CylinderGeometry(.026,.026,.014,6).rotateX(Math.PI/2).translate(x,.863+s*.42,.088),galvanized)
  }
  bar(rubber,x,1.386,0,.202,.162,.13)
  tint(metal,new T.CylinderGeometry(.129,.123,.123,facets).rotateX(Math.PI/2).translate(x,1.547,0),oxide)
  for(const [r,z,c] of [[.113,.065,0xe3490e],[.091,.069,0xff920c],[.06,.073,0xffedb5]]){
   tint(lights,new T.CircleGeometry(r,facets).translate(x,1.547,z),c)
  }
  spill.push(new T.PlaneGeometry(1.47,1.47).translate(x,1.547,.084))
  spill.push(new T.PlaneGeometry(.61,3.8).rotateX(-Math.PI/2).translate(x,-.036,1.79))
 }
 const frame=new T.Group()
 frame.add(new T.Mesh(join(metal),new T.MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.62})))
 const plate=new T.Mesh(new T.PlaneGeometry(4.654,.939),new T.MeshBasicMaterial({map:enamel(high)}))
 plate.position.set(0,.865,.068)
 frame.add(plate)
 frame.add(new T.Mesh(join(lights),new T.MeshBasicMaterial({vertexColors:true})))
 const glare=new T.Mesh(join(spill),new T.MeshBasicMaterial({
  map,color:0xff7623,transparent:true,opacity:.66,blending:T.AdditiveBlending,depthWrite:false
 }))
 return {frame,glare}
}

export function detours(road:T.Group,map:T.Texture,positions:number[],lanes:number[],high:boolean){
 const template=sawhorse(map,high)
 const gates=positions.map((z,i)=>{
  const root=new T.Group()
  root.position.set(-2*lanes[i],.09,z)
  const frame=template.frame.clone(),glare=template.glare.clone()
  frame.scale.x=lanes[i]
  root.add(frame,glare)
  road.add(root)
  return {root,frame,glare,age:-1,side:lanes[i]}
 })
 function hit(index:number,side:number,reduced:boolean){
  const gate=gates[index]
  if(!gate||gate.age>=0)return
  gate.glare.visible=false
  gate.age=0;gate.side=Math.sign(side)||lanes[index]
  if(reduced)gate.root.visible=false
 }
 function update(_time:number,dt:number,carZ:number,reduced:boolean){
  for(const gate of gates){
   if(gate.age<0){
    // Keep passed boards available to the rear-view camera.
    gate.root.visible=Math.abs(carZ-gate.root.position.z)<84
    continue
   }
   if(reduced){gate.root.visible=false;continue}
   if(!gate.root.visible||gate.age>=.9)continue
   gate.age+=dt
   const t=gate.age
   // Feet close, then the sign tips away from the windscreen and skips
   // along the asphalt. It stays down in the mirror after the first bounce.
   const fall=1-Math.max(0,1-t/.24)**2
   const slide=1-Math.max(0,1-t/.88)**3
   const hop=Math.max(0,1-((t-.325)/.085)**2)
   const tilt=Math.PI*.5*fall-.084*hop,depth=1-.81*Math.min(1,t/.09)
   // Keep the rear edge of each rubber foot in contact as its hinge closes.
   const lift=.445*depth*Math.sin(tilt)+.042*(Math.cos(tilt)-1)
   gate.frame.rotation.set(-tilt,.13*gate.side*slide,0,'YXZ')
   gate.frame.scale.z=depth
   gate.frame.position.set(-.19*gate.side*slide,lift+.074*hop,-3.66*slide)
  }
 }
 return {barriers:gates.map(g=>g.root),update,hit}
}
