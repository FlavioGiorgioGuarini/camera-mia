import type {Profile} from './quality.ts'

// Conservative front-facing area weights from the keypad GLB (UV density
// with hidden surfaces removed). The numeric legends already have a 1K
// map. Never request every original 4K source for a single panel.
const surfaces=[
 // tile, target edge at a 2160-line landscape frame, ceiling
 [1002,7213,4096],[1001,1737,2048],[1005,5697,2048],
 [1004,869,1024],[1007,643,1024],[1003,551,1024]
] as const
export function panelMaps(profile:Profile,width:number,height:number){
 const result=new Map<string,number>()
 if(width<=0||height<=0||!Number.isFinite(width+height))return result
 const aspect=width/height
 const view=aspect<1.18?Math.max(1.63/aspect,2.77):1.57
 const scale=height/2160*1.57/view
 const detailed=profile==='ultra'||profile==='cinematic'
 // A mipmapped 4096² RGBA texture alone occupies 85⅓ MiB. Keep
 // tiny fittings and roughness in a cheaper mip than lettering.
 for(const [tile,target,cap] of surfaces){
  const limit=detailed?Math.min(cap,scale>=.67?4096:scale>=.34?2048:1024):1024
  const side=Math.min(limit,2**Math.ceil(Math.log2(target*scale*.9)))
  if(side<=512)continue
  result.set(tile+'_Base_color',side)
  if(detailed&&side>=2048)result.set(tile+'_MR',1024)
 }
 return result
}
