// The low-detail studio and the prologue share three source images.
// Borrow only decoded pixels, never the material, UVs or GPU allocation.
const oak=new Map<string,WeakRef<HTMLImageElement>>()

export function rememberOak(url:string,image:HTMLImageElement){
 if(typeof WeakRef==='function'&&/\/materials\/oak-(albedo|normal|roughness)\.webp$/.test(url))
  oak.set(url,new WeakRef(image))
}

export function studioOak(url:string){
 const source=oak.get(url)?.deref()
 return source?.complete&&source.naturalWidth?source:undefined
}
