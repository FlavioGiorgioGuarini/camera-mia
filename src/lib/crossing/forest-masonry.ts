import * as T from 'three'

// One locally painted atlas for all four buildings. Metered UV islands stop
// the timber grain at the mitres and keep rust runs upright on each lift.
const CEMENT=0, BOARD=1, IRON=2, STRAW=3, ROCK=4, STENCIL=5
const brown=0x775038, coal=0x272728, oxide=0x974931, steel=0x79817e, ochre=0xe6a751
const tau=2*Math.PI
type V=[number,number,number]
type Source=[number,number,number,number]
function random(s:number){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}

function patina(high:boolean){
 const paper=document.createElement('canvas'),s=high?512:256,r=random(8791)
 paper.width=s*3;paper.height=s*2
 const c=paper.getContext('2d')!
 c.scale(s/512,s/512)
 for(let channel=0;channel<6;channel++){
  c.save();c.translate(channel%3*512,Math.floor(channel/3)*512)
  c.beginPath();c.rect(0,0,512,512);c.clip()
  c.fillStyle=['#d8d6d1','#c4ae96','#bcc0be','#d5ba81','#afa793','#bcb7aa'][channel]
  c.fillRect(0,0,512,512)
  const stroke=(x:number,y:number,u:number,v:number,width:number,color:string)=>{
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  if(channel===CEMENT){
   for(let j=0;j<4;j++){
    c.fillStyle='rgba(55,45,33,'+r()*.14+')'
    c.fillRect(0,j*128,512,128)
    stroke(0,j*128+1,512,j*128+1,2.4,'#42392e91')
    stroke(0,j*128+3,512,j*128+3,1.8,'#fef9dd97')
    for(let i=0;i<4;i++){
     const x=38+143*i,y=64+128*j
     c.fillStyle='#5043328a';c.beginPath();c.arc(x,y,3.8,0,tau);c.fill()
     stroke(x-2,y+4,x+2,y+4,1.4,'#f7f4df')
    }
   }
  }
  if(channel===BOARD){
   for(let j=0;j<8;j++){
    const u=j*64
    c.fillStyle='rgba(21,8,2,'+r()*.34+')';c.fillRect(u,0,64,512)
    stroke(u+2,0,u+2,512,4.2,'#241510');stroke(u+5,0,u+5,512,1.8,'#fbedd1')
    const cx=u+15+r()*35,cy=100+r()*312
    for(let n=0;n<6;n++){
     c.beginPath();c.ellipse(cx,cy,1+n*1.6,4+n*5,.03,0,tau)
     c.lineWidth=1+n*.18;c.strokeStyle='#32160451';c.stroke()
    }
    for(const y of [16,496])for(const x of [15,52]){
     c.fillStyle='#2e2925';c.beginPath();c.arc(u+x,y,2.4,0,tau);c.fill()
    }
   }
  }
  if(channel===STRAW){
   for(let k=0;k<4400;k++){
    const x=r()*512,y=r()*512
    stroke(x,y,x+12+r()*60,y+r()*32-16,1+r()*2,k%3?'#4c341e65':'#fef2c380')
   }
   for(const x of [93,423]){
    stroke(x,0,x,512,7,'#322c206c');stroke(x+2,0,x+2,512,2,'#ffd895')
   }
  }
  // Aggregate spalling, old lime bloom, flecks of lichen and iron oxide.
  if(channel!==STRAW){
   for(let i=0;i<500;i++){
    const x=r()*512,y=r()*512,w=3+r()**3*40
    c.fillStyle=channel===IRON?'#8331112e':channel===ROCK?'#34412334':'#342b2214'
    if(i%4===0)c.fillStyle='#fff9e324'
    c.beginPath()
    for(let j=0;j<9;j++){
     const a=tau*j/9,f=w*(.4+r()*.65)
     c.lineTo(x+Math.cos(a)*f,y+Math.sin(a)*f)
    }
    c.fill()
   }
   for(let i=0;i<390;i++){
    const x=r()*512,y=r()**2*470-24,w=r()**4*17
    stroke(x,y,x+r()*3,y+12+r()**3*229,.8+w,channel===IRON?'#7727112f':'#16120717')
   }
   for(let i=0;i<14;i++){
    let x=r()*512,y=r()*512
    for(let j=0;j<13;j++){
     const u=x+(r()-.53)*(channel===BOARD?2:24),v=y+2+r()*13
     stroke(x,y,u,v,1.5-j*.067,'#221c176b');x=u;y=v
    }
   }
  }
  if(channel===STENCIL){
   c.fillStyle='#383735';c.fillRect(0,0,512,512)
   c.textAlign='center';c.textBaseline='middle'
   c.font='900 179px monospace';c.fillStyle='#ffefd6'
   for(let i=0;i<3;i++)c.fillText('0'+(i+1),128+(i%2)*256,140+Math.floor(i/2)*256)
   c.fillStyle='#ffc444';c.beginPath();c.moveTo(384,278);c.lineTo(491,474);c.lineTo(277,474);c.fill()
   c.fillStyle='#242124';c.beginPath();c.moveTo(407,326);c.lineTo(382,382);c.lineTo(423,367)
   c.lineTo(352,458);c.lineTo(375,398);c.lineTo(344,403);c.lineTo(378,326);c.fill()
   for(let j=0;j<2800;j++){c.fillStyle='#241b17a9';c.fillRect(r()*512,r()*512,.6+r()*3,.8+r()*4)}
  }
  c.restore()
 }
 const tex=new T.CanvasTexture(paper)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=high?4:2
 const material=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.75,metalness:.045,
  ...(high?{bumpMap:tex,bumpScale:.014}:{})})
 // Only the top right atlas tile is metal. Rust and bare steel react
 // differently under the beam without introducing a second draw.
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float exposedSteel=step(.667,vMapUv.x)*step(.5,vMapUv.y)*smoothstep(.07,.46,diffuseColor.g);
    roughnessFactor=mix(roughnessFactor,.37,exposedSteel);
   `)
   .replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    metalnessFactor=mix(metalnessFactor,.65,exposedSteel);
   `)
 }
 return material
}

// A static indexed mesh per site, independently culled by camera and lamp.
// Bake pools of light into the structure instead of adding dynamic lights.
export function masonry(root:T.Group,high:boolean){
 const mat=patina(high),r=random(258)
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,high?26:16),rod=new T.CylinderGeometry(1,1,1,7)
 const tip=new T.CylinderGeometry(.13,1,1,high?24:16)
 let pos:number[]=[],ns:number[]=[],uv:number[]=[],rgb:number[]=[],indices:number[]=[],lights:Source[]=[]
 const p=new T.Vector3(),n=new T.Vector3(),color=new T.Color(),q=new T.Quaternion(),e=new T.Euler()
 const m=new T.Matrix4(),normal=new T.Matrix3(),scale=new T.Vector3()
 function put(g:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,d:number,tint:number,tile:number){
  m.compose(p.set(x,y,z),q,scale.set(w,h,d));normal.getNormalMatrix(m);color.setHex(tint)
  const start=pos.length/3,ix=g.index!,a=g.attributes
  const corner=tile>=STENCIL?tile-STENCIL:-1,size=corner<0?.984:.483
  const u=(corner<0?tile%3:2+(corner%2)*.5)+.008
  const v=(corner<0?Math.floor(tile/3):1+Math.floor(corner/2)*.5)+.008
  for(let i=0;i<a.position.count;i++){
   p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal)
   pos.push(p.x,p.y,p.z);ns.push(n.x,n.y,n.z)
   uv.push((u+size*a.uv.getX(i))/3,1-(v+size*(1-a.uv.getY(i)))/2)
   let warm=0
   for(const [x0,y0,z0,k] of lights){
    const dx=x0-p.x,dy=y0-p.y,dz=z0-p.z
    warm+=k*Math.max(0,.3+n.x*dx+n.y*dy+n.z*dz)/(1+dx*dx+dy*dy+dz*dz)**1.55
   }
   const shade=(.58+.42*T.MathUtils.smoothstep(p.y,0,.96))*(.86+.14*n.y)
   rgb.push(color.r*(shade+warm),color.g*(shade+.39*warm),color.b*(shade+.11*warm))
  }
  for(let i=0;i<ix.count;i++)indices.push(start+ix.getX(i))
 }
 function box(x:number,y:number,z:number,w:number,h:number,d:number,tint:number,tile=IRON,rx=0,ry=0,rz=0){
  q.setFromEuler(e.set(rx,ry,rz,'YXZ'));put(cube,x,y,z,w,h,d,tint,tile)
 }
 function drum(x:number,y:number,z:number,rad:number,h:number,tint:number,tile=IRON,rx=0,rz=0,cone=false){
  q.setFromEuler(e.set(rx,0,rz));put(cone?tip:rad<.25?rod:tube,x,y,z,rad,h,rad,tint,tile)
 }
 const axis=new T.Vector3(0,1,0)
 function bar([x,y,z]:V,[u,v,w]:V,width:number,tint:number,tile=IRON){
  const len=p.set(u-x,v-y,w-z).length()
  q.setFromUnitVectors(axis,p.normalize())
  put(cube,(x+u)/2,(y+v)/2,(z+w)/2,width,len,width,tint,tile)
 }
 function flush(name:string){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(ns,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices)
  const mesh=new T.Mesh(g,mat);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  pos=[];ns=[];uv=[];rgb=[];indices=[]
  return mesh
 }
 function wall(x:number,y:number,z:number,w:number,h:number,d:number,t:number,finish:'concrete'|'timber'|'straw'){
  const tile=finish==='timber'?BOARD:finish==='straw'?STRAW:CEMENT
  const a=Math.ceil(w/3.8),b=Math.ceil(d/3.8)
  for(let i=0;i<a;i++)for(let j=0;j<b;j++)box(x+w*((i+.5)/a-.5),y,z+d*((j+.5)/b-.5),w/a,h,d/b,t,tile)
 }
 function sheet(s:number,z:number,tint:number){
  box(30+s*2.56,6.32,z,6,.16,4.01,tint,IRON,0,0,-.418*s)
  for(let k=0;k<4;k++)box(30+s*2.56,6.42,z+k-1.6,6,.07,.07,oxide,IRON,0,0,-.418*s)
 }
 // The roof bay between the two middle rafters has a separate, breakable skin.
 lights=[[30,3.55,25.15,5],[30,2,18.3,1.8],[30,3.8,13.2,3]]
 function barn(){
  for(const s of [-1,1]){
   const x=30+s*3.48
   for(const y of [.22,1.88,3.36])box(x,y,24.21,3.15,.19,.12,0xb59770,BOARD)
   for(const a of [-1,1]){
    box(x+a*1.41,1.74,24.2,.18,3.35,.14,0xc0a37c,BOARD)
    bar([x+a*1.38,.29,24.205],[x-a*1.38,3.33,24.205],.137,0xc0a37c,BOARD)
   }
   for(let j=0;j<3;j++){
    const z=14+4*j
    // Zinc sheets slope away from the ridge. Seams stand proud of the roof.
    if(j!==1)sheet(s,z,steel)
    box(30+s*4.77,3.15,z,.14,.18,4,0xbe936f,BOARD)
   }
   for(let j=0;j<4;j++){
    const z=12+j*4
    box(30+s*4.8,2.54,z,.32,5.23,.29,brown,BOARD)
    bar([30+s*4.84,3.68,z],[30+s*3.31,5.12,z],.18,0x966441,BOARD)
    bar([30+s*5.36,5.01,z],[30,7.36,z],.22,brown,BOARD)
    bar([30+s*2.36,6.28,z],[30,5.05,z],.15,brown,BOARD)
   }
   for(const z of [11.69,24.31]){
    bar([30+s*5.32,5.04,z],[30,7.39,z],.25,0xc79a6f,BOARD)
    box(30+s*2.56,6.32,z,6,.16,.62,steel,IRON,0,0,-.418*s)
   }
   // An inset, broken hayloft shutter faces the approach.
   box(30+s*1.17,5.25,24.17,.54,1.71,.12,0x916345,BOARD,0,s*.14)
   for(const y of [4.67,5.74])box(30+s*1.16,y,24.26,.55,.09,.07,coal)
  }
  for(const z of [12,16,20,24]){
   box(30,5.05,z,10.3,.24,.31,0xb17a52,BOARD)
   box(30,6.16,z,.18,2.43,.2,brown,BOARD)
  }
  for(const z of [12,24])for(let i=-16;i<=16;i++){
   const h=3.47-Math.abs(i)*.143
   box(30+i*.31,3.74+h*.5,z,.303,h,.16,i%3?0xaf5e40:0x9e5035,BOARD)
  }
  box(30,5.22,24.102,1.69,1.72,.035,0x141519)
  for(const i of [-1,0,1])box(30+i*.81,5.22,24.16,.093,1.79,.084,0xd3ad7f,BOARD)
  for(const y of [4.4,5.23,6.08])box(30,y,24.16,1.76,.112,.104,0xd3ad7f,BOARD)
  box(30,5.2,24.194,1.92,.17,.075,brown,BOARD,0,0,-.28)
  box(30,3.71,24.24,10.36,.41,.38,0x926143,BOARD)
  box(30,3.79,24.47,.56,.11,.39,coal)
  // Low conical silo lid, vent cap, weather bands and fill pipe.
  drum(37,4.4,17,1.85,9,0xc4c6bf);drum(37,9.34,17,1.97,1.04,steel,IRON,0,0,true)
  drum(37,9.95,17,.24,.33,oxide);drum(37,10.11,17,.41,.09,coal)
  for(let j=0;j<11;j++)drum(37,.5+j*.8,17,1.88,.073,oxide)
  drum(37,4.42,18.93,.077,8.8,0xc4b197)
  flush('Granaio')
  for(const s of [-1,1])sheet(s,18,0x9d8172)
  box(30,7.54,18,.28,.21,13.12,oxide)
  const intact=flush('Granaio · colmo')
  const tear=random(842)
  for(const s of [-1,1]){
   box(30,7.54,18+s*4.32,.28,.21,4.48,oxide)
   // Preserve the outer eaves. Curl the torn zinc down into the light.
   const slope=.418
   for(let j=0;j<12;j++){
    const z=18+(j-5.5)/3,edge=2.76+tear()*.56,mid=(edge+5.30)*.5
    const y=6.32-(mid-2.56)*Math.tan(slope),span=(5.30-edge)/Math.cos(slope)
    box(30+s*mid,y,z,span,.16,.334,0x9d8172,IRON,0,0,-s*slope)
    if(j%3===1)box(30+s*mid,y+.1,z,span,.07,.07,oxide,IRON,0,0,-s*slope)
    const hinge=6.32-(edge-2.56)*Math.tan(slope)
    const bend=.3+tear()*1.46,len=.34+tear()*.37
    box(30+s*(edge-.5*len*Math.cos(bend)),hinge-.5*len*Math.sin(bend),z,
     len,.12,.32,j%3?0x957962:oxide,IRON,0,0,s*bend)
   }
  }
  const torn=flush('Granaio · lamiera squarciata')
  lights=[[-34,2.79,2.86,5.5],[-34,2,-3.96,2.9],[-34,2.6,-8.32,3.1]]
  return {intact,torn}
 }
 function bunker(){
  for(const s of [-1,1]){
   const x=-34+s*4.54
   // Deep stepped firing ports and a rusted steel reveal.
   box(x,1.98,2.064,3.17,.8,.046,0x171a1b)
   for(const sign of [-1,1]){
    box(x+sign*1.56,1.98,2.14,.24,.86,.24,0xaeaca1,CEMENT,0,-sign*.38)
    box(x,1.98+sign*.39,2.14,3.3,.17,.27,0xaeaca1,CEMENT,sign*.18)
    box(x,1.98+sign*.18,2.101,2.88,.17,.096,0x604c3e)
   }
   for(let j=-2;j<=2;j++)box(x+j*.56,1.98,2.158,.048,.64,.058,oxide)
   // Steel door jamb and striped stop plates outside the clear passage.
   const u=-34+s*1.34
   box(u,1.26,2.105,.223,2.57,.14,0x646960)
   for(let j=0;j<8;j++)box(u,.24+j*.282,2.184,.21,.115,.023,ochre,IRON,0,0,s*.28)
   box(-34+s*2.18,1.72,2.078,1.06,1.06,.04,0xfffcf4,STENCIL+(s===1?2:3))
   // Rain caps and a louvred vent on the exposed slab.
   drum(-34+s*5.7,4.65,-4,.23,1.51,oxide)
   drum(-34+s*5.7,5.41,-4,.42,.09,coal)
   for(const y of [4.22,4.85,5.14])drum(-34+s*5.7,y,-4,.27,.078,steel)
   for(let i=0;i<18;i++){
    const h=.12+r()**3*.71
    box(-34+s*(.4+i*.398),4.09-h/2,2.267,.22+r()*.21,h,.074,0x586238,ROCK,0,0,r()*.12)
   }
   // Service runs are routed above the ceiling line of the doorway.
   for(let j=0;j<2;j++){
    const a=-34+s*(5.17+j*.41)
    drum(a,2.8,-4.25,.126,10.12,j?oxide:steel,IRON,Math.PI/2)
    for(let i=0;i<4;i++){
     drum(a,2.81,-8.7+i*2.91,.158,.08,coal,IRON,Math.PI/2)
     box(a,3,-8.7+i*2.91,.05,.31,.05,steel)
    }
   }
   for(let j=0;j<4;j++){
    const z=-7+j*2.05
    for(const y of [.13,1.29])box(-34+s*4.88,y,z,1.39,.12,1.86,0x85694d,BOARD)
    bar([-34+s*4.2,.18,z-.82],[-34+s*4.2,1.26,z+.82],.1,brown,BOARD)
   }
  }
  box(-34,3.04,2.19,.67,.092,.39,coal)
  box(-34,1.67,-9.13,3.62,2.36,.135,coal)
  for(let j=0;j<12;j++)box(-34,.59+j*.186,-9.02,3.57,.118,.24,steel,IRON,-.27)
  for(const x of [-35.74,-34,-32.26])box(x,1.67,-8.91,.1,2.37,.11,oxide)
  flush('Ricovero')
  wall(-34,3.56,-4,15,.9,12.5,0xb0b1a3,'concrete')
  const intact=flush('Ricovero · soletta')
  const chip=random(530)
  // Four concrete bands form the remaining slab. Exposed rebar and
  // progressively thinner pieces of aggregate line the fracture.
  for(const s of [-1,1]){
   wall(-34+s*5.25,3.56,-4,4.5,.9,12.5,0xb0b1a3,'concrete')
   wall(-34,3.56,-4+s*4.625,6,.9,3.25,0xb0b1a3,'concrete')
   for(const axis of [0,1])for(let i=0;i<16;i++){
    const u=(i-7.5)*.375,d=.32+chip()*.57,h=.5+chip()*.4
    const emit=(y:number,length:number,width:number,height:number,tint:number,tile:number)=>{
     const v=s*(3-length*.5)
     box(-34+(axis?u:v),y,-4+(axis?v:u),length,height,width,tint,tile,
      0,axis?Math.PI/2:0,(chip()-.5)*.29)
    }
    emit(3.57,d,.384,h,0x8c897e,CEMENT)
    if(i%3===0)emit(3.36,.97,.048,.048,oxide,IRON)
   }
  }
  const torn=flush('Ricovero · ferro esposto')
  lights=[[20,5.59,-32.49,4.6],[20,1.93,-34.86,3.8]]
  return {intact,torn}
 }
 // Mill service towers. Keep the two summit approaches physically open.
 // Landings and ladder dimensions are shared with the climb and POV rigs.
 function rail(a:V,b:V,radius:number,tint:number){
  const len=p.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).length()
  q.setFromUnitVectors(axis,p.normalize())
  put(rod,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,radius,len,radius,tint,IRON)
 }
 function landing(x:number,s:number,a:number){
  const d=2.47,toward=-s*Math.PI/2
  const gap=Math.asin(.639/d)
  const pt=(angle:number,y:number,rad=d):V=>[x+rad*Math.sin(angle),y,-35+rad*Math.cos(angle)]
  // The actual top of both walkable steel plates is y=15.00.
  drum(x,14.89,-35,2.55,.22,0x939e9b)
  drum(x,14.78,-35,2.53,.048,oxide)
  box(x-s*2.487,14.966,-35,.22,.065,1.21,steel)
  for(const start of [a,toward]){
   let finish=start===a?toward:a
   if(finish<start)finish+=tau
   const span=finish-start-2*gap
   const posts=Math.ceil(span*d/1.26)
   for(let j=0;j<=posts;j++){
    const u=start+gap+span*j/posts
    const end=j===0||j===posts
    const foot=pt(u,15.024)
    drum(...foot,.065,.063,end?ochre:oxide)
    rail(foot,pt(u,16.05),.033,end?ochre:steel)
    if(end)rail(pt(u,15.91),pt(u,15.99),.036,0xe1dfb8)
    if(j===posts)continue
    for(const y of [15.48,16.02]){
     const segments=high?3:1
     for(let k=0;k<segments;k++){
      const n=span/posts/segments
      rail(pt(u+k*n,y),pt(u+(k+1)*n,y),y<16?.02:.029,y<16?oxide:ochre)
     }
    }
    const next=u+span/posts
    bar(pt(u,15.039),pt(next,15.039),.072,oxide)
    if(high)bar(pt(u,14.8,2.52),pt(u,14.29,2.4),.072,coal)
   }
  }
  // Flat painted witness marks. Leave a full-width clear track at each gap.
  for(const ray of [a,toward]){
   for(let i=0;i<5;i++){
    const o=(i-2)*.223,x0=x+1.995*Math.sin(ray)+o*Math.cos(ray)
    const z0=-35+1.995*Math.cos(ray)-o*Math.sin(ray)
    box(x0,15.0005,z0,.112,.001,.34,ochre,IRON,0,ray+.51)
   }
  }
  if(high){
   for(let j=0;j<20;j++){
    const u=j*tau/20
    const v=pt(u,15.0004,1.64)
    drum(...v,.027,.0015,coal)
   }
  }
 }
 function works(){
  for(const s of [-1,1]){
   const x=20+s*4.2
   const a=s*.71,u=Math.sin(a),v=Math.cos(a)
   const point=(d:number,y:number,offset:number):V=>[x+u*d+v*offset,y,-35+v*d-u*offset]
   for(let j=0;j<4;j++)drum(x,1.8+j*3.73,-35,2.45,3.73,0xd1c9b8,CEMENT)
   for(let j=0;j<11;j++)drum(x,1.3*j,-35,2.49,.117,j%3?0x765040:0x5c6664)
   landing(x,s,a)
   box(x,3.85,-32.57,1.82,1.81,.12,0xfffcf4,STENCIL+(s===1?1:0))
   drum(x,9.3,-40,.69,18.64,0xb35b45)
   for(let j=0;j<4;j++)drum(x,13+j*1.32,-40,.702,.68,0xede3d2)
   drum(x,18.58,-40,.77,.13,coal)
   // Exposed stringers, rung welds and regularly spaced stand-off brackets.
   // No cage through the player's head path. The full opening stays clear.
   for(const i of [-1,1]){
    const offset=i*.34
    bar(point(2.56,.075,offset),point(2.56,14.99,offset),.055,oxide)
    bar(point(2.56,.02,offset),point(2.56,.26,offset),.094,steel)
    for(let j=0;j<9;j++){
     const y=.54+1.64*j
     bar(point(2.36,y,offset),point(2.575,y,offset),.068,steel)
     bar(point(2.475,y,offset),point(2.475,y,offset+i*.2),.08,oxide)
     if(high)rail(point(2.47,y,offset+i*.16),point(2.54,y,offset+i*.16),.036,steel)
    }
   }
   for(let j=0;j<36;j++){
    const y=.34+j*.41
    rail(point(2.56,y,-.365),point(2.56,y,.365),.021,j%5===0?0xe0c37f:0xadb5b1)
    if(high&&j%2===0)for(const i of [-1,1])rail(point(2.56,y,.274*i),point(2.56,y,.331*i),.024,oxide)
   }
   // Tall service conduits on the rear quarter only.
   for(const sign of [-1,1]){
    const t=x+sign*.82
    drum(t,7.23,-37.4,.092,14.45,0x596460)
    for(let j=0;j<5;j++)drum(t,.45+3.13*j,-37.4,.14,.12,oxide)
   }
   for(const z of [-35.81,-34.19]){
    bar([20,5.86,z],[20+1.91*s,4.18,z],.17,oxide)
    if(s===1)continue
    box(20,6.01,z,4.52,.38,.16,oxide)
    for(let j=0;j<5;j++)box(18+j,6.61,z,.064,1.12,.062,ochre)
    for(const y of [6.61,7.16])box(20,y,z,4.72,.068,.071,ochre)
   }
   // Overhead dust returns on flanged hangers.
   drum(x,9.85,-38.7,.32,2.94,steel,IRON,Math.PI/2)
   for(let j=0;j<3;j++)drum(x,9.85,-37.72-j*.69,.386,.088,oxide,IRON,Math.PI/2)
  }
  box(20,6,-35,4.27,.28,1.79,steel)
  drum(20,10.8,-35,.48,4.32,0xc0ad95,IRON,0,Math.PI/2)
  for(const x of [18.5,19,21,21.5])drum(x,10.8,-35,.55,.16,oxide,IRON,0,Math.PI/2)
  for(let i=0;i<5;i++){
   const j=i*.08
   bar([19.84+j,5.96,-34.17],[19.84+j,5.82,-33.16],.06,coal)
  }
  box(20,5.85,-33.18,.52,.094,.3,coal)
  flush('Cementificio')
  lights=[[3,1.91,.083,2.6]]
 }
 function well(){
  // Bonded masonry courses and a ring of capstones around an actual void.
  for(let k=0;k<4;k++)for(let i=0;i<18;i++){
   const a=(i+(k%2)*.5)*tau/18,b=k===3?1.365:1.352
   box(3+b*Math.sin(a),.073+k*.203,-1.85+b*Math.cos(a),.462,.197,k===3?.343:.267,
    [0x948e76,0xb3a38b,0x989d84,0x747c65][Math.floor(r()*4)],ROCK,r()*.047,a,(r()-.5)*.064)
  }
  drum(3,.07,-1.85,1.265,.08,0x13292d,IRON)
  for(const i of [-1,1]){
   const x=3+1.27*i
   box(x,1.65,-1.55,.2,2.29,.21,brown,BOARD)
   for(const y of [.84,1.89,2.15])box(x,y,-1.55,.236,.093,.24,steel)
   bar([x,2.18,-1.55],[3+i*.63,2.76,-1.55],.129,brown,BOARD)
   box(3,3.11,-1.55+i*.57,3.46,.125,1.38,0x886955,BOARD,i*.46)
   for(const s of [-1,1])bar([3+s*1.59,2.76,-1.55+1.15*i],[3+s*1.59,3.36,-1.55],.12,brown,BOARD)
   box(3,2.73,-1.55+i*1.14,3.49,.22,.11,0x74503a,BOARD)
  }
  box(3,2.75,-1.55,3.28,.157,.157,brown,BOARD)
  box(3,3.405,-1.55,3.52,.132,.18,0x807056,BOARD)
  drum(3,1.91,-1.55,.123,2.94,brown,BOARD,0,Math.PI/2)
  for(let j=0;j<16;j++)drum(2.75+j*.035,1.91,-1.55,.152,.031,0xc3ac85,STRAW,0,Math.PI/2)
  bar([4.44,1.91,-1.55],[4.44,1.64,-1.81],.064,oxide)
  drum(4.53,1.64,-1.81,.04,.22,brown,BOARD,0,Math.PI/2)
  drum(3.2,1.55,-1.69,.019,.75,0xdfbb8b,STRAW)
  for(const s of [-1,1])bar([3.2,1.2,-1.69],[3.2+s*.19,1,-1.69],.026,steel)
  drum(3.2,.83,-1.69,.19,.36,brown,BOARD)
  for(const y of [.69,.95])drum(3.2,y,-1.69,.195,.04,steel)
  drum(3.2,1.011,-1.69,.172,.003,0x171719)
  flush('Pozzo')
  for(const g of [cube,tube,rod,tip])g.dispose()
 }
 return {wall,barn,bunker,works,well}
}
