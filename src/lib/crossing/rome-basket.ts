// The kiosk stands on the old right-hand pedestal's footprint.
export const kiosk={x:1.89,z:-4.76,price:5,start:1.32,step:.35,feed:.96,print:1.27}
export const groceries=[
 {word:'SODA',mark:'電',dark:'#681120',color:'#ed2855',light:'#ffd9e0',ink:0xff4678},
 {word:'MATCHA',mark:'茶',dark:'#07352e',color:'#238973',light:'#ddfab0',ink:0x84ebbe},
 {word:'ONIGIRI',mark:'米',dark:'#182454',color:'#5580cc',light:'#e2f1ff',ink:0x86caff}
] as const
export const aisle=(i:number)=>(i-1)*3.25
export const panel={x:4.69,y:1.53,z:3.64}
// The whole cross aisle has a clear sight line to B/02. In front of
// the last shelf, only take priority if the player is aiming at the pad.
export function nearPanel(x:number,z:number,yaw=0){
 if(z<2||x<-.25)return false
 const dx=x-panel.x,dz=z-panel.z,d=Math.hypot(dx,dz)
 if(z>=2.99&&d<=3.25)return true
 return d<=5.2&&dx*Math.sin(yaw)+dz*Math.cos(yaw)>=.89*d
}
export function canShop(x:number,z:number){
 if(x>4.35&&Math.abs(z-panel.z)<.87)return false
 if(Math.abs(x)>=4.71||Math.abs(z)>=5.33)return false
 if(Math.abs(z)<1.99&&groceries.some((_,i)=>Math.abs(x-aisle(i))<1.193))return false
 // Leave the central approach, escape route and cross aisle unobstructed.
 if(z>=-4.19)return true
 return Math.abs(Math.abs(x)-kiosk.x)>.615&&!(x>kiosk.x&&x<kiosk.x+.79)
}
export function cart(food:number){
 return Number(!!(food&1))+Number(!!(food&2))+Number(!!(food&4))
}
export function counter(x:number,z:number,food:number){
 const item=groceries.findIndex((_,i)=>!(food&(1<<i))&&Math.abs(x-aisle(i))<1.59&&Math.abs(z)<2.97)
 const pay=!!food&&x> -1.79&&x<kiosk.x+.69&&z< -3.31&&canShop(x,z)
 return {item,pay,units:cart(food)}
}
export function ease(x:number,start=0,end=1){
 const s=Math.min(1,Math.max(0,(x-start)/(end-start)))
 return s*s*(3-2*s)
}
// VP display and cash acceptor must ask for the same outstanding notes.
// The receipt keeps the original basket total.
export function balanceDisplay(count:number,settled:number,cost:(n:number)=>string){
 const remaining=count-settled
 const paid=count>0&&remaining===0
 return {
  paid,
  total:count?cost(remaining):'03:17',
  notes:paid?'✓':count?remaining+' × '+cost(1):cost(1)
 }
}
export function payout(t:number,n:number,delay=0){
 const first=kiosk.start+kiosk.feed
 const settled=Math.max(0,Math.min(n,Math.floor((t-first)/kiosk.step+1e-8)+1))
 const latch=first+kiosk.step*(n-1)+kiosk.print+.89+delay
 return {settled,latch,door:ease(t,latch,latch+.77),shadow:ease(t,latch+.44,latch+1.61),walk:ease(t,latch+.91,latch+2.01),end:latch+2.01}
}
