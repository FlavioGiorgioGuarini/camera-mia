import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {flex} from './fittings.ts'

// Radius, height and finish of each ring in the turned parts, in millimetres.
type Ring=[number,number,number]
function turn(rows:Ring[],sides:number){
 const geo=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r*.001,y*.001)),sides)
 const palette=rows.map(([, ,hex])=>new T.Color(hex))
 const colors=new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3)
 for(let i=0;i<colors.count;i++){
  const c=palette[i%rows.length]
  colors.setXYZ(i,c.r,c.g,c.b)
 }
 geo.setAttribute('color',colors)
 return geo
}

function spill(){
 const size=48,pixels=new Uint8Array(size*size*4).fill(255)
 for(let i=0;i<size*size;i++){
  const u=(i%size+.5)*2/size-1,v=(Math.floor(i/size)+.5)*2/size-1
  pixels[i*4+3]=255*Math.max(0,1-u*u-v*v)**4
 }
 const tex=new T.DataTexture(pixels,size,size)
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 const m=new T.SpriteMaterial({map:tex,color:0xff6a13,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})
 const glow=new T.Sprite(m)
 // Three shares a quad between every Sprite. DOMAIN disposes its own
 // sprites on exit, even if the studio's GL context was just replaced.
 glow.geometry=glow.geometry.clone()
 glow.name='Amber penumbra'
 glow.layers.set(1)
 glow.scale.set(.074,.074,1)
 glow.position.y=.0116
 return glow
}

export function practicalHead(parent:T.Group,lite:boolean){
 const head=new T.Group()
 head.name='Amber uplight'
 head.position.set(0,.01,.14)
 parent.add(head)
 const sheath=new T.MeshStandardMaterial({color:0x2d2929,metalness:.66,roughness:.36})
 const stem=flex(parent,sheath,.0032,lite,[
  [parent,.016,-.099,.129],[parent,.022,-.054,.139],[parent,.011,-.027,.144],
  [head,0,-.019,0],[head,0,-.010,0]
 ])
 stem.wire.name='Flexible lamp neck'
 // Keep the ribbing attached to the animated rings of the tube.
 const geometry=stem.wire.geometry
 const axis=new Float32Array(geometry.getAttribute('position').count)
 const sidesPerRing=lite?5:9
 for(let i=0;i<axis.length;i++)axis[i]=Math.floor(i/sidesPerRing)/(axis.length/sidesPerRing-1)
 geometry.setAttribute('axial',new T.BufferAttribute(axis,1))
 sheath.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float axial; varying float turn;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nturn=axial;')
  shader.fragmentShader='varying float turn;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   float turns=turn*71.;
   float grooves=cos(turns*6.2831853)*(1.-smoothstep(.2,.52,fwidth(turns)));
   roughnessFactor-=.09*grooves;
   diffuseColor.rgb*=1.+.66*grooves;
  `)
 }
 const black=0x17171a,edge=0x383538,bronze=0xb4804b,inner=0x100e0e
 const rings:Ring[]=[
  [0,-13.6,inner],[4.3,-13.6,black],[4.8,-13.1,edge],[4.8,-10.7,black],
  [5.1,-10.5,bronze],[5.1,-9.6,bronze],[5.8,-9.4,black],[9,-8,black],[12.5,-4.7,edge]
 ]
 for(let i=0;i<(lite?2:4);i++){
  const y=-4.5+i*(lite?3.6:1.8)
  rings.push([12.7,y,black],[13.6,y+.23,edge],[13.6,y+.85,black],[12.7,y+1.1,inner])
 }
 // Keep the bevel below the shelf throughout the swing. The recessed
 // glass fits inside the rolled lip, with a thin strip of light at its edge.
 rings.push([13.5,3.2,black],[13.8,3.5,edge],[13.8,5.25,black],[13.75,5.4,bronze],
  [13.75,6.1,bronze],[13.3,6.22,inner],[13.3,7.42,inner],[13.8,7.6,black],
  [13.8,9.3,black],[13.54,10,edge],[13.1,10.4,bronze],[11.68,10.4,bronze],
  [11.36,10.1,black],[11.36,8.35,inner],[10.92,8,bronze],[9,7.4,bronze],[0,7.4,inner])
 const sides=lite?18:36
 const barrel=new T.Mesh(turn(rings,sides),new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.58}))
 barrel.name='Finned bronze bezel'
 const emitter=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const lens=turn([[11.4,8.64,0xff5810],[10.9,8.72,0xffb647],[10.4,8.74,0xff8723],
  [9,9.04,0xffb355],[6.5,9.52,0xffcc79],[4,9.89,0xffe6aa],[0,10.1,0xfff1d2]],sides)
 const band=turn([[13.35,6.18,0xed4511],[13.88,6.35,0xff8622],[13.88,7.32,0xffae34],[13.31,7.49,0xf36007]],sides)
 const glass=new T.Mesh(mergeGeometries([lens,band]),emitter)
 lens.dispose();band.dispose()
 glass.name='Amber lens'
 const halo=spill()
 head.add(barrel,glass,halo)
 let angle=NaN
 function update(warm:number,lean:number){
  const t=T.MathUtils.clamp(warm,0,1),tilt=-T.MathUtils.degToRad(25)*T.MathUtils.clamp(lean,-1,1)
  if(angle!==tilt){
   angle=tilt
   head.rotation.set(-.64,0,angle,'ZXY')
   stem.update()
  }
  emitter.color.setRGB(.026+2.6*t,.026+1.27*t,.036+.77*t)
  halo.visible=t>.001
  halo.material.opacity=t*.58
 }
 update(1,0)
 return update
}
