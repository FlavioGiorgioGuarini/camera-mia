import {Source,type Texture} from 'three'

// WebGL's immutable texture storage cannot be resized in place. Keep the
// small source alive for the street, and release the inspected tile on exit.
function replace(map:Texture,source:Texture['source']){
 map.dispose()
 map.source=source
 map.needsUpdate=true
}

export function keypadDetail(maps:Map<string,Texture>,read:(name:string,signal:AbortSignal,edge:number)=>Promise<ImageBitmap|undefined>){
 const swaps=new Map<Texture,{preview:Texture['source'];image:ImageBitmap}>()
 let zoom:AbortController|undefined
 function blur(){
  zoom?.abort()
  zoom=undefined
  for(const [map,{preview,image}] of swaps){
   replace(map,preview)
   image.close()
  }
  swaps.clear()
 }
 async function focus(ready:Promise<void>,tiles:ReadonlyMap<string,number>){
  if(zoom)return
  zoom=new AbortController()
  const {signal}=zoom
  await ready
  if(signal.aborted)return
  for(const [name,edge] of tiles){
   if(signal.aborted)return
   const map=maps.get(name)
   if(!map||swaps.has(map))continue
   const preview=map.image as {width?:number}|null
   if((preview?.width??0)>=edge)continue
   let image
   try{image=await read(name,signal,edge)}catch{continue}
   if(!image)continue
   if(signal.aborted||image.width!==edge){image.close();if(signal.aborted)return;continue}
   swaps.set(map,{preview:map.source,image})
   replace(map,new Source(image))
  }
 }
 return {focus,blur}
}
