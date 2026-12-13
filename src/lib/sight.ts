import * as T from 'three'

// A ray can hit a mesh that the renderer dropped with its invisible parent.
// Test the actual submaterial, including the slot reported for a grouped face.
function rendered(node:T.Object3D){
 for(let p:T.Object3D|null=node;p;p=p.parent)if(!p.visible)return false
 return true
}
function ink(hit:T.Intersection){
 const m=(hit.object as T.Mesh).material
 return Array.isArray(m)?m[hit.face?.materialIndex??0]:m
}
export function visibleHit(hit:T.Intersection){
 const m=ink(hit)
 return rendered(hit.object)&&(!m||m.visible&&(!m.transparent||m.opacity>.01))
}
export function clipRay(ray:T.Raycaster,camera:T.PerspectiveCamera){
 const forward=-ray.ray.direction.dot(new T.Vector3().setFromMatrixColumn(camera.matrixWorld,2))
 ray.near=camera.near/forward
 ray.far=camera.far/forward
}

// Track only solids. Broad phase per object, triangle tests for surviving
// segments so a gap in the boom or a recess in a cabinet stays transparent.
export function sightLines(scene:T.Scene,camera:T.PerspectiveCamera){
 const solids:{node:T.Mesh,owner?:T.Object3D,bounds:T.Box3,world:T.Matrix4}[]=[]
 const size=new T.Vector3()
 scene.traverse(node=>{
  if(!(node instanceof T.Mesh)||node instanceof T.InstancedMesh||!node.layers.isEnabled(0))return
  const mat=node.material
  if(!Array.isArray(mat)&&(mat.transparent||!mat.depthWrite||mat.wireframe))return
  const g=node.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  if(g.boundingBox.getSize(size).length()<.032)return
  let owner:T.Object3D|undefined=node
  while(owner&&!owner.userData.id)owner=owner.parent??undefined
  solids.push({node,owner,bounds:new T.Box3(),world:new T.Matrix4().multiplyScalar(0)})
 })
 const ray=new T.Raycaster(),hits:T.Intersection[]=[]
 const end=new T.Vector3(),segment=new T.Box3(),inside=new T.Vector3()
 const remember=new Map<T.Object3D,{from:T.Vector3,to:T.Vector3,until:number,blocked:boolean}>()
 function hidden(target:T.Object3D,anchor:T.Vector3){
  const origin=camera.position
  ray.ray.origin.copy(origin)
  ray.far=ray.ray.direction.subVectors(anchor,origin).length()-.003
  if(ray.far<=camera.near)return false
  ray.ray.direction.normalize()
  ray.near=camera.near
  ray.ray.at(ray.far,end)
  segment.makeEmpty().expandByPoint(origin).expandByPoint(end)
  for(const entry of solids){
   const {node,owner,bounds,world}=entry
   if(owner===target)continue
   if(!world.equals(node.matrixWorld)){
    world.copy(node.matrixWorld)
    bounds.copy(node.geometry.boundingBox!).applyMatrix4(world)
   }
   if(!segment.intersectsBox(bounds)||!ray.ray.intersectBox(bounds,inside)||!rendered(node))continue
   hits.length=0
   node.raycast(ray,hits)
   for(const hit of hits){
    const material=ink(hit)
    if(material?.visible&&material.depthWrite&&!material.transparent)return true
   }
  }
  return false
 }
 return (target:T.Object3D,anchor:T.Vector3,now:number)=>{
  if(!rendered(target))return true
  let last=remember.get(target)
  if(!last){
   last={from:new T.Vector3(),to:new T.Vector3(),until:-1,blocked:false}
   remember.set(target,last)
  }
  // Recheck stationary views as moving objects roll past. No polling delay
  // on camera travel or a repositioned panel.
  if(now>=last.until||last.from.distanceToSquared(camera.position)>1e-6||last.to.distanceToSquared(anchor)>1e-6){
   last.from.copy(camera.position);last.to.copy(anchor);last.until=now+84
   last.blocked=hidden(target,anchor)
  }
  return last.blocked
 }
}
