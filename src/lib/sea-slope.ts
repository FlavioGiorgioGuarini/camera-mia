import * as T from 'three'
import {base} from './base.ts'

// Periodic normals from zookeeper's CC0 waves5 heights. The same local
// asset can be cached across visits, but each WebGL scene owns its texture.
export function windSea(lite:boolean){
 const waveTile={value:null as T.Texture|null},waveReady={value:false}
 if(typeof Image!=='undefined'){
  const tile=new T.TextureLoader().load(base+'tide/swell'+(lite?'-s':'')+'.webp',()=>{
   waveReady.value=true
  },undefined,()=>{waveReady.value=false})
  tile.wrapS=tile.wrapT=T.RepeatWrapping
  tile.colorSpace=T.NoColorSpace
  tile.flipY=false
  tile.anisotropy=lite?1:4
  waveTile.value=tile
 }
 return {waveTile,waveReady}
}

// Sample slopes in metres. A second train crosses the prevailing wind
// at a different speed. Rotate its normal back to the world basis before
// combining it with the first. Mipmaps filter short waves at grazing angles.
export const windSlopes=`
uniform sampler2D waveTile;
uniform bool waveReady;
vec2 chopNormal(vec2 metres,float clock){
 mat2 wind=mat2(.8,.6,-.6,.8);
 vec2 primary=texture2D(waveTile,(metres+vec2(.09,-.54)*clock)/6.7).rg*2.-1.;
 vec2 crossSea=texture2D(waveTile,(wind*metres+vec2(-.11,-.34)*clock)/2.31).rg*2.-1.;
 return .78*primary+.46*(crossSea*wind);
}
`
