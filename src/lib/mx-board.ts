import * as T from 'three'

type Pair=[number,number]
type Hole=[number,number,number]

// Stylised artwork, not a netlist. Coordinates are in the same millimetres
// as the component shells. Both sides share a filtered atlas, so every mark
// moves with the substrate, including on clones and during disassembly.
export function solderMask(geometry:T.BufferGeometry,holes:Hole[],lite:boolean){
 const px=lite?6:10,w=80*px,h=90*px
 const rgba=new Uint8Array(w*h*4)
 const mask=0x10473b,ink=0xbccfc0,dark=0x062b26,gold=0xd6ac60
 for(let i=0;i<rgba.length;i+=4){
  rgba[i]=mask>>16;rgba[i+1]=(mask>>8)&255;rgba[i+2]=mask&255;rgba[i+3]=255
 }
 let x0=10
 // Rasterise to the physical face just once. The bounds of each stroke
 // include a half-pixel feather. No DOM, image fetch or new shader.
 function stroke(c:number,width:number,x1:number,z1:number,x2=x1,z2=z1){
  const u=(x0+x1)*px-.5,v=(48+z1)*px-.5
  const dx=(x2-x1)*px,dy=(z2-z1)*px,r=width*px*.5+.5
  const sq=dx*dx+dy*dy
  const xmin=Math.max(0,Math.ceil(u+Math.min(0,dx)-r)),xmax=Math.min(w-1,Math.floor(u+Math.max(0,dx)+r))
  const ymin=Math.max(0,Math.ceil(v+Math.min(0,dy)-r)),ymax=Math.min(h-1,Math.floor(v+Math.max(0,dy)+r))
  const red=c>>16,g=c>>8&255,b=c&255
  for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
   const a=x-u,e=y-v,t=sq?Math.min(1,Math.max(0,(a*dx+e*dy)/sq)):0
   const gap=(a-t*dx)**2+(e-t*dy)**2
   if(gap>=r*r)continue
   const m=Math.min(1,r-Math.sqrt(gap)),k=(x+y*w)*4
   rgba[k]+=m*(red-rgba[k]);rgba[k+1]+=m*(g-rgba[k+1]);rgba[k+2]+=m*(b-rgba[k+2])
  }
 }
 function path(c:number,width:number,...pts:Pair[]){
  for(let i=1;i<pts.length;i++)stroke(c,width,...pts[i-1],...pts[i])
 }
 function track(width:number,...pts:Pair[]){
  path(dark,width+.25,...pts)
  path(width>.38?0x2a7255:0x358466,width,...pts)
 }
 function via(x:number,z:number,r=.41){
  stroke(dark,r*2.7,x,z);stroke(gold,r*2,x,z);stroke(0x0b201f,r,x,z)
 }
 function silk(x:number,z:number,rx:number,rz:number){
  const d=Math.min(rx*.68,rz*.72,1.53)
  for(const s of [-1,1])for(const t of [-1,1]){
   const u=x+s*rx,v=z+t*rz
   path(ink,.195,[u-s*d,v],[u,v],[u,v-t*d])
  }
 }
 const terminals:Pair[]=[[15,-6],[2,33],[21,11]]
 for(const reverse of [false,true]){
  x0=reverse?50:10
  // Edge pullback, guard bands and the plated mounting shoulders.
  path(0x26725e,.46,[-7.6,-42.6],[-4.8,-45.1],[18.1,-45.1],[18.1,-40.2],[25.7,-40.2],
   [25.7,-5],[22.7,-5],[22.7,5.9],[25.7,5.9],[25.7,35.6],[22.3,39.1],[-3.4,39.1],[-7.65,35.1],[-7.65,15])
  path(0x26725e,.46,[-7.6,-42.6],[-7.6,9.3],[-5.3,9.3],[-5.3,14.9],[-7.65,14.9])
  for(let i=0;i<4;i++){
   const x=6.1+i*.84+(reverse?1.77:0)
   track(.27,[x,-45],[x,-37+i],[x+5,-32+i],[x+5,-26+i*.54],[x,-21+i*.54],[x,-13.1])
   via(x,-37+i,.28)
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
   const z=-12.8+i*1.51+(reverse?.64:0)
   track(.29,[8+s*3.86,z],[8+s*5.2,z],[8+s*7.64,z-2.44],[8+s*9.36,z-2.44])
   via(8+s*9.36,z-2.44,.32)
  }
  // Traces turn in 45-degree pairs. The return face fans out independently
  // instead of mirroring the print on top.
  for(let i=0;i<6;i++){
   const x=6.35+i*.622,u=reverse?11.2+i*.97:2.4+i*.94
   const spread=Math.abs(u-x),z=-4.5+(reverse?5-i:i)*.6
   const end=reverse?23.7-i*.7:22.8+i*.87
   track(.28,[x,-6.23],[x,z],[u,z+spread],[u,end],[u-3.1,end+3.1])
   via(u-3.1,end+3.1,.34)
  }
  for(let j=0;j<3;j++){
   const d=j*.98
   track(.34,[21-d,11],[21-d,15-d],[16-d,20-d],[16-d,27-d],[11-d,32-d],[11-d,35])
   via(11-d,35)
   track(.28,[15+d,-6],[15+d,-2+d],[12+d,1+d],[12+d,5+d])
   via(12+d,5+d)
  }
  for(const [x,z,r] of holes){
   stroke(dark,2*r+2.17,x,z)
   stroke(ink,2*r+1.79,x,z)
   stroke(0x22614d,2*r+1.44,x,z)
  }
  for(let j=0;j<5;j++)for(let i=0;i<3;i++){
   const x=-5+i*1.69,z=-30+j*2.57
   stroke(dark,1.29,x,z-.35,x,z+.35)
   if(reverse)path(0x418266,.26,[x,z],[x+.83,z+.83],[x+.83,z+1.86])
  }
  for(const [x,z] of terminals){
   silk(x,z,2.95,2.05)
   if(reverse)for(const d of [-1,0,1])via(x+d,z)
  }
  if(reverse){
   for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const x=9.7+i*1.42,z=9.85+1.9*j
    stroke(dark,1.34,x,z);stroke(gold,.95,x,z)
   }
   silk(12.54,10.8,4,2.05)
   path(ink,.18,[2,-1],[2,8.4],[5,11.4],[7,11.4])
   for(let i=0;i<8;i++)stroke(0x256659,.19,2.6,.4+i*.86,5.17,2.97+i*.86)
   continue
  }
  // Mask shadow underneath each active package and a clipped pin-one corner.
  stroke(dark,7.99,8,-10.65,8,-9.35)
  silk(8,-10,4.52,4.52)
  path(ink,.26,[3.55,-13],[5,-14.45])
  stroke(ink,.57,2.86,-14.81)
  for(const x of [1,17])silk(x,-19,1.92,2.47)
  silk(-3.31,-24.86,2.64,6.52)
  for(const [x,z] of [[-4.1,24.6],[22,27],[20,-37],[1,-41]] as Pair[]){
   via(x,z,.81)
   stroke(gold,.91,x,z)
   for(const s of [-1,1])stroke(ink,.2,x+1.12*s,z,x+1.54*s,z)
  }
  // Two unpopulated land patterns. No invented manufacturer markings.
  for(let i=0;i<8;i++){
   const x=9.34+i*.62
   for(const z of [13,16.9]){
    stroke(dark,.64,x,z-.54,x,z+.54)
    stroke(0xc39653,.39,x,z-.48,x,z+.48)
   }
  }
  silk(11.51,14.95,2.85,3.04)
  for(let i=0;i<5;i++){
   const z=-38+i*2.46
   track(.24,[16-i,-39],[16-i,z],[18,z+2+i])
   via(18,z+2+i,.32)
  }
  // Solder resist relief at the heel and clip footprints beneath the pack.
  path(dark,.73,[-5,16],[-5,22],[-2,25],[-2,28],[.4,30.4],[5,30.4])
  path(0x48835e,.31,[-5,16],[-5,22],[-2,25],[-2,28],[.4,30.4],[5,30.4])
  for(let i=0;i<4;i++){
   const z=16.48+i*1.17
   stroke(0x2a7255,.57,-3.86,z,-1.02,z+2.84)
  }
  for(let j=0;j<3;j++){
   const x=6.3+j*1.84
   stroke(dark,1.52,x,37,x,38.04)
   stroke(gold,1.03,x,37.18,x,37.86)
  }
  if(!lite){
   silk(20.28,23,3.54,1.14)
   for(let i=0;i<5;i++)stroke(dark,1.1,17.7+i*1.29,22.53,17.7+i*1.29,23.47)
  }
  for(const x of [-3.6,18.2])silk(x,3.12,1.37,2.4)
  // Fine solder-mask recesses around the forty package contacts.
  for(let i=0;i<10;i++)for(const d of [-1,1]){
   const t=(i-4.5)*.622
   stroke(0x0a201f,.49,8+d*3.48,-10+t,8+d*4.02,-10+t)
   stroke(0x0a201f,.49,8+t,-10+d*3.48,8+t,-10+d*4.02)
  }
 }
 // The small gutter carries the core colour along the cut edges.
 x0=10
 stroke(0x9b8654,1.6,-9,-46)
 const {position,normal,uv}=geometry.attributes
 for(let i=0;i<uv.count;i++){
  const n=normal.getY(i)
  if(Math.abs(n)<.5)uv.setXY(i,1/80,2/90)
  else uv.setXY(i,(position.getX(i)+(n>0?10:50))/80,(position.getZ(i)+48)/90)
 }
 const map=new T.DataTexture(rgba,w,h)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=4;map.needsUpdate=true
 return new T.MeshStandardMaterial({map,roughness:.43,metalness:.18,vertexColors:true,side:T.DoubleSide})
}
