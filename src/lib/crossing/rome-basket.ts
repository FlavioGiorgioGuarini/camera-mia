// The night shift only accepts the three copper tokens in the story.
export const groceries=[
 {word:'SODA',mark:'電',dark:'#681120',color:'#ed4228',light:'#ffdd97',ink:0xff6638},
 {word:'MATCHA',mark:'茶',dark:'#07352e',color:'#238973',light:'#ddfab0',ink:0x84ebbe},
 {word:'ONIGIRI',mark:'米',dark:'#4b2131',color:'#ce8738',light:'#fff0c2',ink:0xffce73}
] as const
export const aisle=(i:number)=>(i-1)*3.25
export function canShop(x:number,z:number){
 if(Math.abs(x)>=4.71||Math.abs(z)>=5.33)return false
 if(Math.abs(z)<1.99&&groceries.some((_,i)=>Math.abs(x-aisle(i))<1.193))return false
 // Both scanner pedestals sit against the back wall. Leave a cross aisle.
 return z>=-4.19||Math.abs(Math.abs(x)-1.89)>.615
}
export function cart(food:number){
 return Number(!!(food&1))+Number(!!(food&2))+Number(!!(food&4))
}
export function counter(x:number,z:number,food:number){
 const item=groceries.findIndex((_,i)=>!(food&(1<<i))&&Math.abs(x-aisle(i))<1.59&&Math.abs(z)<2.97)
 const pay=!!food&&Math.abs(x)<1.79&&z< -3.31
 return {item,pay,units:cart(food)}
}
export function ease(x:number,start=0,end=1){
 const s=Math.min(1,Math.max(0,(x-start)/(end-start)))
 return s*s*(3-2*s)
}
export function payout(t:number,n:number,delay=0){
 const settled=Math.max(0,Math.min(n,Math.floor((t-.707)/.22)+1))
 const latch=1.07+.22*(n-1)+delay
 return {settled,latch,door:ease(t,latch,latch+.77),shadow:ease(t,latch+.44,latch+1.61),walk:ease(t,latch+.91,latch+2.01),end:latch+2.01}
}
