// The profile is a ceiling. Frame timings only affect the backing buffer,
// never the scene, input, CSS viewport, or gameplay clock.
export const profiles=['auto','low','medium','high','ultra','cinematic'] as const
export type Profile=typeof profiles[number]
export function lightScene(mode:Profile,compact:boolean){
 return compact||mode==='low'||mode==='medium'
}

// Pixel budgets in millions. Compact hardware keeps its original ceiling,
// even on a large tablet or when manually requesting the highest setting.
const budgets={
 studio:[2.6,.84,1.42,2.2,3.15,8.2944],
 domain:[3.5,.9,1.55,2.75,4.15,8.2944],
 mobileStudio:[1.08,.46,.64,.82,.96,1.8],
 mobileDomain:[1.5,.55,.8,1.05,1.3,2.2]
}
const desktopDpr=[2,.76,.98,1.4,1.8,2.25]
const mobileDpr=[1.58,.85,1.05,1.24,1.42,1.58]
export function sampling(compact:boolean,studio=false){
 let value=1,min=0,max=0,bad=0,good=0,cooldown=0,mean=0,slow=0
 let previous:Profile|undefined
 const budget=compact?studio?budgets.mobileStudio:budgets.mobileDomain:studio?budgets.studio:budgets.domain
 function resize(width:number,height:number,dpr:number,mode:Profile='auto'){
  const area=Math.max(1,width*height),i=profiles.indexOf(mode)
  let cap=(compact?mobileDpr:desktopDpr)[i]
  if(studio&&mode==='auto')cap=compact?1.76:1.55
  if(studio&&compact&&mode==='cinematic')cap=1.76
  const native=compact?dpr:Math.max(dpr,mode==='cinematic'?1.5:mode==='ultra'?1.23:0)
  const limited=value<max
  max=Math.min(native,cap,Math.sqrt(budget[i]*1e6/area))
  // On a 4K viewport the budget can already be below the nominal DPR
  // floor. Keep the ability to back off, with a legible lower pixel budget.
  const floor=Math.min(studio?.65:.7,Math.sqrt((compact?360000:840000)/area))
  min=Math.min(floor,max)
  // Browser chrome can resize on each swipe. Never undo a measured cut
  // on rotation, tab return, or a chapter change.
  // First render shares the GPU with shader and texture uploads. On a
  // desktop start near 900p, then earn the full Auto budget from real frames.
  const start=mode==='cinematic'?Math.sqrt((compact?1.4:4.2)*1e6/area):
   mode==='auto'&&!compact?Math.min(1.25,Math.sqrt((studio?1.32:1.52)*1e6/area)):
   mode==='auto'&&!studio?1.12:max
  if(mode!==previous)cooldown=0
  value=Math.max(min,Math.min(max,mode===previous&&(limited||value>=max)?value:start))
  previous=mode
  good=bad=mean=slow=0
  return value
 }
 function sample(ms:number){
  if(!Number.isFinite(ms)||ms<=0){slow=0;return value}
  // One late frame can be a tab switch or shader compilation. A string
  // of them used to freeze the controller at the most expensive setting.
  slow=ms>=100?slow+1:0
  const desktopAuto=!compact&&previous==='auto'
  if(slow>=(desktopAuto?3:5)&&value>min&&cooldown<=0){
   value=Math.max(min,value*.75)
   slow=bad=good=mean=0;cooldown=1200
   return value
  }
  if(ms>=250&&slow<2)return value
  const gap=Math.min(ms,80)
  if(cooldown>0){cooldown-=slow>=2?Math.min(ms,250):gap;return value}
  mean+=(gap-mean)*.12
  // Time-based hysteresis, independent of screen refresh rate. A single
  // shader compile or a stable 30 Hz display should not force a downgrade.
  bad=mean>35?bad+gap:Math.max(0,bad-2*gap)
  good=mean<20&&gap<24?good+gap:Math.max(0,good-4*gap)
  if(bad>=(desktopAuto?390:690)&&value>min){
   value=Math.max(min,value*.84)
  }else if(good>=(desktopAuto?2300:3900)&&value<max){
   // Recover the heavily reduced image first. Near the profile ceiling
   // keep the smaller steps to avoid oscillation on borderline devices.
   value=Math.min(max,value*(value<max*.65?1.16:1.1))
  }else return value
  good=bad=mean=0;cooldown=desktopAuto?1200:1800
  return value
 }
 return {resize,sample}
}
