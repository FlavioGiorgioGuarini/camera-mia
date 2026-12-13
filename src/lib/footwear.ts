import * as T from 'three'

// One continuous last from the turned-up toe to the inside of the heel.
// Dimensions below are millimetres. Positive Z faces out of the rack.
type P=[number,number,number]
type Row=[number,number,number,number,number,number]
type Pair=[number,number,number,number,number,number,number,number]
const pairs:Pair[]=[
 // upper, overlays, sole, laces, lining, length scale, shaft scale, sole thickness
 [0x1e2020,0x35383a,0x282728,0x42413d,0x151619,1.04,1.08,1.19],
 [0xc6b898,0xe5d6b7,0x918471,0xefe9d9,0x735951,.96,.91,.83],
 [0x3f3836,0x665549,0x312c29,0x97795d,0x282120,1.01,1.06,1.04],
 [0x9c9b95,0xd3cfc5,0xebe6d9,0xf5f2eb,0x4a4b51,.98,.89,1.08],
 [0x17181c,0x39393a,0x484645,0x777572,0x181719,1,.96,.97],
 [0xe3e1d8,0xf5f1e7,0xece7df,0xecece6,0x9d998e,.99,.97,1.03],
 [0x1d2634,0x30374a,0x171821,0x242739,0xb0293b,1.05,1.02,1.09],
]

export function footwear(shoes:T.Group,lite:boolean){
 const N=lite?16:30
 const rgb=new T.Color()
 let X=0,Y=0,Z=0,cs=1,sn=0
 const batch=()=>({pos:[] as number[],colors:[] as number[],ix:[] as number[]})
 const uppers=batch(),rubber=batch()
 let dst=rubber
 function anchor(x:number,y:number,z:number,a:number){
  X=x;Y=y;Z=z;cs=Math.cos(a);sn=Math.sin(a)
 }
 function vertex([x,y,z]:P,c:number,brightness=1){
  const k=dst.pos.length/3
  dst.pos.push((X+x*cs+z*sn)*.001,(Y+y)*.001,(Z+z*cs-x*sn)*.001)
  rgb.setHex(c).multiplyScalar(brightness)
  dst.colors.push(rgb.r,rgb.g,rgb.b)
  return k
 }
 function bridge(a:number,b:number,n:number,closed=true){
  for(let i=0;i<n-(closed?0:1);i++){
   const j=(i+1)%n
   dst.ix.push(a+i,a+j,b+i,a+j,b+j,b+i)
  }
 }
 // Narrow, creased ribbons follow the instep. Also used for the counter
 // binding and quarter seams. A rolled edge reads at grazing angles.
 function ribbon(pts:P[],width:P,c:number){
  let start=dst.pos.length/3
  for(const [x,y,z] of pts){
   vertex([x-width[0],y-width[1],z-width[2]],c,.7)
   vertex([x+width[0],y+width[1],z+width[2]],c,1.09)
   if(start+2<dst.pos.length/3){bridge(start,start+2,2,false);start+=2}
  }
 }
 // The footbed shifts toward the big toe on each mirrored last. Each
 // section has its own front, heel, width and rise rather than a scaled oval.
 for(let pair=0;pair<pairs.length;pair++)for(const side of [-1,1]){
  const [leather,panel,sole,lace,lining,length,shaft,thickness]=pairs[pair]
  const floor=pair===6,k=pair*2+(side+1)/2
  const turn=floor?side*.088-.045:.018*Math.sin(k*7.61)+side*.024
  anchor(floor?382+side*59:(k%4-1.51)*136,floor?.4:34+Math.floor(k/4)*155,
   floor?340+side*6:Math.sin(k*4.3)*6,turn)
  const h=(y:number)=>26*thickness+(y-26)*shaft
  const rim=pair===3||pair===6?lining:panel
  const tread=pair===1?0x655343:pair===5?0xb7b2a7:0x17191b
  // front Z, rear Z, half breadth, front height, rear height, material colour
  const base:Row[]=[
   [119,-110,50,0,0,tread],[126,-117,54,6,7,tread],
   [127,-118,55,8,9,sole],[126,-118,54.5,19,24,sole],
   [124,-116,52,21,26,sole]
  ]
  if(!lite)base.splice(3,0,[127,-118,55.4,11,12,sole],[126,-118,54,14,16,sole])
  const upper:Row[]=[
   [124,-116,52,21,26,panel],[121,-115,51,32,41,panel],
   [113,-113,49,41,57,panel],[108,-113,48,44,59,leather],
   [88,-112,46,49,73,leather],[65,-111,43,52,84,leather],
   [43,-110,40,59,91,panel],[18,-109,37,74,97,panel],
   [-5,-108,34,89,102,panel],[-18,-106,33,96,105,rim],
   [-23,-102,28,95,105,lining],[-26,-98,25,88,100,lining],
   [-32,-94,22,44,51,0x111113]
  ]
  function point(row:Row,angle:number,bottom=false):P{
   const [toe,heel,w,low,high]=row,front=Math.cos(angle),across=Math.sin(angle)
   const z=(toe+heel+(toe-heel)*front)*.5
   const rear=Math.max(0,-z/117),tip=Math.max(0,z/126)
   const s=(1-front)*.5
   const width=w*(.97+.16*front+.09*Math.sin(front*4.7))
   const x=width*across-side*tip*tip*6+side*3*Math.exp(-((z+18)**2)/1100)
   const y=low+(high-low)*s
   const lift=tip**5*12+rear**6*4
   return [x,(bottom?y*thickness:h(y))+lift,z*length]
  }
  function shell(rows:Row[],bottom:boolean){
   let last=-1
   for(let j=0;j<rows.length;j++){
    const row=rows[j],start=dst.pos.length/3
    for(let i=0;i<N;i++){
     const a=i/N*Math.PI*2,front=Math.cos(a)
     const edge=!bottom&&j>3&&j<9&&front<-.66
     const f=bottom?(j===0?.37:j===1?.71:1):j===0?.51:j===rows.length-1?.14:j===rows.length-2?.41:1
     vertex(point(row,a,bottom),edge?panel:row[5],f*(.92+.08*front))
    }
    if(last>=0)bridge(last,start,N)
    if(bottom&&j===0||!bottom&&j===rows.length-1){
     const center=vertex(bottom?[0,.12,0]:[0,38,-62],row[5],.15)
     for(let i=0;i<N;i++)dst.ix.push(center,start+(i+1)%N,start+i)
    }
    last=start
   }
  }
  dst=rubber;shell(base,true)
  dst=uppers;shell(upper,false)
  // Tongue follows the front of the arch, with a folded padded lip.
  function arch(t:number,u:number,lift=0):P{
   const span=t*3.89,j=Math.floor(span)+5
   const a=point(upper[j],u*.61),b=point(upper[j+1],u*.61),f=span%1
   return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f+1.3+lift,a[2]+(b[2]-a[2])*f+lift*.48]
  }
  const cuts=lite?4:6
  let prev=-1
  for(let j=0;j<=5;j++){
   const index=dst.pos.length/3
   for(let i=0;i<=cuts;i++){
    const u=i/cuts*2-1,p=arch(Math.min(1,j/4),u*.85)
    if(j===5){p[1]+=10-5*u*u;p[2]-=5}
    vertex(p,j===5?rim:leather,i===0||i===cuts?.58:1)
   }
   if(prev>=0)bridge(prev,index,cuts+1,false)
   prev=index
  }
  const levels=lite?4:5
  for(let j=0;j<levels;j++)for(const d of [-1,1]){
   const f=.14+j*(.73/(levels-1)),steps=lite?4:7
   const strip:P[]=[]
   for(let i=0;i<=steps;i++){
    const u=i/steps*2-1
    strip.push(arch(f+(u*d)*.069,u,1.3+(1-u*u)*(d===1?4.7:2.1)))
   }
   ribbon(strip,[0,1.06,-1.69],lace)
   if(!lite){
    const mount=arch(f+.069,d,1.6)
    const hub=vertex(mount,0x242124)
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4,b=Math.cos(a)*3.1
     vertex([mount[0]+b,mount[1]+Math.sin(a)*1.6-b*d*.39,mount[2]-Math.sin(a)*2.65],panel,1.5)
     dst.ix.push(hub,hub+1+i,hub+1+(i+1)%8)
    }
   }
  }
  // Raised toe piping and side panels follow the actual upper vertices.
  const seam:P[]=[]
  for(let i=-Math.floor(N*.21);i<=Math.floor(N*.21);i++){
   const a=i*Math.PI*2/N,v=point(upper[3],a)
   v[0]+=Math.sin(a)*.5;v[1]+=.51;v[2]+=Math.cos(a)*.59;seam.push(v)
  }
  ribbon(seam,[0,.78,-.32],panel)
  for(const d of [-1,1]){
   const quarter:P[]=[]
   for(let j=0;j<=8;j++){
    const v=point(upper[j],d*(1.93-j*.102))
    v[0]+=d*.72;quarter.push(v)
   }
   ribbon(quarter,[0,.42,1.65],pair===6?lining:panel)
  }
  if(!lite){
   const tab:P[]=[]
   for(let j=2;j<=9;j++){
    const v=point(upper[j],Math.PI)
    v[2]-=.95;tab.push(v)
   }
   ribbon(tab,[5,0,0],rim)
   // Stitched seam edging on the turned toe.
   for(let j=-8;j<=8;j++){
    const ends:P[]=[]
    for(const delta of [-.024,.024]){
     const a=j*.086+delta,p=point(upper[2],a)
     p[0]+=Math.sin(a)*1.35;p[1]+=.76;p[2]+=Math.cos(a)*1.37;ends.push(p)
    }
    ribbon(ends,[0,.41,-.29],lace)
   }
  }
 }
 // Folded board, separate lid, recessed handhold and blank colour tab.
 dst=rubber;anchor(0,499,0,-.021)
 function carton(w:number,d:number,y:number,h:number,tint:number){
  const shape:P[]=[[w-4,0,d],[w,0,d-4],[w,0,4-d],[w-4,0,-d],[4-w,0,-d],[-w,0,4-d],[-w,0,d-4],[4-w,0,d]]
  let last=-1
  for(const [height,f,value] of [[y,.988,.52],[y+2,1,.84],[y+h-2,1,1],[y+h,.99,1.09]]){
   const row=dst.pos.length/3
   for(const [x,,z] of shape)vertex([x*f,height,z*f],tint,value)
   if(last>=0)bridge(last,row,8)
   last=row
  }
  const middle=vertex([0,y+h,0],tint,1.08)
  for(let i=0;i<8;i++)dst.ix.push(middle,last+i,last+(i+1)%8)
 }
 carton(194,116,0,112,0xd9d8d1);carton(199,120,110,27,0xf2f1e9)
 ribbon([[-102,57,116.6],[104,57,116.6]],[0,26,0],0xb94445)
 ribbon([[-102,80,116.8],[104,80,116.8]],[0,.88,0],0xe69084)
 const slot=vertex([0,110,117.1],0x383435)
 for(let i=0;i<=12;i++){
  const a=i*Math.PI/12
  vertex([18*Math.cos(a),110-14*Math.sin(a),117.1],0x4d4644)
  if(i)dst.ix.push(slot,slot+i+1,slot+i)
 }
 for(const b of [rubber,uppers]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(b.colors,3))
  g.setIndex(b.ix);g.computeVertexNormals()
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:b===rubber?.66:.87,side:T.DoubleSide})
  const mesh=new T.Mesh(g,material)
  mesh.receiveShadow=mesh.castShadow=true;shoes.add(mesh)
 }
}
