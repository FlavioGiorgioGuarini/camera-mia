import * as T from 'three'

// Only pass roots that own their resources. A streamed cast can share
// geometry and materials across several meshes, so collect before clearing.
export function release(...roots:T.Object3D[]){
 const trash=new Set<T.Material|T.Texture|T.BufferGeometry>()
 function collect(o:T.Object3D){
  if(o instanceof T.InstancedMesh)o.dispose()
  if(o instanceof T.Mesh||o instanceof T.Points||o instanceof T.Sprite||o instanceof T.Line){
   trash.add(o.geometry)
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    if(trash.has(m))continue
    trash.add(m);for(const v of Object.values(m))if(v instanceof T.Texture)trash.add(v)
    if(m instanceof T.ShaderMaterial)for(const v of Object.values(m.uniforms))if(v.value instanceof T.Texture)trash.add(v.value)
   }
  }
  if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
  if(o instanceof T.Light)o.dispose()
 }
 for(const root of roots){
  root.traverse(collect)
  if(root instanceof T.Scene){
   if(root.background instanceof T.Texture)trash.add(root.background)
   if(root.environment)trash.add(root.environment)
  }
  root.removeFromParent()
  root.clear()
 }
 trash.forEach(t=>t.dispose())
}
