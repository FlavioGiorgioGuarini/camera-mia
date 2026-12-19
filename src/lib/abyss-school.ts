// For concentric ellipses the separation in XZ over one orbit is the
// smaller singular value of the two relative sine/cosine coefficients.
// Reserve vertical space only where two routes could actually intersect.
// Three interleaved shoals share one instance buffer. This runs only at
// construction, with no neighbour loop or buffer uploads during the fight.
export function spreadSchool(offset:number[],size:number[],r:number){
 const lanes:number[]=[]
 for(let i=0;i<offset.length;i+=4){
  const y=offset[i+1],dir=Math.sign(size[i+2])
  lanes.length=0
  for(let j=i-12;j>=0;j-=12){
   const half=.5*dir*(offset[i]-offset[j])/r
   const spread=Math.abs(Math.sin(half))
   const delta=(offset[i+2]-offset[j+2])*Math.cos(half)
   const sum=(1.39*r+dir*(offset[i+2]+offset[j+2]))*spread
   const gap=Math.sqrt(delta*delta+sum*sum)-.61*r*spread
   const clearance=.37*(size[i]+size[j])
   if(gap>=clearance)continue
   const heave=1.5*Math.abs(Math.sin(1.78*half))+.24*Math.abs(Math.sin(2.7*half+.5*(offset[i+3]-offset[j+3])))
   const margin=Math.sqrt(clearance*clearance-gap*gap)+heave
   lanes.push(offset[j+1]-margin,offset[j+1]+margin)
  }
  let lo=y,hi=y
  for(let pass=0;pass<lanes.length;pass+=2){
   for(let j=0;j<lanes.length;j+=2){
    if(lo>lanes[j]&&lo<lanes[j+1])lo=lanes[j]
    if(hi>lanes[j]&&hi<lanes[j+1])hi=lanes[j+1]
   }
  }
  offset[i+1]=y-lo<hi-y?lo:hi
 }
}
