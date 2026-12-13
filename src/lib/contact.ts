import * as T from 'three'

// Soft indirect shadows for the light renderer too. The footprints are
// painted only once, in the coordinates of the receiving surface.
type Patch=[number,number,number,number,number,number?]
export function contact(parent:T.Object3D,x:number,y:number,z:number,width:number,depth:number,marks:Patch[],size=256){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const c=canvas.getContext('2d')!
 c.translate(size/2,size/2);c.scale(size/width,size/depth)
 for(const [u,v,w,d,p,spin=0] of marks){
  c.save();c.translate(u,v);c.rotate(spin);c.scale(w,d)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(0,0,0,'+p+')')
  g.addColorStop(.52,'rgba(0,0,0,'+p*.7+')')
  g.addColorStop(1,'rgba(0,0,0,0)')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0x100e19})
 const shade=new T.Mesh(new T.PlaneGeometry(width,depth),mat)
 shade.position.set(x,y+.0008,z);shade.rotation.x=-Math.PI*.5;shade.layers.set(1)
 shade.renderOrder=-2;shade.raycast=()=>{}
 parent.add(shade)
}
