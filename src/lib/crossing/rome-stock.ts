import * as T from 'three'
import {pi,prng,tau,type Art} from './rome-art'
import {aisle} from './rome-basket'
import {printMap} from './rome-pantry'

// Twenty-four in-world labels. Three ribbons use the same print vocabulary as
// the collectable items while the other ranges belong to the cold cabinets.
const labels=[
 ['KIRI','SODA','梅','#a50e46','#ffa9bb'],['SORA','RAMUNE','空','#065780','#abf4ec'],
 ['HATO','COLA','鳩','#271729','#ff5966'],['SUI','YUZU','水','#11464e','#ffdb71'],
 ['UMI','MATCHA','茶','#165538','#c7efa6'],['KUSA','SENCHA','草','#70772f','#edf4be'],
 ['YORU','KOFFEE','夜','#482729','#e2b683'],['MORI','MUGICHA','麦','#184641','#f9dcad'],
 ['SHIRO','LATTE','乳','#1f4779','#edf3ea'],['EDA','SOIA','豆','#528a62','#fff4ba'],
 ['MOMO','PESCA','桃','#af4d6c','#ffead3'],['RINGO','MELA','林','#b82139','#d4e78c'],
 ['KOME','ONIGIRI','米','#18283e','#f6e8ca'],['NAMI','SAKE','鮭','#924e47','#ffe9cf'],
 ['SUSHI','MAGURO','鮪','#1b5548','#eadfb2'],['EN','UME','梅','#532f55','#ffceb9'],
 ['ASA','YOGURT','朝','#515991','#f9f4ed'],['SETO','MISO','味','#773734','#ffe6ab'],
 ['KITA','RAMEN','麺','#352b3b','#ff514c'],['MOCHI','KOKU','餅','#1b6251','#e3e897'],
 ['SHIO','NORI','海','#1d343f','#adc665'],['NATSU','SENBEI','夏','#a43b45','#ffeacf'],
 ['KUMO','CHIPS','雲','#49519f','#f4e1b5'],['YUKI','CRUNCH','雪','#1a6c76','#d9f8ed']
]
function press(){
 return printMap(1920,1280,c=>{
  const rng=prng(675)
  labels.forEach(([name,flavour,kana,base,foil],i)=>{
   c.save();c.translate((i%6)*320,Math.floor(i/6)*320)
   c.beginPath();c.rect(0,0,320,320);c.clip()
   const light=c.createLinearGradient(0,20,0,318)
   light.addColorStop(0,base);light.addColorStop(.79,base);light.addColorStop(1,'#0e212c')
   c.fillStyle=light;c.fillRect(0,0,320,320)
   c.fillStyle=foil
   if(i%3===0){
    c.beginPath();c.arc(160,115,91,0,tau);c.fill()
   }else if(i%3===1){
    for(let n=0;n<11;n++){
     c.beginPath();c.lineWidth=2+n*.3;c.strokeStyle=foil
     c.moveTo(-2,56+n*8);c.bezierCurveTo(120,176+n*8,232,-18+n*6,326,77+n*7);c.stroke()
    }
    c.fillStyle=base;c.fillRect(109,71,102,88)
   }else{
    c.fillRect(0,35,320,102);c.fillRect(0,144,320,10)
   }
   c.textAlign='center';c.textBaseline='middle'
   c.fillStyle=i%3===1?foil:base;c.font='900 72px system-ui';c.fillText(kana,160,103,84)
   c.fillStyle=base;c.fillRect(64,163,192,60)
   c.fillStyle='#fffae5';c.font='900 36px system-ui';c.fillText(name,160,191,i<8?110:74)
   c.fillStyle=foil;c.font='800 16px monospace';c.fillText(flavour,160,228,i<8?108:70)
   for(let j=0;j<7;j++){
    c.fillRect(9,161+j*6,21+rng()*27,2)
    c.fillRect(271,161+j*6,18+rng()*22,2)
   }
   c.fillStyle='#e7e8d7';c.fillRect(7,220,53,51)
   c.fillStyle='#14191b'
   for(let j=0;j<14;j++)c.fillRect(11+j*3,223,rng()*2+1,36)
   c.fillStyle=foil
   for(const y of [24,31,258,263,271])c.fillRect(0,y,320,3)
   c.fillStyle=i<8?'#d7e4dc':foil;c.fillRect(0,0,320,17);c.fillRect(0,302,320,18)
   for(let k=0;k<220;k++){
    c.fillStyle=rng()>.5?'#ffffff49':'#090b0f3a';c.fillRect(rng()*320,rng()*320,rng()*3+.6,2)
   }
   c.restore()
  })
 })
}

// Profile entries give height, width and depth as fractions of package size.
// A print coordinate can be pinned below an unprinted cap or crimp.
type Profile=number[][]
const profiles:Profile[]=[
 [[0,.82],[.04,.94],[.09,1],[.89,1],[.96,.86],[.98,.91],[1,.91],[1,.004]],
 [[0,.82],[.04,1],[.19,.95],[.67,.95],[.72,1],[.79,.93,.93,.94],[.87,.49,.49,.97],[.89,.44,.44,.98],[.89,.56,.56,.98],[1,.56],[1,.004]],
 [[0,1],[.79,1,1,.95],[.96,1,.075,.98],[1,1,.075],[1,.004]],
 [[0,.94,.87],[.08,1,.95],[.32,.81,1],[.83,.327,.95],[.95,.148,.83],[1,.064,.58],[1,.004,.001]],
 [[0,.76],[.81,.94],[.83,1],[.93,.94],[.96,1],[1,.97],[1,.01]],
 [[0,.8,.42],[.06,1,.12],[.19,.92,.89],[.72,.98,1],[.88,1,.55],[.94,1,.06],[1,1,.06],[1,.004]]
]
function pack(family:number){
 const sides=[10,8,8,8,10,8][family]
 const pos:number[]=[],uv:number[]=[],tri:number[]=[]
 const exponent=family===2?.095:family===3?.24:family===5?.34:1
 const round=(n:number)=>Math.abs(n)<1e-6?0:Math.sign(n)*Math.abs(n)**exponent
 profiles[family].forEach(([y,w,d=w,v=y],j)=>{
  for(let i=0;i<=sides;i++){
   const u=i/sides,a=tau*u-pi
   pos.push(.5*round(Math.sin(a))*w,y,.5*round(Math.cos(a))*d)
   uv.push(.012+u*.976,.012+v*.976)
   const k=pos.length/3-1
   if(j&&i)tri.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1)
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(tri);geo.computeVertexNormals()
 return geo
}

export function* stock(g:T.Group,a:Art){
 const rng=prng(20192),dummy=new T.Object3D(),box=a.box.bind(a)
 const bins=profiles.map(()=>({matrices:[] as T.Matrix4[],labels:[] as number[]}))
 function place(id:number,x:number,y:number,z:number,w:number,h:number,d:number,angle:number){
  const bin=bins[Math.floor(id/4)]
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
  dummy.rotation.y=angle;dummy.updateMatrix()
  bin.matrices.push(dummy.matrix.clone());bin.labels.push(id%6,3-Math.floor(id/6))
 }
 // Planograms change by department. The outer bays are dairy and desserts,
 // middle shelves are teas, drinks and dry goods. Some facings have sold out.
 for(const side of [-1,1])for(let i=-5;i<=5;i++){
  const bay=side<0?5+i:5-i
  for(let row=0;row<5;row++){
   const dept=bay<2?[4,4,2,2,1][row]:bay<8?[1,0,1,0,2][row]:[4,5,4,2,5][row]
   const count=dept===4?4:dept===5?4:dept===1?6:5
   const first=Math.floor(rng()*4),y=.335+.4*row
   for(let j=0;j<count;j++){
    if(rng()<.127)continue
    const id=dept*4+(first+(j>=count*.57?1:0))%4
    const h=[.216,.304,.275,0,.131,.262][dept]*(.92+(id%4)*.03)
    const w=[.103,.1,.132,0,.173,.166][dept]
    const x=side*(5.038+rng()*.041),z=i+(j-(count-1)*.5)*(.824/count)+(rng()-.5)*.011
    const angle=-side*pi*.5+(rng()-.5)*.26
    place(id,x,y,z,w,h,Math.min(w,.138),angle)
    if(dept===4&&rng()>.41)place(id,x,y+h+.001,z,w,h,Math.min(w,.138),angle+.2)
   }
  }
 }
 yield
 // Endcaps. Trays of different depth sit on stepped islands. The void directly
 // in front of each plinth is reserved for its one removable item.
 for(let i=0;i<3;i++){
  const x=aisle(i),dark=[0x4c2631,0x203735,0x283b53][i]
  for(let row=0;row<5;row++){
   const z=.984-.579*row,top=1.026+(2-Math.abs(row-2))*.087
   box(g,dark,x,(top+.996)*.5,z,1.768,top-.996,.56)
   box(g,0x8c9792,x,top-.008,z,1.771,.014,.565,0,'iron')
   for(const s of [-1,1]){
    box(g,dark,x,top+.018,z+s*.269,1.79,.042,.022)
    box(g,0xa6966b,x,top+.037,z+s*.269,1.79,.007,.023)
    box(g,dark,x+.88*s,top+.026,z,.018,.058,.548)
   }
   for(let tray=-1;tray<=1;tray++){
    const cx=x+.581*tray
    const id=[[0,1,2,0,3],[4,5,6,9,7],[12,13,16,15,14]][i][(row+(tray+1)*2)%5]
    const family=Math.floor(id/4),rice=family===3
    const across=rice||family===4?3:4,deep=rice?4:3
    for(let j=0;j<across;j++)for(let k=0;k<deep;k++){
     if(rng()<.177)continue
     const px=cx+(j-(across-1)*.5)*(.55/across)+(rng()-.5)*.011
     const pz=z+(k-(deep-1)*.5)*(.485/deep)+(rng()-.5)*.013
     const angle=(row>2?pi:0)+(rng()-.5)*.36
     const h=[.19,.224,.165,.141,.118][family]*(.93+(id%4)*.04)
     const w=rice?.154:family===4?.142:.104
     place(id,px,top,pz,w,h,rice?.078:Math.min(.113,w),angle)
     a.put(g,'pool',0x050c0f,px,top+.002,pz,w*1.72,1,.177,angle,'shade')
    }
    if(tray<1)box(g,dark,cx+.289,top+.021,z,.014,.046,.53)
   }
  }
  for(const s of [-1,1]){
   const cx=x+s*.547
   box(g,0x49382f,cx,1.026,1.464,.547,.054,.336)
   for(let n=0;n<3;n++)place((i===2?12:i*4)+n,cx+(n-1)*.175,1.054,1.478,i===2?.143:.094,
    i===2?.125:i===1?.203:.174,i===2?.073:.096,(rng()-.5)*.4)
  }
 }
 const map=press()
 const finish=new T.MeshStandardMaterial({map,metalness:.105,roughness:.375,emissiveMap:map,emissive:0xffffff,emissiveIntensity:map?.26:0})
 // The same atlas is used by diffuse and emissive channels. Instance-specific
 // tile coordinates keep all 24 SKUs in just six draws.
 if(map)finish.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 stockTile;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vMapUv=(vMapUv+stockTile)/vec2(6.,4.);
   vEmissiveMapUv=vMapUv;
  `)
 }
 yield
 bins.forEach(({matrices,labels},i)=>{
  const geometry=pack(i)
  geometry.setAttribute('stockTile',new T.InstancedBufferAttribute(new Float32Array(labels),2))
  const batch=new T.InstancedMesh(geometry,finish,matrices.length)
  batch.name='03:17 / Scorta '+(i+1)
  matrices.forEach((m,k)=>batch.setMatrixAt(k,m));batch.computeBoundingSphere()
  g.add(batch)
 })
}
