// Eight original voices. One row per instrument, adjacent pairs share an input.
export const pitches=[0,2,3,5,7,8,10,12]
export const defaultPattern=[1,6,12,16,19,23,25,29,34,38,43,47,49,52,54,57,61]
export const duration=(step:number,bpm:number,swing:number)=>30/bpm*(1+(step%2?-1:1)*swing)
export function voice(n:number,tone:number,rate:number){
 const row=(n-1)>>3,col=(n-1)%8
 const freq=146.8324*2**(pitches[col]/12)
 const data=new Float32Array(Math.round(rate*[.95,.78,.62,.48,.21,.3,.14,.56][row]))
 const {exp,sin,PI}=Math,tau=2*PI
 let seed=14213+n,lo=0,mid=0
 const brightness=.12+tone*.84
 for(let i=0;i<data.length;i++){
  const t=i/rate,x=tau*freq*t
  seed=(Math.imul(seed,1664525)+1013904223)|0
  const hiss=seed/2147483648
  lo+=.045*(hiss-lo);mid+=.53*(hiss-mid)
  let y=0
  switch(row){
   case 0:y=.40*sin(x*2+brightness*1.7*exp(-6*t)*sin(x*4.01))*exp(-4.3*t)+.18*sin(x*5.004)*exp(-9*t);break
   case 1:y=(.42*sin(x)+.24*sin(x*1.002)+brightness*(.32*sin(x*2.01)+.18*sin(x*3.008))*exp(-9*t))*exp(-6*t)+.33*mid*exp(-93*t);break
   case 2:y=.51*sin(x*.5+.32*sin(28*t)+brightness*sin(x*1.502)*exp(-9*t))*exp(-6*t);break
   case 3:y=(.64*sin(.25*x)+.22*brightness*sin(.5*x)+.11*brightness*sin(.75*x))*exp(-5*t);break
   case 4:y=(.48*sin(t*2623)+.29*sin(t*4226)+brightness*mid)*exp(-34*t);break
   case 5:y=.44*sin(1191*t+2*sin(41*t))*exp(-22*t)+(.48+brightness*.43)*(mid-lo)*exp(-14*t);break
   case 6:y=(hiss-mid)*(.32+brightness*.37)*exp(-(42-col*3)*t);break
   case 7:y=.84*sin(tau*(48*t+(2+brightness)*(1-exp(-42*t))))*exp(-8.1*t)+.21*brightness*hiss*exp(-245*t)
  }
  data[i]=y*Math.min(1,t*(row>3?1300:540),(data.length-1-i)/(rate*.032))
 }
 return data
}
export const panFor=(n:number)=>n>40?0:((n-1)%8-3.5)*.11
