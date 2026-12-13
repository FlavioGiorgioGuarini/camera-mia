// Orthogonal room axes are in metres. Looking down +X, screen right is +Z.
// Fit the front left corner AND the outer edge of the sign to the viewport.
export function composition(width:number,height:number){
 const aspect=width/height
 const high=aspect<1
 const fov=high?74:55,tan=Math.tan(fov*Math.PI/360)
 const mount=high?[1.87,1.236,.221] as const:[1.87,.55,1.288] as const
 // Reserve real CSS pixels for the navigation on phones turned sideways.
 const compact=Math.max(0,Math.min(1,(1080-height)/760))
 const eye=high?.577:.457,aim=high?.337+Math.min(.22,Math.max(0,(737-height)*.00115)):.225+.255*compact
 let back:number,offset=0
 if(high){
  back=Math.min(-.386,1.21-.855/(aspect*tan))
  back=Math.max(-1.415,back)
 }else{
  const half=Math.atan(.913*aspect*tan)
  const left=(x:number)=>Math.atan2(-.763,1.21-x)
  const right=(x:number)=>Math.atan2(1.71,1.69-x)
  let lo=-1.42,hi=.053
  for(let i=0;i<14;i++){
   const x=(lo+hi)*.5
   if(right(x)-left(x)>2*half)hi=x
   else lo=x
  }
  back=Math.min(lo,.053-.43*compact)
  const turn=Math.max(0,Math.min((right(back)+left(back))*.5,right(back)-half))
  offset=Math.tan(turn)*(1.6-back)
 }
 return {mount,back,eye,aim,offset,fov}
}
