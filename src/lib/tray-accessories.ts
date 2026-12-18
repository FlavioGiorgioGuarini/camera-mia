import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// The three origins lie on the tray face. Dimensions below each are in mm.
export function trayAccessories(keyTray:T.Group,lite:boolean){
 const plastic=new T.MeshStandardMaterial({vertexColors:true,roughness:.5})
 const rubber=new T.MeshStandardMaterial({vertexColors:true,roughness:.89})
 const paper=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
 function place(name:string,x:number,z:number,yaw:number){
  const g=new T.Group()
  g.name=name;g.scale.setScalar(.001);g.position.set(x,-.015,z);g.rotation.y=yaw
  keyTray.add(g);return g
 }
 // The studio batches these by finish on the movable shelf.
 function part(g:T.Group,material:T.Material,color:number,geometry:T.BufferGeometry,x:number,y:number,z:number){
  const rgb=new T.Color(color),n=geometry.getAttribute('position').count
  const tint=new T.BufferAttribute(new Float32Array(3*n),3)
  for(let i=0;i<n;i++)tint.setXYZ(i,rgb.r,rgb.g,rgb.b)
  geometry.setAttribute('color',tint)
  const obj=new T.Mesh(geometry,material)
  obj.position.set(x,y,z);g.add(obj);return obj
 }
 function block(g:T.Group,mat:T.Material,col:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  const geo=r?new RoundedBoxGeometry(w,h,d,lite?1:2,r):new T.BoxGeometry(w,h,d)
  return part(g,mat,col,geo,x,y,z)
 }
 function mark(g:T.Group,col:number,x:number,y:number,z:number,r:number,w:number,start=0,arc=2*Math.PI){
  const geo=new T.RingGeometry(r-w,r,lite?16:32,1,start,arc).rotateX(-Math.PI/2)
  part(g,paper,col,geo,x,y,z)
 }
 const remote=place('Light remote',-.547,.036,-.23)
 block(remote,plastic,0x1e2025,0,3,0,43,6,91,2.9)
 block(remote,rubber,0x09090d,0,6.35,0,41,.7,89,.3)
 block(remote,plastic,0x27282b,0,9.1,0,43,4.8,91,2.36)
 block(remote,rubber,0x101116,0,11.75,0,37,.5,83,.22)
 block(remote,plastic,0x0c1213,0,7,-45.5,13,3,1,.48)
 remote.userData.id='lamp'
 const power=new T.Group()
 power.name='Light switch';remote.add(power)
 const ivory=0xe6e5db,ink=0x141818
 const colors=[0x32dc90,0x494e51,0x494e51,0x398f6f,0x447abe,0x6d64ad,0x60b5a8,0x66a4d8,0x9377bd,0x8dbf93,0x91cfde,0xc0aacd,ivory,0x919ca5,0x4d565a]
 for(let i=0;i<colors.length;i++){
  const x=(i%3-1)*12,z=Math.floor(i/3)*16-32
  const key=new T.CylinderGeometry(3.82,4.5,1.8,lite?10:20)
  const parent=i?remote:power
  part(parent,rubber,colors[i],key,x,12.9,z)
  if(i===0)mark(power,ink,x,13.83,z,2.38,.64,2.06,5.3)
  if(i<3){
   if(i>0)block(remote,paper,ivory,x,13.85,z,4.5,.1,.69)
   if(i===0||i===2)block(parent,paper,i?ivory:ink,x,13.85,z-(i?0:1.55),.69,.1,i?4.5:2.6)
  }
 }

 const cartons:T.Group[]=[]
 // Two folded sleeves with recessed drawer faces, shown from the open edge.
 for(const white of [false,true]){
  const pack=white?place('Ivory sleeve',.593,.048,.017):place('Green sleeve',.499,.079,-.17)
  cartons.push(pack)
  const coat=white?0xe5e2d9:0x326450,trim=white?0x38594b:0xe9e5d6
  const h=white?26:21
  block(pack,paper,0xe3ded0,0,.4,0,76,.8,130)
  block(pack,paper,coat,0,h-.4,0,76,.8,130)
  for(const s of [-1,1])block(pack,paper,coat,37.6*s,h/2,0,.8,h-1.6,130)
  block(pack,paper,0x88867d,0,h/2,0,74.4,h-1.6,126)
  const flap=new T.Shape()
  flap.moveTo(-36.8,1.15);flap.lineTo(36.8,1.15);flap.lineTo(36.8,h-1.1)
  flap.lineTo(8,h-1.1);flap.absarc(0,h-1.1,8,0,-Math.PI,true)
  flap.lineTo(-36.8,h-1.1);flap.closePath()
  part(pack,paper,0xf5f2e8,new T.ExtrudeGeometry(flap,{depth:.53,bevelEnabled:false,curveSegments:lite?6:12}),0,0,63)
  // Printed curved lines, two registration stripes and an end flap fold.
  for(let j=0;j<5;j++)mark(pack,trim,0,h+.04,-12,12+j*4,1.45,.23*j,Math.PI*1.52)
  for(const z of [38,42])block(pack,paper,trim,0,h+.03,z,53,.06,z===38?1:2.4)
  block(pack,paper,white?0xb7b6ac:0x1a4636,0,h+.03,-59,74,.06,.75)
 }
 return {remote,power,cartons}
}

// Exact solution of a critically damped carriage. Maintain velocity on
// reversal, including when a touch closes the shelf during its first move.
export function drawerMotion(){
 let position=.16,speed=0
 return function move(open:boolean,dt:number,reduced:boolean){
  const destination=open?.45:.16
  if(reduced){position=destination;speed=0;return position}
  const rate=13,delta=position-destination,k=speed+rate*delta
  const decay=Math.exp(-rate*dt)
  speed=(speed-rate*k*dt)*decay
  position=destination+(delta+k*dt)*decay
  if(Math.abs(position-destination)<.00001&&Math.abs(speed)<.0001){
   position=destination;speed=0
  }
  return position
 }
}

// A soft contact band follows the actual carton edges as the drawer moves.
// One translucent atlas keeps those edges grounded even without shadow maps.
export function trayShade(tray:T.Group,remote:T.Group,cartons:T.Group[],lite:boolean){
 const plate=document.createElement('canvas'),pixels=lite?1024:2048
 plate.width=pixels;plate.height=pixels/4
 const ctx=plate.getContext('2d')!
 ctx.translate(pixels/2,pixels/8);ctx.scale(pixels/1.30,pixels/1.30)
 function footprint(x:number,z:number,yaw:number,w:number,h:number,r:number,spread:number){
  ctx.save();ctx.translate(x,z);ctx.rotate(-yaw)
  for(let i=12;i>=0;i--){
   const margin=spread*i/12
   ctx.fillStyle='rgba(0,0,0,'+(.008+.20*(1-i/12)**2)+')'
   ctx.beginPath()
   ctx.roundRect(-w/2-margin,-h/2-margin,w+2*margin,h+2*margin,r+margin)
   ctx.fill()
  }
  ctx.restore()
 }
 for(const pack of cartons)footprint(pack.position.x,pack.position.z,pack.rotation.y,.076,.13,.001,.019)
 footprint(remote.position.x,remote.position.z,remote.rotation.y,.043,.091,.005,.014)
 footprint(0,0,0,.385,.145,.008,.024)
 const map=new T.CanvasTexture(plate)
 map.anisotropy=4
 const shade=new T.Mesh(new T.PlaneGeometry(1.30,.325),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 shade.position.y=-.0148;shade.rotation.x=-Math.PI*.5;shade.layers.set(1)
 shade.renderOrder=-2;shade.raycast=()=>{};tray.add(shade)
}
