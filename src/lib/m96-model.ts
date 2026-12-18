import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {keyMap,switches,unit,knobX,knobZ,noteCodes,type Mapping} from './m96-layout.ts'

const cell=128,cols=10
const fixed=(code:string)=>/^(Arrow|NumpadEnter|Space|Escape|Enter)/.test(code)
function legends(lite:boolean){
 const paper=document.createElement('canvas'),s=lite?1:1.6
 paper.width=paper.height=cell*cols*s
 const ctx=paper.getContext('2d')!
 ctx.scale(s,s)
 const map=new T.CanvasTexture(paper)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=lite?2:6
 // A single atlas for all legends, including the second and AltGr layers.
 function write(keys:Mapping,notes:boolean){
  switches.forEach(({code,w,d},i)=>{
   const {base,shift,alt,printable}=keys[i]
   const red=fixed(code),n=noteCodes.indexOf(code)
   const light=printable||/^Numpad[0-9D]/.test(code)&&code!=='NumpadDivide'||/^F[5-8]$/.test(code)
   const musical=notes&&n!==-1
   const face=musical?'#75f4bc':red?'#bf2a26':light?'#e1d7bc':'#393d49'
   ctx.save();ctx.translate(i%cols*cell,Math.floor(i/cols)*cell)
   ctx.fillStyle=face;ctx.fillRect(0,0,cell,cell)
   let seed=i+86
   const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let j=0;j<(lite?110:380);j++){
    ctx.fillStyle=next()>.5?'#ffffff14':'#06051411'
    ctx.fillRect(next()*cell,next()*cell,1.05,1.17)
   }
   ctx.translate(64,64);ctx.scale(1/w,1/d)
   ctx.fillStyle=musical?'#0c4128':red?'#fff5de':light?'#1f2330':'#ede7d6'
   ctx.textAlign='center';ctx.textBaseline='middle'
   const draw=(text:string,x:number,z:number,size:number)=>{
    ctx.font='600 '+size+'px Arial, sans-serif';ctx.fillText(text,x,z,83*w)
   }
   const dual=printable&&base!==shift&&base.toUpperCase()!==shift
   const kana=base.match(/[ぁ-んㄱ-ㅣ]/)&&code.startsWith('Key')
   if(code!=='Space'){
    draw(dual?base:printable?base.toUpperCase():base,alt?-7:0,dual?16:kana?-11:0,
     dual?38:base.length>3?23:base.length>1?31:47)
    if(dual)draw(shift,0,-23,34)
    if(alt)draw(alt,31,25,24)
    if(kana&&!dual)draw(code.slice(-1),0,29,21)
    if(musical)draw(['D','E','F','G','A','B♭','C','D'][n],29,-27,20)
   }
   if(code==='KeyF'||code==='KeyJ'||code==='Numpad5'){
    ctx.fillStyle='#62584b88';ctx.fillRect(-14,38,28,5)
    ctx.fillStyle='#ffffffa3';ctx.fillRect(-14,38,28,2)
   }
   ctx.restore()
  })
  map.needsUpdate=true
 }
 return {map,write}
}

// Tapered skirt, rounded shoulder, shallow spherical dish and a raised rim.
// Width and depth are expressed in switch units. One draw for all 94 switches.
function caps(lite:boolean){
 const p:number[]=[],uv:number[]=[],tone:number[]=[],tri:number[]=[]
 const corner=lite?3:5,n=corner*4,half=(unit-.00112)/2
 for(const [j,[edge,y,shade]] of [
  [0,0,.24],[.00017,.0027,.49],[.00107,.0085,.74],[.00142,.00995,.97],
  [.0021,.0106,1],[.0029,.0107,.99],[.0047,.01029,.96],[.007,.0101,.97]
 ].entries()){
  const margin=half-edge,r=Math.min(.0021+edge*.35,margin*.86)
  for(let k=0;k<4;k++)for(let q=0;q<corner;q++){
   const angle=(k+q/(corner-1))*Math.PI*.5
   const x=(k===0||k===3?1:-1)*(margin-r)+r*Math.cos(angle)
   const z=(k<2?1:-1)*(margin-r)+r*Math.sin(angle)
   const v=p.length/3
   p.push(x,y,z);uv.push(.5+.47*x/half,.5-.47*z/half);tone.push(shade,shade,shade)
   const next=(v+1)%n? v+1:v+1-n
   if(j)tri.push(v-n,v,next,next,next-n,v-n)
  }
 }
 const centre=p.length/3
 p.push(0,.01006,0);uv.push(.5,.5);tone.push(.97,.97,.97)
 for(let k=0;k<n;k++)tri.push(centre,centre-n+(k+1)%n,centre-n+k)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setAttribute('color',new T.Float32BufferAttribute(tone,3))
 geometry.setAttribute('legendCell',new T.InstancedBufferAttribute(new Float32Array(
  switches.flatMap((_,i)=>[i%cols,cols-1-Math.floor(i/cols)])),2))
 geometry.setIndex(tri);geometry.computeVertexNormals()
 return geometry
}
function panel(lite:boolean){
 const el=document.createElement('canvas')
 el.width=lite?320:640;el.height=lite?96:192
 const c=el.getContext('2d')!
 if(!lite)c.scale(2,2)
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace
 const readout=(num:boolean,caps:boolean,brightness:number)=>{
  c.fillStyle='#080d11';c.fillRect(0,0,320,96)
  c.textBaseline='middle';c.textAlign='left';c.font='600 17px monospace'
  for(const [i,s] of ['NUM','CAP','2.4G'].entries()){
   c.fillStyle=[num,caps,true][i]?'#8cffcf':'#495153';c.fillRect(12,18+i*24,7,7);c.fillText(s,26,22+i*24)
  }
  c.fillStyle='#efffff';c.font='500 65px monospace';c.fillText('96',87,50)
  c.font='700 18px monospace';c.fillText('%',166,65)
  c.strokeStyle='#c2fbec';c.lineWidth=2;c.strokeRect(209,19,82,25)
  c.fillRect(294,25,4,12)
  for(let j=0;j<7;j++)c.fillRect(214+11*j,24,8,15)
  for(let j=0;j<5;j++){
   c.fillStyle=j<brightness?'#86f5b5':'#303840'
   c.fillRect(209+17*j,62,13,11)
  }
  map.needsUpdate=true
 }
 return {map,readout}
}

export function m96(parent:T.Group,lite:boolean,reduced:boolean,lang:string){
 const root=new T.Group();root.name='GamaKay × FREEWOLF M96';parent.add(root)
 const metal=new T.MeshStandardMaterial({color:0x454954,metalness:.48,roughness:.43})
 const black=new T.MeshStandardMaterial({color:0x11151c,roughness:.58})
 const edge=new T.MeshStandardMaterial({color:0x777e8c,metalness:.7,roughness:.31})
 const strip=new T.MeshBasicMaterial({color:0xdc2427})
 const shell=(mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r:number)=>{
  const part=new T.Mesh(new RoundedBoxGeometry(w,h,d,lite?1:2,r),mat)
  part.userData.layer=mat===black&&y<0?0:1
  part.position.set(x,y,z);root.add(part)
  return part
 }
 shell(black,0,-.004,0,.383,.014,.143,.005)
 shell(metal,0,.004,0,.385,.012,.145,.004)
 shell(black,0,.0095,0,.372,.003,.126,.0013)
 shell(edge,0,.0018,.072,.37,.0008,.001,.0003)
 shell(strip,0,-.002,.0713,.359,.001,.001,.0004)
 for(const x of [-.156,.156])for(const z of [-.054,.054])shell(black,x,-.013,z,.028,.004,.014,.0013)
 // Knurled dial and inset smoked glass on the numeric side of the function row.
 shell(black,.125,.011,knobZ,.056,.0038,.0196,.0017)
 const lcd=panel(lite)
 const display=new T.Mesh(new T.PlaneGeometry(.053,.0162),new T.MeshBasicMaterial({map:lcd.map}))
 display.rotation.x=-Math.PI/2;display.position.set(.125,.013,knobZ);display.name='M96 LCD'
 display.userData.layer=5;root.add(display)
 const ribs=[new T.CylinderGeometry(.0107,.011,.0114,lite?22:48).toNonIndexed()]
 for(let i=0;i<38;i++){
  const t=i*Math.PI/19
  ribs.push(new T.BoxGeometry(.00047,.0097,.00072).rotateY(t).translate(.01088*Math.sin(t),0,.01088*Math.cos(t)).toNonIndexed())
 }
 const dial=new T.Mesh(mergeGeometries(ribs),metal)
 ribs.forEach(p=>p.dispose())
 dial.position.set(knobX,.0165,knobZ);dial.name='M96 encoder';dial.userData.m96Dial=true
 dial.add(new T.Mesh(new T.BoxGeometry(.0008,.00034,.0035).translate(0,.00575,-.007),edge))
 dial.userData.layer=5;root.add(dial)
 const atlas=legends(lite),face=new T.MeshStandardMaterial({map:atlas.map,emissiveMap:atlas.map,emissive:0xffffff,
  roughness:.64,metalness:.019,emissiveIntensity:.13,vertexColors:true})
 face.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 legendCell;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vMapUv=(vMapUv+legendCell)/10.;
   vEmissiveMapUv=vMapUv;
  `)
 }
 const keys=new T.InstancedMesh(caps(lite),face,switches.length)
 keys.name='M96 / 94';keys.userData.m96=true;keys.userData.layer=4
 keys.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const glow=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial(),switches.length)
 glow.name='M96 RGB';glow.userData.layer=1
 const temp=new T.Object3D(),hue=new T.Color(),white=new T.Color(),light=new T.Color(0x9dffcc)
 const held=new Set<number>(),until=new Float64Array(switches.length),depth=new Float32Array(switches.length)
 let cap=false,num=true,brightness=4,turn=0,dirty=true,revision=0
 const arrange=(i:number,amount:number)=>{
  const {x,z,w,d,row}=switches[i]
  temp.position.set(x,.0127+.00018*(row-3)**2-.00355*amount,z)
  temp.rotation.x=(row-3)*.023
  temp.scale.set((unit*w-.00112)/(unit-.00112),1,(unit*d-.00112)/(unit-.00112))
  temp.updateMatrix();keys.setMatrixAt(i,temp.matrix)
  keys.setColorAt(i,white.setRGB(1+.26*amount,1+1.23*amount,1+.69*amount))
  hue.setHSL((.99+1.57*(.193+x))%1,.78,.42).multiplyScalar(brightness*.25)
  glow.setColorAt(i,hue.lerp(light,amount))
 }
 switches.forEach(({x,z,w,d},i)=>{
  temp.position.set(x,.01118,z);temp.rotation.x=0;temp.scale.set(w*unit-.00025,1,d*unit-.00025)
  temp.updateMatrix();glow.setMatrixAt(i,temp.matrix)
  arrange(i,0)
 })
 keys.computeBoundingSphere();root.add(glow,keys)
 function change(map:Mapping,music:boolean){atlas.write(map,music);revision++}
 function leds(n:boolean,c:boolean,b:number){
  cap=c;num=n;turn-=(b-brightness)*.29;brightness=b
  lcd.readout(num,cap,brightness)
  strip.color.setHex(0xe1292f).multiplyScalar(brightness*.25)
  dirty=true
 }
 function press(i:number,down:boolean,now=performance.now()){
  if(!switches[i])return
  if(down){held.add(i);until[i]=now+83}
  else held.delete(i)
 }
 function strike(i:number){press(i,true);press(i,false)}
 function tick(dt:number,now=performance.now()){
  let moved=dirty
  const factor=reduced?1:1-Math.exp(-dt*47)
  for(let i=0;i<switches.length;i++){
   const to=Number(held.has(i)||now<until[i])
   if(!dirty&&to===depth[i])continue
   const v=depth[i]+(to-depth[i])*factor
   depth[i]=Math.abs(v-to)<.004?to:v
   arrange(i,depth[i]);moved=true
  }
  if(Math.abs(dial.rotation.y-turn)>.001){
   dial.rotation.y+=(turn-dial.rotation.y)*factor
   moved=true
  }
  if(!moved)return
  dirty=false
  keys.instanceMatrix.needsUpdate=keys.instanceColor!.needsUpdate=glow.instanceColor!.needsUpdate=true
  revision++
 }
 change(keyMap(lang),false);leds(true,false,4)
 return {root,keys,glow,dial,change,leds,tick,press,strike,version:()=>revision,
  locked:()=>({cap,num,brightness}),step:()=>leds(num,cap,(brightness+1)%6),
  note:(i:number)=>strike(switches.findIndex(k=>k.code===noteCodes[i])),
  clear:()=>{held.clear();until.fill(0)}}
}
export type Board=ReturnType<typeof m96>
