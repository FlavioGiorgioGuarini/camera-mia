import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Face in mm. Centre of the 380 × 318 panel is local (0,0), positive Z faces
// the player. Keep one datum for the legend, the lights and the 64 hit targets.
const mm=.001, top=1, pitch=29.125, stepZ=21.875
const lane=(i:number)=>-103+pitch*i
const row=(i:number)=>-16.625+stepZ*i
// Quantize the narrow seams as well, so fingers can glide across the matrix.
export function nearestPad(x:number,z:number){
 const i=Math.round((x/mm-lane(0))/pitch),j=Math.round((z/mm-row(0))/stepZ)
 return i>=0&&i<8&&j>=0&&j<8?1+j*8+i:0
}
const clamp=(x:number)=>Math.min(1,Math.max(0,x)),tau=2*Math.PI
const colors=[0x52f6a0,0x70e09b,0xafecca,0x7aeacb,0x56cff4,0x8aacff,0xb599ff,0xfa86be]
const ink=0x141619,graphite=0x28282a,rubber=0x39383a,shadow=0x09090c
const white='#e6e5df',dim='#bfbdbc',mint='#99feda'

// One indexed silicone moulding. Each ring gives the inset, height above
// the backing, corner radius (mm), and transmission. The opaque backing
// closes the skirt. Preserve the playing surface's original height and throw.
const backing=1.48,padHeight=5.515-backing,throwMm=1.28
function membrane(lite:boolean){
 const steps=lite?2:4,n=4*(steps+1)
 const profile=[
  [.19,0,1.58,.12], [0,1.74,1.63,.32],
  ...(lite?[]:[[.052,2.52,1.59,.42]]),
  [.38,3.44,1.49,.72],[1.18,3.94,1.13,.94],
  ...(lite?[]:[[2.46,4.007,1.04,.985]])
 ]
 const positions:number[]=[],transmission:number[]=[],triangles:number[]=[]
 for(const [j,[inset,y,r,tone]] of profile.entries()){
  for(let corner=0;corner<4;corner++){
   const x=(corner<2?1:-1)*(13.375-inset-r)
   const z=(corner===0||corner===3?1:-1)*(9.83-inset-r)
   for(let k=0;k<=steps;k++){
    const a=(corner+k/steps)*Math.PI/2,s=Math.sin(a),c=Math.cos(a)
    positions.push((x+r*s)*mm,y*mm,(z+r*c)*mm)
    const light=Math.round(255*clamp(tone+(.023*s-.048*c)*(1-tone)))
    transmission.push(light,light,light)
    if(j){
     const i=corner*(steps+1)+k,u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
     triangles.push(u,v,u+n,v,v+n,u+n)
    }
   }
  }
 }
 const apex=positions.length/3,ring=apex-n
 positions.push(0,padHeight*mm,0);transmission.push(255,255,255)
 for(let i=0;i<n;i++)triangles.push(ring+i,ring+(i+1)%n,apex)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(transmission,3,true))
 g.setIndex(triangles);g.computeVertexNormals()
 return g
}

function screen(lite:boolean,roomName:string){
 const canvas=document.createElement('canvas'),s=lite?.625:1
 canvas.width=1280*s;canvas.height=224*s
 const ctx=canvas.getContext('2d',{alpha:false})!
 ctx.scale(s,s)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=lite?2:6
 // The eight little envelopes represent the gain and occupied steps of each
 // lane. Quantise the meters before the comparison to avoid needless uploads.
 const levels=new Int16Array(8),peaks=new Int16Array(8),patterns=new Int16Array(8)
 // The pad envelope decays faster than this LCD refreshes. Latch each
 // row's peak between frames without scheduling any extra texture upload.
 const pending=new Uint8Array(8)
 const hues=colors.map(c=>'#'+c.toString(16).padStart(6,'0'))
 let elapsed=1,lastBpm=-1,lastColumn=-2
 function redraw(dt:number,values:readonly number[],steps:ReadonlySet<number>,col:number,bpm:number){
  elapsed+=dt
  if(elapsed<1/(lite?10:16))return
  let change=lastBpm!==bpm||lastColumn!==col
  for(let i=0;i<8;i++){
   let bits=0
   for(let j=0;j<8;j++){
    const n=i*8+j
    if(steps.has(n+1))bits|=1<<j
   }
   const level=Math.round(clamp(values[i]??.75)*100),meter=pending[i]
   pending[i]=0
   if(levels[i]!==level||peaks[i]!==meter||patterns[i]!==bits)change=true
   levels[i]=level;peaks[i]=meter;patterns[i]=bits
  }
  if(!change)return
  lastBpm=bpm;lastColumn=col;elapsed=0
  ctx.fillStyle='#080a10';ctx.fillRect(0,0,1280,224)
  ctx.textBaseline='middle';ctx.textAlign='left'
  ctx.font='bold 22px monospace';ctx.fillStyle=white;ctx.fillText(roomName.toLocaleUpperCase(),14,17,520)
  ctx.fillStyle=col<0?'#aaaeb9':mint
  ctx.fillText(col<0?'■  STOP':'▶  1.'+(col+1),1033,17)
  ctx.fillStyle=white;ctx.fillText(Math.round(bpm)+' BPM',1160,17)
  for(let i=0;i<8;i++){
   const x=i*160,c=hues[i],f=levels[i]/100,peak=peaks[i]
   ctx.fillStyle='#151821';ctx.fillRect(x+4,41,152,174)
   ctx.fillStyle=c;ctx.fillRect(x+4,41,152,6)
   ctx.font='bold 21px monospace';ctx.fillText('0'+(i+1),x+13,68)
   ctx.fillStyle=white;ctx.fillText(levels[i]+'%',x+75,68)
   ctx.fillStyle='#383d49';ctx.fillRect(x+12,91,112,5)
   ctx.fillStyle=c;ctx.fillRect(x+12,91,112*f,5)
   for(let k=0;k<12;k++){
    ctx.fillStyle=k>=peak?'#384251':k>9?'#bcfa5b':mint
    ctx.fillRect(x+135,175-8*k,10,6)
   }
   ctx.fillStyle=c
   for(let n=0;n<38;n++){
    const amplitude=Math.sin(n*.84+i)*.56+Math.cos(n*(i+3)*.131)*.44
    const h=1+Math.abs(amplitude)*(.56+.44*Math.sin(n*.34))*f*(26+peak*.68)
    ctx.fillRect(x+12+3*n,140-h,2,h*2)
   }
   for(let j=0;j<8;j++){
    ctx.fillStyle=col===j?white:patterns[i]&(1<<j)?c:'#343746'
    ctx.fillRect(x+12+j*17,190,13,12)
   }
  }
  map.needsUpdate=true
 }
 return {map,redraw,pending}
}

export function controller(root:T.Group,lite:boolean,roomName:string){
 const moving:T.Object3D[]=[],encoders:T.Group[]=[]
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.27})
 const soft=new T.MeshStandardMaterial({vertexColors:true,roughness:.77,metalness:.038})
 const diode=new T.MeshBasicMaterial({vertexColors:true})
 function solid(parent:T.Object3D,g:T.BufferGeometry,x:number,y:number,z:number,c:number,m:T.Material=soft){
  const rgb=new T.Color(c),pos=g.getAttribute('position'),norm=g.getAttribute('normal')
  const tint=new Float32Array(pos.count*3)
  for(let j=0;j<pos.count;j++){
   const value=m===diode?1:.86+.14*norm.getY(j)
   tint[3*j]=rgb.r*value;tint[3*j+1]=rgb.g*value;tint[3*j+2]=rgb.b*value
  }
  g.setAttribute('color',new T.BufferAttribute(tint,3));g.deleteAttribute('uv')
  const o=new T.Mesh(g,m);o.position.set(x*mm,y*mm,z*mm);parent.add(o);return o
 }
 function slab(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,m:T.Material=soft,parent:T.Object3D=root){
  const g=r?new RoundedBoxGeometry(w*mm,h*mm,d*mm,1,r*mm):new T.BoxGeometry(w*mm,h*mm,d*mm)
  return solid(parent,g,x,y,z,c,m)
 }
 function disc(c:number,x:number,y:number,z:number,r:number,h:number,m:T.Material=soft,parent:T.Object3D=root){
  return solid(parent,new T.CylinderGeometry(r*mm,r*mm,h*mm,lite?16:32),x,y,z,c,m)
 }
 // Folded shell, recessed lower frame, split line and the feet in contact
 // with the desk. A fine band catches the amber backlight on the front edge.
 slab(ink,0,-15,0,376,21,314,3.8,metal)
 slab(shadow,0,-5,0,378,1.9,316,.8)
 slab(0x27272c,0,-1.7,0,380,5.4,318,2.4,metal)
 slab(0x212126,0,.7,0,377,.62,315,.25)
 for(const i of [-1,1]){
  for(const z of [-137,137])disc(shadow,168*i,-26.75,z,11,2.5)
  for(let j=0;j<18;j++)slab(shadow,188.03*i,-14,-115+j*6,.26,6,2.6)
  for(const z of [-141,141])disc(0x363639,180*i,1.08,z,1.43,.22,metal)
 }
 for(let i=0;i<8;i++){
  const x=-137+i*19
  for(const [color,r,d] of [[shadow,6.7,1.7],[0x77787a,5.3,1.95],[shadow,3.4,2.1]]){
   disc(color,x,-13,-157,r,d,metal).rotation.x=Math.PI/2
  }
 }
 for(const x of [51,72,93,135,156])slab(shadow,x,-13,-157,13,6,1.8,.53)

 // One printed atlas, projected on the actual caps at their physical heights.
 const atlas=document.createElement('canvas'),scale=lite?3:6
 atlas.width=380*scale;atlas.height=318*scale
 const ctx=atlas.getContext('2d')!
 ctx.scale(scale,scale);ctx.translate(190,159)
 ctx.textBaseline='middle';ctx.textAlign='center'
 const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=lite?2:6
 const labels=new T.MeshBasicMaterial({map,alphaTest:.16})
 const inkPos:number[]=[],inkUV:number[]=[],inkIndex:number[]=[]
 function print(x:number,z:number,y:number,w:number,d:number,legend:string,size=3.1,c=white){
  const j=inkPos.length/3
  for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
   const a=x+u*w*.5,b=z+v*d*.5
   inkPos.push(a*mm,y*mm,b*mm);inkUV.push(.5+a/380,.5-b/318)
  }
  inkIndex.push(j,j+1,j+2,j,j+2,j+3)
  ctx.font='600 '+size+'px Arial, sans-serif';ctx.fillStyle=c
  const lines=legend.split('|')
  lines.forEach((s,i)=>ctx.fillText(s,x,z+(i-.5*(lines.length-1))*size*1.14,w-1))
 }
 function key(x:number,z:number,w:number,d:number,label='',size=3.1,c=white){
  slab(shadow,x,1.11,z,w+.68,.24,d+.68)
  slab(graphite,x,1.88,z,w,1.76,d,lite?0:.66)
  if(label)print(x,z,2.84,w-.4,d-.3,label,size,c)
 }
 // 8 top and bottom selection buttons follow the eight display strips.
 slab(0x0b0c0f,-1,1.14,-78,239,.36,48,.15)
 const lcd=screen(lite,roomName)
 const display=new T.Mesh(new T.PlaneGeometry(.232,.0415),new T.MeshBasicMaterial({map:lcd.map}))
 display.rotation.x=-Math.PI/2;display.position.set(-.001,.00142,-.078);root.add(display)
 for(let i=0;i<8;i++){
  const x=lane(i)
  for(const side of [-1,1]){
   const z=-78+37.8*side
   key(x,z,26.8,12.7)
   slab(side>0?colors[i]:i===0?0xc1f5da:0x5d6570,x,2.79,z-side*3,20.8,.17,1.3,0,diode)
  }
 }
 // Pitch strip, transport column and secondary controls.
 slab(shadow,-136.9,1.26,59.7,21.2,.64,174,.31)
 slab(0x1e1e22,-137,1.65,59.7,19,.49,172,.2)
 for(let i=0;i<31;i++)slab(i===15?0xf7dfc7:0x788494,-131.6,1.961,-21+i*5.36,.98,.15,3.96,0,diode)
 for(const [i,t] of ['Sets','Setup','Learn','User'].entries())key(-176.1+i*14.35,-115.7,13.8,12.5,t,2.52,dim)
 key(-132.9,-93,12.7,12.8,'Undo',2.4)
 key(-132.9,-63.5,12.7,12.8,'Save',2.4)
 for(const [i,t] of ['▣','□','M','S'].entries())key(-176.1+i*14.35,-40.2,13.8,12.5,t,3.6)
 for(const [z,d,label] of [[4.5,17,'Tap|Tempo'],[19.8,12.5,'● ○'],[31.4,10,'Quantize'],
  [54.5,10.7,'Fixed Length'],[66,10.7,'Automate'],[88.7,10,'New'],[100.1,10.9,'⌗'],[115.1,17.4,'◎'],[136.4,19.1,'▶']] as const){
  key(-169.4,z,27.5,d,label,z===136.4?7:z===115.1?6:label==='⌗'?4:2.9,z===136.4?mint:z===115.1?'#ff7997':white)
 }
 for(const [i,t] of ['◠','▥','▣','|||'].entries())key(131+i*14.3,-115.7,13.7,12.5,t,4.2)
 key(130.5,-93,12.7,12.8,'+',5.9)
 key(130.5,-63.5,12.7,12.8,'⇄',5.9)
 key(130.5,-40.2,12.7,12.7)
 slab(0xfaf1c6,130.5,2.8,-43,9.3,.16,1.2,0,diode)
 for(let i=0;i<8;i++){
  const z=row(i)
  key(130.5,z,12.7,19.55,['1/32t','1/32','1/16t','1/16','1/8t','1/8','1/4t','1/4'][i]+'|▷',2.8,i===3?mint:dim)
 }
 const navX=163.2
 key(navX,-26.9,39.6,39.6)
 for(const [x,z,c] of [[0,-13,'⌃'],[-14,0,'‹'],[14,0,'›'],[0,13,'⌄']] as const)print(navX+x,-26.9+z,2.86,8,8,c,5.8)
 key(navX,-26.9,13,13,'·',5.4)
 for(const [z,d,left,right] of [[4.9,19.4,'⠿','▥'],[21.25,12.1,'Scale','Layout'],[48.6,18.3,'Repeat','Accent'],
  [68.1,14.4,'Double|Loop','Duplicate'],[83.6,14.7,'Convert','Delete'],[141,9.1,'Shift','Select']] as const){
  key(navX-10,z,19.45,d,left,z===4.9?6.6:2.83);key(navX+10,z,19.45,d,right,z===4.9?6.6:2.83)
 }
 key(navX,113.5,39.6,39.5)
 print(navX,101.4,2.84,16,10,'Octave|⌃',3)
 print(navX,125.45,2.84,16,10,'⌄|Octave',3)
 print(navX-10,113.5,2.84,17,7,'Page  ‹',3)
 print(navX+10,113.5,2.84,17,7,'›  Page',3)
 const text=new T.BufferGeometry()
 text.setAttribute('position',new T.Float32BufferAttribute(inkPos,3))
 text.setAttribute('uv',new T.Float32BufferAttribute(inkUV,2))
 text.setIndex(inkIndex);text.computeVertexNormals();root.add(new T.Mesh(text,labels))

 // Rubber knobs have alternating ribs, a tapered upper lip and a shallow
 // recessed touch surface. Everything above a bearing shares that pivot.
 function rotary(x:number,z:number,r:number,h:number,id=-1){
  const knob=new T.Group();knob.position.set(x*mm,top*mm,z*mm);root.add(knob)
  if(id>=0){knob.userData.encoder=id;encoders.push(knob);moving.push(knob)}
  disc(shadow,x,1.19,z,r+1.55,.37)
  disc(0x515155,x,1.4,z,r+.8,.22,metal)
  const segments=r>14?(lite?40:76):(lite?20:44)
  const shape=[[.91,.56],[1,1.07],[1,h-1.42],[.98,h-.55],[.905,h-.1],[.831,h],[.784,h-.32],[.008,h-.28]]
  const xyz:number[]=[],triangles:number[]=[]
  for(let k=0;k<shape.length;k++){
   const [scale,level]=shape[k]
   for(let j=0;j<segments;j++){
    const a=j*tau/segments,rad=r*scale-((j&1)&&k>0&&k<3?.265:0)
    xyz.push(rad*Math.sin(a)*mm,level*mm,rad*Math.cos(a)*mm)
    if(k){
     const u=k*segments+j,v=k*segments+(j+1)%segments
     triangles.push(u-segments,v-segments,u,v-segments,v,u)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(triangles);geo.computeVertexNormals()
  solid(knob,geo,0,0,0,rubber)
  disc(0x24252a,0,h-.215,0,r*.78,.18,soft,knob)
  if(r>14){
   disc(shadow,0,h-.095,-r*.535,3.54,.1,soft,knob)
   disc(0x333237,0,h-.04,-r*.535,3.06,.09,soft,knob)
  }else{
   slab(0xd0cec5,0,h-.035,-r*.517,1.06,.17,r*.441,0,soft,knob)
  }
 }
 for(let i=0;i<8;i++)rotary(lane(i),-137,6.42,15.46,i)
 rotary(-169.4,-78,12.41,12.6)
 rotary(-169.4,-18,8.2,12.8)
 rotary(163.25,-78,19.22,8.2)

 // One hit-testable grid. The rim stays darker than the luminous silicone,
 // with small fixed variations in diffusion between neighbouring pads.
 slab(shadow,lane(3.5),backing-.27,row(3.5),234,.54,175.8,.26)
 const pads=new T.InstancedMesh(membrane(lite),new T.MeshBasicMaterial({vertexColors:true}),64)
 pads.userData.matrix=true;pads.instanceMatrix.setUsage(T.DynamicDrawUsage);moving.push(pads);root.add(pads)
 const scratch=new T.Matrix4(),rgb=new T.Color(),columnTint=new T.Color(0xffefd7)
 const active=colors.map(c=>new T.Color(c)),idle=active.map(c=>new T.Color(0xbebed9).lerp(c,.13))
 const lightCodes=new Int16Array(64).fill(-1),travel=new Int16Array(64).fill(-1)
 function update(dt:number,values:readonly number[],steps:ReadonlySet<number>,column:number,velocity:readonly number[],bpm:number,reduced:boolean){
  let keysDirty=false,ledsDirty=false
  for(let i=0;i<8;i++){
   const e=encoders[i],angle=(.5-clamp(values[i]??.75))*4.79
   const gap=angle-e.rotation.y
   if(Math.abs(gap)>.00001)e.rotation.y=reduced||Math.abs(gap)<.001?angle:e.rotation.y+gap*(1-Math.exp(-dt*21))
  }
  for(let i=0;i<64;i++){
   const r=i>>3,c=i&7,pressure=clamp(velocity[i]||0),weight=Math.round(32*pressure)
   if(pressure)lcd.pending[r]=Math.max(lcd.pending[r],Math.round(12*pressure))
   const enabled=steps.has(i+1),lit=column===c
   const level=weight+(enabled?64:0)+(lit?128:0)
   if(level!==lightCodes[i]){
    lightCodes[i]=level
    const base=enabled?active[r]:idle[r]
    rgb.copy(base).multiplyScalar((enabled?1.03:.7)*(.962+((i*37)%11)*.006))
    if(lit)rgb.lerp(columnTint,enabled?.46:.28)
    if(weight)rgb.lerp(enabled?columnTint:active[r],weight/34).multiplyScalar(1+weight*.014)
    pads.setColorAt(i,rgb);ledsDirty=true
   }
   const depth=reduced?0:weight
   if(depth!==travel[i]){
    travel[i]=depth
    // Compress from the fixed base, with slight lateral expansion. Even
    // under a full strike the cap stays inside its own hit-test cell.
    const squeeze=depth/32,spread=1+.009*squeeze
    scratch.makeScale(spread,1-throwMm*squeeze/padHeight,spread)
    scratch.setPosition(lane(c)*mm,backing*mm,row(r)*mm)
    pads.setMatrixAt(i,scratch);keysDirty=true
   }
  }
  if(keysDirty)pads.instanceMatrix.needsUpdate=true
  if(ledsDirty&&pads.instanceColor)pads.instanceColor.needsUpdate=true
  lcd.redraw(dt,values,steps,column,bpm)
 }
 update(0,[],new Set(),-1,[],96,true)
 pads.instanceColor?.setUsage(T.DynamicDrawUsage)
 pads.computeBoundingSphere()
 if(pads.boundingSphere)pads.boundingSphere.radius+=.0013
 return {moving,encoders,pads,update}
}
