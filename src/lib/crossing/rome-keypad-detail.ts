import {Source,type Texture} from 'three'

// WebGL's immutable texture storage cannot be resized in place. Keep the
// small source alive for the street, and release the inspected tile on exit.
function replace(map:Texture,source:Texture['source']){
 map.dispose()
 map.source=source
 map.needsUpdate=true
}

export function keypadDetail(maps:Map<string,Texture>,read:(name:string,signal:AbortSignal)=>Promise<ImageBitmap|undefined>){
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
 async function focus(ready:Promise<void>,full:boolean){
  if(zoom)return
  zoom=new AbortController()
  const {signal}=zoom
  await ready
  if(signal.aborted)return
  const labels=(name:string)=>name.startsWith('1006_')
  const tiles=[...maps].sort(([a],[b])=>Number(labels(b))-Number(labels(a)))
  for(const [name,map] of tiles){
   if(signal.aborted)return
   if((!full&&!labels(name))||swaps.has(map))continue
   let image
   try{image=await read(name,signal)}catch{continue}
   if(!image)continue
   if(signal.aborted){image.close();return}
   swaps.set(map,{preview:map.source,image})
   replace(map,new Source(image))
  }
 }
 return {focus,blur}
}
