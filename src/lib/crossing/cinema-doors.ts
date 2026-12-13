import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {side,doorZ,wallX,hinge} from './cinema-camera'
import {festival,number} from './cinema-films'

const {PI,cos,sin}=Math
const n=festival.length,rows=Math.ceil(n/4)

// Both leaves are cut from the same print. Keep a separate digit on either
// side of the centre seam, even after the hinges have started to turn.
function enamel(high:boolean){
 const paper=document.createElement('canvas'),unit=high?384:240
 paper.width=unit*4;paper.height=unit*1.5*rows
 const p=paper.getContext('2d')!
 p.scale(unit/384,unit/384)
 const ray=(r:number,a:number,y:number)=>[192+cos(a)*r,y+sin(a)*r] as const
 const ink='#170f1d',gold='#ffd98d'
 for(let i=0;i<n;i++){
  const accent='#'+festival[i][4].toString(16).padStart(6,'0')
  p.save();p.translate(i%4*384,Math.floor(i/4)*576)
  p.beginPath();p.rect(0,0,384,576);p.clip()
  const wash=p.createRadialGradient(163,104,13,192,218,376)
  wash.addColorStop(0,'#a13939');wash.addColorStop(.68,'#551c30');wash.addColorStop(1,'#1d1223')
  p.fillStyle=wash;p.fillRect(0,0,384,576)
  for(const s of [-1,1]){
   p.save();p.translate(s<0?0:384,0);p.scale(-s,1)
   for(let j=0;j<3;j++){
    const m=13+4*j
    p.lineWidth=j===1?2:1;p.strokeStyle=j===1?'#e4a95c':'#803c36'
    p.strokeRect(m,m,188-2*m,576-m*2)
   }
   for(let j=0;j<16;j++){
    const x=28+8.8*j
    p.fillStyle=j%3===0?'#200b1880':'#50112050'
    p.fillRect(x,26,3.8,521)
    p.strokeStyle='#e99e5c70'
    p.beginPath();p.moveTo(x,538);p.lineTo(91+(j-7)*3,459);p.lineTo(x,382);p.stroke()
   }
   p.fillStyle='#140d19';p.fillRect(0,0,9,576)
   p.fillStyle=accent;p.fillRect(4,5,2.4,566)
   p.restore()
  }
  const cy=186
  for(let j=0;j<52;j++){
   const a=j*PI/26
   p.strokeStyle=j%2?'#ffcd7660':'#ffc676ad'
   p.lineWidth=j%4===0?2.36:1
   p.beginPath();p.moveTo(...ray(110,a,cy));p.lineTo(...ray(j%4===0?163:139+9*sin(i+j),a,cy));p.stroke()
  }
  function round(radius:number,color:string,width=0){
   p.beginPath();p.arc(192,cy,radius,0,2*PI)
   if(width){p.strokeStyle=color;p.lineWidth=width;p.stroke()}
   else{p.fillStyle=color;p.fill()}
  }
  round(125,ink);round(124,'#bb7740',2);round(118,gold,3);round(107,'#af6437',1)
  for(let j=0;j<34;j++){
   const a=PI*(-.5+2*j/34)
   p.fillStyle=j<=i*2?accent:'#835238'
   p.beginPath();p.arc(...ray(112,a,cy),1.85,0,PI*2);p.fill()
  }
  round(94,'#35192a');round(96,gold,1.3)
  for(const h of [-1,1]){
   const x=192+h*45
   p.font='bold 124px Georgia, serif';p.textAlign='center';p.textBaseline='middle'
   p.fillStyle='#bc6341';p.fillText(number(i)[h<0?0:1],x,cy+10,79)
   p.fillStyle='#fff0c2';p.fillText(number(i)[h<0?0:1],x,cy+7,79)
  }
  for(const h of [-1,1])for(let j=0;j<3;j++){
   p.fillStyle=j===1?accent:'#ad7041'
   p.fillRect(192-22+j*4,cy+h*(69+j*6),44-j*8,2.45)
  }
  p.fillStyle='#0c0914';p.fillRect(188,0,8,576)
  for(const x of [186,196]){p.fillStyle='#d99a64';p.fillRect(x,6,1.5,564)}
  p.restore()
 }
 const map=new T.CanvasTexture(paper)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

// Centred on a leaf. The solid door, bolt plates, escutcheons and brass bars
// share the same hinge matrix. Only two instances move per active doorway.
function hardware(){
 const parts:T.BufferGeometry[]=[],color=new T.Color()
 function add(g:T.BufferGeometry,c:number,x:number,y:number,z:number){
  g.translate(x,y,z)
  const rgb=new Float32Array(g.attributes.position.count*3)
  color.setHex(c)
  for(let k=0;k<rgb.length;k+=3)color.toArray(rgb,k)
  g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g)
 }
 const bronze=0xba7847,gold=0xf5bd70,black=0x25101e
 add(new T.BoxGeometry(hinge-.006,3.1,.084),0x571831,0,1.566,0)
 for(const x of [-.472,.472]){
  add(new T.BoxGeometry(.031,3.057,.039),bronze,x,1.565,.058)
  for(const y of [.23,1.04,2.72])add(new T.CylinderGeometry(.026,.026,.13,7),gold,x,y,.078)
 }
 for(const y of [.087,1.03,3.046]){
  add(new T.BoxGeometry(.934,y===1.03?.19:.075,.035),black,0,y,.057)
  for(const s of [-1,1])add(new T.BoxGeometry(.934,.009,.038),gold,0,y+s*(y===1.03?.09:.031),.067)
 }
 for(const s of [-1,1]){
  const x=s*.367
  add(new T.BoxGeometry(.105,.143,.055),bronze,x,1.03,.099)
  add(new T.CylinderGeometry(.044,.044,.09,10).rotateX(PI/2),gold,x,1.03,.14)
  for(const j of [-1,1])add(new T.CylinderGeometry(.038,.038,.019,12).rotateZ(PI/2),gold,x+j*.035,1.03,.177)
 }
 add(new T.CylinderGeometry(.031,.031,.87,12).rotateZ(PI/2),bronze,0,1.03,.177)
 add(new T.CylinderGeometry(.032,.032,.55,12).rotateZ(PI/2),gold,0,1.03,.177)
 const model=mergeGeometries(parts)
 for(const g of parts)g.dispose()
 return model
}

export function doors(parent:T.Group,high:boolean){
 const surface=new T.MeshBasicMaterial({map:enamel(high)})
 surface.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 panelRect;\n'+shader.vertexShader.replace(
   '#include <uv_vertex>','#include <uv_vertex>\n vMapUv=panelRect.xy+vec2(.1245,'+(.999/rows).toFixed(6)+')*uv;')
 }
 const board=new T.PlaneGeometry(hinge-.006,3.072).translate(0,1.566,.044)
 const atlas=new Float32Array(2*n*2)
 board.setAttribute('panelRect',new T.InstancedBufferAttribute(atlas,2))
 const art=new T.InstancedMesh(board,surface,n*2)
 const wood=new T.InstancedMesh(hardware(),new T.MeshStandardMaterial({vertexColors:true,metalness:.39,roughness:.43}),2*n)
 const m=new T.Matrix4(),ink=new T.Color()
 parent.add(wood,art)
 for(const mesh of [wood,art]){
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 function pose(i:number,openness:number){
  const s=side(i),base=-s*PI/2
  for(let j=0;j<2;j++){
   const k=i*2+j,h=j?1:-1
   const u=T.MathUtils.smoothstep(openness,j?.074:0,j?1:.925)
   const angle=-h*u*(1.498+.044*sin(PI*u))
   m.makeRotationY(base+angle)
   const cx=h*hinge*(1-.5*cos(angle)),cz=h*hinge*.5*sin(angle)
   m.setPosition(s*(wallX-cz),0,doorZ(i)+s*cx)
   wood.setMatrixAt(k,m);art.setMatrixAt(k,m)
  }
  wood.instanceMatrix.needsUpdate=art.instanceMatrix.needsUpdate=true
 }
 function stamp(seen:Set<number>){
  for(let i=0;i<n;i++){
   ink.setHex(seen.has(i)?0x63ffe1:0xffffff)
   for(let j=0;j<2;j++)art.setColorAt(i*2+j,ink)
  }
  art.instanceColor!.needsUpdate=true
 }
 for(let i=0;i<n;i++){
  pose(i,0)
  for(let j=0;j<2;j++){
   const k=(i*2+j)*2
   atlas[k]=(i%4+j*.5)/4+.00025
   atlas[k+1]=1-(Math.floor(i/4)+.9995)/rows
  }
 }
 stamp(new Set())
 // A widening wedge of light in the aisle follows the aperture. The light
 // on the paired handles is separate from the projected pattern.
 const halo=new T.ShaderMaterial({
  uniforms:{amount:{value:0},ink:{value:new T.Color()}},
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;
   uniform vec3 ink;
   uniform float amount;
   void main(){
    float x=abs(v.x-.5)*2.,d=1.-v.y;
    float width=.015+.425*amount+.43*d;
    float edge=max(.005,.086*d);
    float lit=1.-smoothstep(width-edge,width+edge,x);
    float stripe=.74+.26*smoothstep(.03,.13,abs(x-.39*width));
    gl_FragColor=vec4(ink,lit*amount*stripe*pow(1.-d,2.)*.54);
   }`
 })
 const patch=new T.Mesh(new T.PlaneGeometry(4.76,3.87).rotateX(-PI/2).translate(0,.039,1.935),halo)
 patch.visible=false;parent.add(patch)
 function swing(i:number,value:number){
  pose(i,value);patch.visible=value>0
  if(!patch.visible)return
  halo.uniforms.amount.value=value
  halo.uniforms.ink.value.setHex(festival[i][4]).lerp(ink.setHex(0xffe6bd),.64)
  patch.position.set(side(i)*wallX,0,doorZ(i));patch.rotation.y=-side(i)*PI/2
 }
 return {swing,stamp}
}

// An eight-blade mechanical iris conceals the return cut from any seat.
// Nothing here samples the framebuffer or requests a second WebGL context.
export function iris(camera:T.PerspectiveCamera){
 const uniforms={radius:{value:1},aspect:{value:1}}
 const mask=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,transparent:true,
  vertexShader:'varying vec2 point;void main(){point=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 point;
   uniform float radius,aspect;
   void main(){
    vec2 p=point*vec2(aspect,1.);
    float a=atan(p.y,p.x+.00001)+radius*.54;
    float sector=mod(a+.392699,.785398)-.392699;
    float d=length(p)*cos(sector)-radius*length(vec2(aspect,1.));
    float brass=1.-smoothstep(.002,.012,abs(d));
    float ridge=1.-smoothstep(.0,.015,abs(sector-.38));
    vec3 ink=vec3(.029,.018,.048)+vec3(.18,.081,.043)*(brass+ridge*.25);
    gl_FragColor=vec4(ink,smoothstep(-.003,.002,d));
   }`
 }))
 mask.visible=false;mask.frustumCulled=false;mask.renderOrder=3200;camera.add(mask)
 return (amount:number)=>{
  mask.visible=amount>0
  uniforms.radius.value=1.02-amount*1.03
  uniforms.aspect.value=camera.aspect
 }
}
