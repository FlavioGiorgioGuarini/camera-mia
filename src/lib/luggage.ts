import * as T from 'three'

type Point=[number,number,number]
// Height, half width, half depth, lateral offset, fore/aft offset, fabric.
type Section=[number,number,number,number,number,number]
const black=0x13161b,web=0x25282c,edge=0x383b42,graphite=0x242631
const nickel=0x88847b,gunmetal=0x45484b,emerald=0x239562,green=0x215449

export function luggage(backpack:T.Group,cases:T.Group,lite:boolean,cloth:T.MeshStandardMaterial){
 // All dimensions below in millimetres, relative to each existing pivot.
 // Two indexed batches per pivot. Keep the woven normal map and its UVs.
 const batch=()=>({pos:[] as number[],colors:[] as number[],uv:[] as number[],ix:[] as number[]})
 let fabric=batch(),hardware=batch(),dst=fabric
 const c=new T.Color(),v=new T.Vector3(),rot=new T.Euler()
 function vertex([x,y,z]:Point,u:number,w:number,tint:number,shade=1){
  const n=dst.pos.length/3
  dst.pos.push(.001*x,.001*y,.001*z);dst.uv.push(u,w)
  c.setHex(tint).multiplyScalar(shade);dst.colors.push(c.r,c.g,c.b)
  return n
 }
 function finish(parent:T.Group){
  for(const b of [fabric,hardware]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(b.colors,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
   g.setIndex(b.ix);g.computeVertexNormals()
   const m=b===fabric?cloth.clone():new T.MeshStandardMaterial({roughness:.36,metalness:.64})
   m.color.setHex(0xffffff);m.vertexColors=true
   const obj=new T.Mesh(g,m);obj.receiveShadow=obj.castShadow=true;parent.add(obj)
  }
  fabric=batch();hardware=batch();dst=fabric
 }
 // Slightly pinched cross sections. The fabric gathers at the shoulder,
 // along the base reinforcement and where the zipper takes the strain.
 function skin(rows:Section[],power:number,fold:number){
  const N=lite?24:40
  const signed=(x:number)=>Math.sign(x)*Math.abs(x)**power
  let last=-1
  for(let j=0;j<rows.length;j++){
   const [y,a,b,x,z,col]=rows[j],base=dst.pos.length/3
   const wrinkle=j===0||j===rows.length-1?0:fold
   for(let i=0;i<N;i++){
    const t=i*Math.PI*2/N,px=signed(Math.sin(t)),pz=signed(Math.cos(t))
    const grain=Math.sin(t*7+j*.65)*.64+Math.sin(t*11-j*.71)*.36
    const f=1+wrinkle*grain
    vertex([x+px*a*f,y,z+pz*b*f],(a*px-b*pz)/470,y/470,col,
     (j===0?.34:j===1?.71:1)*(.93+.07*pz+.055*grain))
   }
   for(let i=0;i<N;i++){
    const next=(i+1)%N
    if(last>=0)dst.ix.push(last+i,last+next,base+i,last+next,base+next,base+i)
   }
   if(j===0||j===rows.length-1){
    const center=vertex([x,y,z],0,(y+b)/470,col,j===0?.35:.98)
    for(let i=0;i<N;i++){
     const a=base+i,b=base+(i+1)%N
     if(j===0)dst.ix.push(center,b,a)
     else dst.ix.push(center,a,b)
    }
   }
   last=base
  }
 }
 // Webbing is swept along a spline with its broad face oriented by the
 // mounting panel. This gives slack straps a real thin edge and return.
 function strip(path:Point[],width:number,depth:number,tint:number,axis:Point=[0,0,1],round=false){
  // For a side-on path keep the webbing width across the X axis, even as
  // it rolls over a lid. A frame constrained to +Z would twist there.
  const across=!round&&axis[0]===1
  const spline=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
  const n=(path.length-1)*(lite?2:4),sides=round?(lite?5:7):4
  const facing=new T.Vector3(...axis),a=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3()
  let prev=-1
  for(let i=0;i<=n;i++){
   const center=spline.getPoint(i/n),t=spline.getTangent(i/n),base=dst.pos.length/3
   a.crossVectors(t,facing).normalize();b.crossVectors(a,t).normalize()
   for(let j=0;j<sides;j++){
    const theta=j*2*Math.PI/sides
    const dx=round?Math.sin(theta):j===0||j===3?-1:1
    const dz=round?Math.cos(theta):j<2?1:-1
    p.copy(center).addScaledVector(a,(across?depth:width)*.5*dx).addScaledVector(b,(across?width:depth)*.5*dz)
    vertex([p.x,p.y,p.z],j/sides*.06,i/n*.68,tint,dz>0?1:.72)
    const k=(j+1)%sides
    if(prev>=0)dst.ix.push(prev+j,prev+k,base+j,prev+k,base+k,base+j)
   }
   prev=base
  }
 }
 function cord(path:Point[],diameter:number,tint:number,axis:Point=[0,0,1]){
  strip(path,diameter,diameter,tint,axis,true)
 }
 const unit=new T.BoxGeometry()
 function block(x:number,y:number,z:number,w:number,h:number,d:number,tint:number,angle=0,hard=false){
  dst=hard?hardware:fabric
  const {position,uv}=unit.attributes,base=dst.pos.length/3
  rot.set(0,0,angle)
  for(let i=0;i<position.count;i++){
   v.set(position.getX(i)*w,position.getY(i)*h,position.getZ(i)*d).applyEuler(rot)
   vertex([x+v.x,y+v.y,z+v.z],uv.getX(i)*w/470,uv.getY(i)*h/470,tint)
  }
  for(const i of unit.index!.array)dst.ix.push(base+i)
  dst=fabric
 }
 function slider(x:number,y:number,z:number,lean:number){
  block(x,y,z,11,8,7,nickel,0,true)
  const w=Math.sin(lean),h=Math.cos(lean)
  for(const s of [-1,1])block(x+w*12+s*3.6*h,y-h*12+s*3.6*w,z+4,2.1,22,2.5,gunmetal,lean,true)
  block(x+w*22,y-h*22,z+4,9,4,3,nickel,lean,true)
  block(x+w*28,y-h*28,z+6,6,14,3,black,lean)
 }
 function buckle(x:number,y:number,z:number,w:number){
  for(const s of [-1,1]){
   block(x+s*w/2,y,z,4,24,7,gunmetal,0,true)
   block(x,y+s*10,z,w,4,7,gunmetal,0,true)
  }
  block(x,y,z+1,w,5,7,nickel,0,true)
 }
 // Pack. The lower gusset sits on the floor, the crown rolls back and
 // the straps loop around the back rather than piercing the front pocket.
 skin([
  [-216,105,73,0,2,black],[-211,123,88,0,3,black],[-186,132,95,0,3,web],
  [-156,134,96,0,3,black],[-151,133,96,0,4,edge],[-145,131,95,0,4,graphite],
  [-84,132,98,1,1,graphite],[3,129,96,2,-1,graphite],[81,126,91,2,-4,graphite],
  [126,120,87,1,-7,graphite],[165,105,78,-1,-10,graphite],
  [195,78,59,-3,-12,graphite],[208,53,43,-5,-12,graphite],[211,37,33,-5,-12,graphite]
 ],.55,.026)
 for(const s of [-1,1]){
  // Outer fabric sleeves, elastic cuffs, shoulder pads and adjusters.
  const x=s*127
  skin([
   [-179,8,35,x,0,black],[-159,18,53,x,0,black],[-111,22,54,x,-3,web],
   [-46,18,52,x,-3,web],[-37,20,53,x,-4,edge],[-31,18,52,x,-4,black]
  ],.65,.035)
  strip([[s*52,174,-61],[s*76,135,-110],[s*94,45,-155],[s*103,-58,-151],[s*110,-111,-131]],49,15,web,[1,0,0])
  strip([[s*109,-92,-129],[s*118,-147,-114],[s*118,-164,-59]],21,4,black,[1,0,0])
  strip([[s*108,-96,-138],[s*132,-191,-166],[s*153,-212,-101],[s*176,-214,-50]],16,3,web,[1,0,0])
  // Dark seams curve under the slouch of the upper panel.
  cord([[s*112,-102,83],[s*115,0,72],[s*109,83,73],[s*88,143,66],[s*51,179,59],[0,184,55]],3.4,edge)
 }
 const crown:Point[]=[[-133,-19,20],[-126,97,18],[-111,148,15],[-78,193,10],[-5,211,8],[69,196,10],[109,150,15],[128,91,19],[132,-21,20]]
 cord(crown,10,black)
 cord(crown.map(([x,y,z])=>[x,y,z+4.4]),2.7,0x646369)
 slider(66,196,13,.4);slider(78,188,14,.62)
 strip([[-65,194,-19],[-52,235,-24],[-32,247,-24],[33,245,-25],[54,234,-24],[63,192,-18]],10,23,black)
 strip([[-40,244,-24],[-6,247,-24],[35,244,-25]],14,26,web)
 skin([
  [-181,78,18,0,86,black],[-173,97,29,0,94,web],[-146,106,35,0,99,graphite],
  [-91,111,36,0,105,0x30313a],[-41,109,33,1,104,0x30313a],
  [-21,106,34,1,103,black],[-14,103,32,1,102,edge],
  [5,99,29,0,95,web],[21,83,19,1,85,web]
 ],.49,.022)
 const flap:Point[]=[[-104,-42,123],[-92,-21,132],[-51,-14,136],[2,-17,137],[73,-15,135],[101,-31,125]]
 cord(flap,8,black)
 cord(flap.map(([x,y,z])=>[x,y,z+3.7]),2.1,0x8c867d)
 slider(-61,-14,140,-.29)
 // Blank hide tab, edge seam and tacks.
 block(4,-66,142,53,24,3,0x825c40,-.036)
 for(const s of [-1,1]){
  block(4,-66+9*s,143.7,48,.85,.7,0xc39c6e,-.036)
  block(4+s*22,-66-s*.74,144,2.5,2.5,1.3,0xb0926b,0,true)
 }
 if(!lite){
  for(const s of [-1,1]){
   cord([[s*77,-167,120],[s*101,-138,125],[s*107,-81,125],[s*103,-42,124]],2.5,0x47474e)
   for(let j=0;j<6;j++)cord([[s*145,-45-j*20,-8],[s*148,-54-j*20,2],[s*145,-65-j*20,8]],1.3,0x353639,[1,0,0])
  }
 }
 finish(backpack)

 // Lower instrument case. Recess the scarlet zipper between two fabric
 // welts. All stacked bodies share the exact same support plane at +127.
 const base=-138,deck=127
 skin([
  [base,542,172,0,0,black],[-131,577,193,0,0,black],[-114,588,201,0,0,black],
  [-65,591,203,0,0,web],[-11,590,202,0,0,web],[-2,589,207,0,0,black],
  [0,589,206,0,0,emerald],[13,590,206,0,0,emerald],[15,591,208,0,0,black],
  [21,589,204,0,0,web],[79,586,201,0,0,web],[111,580,194,0,0,black],
  [123,565,185,0,0,web],[deck,531,166,0,0,web]
 ],.31,.016)
 for(const s of [-1,1]){
  const x=s*149
  strip([[x,-127,191],[x,-85,205],[x,-8,212],[x,44,208],[x,107,199],[x,126,169],[x,127,87]],39,5,black,[1,0,0])
  buckle(x,-39,211,42)
  for(const d of [-1,1])cord([[x+16*d,-100,205],[x+16*d,-47,210],[x+16*d,12,214],[x+16*d,93,207]],1.65,0x515155)
  strip([[s*531,-123,173],[s*543,-96,175],[s*545,-38,179],[s*548,17,178],[s*546,91,175],[s*521,122,169]],39,6,black)
 }
 strip([[-148,25,209],[-106,-22,235],[-49,-47,241],[49,-46,241],[112,-23,234],[148,25,209]],25,7,black)
 strip([[-62,-44,241],[0,-50,243],[64,-43,241]],34,15,web)
 slider(35,7,210,-.32);slider(49,7,210,.16)
 // Forest-green padded roll and its carrying tapes. Back edge stays clear
 // of the skirting board. The loose top handle rests against the front.
 skin([
  [deck,300,105,-98,-34,black],[135,332,125,-98,-33,black],
  [150,340,131,-98,-33,green],[187,344,133,-98,-33,green],
  [229,336,129,-98,-35,green],[239,330,127,-98,-35,black],
  [244,327,124,-98,-35,0x4d7862],[251,320,119,-98,-35,green],
  [259,292,102,-98,-35,green]
 ],.38,.02)
 for(const x of [-347,151]){
  strip([[x,130,76],[x,157,99],[x,217,99],[x,249,88],[x,260,55],[x,261,-121],[x,239,-161],[x,148,-158]],34,5,black,[1,0,0])
  buckle(x,172,104,35)
 }
 strip([[-191,213,101],[-164,186,122],[-103,176,129],[-44,181,125],[-6,213,101]],18,7,web)
 slider(-221,240,93,-.33)
 // Small black zip pouch on the remaining exposed end of the lower bag.
 skin([
  [deck,114,92,398,-36,black],[141,137,111,398,-36,web],[184,142,115,398,-36,graphite],
  [221,139,112,398,-37,black],[227,139,113,398,-37,edge],
  [234,138,111,398,-37,black],[268,134,106,398,-37,graphite],[280,118,92,398,-37,graphite]
 ],.35,.025)
 slider(358,224,79,.17)
 strip([[331,264,-15],[349,285,-8],[408,291,-11],[452,269,-16]],14,17,black)
 // A narrow soft case leans back against the stack rather than cutting
 // through it. Its heel is still on the oak floor, just shy of the rug.
 skin([
  [base,98,51,485,307,black],[-127,123,66,485,305,black],
  [-86,128,69,485,303,web],[2,123,66,482,287,web],
  [52,122,66,477,285,black],[60,122,65,476,284,edge],
  [66,121,66,476,283,web],[121,116,63,469,272,web],
  [172,113,60,461,258,web],[197,91,45,457,256,black]
 ],.41,.03)
 strip([[416,183,247],[416,216,239],[456,226,237],[496,210,239],[500,174,248]],12,19,black)
 strip([[450,157,316],[454,87,344],[468,-23,360],[480,-111,375]],23,4,black)
 buckle(460,34,358,25)
 slider(512,57,351,.1)
 finish(cases)
 unit.dispose()
}
