// First paint for the Konbini panel. Keep all original geometry and 4K maps.
import {mkdir} from 'node:fs/promises'
import sharp from 'sharp'
const root=new URL('../public/crossing/garage/',import.meta.url)
const preview=new URL('keypad-preview/',root)
await mkdir(preview,{recursive:true})
sharp.concurrency(1)
sharp.cache(false)
let bytes=0
for(let n=1001;n<=1008;n++)for(const type of ['Base_color','MR']){
 const tile=n+'_'+type
 const width=n===1006?1024:512
 const {size}=await sharp(new URL('keypad-maps/'+tile+'.png',root).pathname)
  .resize(width).webp({quality:n===1006?94:82}).toFile(new URL(tile+'.webp',preview).pathname)
 bytes+=size
}
console.log('16 keypad preview maps',bytes,'bytes')
