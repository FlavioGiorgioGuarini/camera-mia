import * as T from 'three'

// Sections in millimetres, proceeding outwards from the selected face.
// A circular section has only a radius. The other sections give the width,
// length and corner radius independently of the depth of the moulding.
type Section=[height:number,radius:number]|[height:number,width:number,length:number,corner:number]
type Face='front'|'back'|'left'|'right'|'foot'

function mould(parent:T.Group,material:T.Material,lite:boolean){
 const position:number[]=[],uv:number[]=[],color:number[]=[],index:number[]=[]
 const paint=new T.Color()
 function form(face:Face,tint:number,x:number,z:number,sections:Section[],steps=lite?4:8,cap=true){
  paint.setHex(tint)
  const circle=sections[0].length===2
  const n=4*(circle?steps:steps+1)
  const vertex=(u:number,v:number,h:number,U:number,V:number)=>{
   let a=x,b=h,c=z
   switch(face){
    case 'front':a+=u;c-=v;break
    case 'back':a-=u;b=-h;c-=v;break
    case 'left':a=-h;b=x+v;c+=u;break
    case 'right':a=h;b=x+v;c-=u;break
    case 'foot':a+=u;b=z+v;c=h;break
   }
   position.push(a*.001,b*.001,c*.001);uv.push(U,V);color.push(paint.r,paint.g,paint.b)
  }
  let row=0
  for(let k=0;k<sections.length;k++){
   const section=sections[k],h=section[0]
   const [w,d,r]=section.length===2?[section[1]*2,section[1]*2,section[1]]:[section[1],section[2],section[3]]
   row=position.length/3
   for(let i=0;i<n;i++){
    const quadrant=Math.floor(4*i/n)
    const a=circle?2*Math.PI*i/n:(quadrant+(i%(steps+1))/steps)*Math.PI*.5
    const u=(quadrant===0||quadrant===3?1:-1)*(w*.5-r)+r*Math.cos(a)
    const v=(quadrant<2?1:-1)*(d*.5-r)+r*Math.sin(a)
    vertex(u,v,h,u/w+.5,v/d+.5)
    const j=row+i,next=row+(i+1)%n
    if(k)index.push(j-n,next-n,j,next-n,next,j)
   }
  }
  if(cap){
   const centre=position.length/3
   vertex(0,0,sections[sections.length-1][0],.5,.5)
   for(let i=0;i<n;i++)index.push(centre,row+i,row+(i+1)%n)
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(material.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(index);g.computeVertexNormals()
  const mesh=new T.Mesh(g,material);parent.add(mesh)
  return mesh
 }
 return {form,finish}
}

export function handset(parent:T.Group,lite:boolean,screen:T.Material):T.Mesh{
 const finish=(roughness:number,metalness:number)=>mould(parent,new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}),lite)
 const rubber=finish(.75,.025),metal=finish(.26,.64),glass=finish(.15,.16)
 const inset=mould(parent,new T.MeshBasicMaterial({vertexColors:true}),lite)
 const dark=0x080910,seal=0x171820,silver=0x8e94a0,gunmetal=0x5c606d
 // Hollow raised lip. Keeping the corner radius independent of wall thickness
 // avoids the square corners of a box whose fillets are limited by its height.
 const steps=lite?5:10
 rubber.form('front',0x1d1e24,0,0,[
  [-6.2,74,157,11.3],[-5.98,76.4,159.4,12.4],[-5.42,77.9,160.9,13.2],
  [-4.3,79,162,13.7],[5.53,79,162,13.7],[6.36,78.4,161.4,13.4],
  [6.64,77.68,160.68,13.05],[6.64,76.2,159.2,12.3],[6.34,75.2,158.2,11.92],
  [5.45,75,158,11.84]
 ],steps,false)
 rubber.form('back',0x1d1e24,0,0,[[6.2,74,157,11.3]],steps)
 glass.form('front',dark,0,0,[[5.76,75.18,158.18,11.9]],steps)
 const display=mould(parent,screen,lite)
 display.form('front',0xffffff,0,0,[[0,72.4,156.8,11.1]],steps)
 const plane=display.finish()
 plane.name='Display';plane.position.y=.006

 // The sensor cutout and receiver can be seen with the display off.
 glass.form('front',dark,0,-70.5,[[5.87,23.5,6.42,3.2],[6.22,23.1,6.1,3.04]])
 inset.form('front',0x05060a,0,-70.5,[[6.3,22.94,5.96,2.96]])
 glass.form('front',0x273342,7.99,-70.5,[[6.4,1.98]])
 inset.form('front',0x0c1421,7.99,-70.5,[[6.48,1.41]])
 inset.form('front',0x668292,8.52,-71.07,[[6.54,.34]],3)
 inset.form('front',dark,0,-79.96,[[6.73,12.6,.64,.31]],2)

 // Overmoulded controls, flush action inset and a shadowed edge around each key.
 function key(side:'left'|'right',z:number,length:number){
  inset.form(side,dark,0,z,[[39.61,length+1.2,4.52,1.97]],3)
  rubber.form(side,0x444651,0,z,[[39.4,length,3.84,1.75],[40.35,length-.35,3.41,1.59],[40.54,length-1,2.94,1.43]],3)
 }
 key('left',-42,8);key('left',-24,13.7);key('left',-7.5,13.7);key('right',-20.5,19)
 metal.form('right',gunmetal,0,39.2,[[39.64,18.3,5.31,2.55]],3)
 glass.form('right',seal,0,39.2,[[39.82,17.1,4.53,2.21]],3)
 // Bottom connector, inner tongue and two banks of microphone/speaker holes.
 metal.form('foot',gunmetal,0,0,[[81.12,12,5.13,2.5]],3)
 inset.form('foot',dark,0,0,[[81.24,10.81,4.18,2.01]],3)
 metal.form('foot',silver,0,0,[[81.34,7.04,.84,.41]],2)
 for(const side of [-1,1])for(let i=0;i<(side<0?4:6);i++){
  const x=side*(11.7+i*2.35)
  if(!lite)metal.form('foot',gunmetal,x,0,[[81.12,.91]],3)
  inset.form('foot',dark,x,0,[[81.24,.72]],3)
 }

 // Recessed rear deck. The rubber collar stands proud of every optical surface.
 rubber.form('back',0x24252b,0,-56.6,[
  [6.07,72,42.4,10.7],[7.06,71.5,41.9,10.45],[9.99,70.1,40.5,9.75],
  [10.8,68.6,39,9],[10.8,66.8,37.2,8.1],[10.24,66.02,36.42,7.71],[8.02,65.72,36.12,7.56]
 ],steps,false)
 metal.form('back',0x4c505a,0,-56.6,[[8.26,65.88,36.28,7.64]],steps)
 for(const [x,z,r] of [[20.18,-65.36,8.26],[20.18,-47.84,8.26],[4.32,-56.6,8.47]]){
  const n=lite?4:9
  metal.form('back',silver,x,z,[[8.18,r],[9.85,r],[10.24,r-.41],[10.24,r-1],[9.81,r-1.28]],n,false)
  glass.form('back',dark,x,z,[[9.97,r-1.18]],n)
  metal.form('back',0x535e6e,x,z,[[10.08,r*.58]],n)
  glass.form('back',0x131936,x,z,[[10.17,r*.51],[10.29,r*.43],[10.35,r*.23]],n)
  inset.form('back',0x070b15,x,z,[[10.44,r*.24]],n)
  inset.form('back',0xa2c8ea,x+1.38,z-1.41,[[10.53,.61]],3)
  if(!lite)inset.form('back',0x735bba,x-1.57,z+1.45,[[10.53,.39]],3)
 }
 metal.form('back',silver,-22.9,-66,[[8.52,4.12]])
 inset.form('back',0xe8d8ba,-22.9,-66,[[8.64,3.48]])
 if(!lite)for(const d of [-1,1])inset.form('back',0xfff0cc,-22.9+d*1.35,-66,[[8.75,1.17]],3)
 glass.form('back',dark,-22.9,-47,[[8.53,4.5]])
 glass.form('back',0x2d3450,-22.9,-47,[[8.64,2.33]])
 inset.form('back',dark,-25.1,-56.35,[[8.5,.89]],3)
 rubber.finish();metal.finish();glass.finish();inset.finish()
 return plane
}
