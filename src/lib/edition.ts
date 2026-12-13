import {MathUtils} from 'three'

// The wall demonstrates the pressing without writing to the visitor's proof.
// Leave the lettering and the link stationary throughout the movement.
export function edition(clock:number,reduced:boolean,personal:boolean){
 if(personal)return {open:0,disc:1}
 if(reduced)return {open:0,disc:0}
 const t=clock%14
 const window=(a:number,b:number,c:number,d:number)=>
  MathUtils.smootherstep(t,a,b)*(1-MathUtils.smootherstep(t,c,d))
 return {open:window(3.2,5.75,10,12.95),disc:window(4.79,6.37,9.42,10.96)}
}
