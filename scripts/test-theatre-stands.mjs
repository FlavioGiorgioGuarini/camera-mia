import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'
import {batonLength} from '../src/lib/crossing/theatre-conductor.ts'

const v=()=>new T.Vector3(),m=new T.Matrix4(),ray=new T.Raycaster(),p=v()
function at(o,i){
 o.getMatrixAt(i,m)
 return v().setFromMatrixPosition(m)
}
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const get=name=>scene.getObjectByName(name)
 const stage=get('Orchestra · D A E F'),desks=get('Leggii')
 render(4.17,'concert',4.17,true)
 scene.updateMatrixWorld(true)
 assert.equal(desks.count,23)
 const g=desks.geometry,{position,uv}=g.attributes
 const triangles=g.index.count/3
 assert(triangles<=(high?752:152))
 const mat=desks.material,texture=mat.map
 assert(texture.generateMipmaps&&texture.format===T.RedFormat)
 const shader={...T.ShaderLib.standard}
 mat.onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('texture2D(map,vMapUv).r'))
 const {width:w,height:h,data}=texture.image
 assert(data.byteLength<=(high?196608:49152))
 // Count the five long lines in each system. Require actual notes
 // between the lines, not merely a grid or a uniformly dark atlas.
 let staves=0
 for(const page of [0,1])for(let row=0;row<5;row++){
  let long=0,inside=false,notes=0
  for(let y=Math.floor(h*(10+36*row)/192);y<h*(30+36*row)/192;y++){
   let ink=0
   for(let x=w*page/2;x<w*(page+1)/2;x++)ink+=data[(h-y-1)*w+x]<190
   const rule=ink>w*.36
   if(rule&&!inside)long++
   if(!rule)notes+=ink
   inside=rule
  }
  assert.equal(long,5)
  assert(notes>60)
  staves++
 }

 // Recover each player's centre from its two actual leg transforms.
 const centres=[]
 for(const pair of get('Interpreti').children.filter(o=>o.name==='Pantaloni e scarpe')){
  for(let i=0;i<pair.count;i+=2)centres.push(at(pair,i).lerp(at(pair,i+1),.5))
 }
 let error=0
 for(let i=0;i<desks.count;i++){
  const centre=at(desks,i),normal=v().set(0,0,-1).transformDirection(m)
  const seat=centres.filter(c=>Math.abs(c.distanceTo(centre)-(i?Math.hypot(.349,.626):.313))<.0001)
  assert.equal(seat.length,1)
  error=Math.max(error,seat[0].clone().sub(centre).angleTo(normal)*180/Math.PI)
 }
 assert(error<.001)

 // Follow one section through the post, the brass hinge and the tray.
 // The hinge must extend into the wood without piercing the paper.
 const section=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
 ray.set(v().set(0,.845,.1),v().set(0,0,-1))
 const slice=ray.intersectObject(section,false)
 const cuts=c=>slice.filter(hit=>new T.Color().fromBufferAttribute(g.attributes.color,hit.face.a).getHex()===c)
  .map(hit=>hit.point.z)
 const hinge=cuts(0xc8994b),stem=cuts(0x35323a),tray=cuts(0x171418)
 assert(hinge[0]>stem[0]&&hinge[1]<stem[1])
 assert(hinge[1]<tray[0]&&hinge[1]>tray[1])
 const local=new T.Mesh(g,mat),down=v().set(0,-1,0)
 let lip=0,worst=0
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i)
  if(uv.getY(i)>.001||p.y<.7599||p.y>.7601||Math.abs(p.x)>.19)continue
  ray.set(p.clone().addScaledVector(down,.001),down.clone().negate())
  const underside=ray.intersectObject(local,false)[0]
  assert(underside&&underside.distance<.0011)
  ray.set(p.clone().addScaledVector(down,-.002),down)
  // The shelves are wider than the page. Probe their bare surface
  // immediately in front of every sample along the curved book block.
  ray.ray.origin.z=-.101
  const support=ray.intersectObject(local,false)[0]
  worst=Math.max(worst,Math.abs(support.point.y-p.y))
  lip++
 }
 assert(lip>=14&&worst<.00001)
 const snapshot=desks.instanceMatrix.array.slice()
 const camera=new T.PerspectiveCamera(68,1200/762,.04,350)
 theatreCamera({camera,reduced},'concert',4.17)
 camera.updateMatrixWorld()
 desks.getMatrixAt(0,m)
 let visible=0
 if(!reduced)for(const x of [-.14,-.095,-.046,.046,.095,.14])for(const y of [.812,.86,.906,.952,.997]){
  p.set(x,y,((y-.9)*Math.sin(.37)-.018)/Math.cos(.37)).applyMatrix4(m)
  ray.set(camera.position,p.sub(camera.position).normalize())
  const hit=ray.intersectObject(stage,true)[0]
  if(hit?.object===desks&&hit.instanceId===0&&hit.uv.y>0&&hit.uv.y<1)visible++
 }
 if(!reduced)assert.equal(visible,30)

 // Neither end of the baton may hover over the lip in the empty house.
 render(0,'tour',0,false)
 scene.updateMatrixWorld(true)
 const sticks=get('Bacchette'),axis=new T.Matrix4(),ends=[1,1]
 sticks.getMatrixAt(0,axis)
 axis.premultiply(m.invert())
 assert(Math.abs(v().setFromMatrixScale(axis).y-batonLength)<1e-6)
 const vertices=sticks.geometry.attributes.position
 for(let i=0;i<vertices.count;i++){
  p.fromBufferAttribute(vertices,i).applyMatrix4(axis)
  assert(p.z>-.123&&p.z<-.079&&Math.abs(p.x)<.207)
  const end=p.x<0?0:1
  ends[end]=Math.min(ends[end],p.y-.76)
 }
 assert(ends.every(a=>Math.abs(a)<.00001))
 assert.deepEqual(desks.instanceMatrix.array,snapshot)
 assert.equal(desks.count,23)
 if(!reduced)console.log({high,triangles,staves,error,lip,worst,visible,ends})
}
