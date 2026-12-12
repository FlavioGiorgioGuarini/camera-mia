// Adapt the backing buffer, never the CSS viewport or gameplay clock.
export function sampling(lite:boolean){
 let value=1,min=0,max=0,bad=0,good=0,cooldown=0
 function resize(width:number,height:number,dpr:number){
  const area=Math.max(1,width*height)
  max=Math.min(dpr,lite?1.58:2,Math.sqrt((lite?1_500_000:3_500_000)/area))
  min=Math.min(.7,max)
  value=Math.min(max,lite?1.12:1.75)
  good=bad=cooldown=0
  return value
 }
 function sample(ms:number){
  if(ms<=0||ms>=250)return value
  if(cooldown>0){cooldown--;return value}
  bad=ms>32?bad+1:Math.max(0,bad-1)
  good=ms<20?good+1:Math.max(0,good-5)
  if(bad>=19&&value>min){
   value=Math.max(min,value*.84)
   good=bad=0;cooldown=28
  }else if(good>=155&&value<max){
   value=Math.min(max,value*1.14)
   good=bad=0;cooldown=32
  }
  return value
 }
 return {resize,sample}
}
