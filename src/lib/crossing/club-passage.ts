import * as T from 'three'
import {thresholdZ} from './cinema-camera'

const {sin,cos,PI}=Math
const black='#100c1e',pink='#fc3555',cream='#ffe2ab',ice='#56ede4'

// A single, original screen print divided among the moving slats.
// Keep the signal eye low enough to be read from a phone at eye height.
export function shutterPrint(size:number){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const g=canvas.getContext('2d')!
 g.scale(size/1024,size/1024)
 const box=(c:string,x:number,y:number,w:number,h:number)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const circle=(r:number,c:string,w=0)=>{
  g.beginPath();g.arc(0,0,r,0,2*PI)
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 const word=(s:string,y:number,h:number,c:string)=>{
  g.font='900 '+h+'px sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(s,512,y,850)
 }
 box(black,0,0,1024,1024)
 for(let i=0;i<38;i++){
  const w=Math.min(955,254+i*25)
  box(i%2?'#8a1437':'#841232',512-w*.5,86+i*23,w,21)
 }
 for(const s of [-1,1]){
  box(pink,502+s*465,19,20,985)
  box(cream,510+s*437,55,4,914)
  for(let i=0;i<7;i++)box(cream,501+s*403,528+i*15,22,6)
 }
 word('X V I I',300,170,black)
 word('X V I I',284,170,cream)
 g.save();g.translate(512,518)
 g.rotate(-.11)
 function eye(col:string,w:number,h:number){
  g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(0,-2*h,w,0)
  g.quadraticCurveTo(0,2*h,-w,0);g.fillStyle=col;g.fill()
 }
 eye(black,314,163);eye(ice,266,129);eye(black,248,110)
 circle(140,black);circle(120,cream,6)
 for(let i=0;i<5;i++)circle(106-i*12,i%2?pink:cream,3)
 circle(43,pink);circle(25,black);g.translate(-18,-16);circle(12,cream)
 g.restore()
 box(black,114,725,796,113)
 word('GNLC TATOO',801,64,cream)
 for(let i=0;i<25;i++)box(i%2?pink:ice,219+i*24,865,11,14+31*Math.abs(sin(i*3.48)))
 // Printed halftone and the folded edges of each metal blade.
 g.fillStyle='#160b2359'
 for(let i=0;i<1024;i+=12)for(let j=0;j<1024;j+=12)g.fillRect(i+(j%24?0:6),j,3,3)
 for(let i=0;i<32;i++){
  box('#180d21bb',0,i*32,1024,2.4);box('#ffffff42',0,i*32+2,1024,1.3)
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}

// Move each slat by distance along a tangent into a drum, without changing
// its length or its UVs. No scaling a flat image to fake an opening door.
const height=3.84,radius=.704,count=32,spacing=height/count
export function track(s:number){
 const a=Math.max(0,s-height)/radius
 return {y:Math.min(s,height)+radius*sin(a),z:thresholdZ+radius*(1-cos(a)),angle:a}
}
export function shutter(parent:T.Group,high:boolean){
 const vertex:number[]=[],uv:number[]=[],index:number[]=[]
 const xs=[-1.754,1.754]
 // Front, chamfer, back and bottom return share four section points per side.
 const section=[[-.5,.31],[.395,.31],[.5,.19],[.5,-.21],[-.5,-.21],[-.5,.31]]
 for(let i=0;i<count;i++){
  for(let j=0;j<section.length;j++){
   const k=vertex.length/3
   for(const x of xs){vertex.push(x,0,0);uv.push(x>0?1:0,(i+.5+section[j][0])/count)}
   if(j)index.push(k-2,k-1,k,k,k-1,k+1)
  }
 }
 const geo=new T.BufferGeometry(),points=new T.Float32BufferAttribute(vertex,3)
 points.setUsage(T.DynamicDrawUsage)
 geo.setIndex(index);geo.setAttribute('position',points);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:shutterPrint(high?1024:512)}))
 mesh.name='GNLC TATOO · curtain'
 mesh.frustumCulled=false;parent.add(mesh)
 const glow=new T.Mesh(new T.PlaneGeometry(3.45,3.8),new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{power:{value:0}},
  vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 q; uniform float power;
   void main(){
    float x=abs(q.x-.5)*2.;
    float d=abs(q.y-.5)*2.;
    float fade=smoothstep(.0,.11,q.x)*smoothstep(.0,.11,1.-q.x)*pow(1.-d,2.4);
    vec3 col=mix(vec3(.16,.76,.9),vec3(.99,.16,.3),smoothstep(.15,.83,x));
    gl_FragColor=vec4(col,fade*power);
   }`
 }))
 glow.rotation.x=-PI/2;glow.position.set(0,.044,thresholdZ);parent.add(glow)
 let last=-1
 function lift(open:number){
  if(open===last)return
  last=open
  let k=0
  for(let i=0;i<count;i++){
   const {y,z,angle}=track(.044+open*height+(i+.5)*spacing)
   const a=cos(angle)*spacing,b=sin(angle)*spacing
   for(const [h,d] of section)for(let j=0;j<2;j++){
    points.setXYZ(k++,xs[j],y+a*h-b*d,z+b*h+a*d)
   }
  }
  points.needsUpdate=true
  glow.material.uniforms.power.value=.08+.59*sin(open*PI)
 }
 lift(0)
 return lift
}
