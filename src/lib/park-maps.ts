import * as T from 'three'

// Texture.dispose dispatches synchronously. A temporary GPU eviction must
// not cancel a pending portrait or evict the room's shared source images.
const parking=new WeakSet<T.Texture>()
export const isParking=(map:T.Texture)=>parking.has(map)

// Three uploads the retained source again on the next draw. Render targets
// and environment maps have their own owners and cannot be parked this way.
export function parkMaps(root:T.Object3D,canvasOnly=false){
 const materials=new Set<T.Material>(),maps=new Set<T.Texture>()
 root.traverse(node=>{
  if(!(node instanceof T.Mesh||node instanceof T.Sprite||node instanceof T.Line||node instanceof T.Points))return
  for(const m of Array.isArray(node.material)?node.material:[node.material]){
   if(materials.has(m))continue
   materials.add(m)
   for(const map of Object.values(m)){
    if(!(map instanceof T.Texture)||map.mapping!==T.UVMapping||map.isRenderTargetTexture)continue
    if(!canvasOnly||map instanceof T.CanvasTexture)maps.add(map)
   }
  }
 })
 for(const map of maps){
  parking.add(map)
  try{map.dispose()}finally{parking.delete(map)}
 }
}
