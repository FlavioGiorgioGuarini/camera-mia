import * as T from 'three'
import {profiles} from './profiles.ts'
import {noteAt,ribbon} from './keys-controls.ts'

// Static room models only. Build in mm and store vertices in metres, so the
// parent can place either keyboard on a shelf without compensating its scale.
function batch(){
 const xyz:number[]=[],rgb:number[]=[],indices:number[]=[]
 function vertex(x:number,y:number,z:number,c:T.Color,k=1){
  xyz.push(x*.001,y*.001,z*.001)
  rgb.push(c.r*k,c.g*k,c.b*k)
  return xyz.length/3-1
 }
 function quad(a:number,b:number,c:number,d:number){indices.push(a,b,d,b,c,d)}
 function mesh(name:string,metalness:number,roughness:number){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness,roughness}))
  m.name=name
  m.castShadow=false
  m.receiveShadow=true
  return m
 }
 return {vertex,quad,indices,mesh}
}
type Layer=ReturnType<typeof batch>
type Profile=[y:number,inset:number,color:T.Color]

// At room scale the white tactile guides are narrower than a pixel.
// Integrate each crest over the pixel, including the rubber on either side,
// so the raised edges do not break into a dotted line as the camera moves.
function guideInk(material:T.MeshStandardMaterial,mini:boolean){
 material.customProgramCacheKey=()=> 'room-keywaves-v1'
 material.onBeforeCompile=shader=>{
  shader.uniforms.guide={value:mini
   ?new T.Vector4(0,281.1/14,-.15*138,.273*138*.5)
   :new T.Vector4(36.2,705.9/30,-2.6-.15*164,.285*164*.5)}
  shader.vertexShader='varying vec2 bedPoint;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\n bedPoint=position.xz*1000.;')
  shader.fragmentShader='varying vec2 bedPoint;uniform vec4 guide;\n'+shader.fragmentShader.replace(
   '#include <color_fragment>',`#include <color_fragment>
   vec2 px=max(fwidth(bedPoint),vec2(.01));
   float span=guide.y<21.?14.:29.;
   float u=(bedPoint.x-guide.x)/guide.y+span*.5;
   float k=floor(u+.5),pattern=mod(k,7.);
   if(k>0. && k<span && pattern!=0. && pattern!=3.){
    float dx=abs(u-k)*guide.y, dz=abs(bedPoint.y-guide.z);
    float w=guide.y<21.?.56:.51;
    float ink=clamp((w+.5*px.x-dx)/px.x,0.,min(1.,2.*w/px.x))
          *clamp(.5+(guide.w-dz)/px.y,0.,1.);
    if(dx<w+.5*px.x && dz<guide.w+.5*px.y){
     vec3 baseInk=min(diffuseColor.rgb,vec3(.010));
     diffuseColor.rgb=mix(baseInk,vec3(.83,.82,.79),ink);
    }
   }`)
 }
}

// Continuous corner rings, with separate normals at the top and bottom.
function housing(b:Layer,w:number,d:number,r:number,x:number,z:number,steps:number,profile:Profile[],bottom=false){
 const count=4*(steps+1)
 function ring([y,s,c]:Profile){
  let first=0
  for(let j=0;j<count;j++){
   const k=Math.floor(j/(steps+1))
   const a=(k+j%(steps+1)/steps)*Math.PI*.5
   const px=(k===0||k===3?1:-1)*(w*.5-r)+(r-s)*Math.cos(a)
   const pz=(k<2?1:-1)*(d*.5-r)+(r-s)*Math.sin(a)
   const index=b.vertex(x+px,y,z+pz,c)
   if(!j)first=index
  }
  return first
 }
 function cap(row:Profile,down:boolean){
  const start=ring(row),mid=b.vertex(x,row[0],z,row[2])
  for(let j=0;j<count;j++){
   const i=start+j,k=start+(j+1)%count
   if(down)b.indices.push(mid,i,k)
   else b.indices.push(mid,k,i)
  }
 }
 if(bottom)cap(profile[0],true)
 let last=ring(profile[0])
 for(let i=1;i<profile.length;i++){
  const next=ring(profile[i])
  for(let j=0;j<count;j++){
   const k=(j+1)%count
   b.quad(last+j,next+j,next+k,last+k)
  }
  last=next
 }
 cap(profile[profile.length-1],false)
}

// Thin markings share the rubber batch. No fonts, textures or canvas.
function marks(b:Layer,mini:boolean,lite:boolean){
 const ink=new T.Color(0xe5e6e3),pad=new T.Color(0x171719),seam=new T.Color(0x080808)
 const y=mini?20.34:17.44
 function stroke(x:number,z:number,dx:number,dz:number,width=1,c=ink){
  const scale=width*.5/Math.hypot(dx,dz),a=dz*scale,h=-dx*scale
  const p=b.vertex(x-a,y,z-h,c)
  b.vertex(x+dx-a,y,z+dz-h,c)
  b.vertex(x+dx+a,y,z+dz+h,c)
  b.vertex(x+a,y,z+h,c)
  b.quad(p,p+1,p+2,p+3)
 }
 function arrow(x:number,z:number,sign:number){
  stroke(x-sign*.8,z-1.6,sign*1.6,1.6,.8)
  stroke(x-sign*.8,z+1.6,sign*1.6,-1.6,.8)
 }
 if(mini){
  for(const s of [-1,1])arrow(s*130.5,-58.3,s)
  return
 }
 const x=-362.5
 function button(cx:number,z:number,w:number,d:number,r=3.8){
  housing(b,w,d,r,cx,z,lite?1:2,[[16.76,0,seam],[17.04,.42,seam],[17.22,.91,pad]])
 }
 button(x+11.6,-77,39.5,14.6)
 button(x+11.6,71.4,39.5,14.6)
 for(const s of [-1,1]){
  const cx=x+(1+s)*11.6
  arrow(cx,-77,s)
  stroke(cx-1.72,71.4,3.44,0)
  if(s>0)stroke(cx,69.68,0,3.44)
  const fx=x+s*23.5
  button(fx,ribbon.center,15.7,61.5)
  stroke(fx,ribbon.end,0,-ribbon.length,1.15)
 }
 button(x,ribbon.center,15.7,61.5)
 stroke(x,ribbon.end,0,-ribbon.length,1.15)
 button(x,32,63,48.6)
 stroke(x-1.45,32,2.9,0,2.6)
 for(const s of [-1,1]){
  arrow(x+s*23.4,32,s)
  for(const dx of [-1,1])stroke(x,32+s*16.4,dx*1.3,-s*1.35,.8)
 }
 button(x-23.4,71.4,15.4,15.4,7.6)
 stroke(x-24.32,71.4,1.84,0,1.84,new T.Color(0x83ffcc))
 // Outline of the small printed R at the rear of the control panel.
 const logo=[[-4,-5.8],[.8,-5.6],[3.1,-3.7],[3.3,-.6],[1.3,1.8],[-3.2,2.2]]
 for(let j=1;j<logo.length;j++){
  const [a,h]=logo[j-1]
  stroke(-394+a,-82.5+h,logo[j][0]-a,logo[j][1]-h,1.45)
 }
 stroke(-395,-80.3,5.3,3.8,1.45)
}

export function roomROLI(id:'m'|'rise',lite:boolean):T.Group{
 const root=new T.Group(),p=profiles[id],mini=id==='m'
 root.name=p.name
 const frame=batch(),keys=batch(),corners=lite?2:3
 const w=p.widthMM,d=p.depthMM
 const metal=new T.Color(mini?0x222124:0x4a4746),edge=new T.Color(0x161518)
 const rim=new T.Color(mini?0xc6c5c3:0x797472),dark=new T.Color(0x101012)
 const rubber=new T.Color(0x171719),ivory=new T.Color(0xebeae7)
 const body:Profile[]=mini?
  [[0,2,edge],[1.8,.4,metal],[11.68,.22,edge],[11.92,0,rim],[13.56,0,rim],[13.7,.16,dark],[18.54,.12,edge],[19.54,.45,rubber]]:
  [[0,2,edge],[1.5,.4,metal],[11.3,.21,metal],[11.8,.8,dark],[12.68,.8,dark],[12.96,0,metal],[16.27,0,rim],[16.8,.52,metal]]
 housing(frame,w,d,mini?4.4:5.2,0,0,corners,body,true)
 const sw=mini?281.1:705.9,sd=mini?138:164,sx=mini?0:36.2,sz=mini?0:-2.6
 const base=mini?19.8:17.1,relief=mini?4.9:5.55
 if(!mini)housing(frame,sw+2.6,sd+2.6,4.1,sx,sz,corners,[[16.77,0,dark],[17.02,.68,dark]])
 const naturals=mini?14:29,units=mini?14:30
 const xAt=(i:number)=>sx+sw*((i+(mini?0:.5))/units-.5)
 const sharp=(i:number)=>i>=0&&i<naturals-1&&noteAt(i+1)-noteAt(i)===2
 const {smoothstep}=T.MathUtils
 // Sample crests, shoulders and transition to the flat glide ribbons.
 // White and black keywaves are one connected, smooth-shaded sheet.
 const cols:number[]=mini?[]:[-.5]
 for(let i=0;i<naturals;i++){
  cols.push(i)
  if(!lite)cols.push(i+.13)
  cols.push(i+(lite?.24:.32),i+.5,i+(lite?.76:.68))
  if(!lite)cols.push(i+.87)
 }
 cols.push(naturals)
 if(!mini)cols.push(naturals+.5)
 const rows=lite?[0,.126,.227,.41,.5,.8,.89,1]:
  [0,.064,.126,.176,.227,.38,.422,.462,.5,.68,.8,.85,.89,.959,1]
 for(const v of rows){
  const ribbons=smoothstep(v,.126,.227)*(1-smoothstep(v,.8,.89))
  for(const u of cols){
   const edge=smoothstep(u,0,.37)*smoothstep(naturals-u,0,.37)
   const natural=1-smoothstep(Math.abs(u-Math.floor(u)-.5),.18,.488)
   const dx=Math.abs(u-Math.round(u))
   const rise=sharp(Math.round(u)-1)?smoothstep(v,.422,.5):0
   const low=edge*natural*(1-rise*(1-smoothstep(dx,.19,.39)))
   const high=edge*rise*(1-smoothstep(dx,.115,.336))
   const x=xAt(u),z=(.5-v)*sd
   const ex=Math.max(0,Math.abs(x-sx)-sw*.5+4),ez=Math.max(0,Math.abs(z)-sd*.5+4)
   const inset=1-4/Math.max(4,Math.hypot(ex,ez))
   const roll=1-smoothstep(Math.min(sw*.5-Math.abs(x-sx),sd*.5-Math.abs(z)),0,mini?2.8:4)
   const y=base+relief*ribbons*(.45*low+high)-roll*(mini?.38:.12)
   const tone=.79+ribbons*(.18*low+.3*high-.62*edge*(1-smoothstep(low+high,.04,.85)))
   const n=keys.vertex(x-Math.sign(x-sx)*ex*inset,y,sz+z-Math.sign(z)*ez*inset,rubber,tone)
   if(u!==cols[0]&&v)keys.quad(n-cols.length-1,n-cols.length,n,n-1)
  }
 }
 // Raised tactile guides run along the plateau, facing the performer at +Z.
 function guide(i:number,black:boolean){
  const x=xAt(i+(black?1:.5)),z=sz+sd*(black?-.15:.173)
  const half=sd*(black?mini?.273:.285:.18)*.5
  const y=black?p.heightMM:base+relief*.45+.31,c=black?ivory:dark
  const width=mini?.56:.51
  for(const side of [-1,1]){
   keys.vertex(x-width,y-.42,z+half*side,c,.62)
   keys.vertex(x-width*.93,y,z+half*side,c)
   keys.vertex(x+width*.93,y,z+half*side,c)
   const k=keys.vertex(x+width,y-.42,z+half*side,c,.62)
   if(side>0)for(let j=k-3;j<k;j++)keys.quad(j,j+1,j-3,j-4)
  }
 }
 for(let i=0;i<naturals;i++){
  if(sharp(i))guide(i,true)
  if(!mini)guide(i,false)
 }
 marks(keys,mini,lite)
 const bed=keys.mesh('Keywaves',.08,.82)
 guideInk(bed.material,mini)
 root.add(frame.mesh('Chassis',mini?.22:.51,.45),bed)
 return root
}
