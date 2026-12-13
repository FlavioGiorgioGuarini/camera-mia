// An illustrated harbour on the simulated handset. Both the HTML version and
// the glass in Three use this drawing. No device permissions or network clock.
export function adriatic(lang:string,lite:boolean,reduced:boolean){
 const canvas=document.createElement('canvas'),sky=document.createElement('canvas')
 const scale=lite?.75:1
 for(const c of [canvas,sky]){c.width=Math.round(452*scale);c.height=Math.round(980*scale)}
 const c=canvas.getContext('2d',{alpha:false})!,s=sky.getContext('2d',{alpha:false})!
 c.scale(scale,scale);s.scale(scale,scale)
 const options={timeZone:'Europe/Rome'}
 const local=new Intl.DateTimeFormat(lang,{...options,weekday:'long',day:'numeric',month:'long'})
 const time=new Intl.DateTimeFormat('it-IT',{...options,hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 let minute=-1,last=-1,awake=false
 const {sin,cos}=Math
 function disc(g:CanvasRenderingContext2D,x:number,y:number,r:number,col:string){
  g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 function polygon(col:string,...pts:number[]){
  s.fillStyle=col;s.beginPath();s.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)s.lineTo(pts[i],pts[i+1])
  s.closePath();s.fill()
 }
 function skyAt(now:Date){
  const clock=time.format(now),h=Number(clock.slice(0,2))
  const day=h>=8&&h<17,night=h<6||h>=20
  const skyColors=day?['#0b2261','#1c5798','#52d2dc','#fff2c2']:
   night?['#050626','#19114f','#533671','#ff8675']:['#170f3e','#642d66','#ff735a','#ffdf81']
  const bg=s.createLinearGradient(0,0,0,642)
  skyColors.forEach((v,i)=>bg.addColorStop([0,.44,.84,1][i],v))
  s.fillStyle=bg;s.fillRect(0,0,454,645)
  const x=310,y=499
  const glow=s.createRadialGradient(x,y,0,x,y,178)
  glow.addColorStop(0,night?'#ffdab488':'#ffce99de');glow.addColorStop(1,'#ffa57600')
  s.fillStyle=glow;s.fillRect(x-180,y-180,360,360)
  if(night)for(let i=1;i<=88;i++){
   disc(s,226+223*sin(i*1.65),420+118*cos(i*.786),.55+(i%7)*.135,'#fff5edac')
  }
  disc(s,x,y,night?30:51,'#ffefcc')
  if(night)disc(s,x+10,y-7,25,'#553570')
  for(let i=0;i<8;i++){
   const x0=225+177*sin(2.4*i),y0=433+75*cos(i*.88)
   s.fillStyle='#ffcea92e';s.fillRect(x0-75,y0,170,2+i%4);s.fillRect(x0-25,y0+9,93,1.8)
  }
  // Old harbour, breakwater and the white tower. Windows are discrete points
  // so their reflections remain in the same columns as the waves move.
  polygon('#363057',0,578,98,595,194,622,452,605,452,647,0,647)
  for(let i=0;i<52;i++){
   const x=i*9,y=594+13*sin(i*.14)-14*cos(i*2.7)
   s.fillStyle=night?'#272045':'#735269';s.fillRect(x,y,11,645-y)
   if(i%3===0){s.fillStyle='#ffb16e';s.fillRect(x+4,y+6,3,4)}
  }
  polygon('#100f2b',0,572,61,581,123,599,180,616,209,643,0,644)
  polygon('#ffbf8f',83,572,91,460,118,460,125,592)
  polygon('#954461',83,572,91,460,101,460,100,581)
  s.fillStyle='#211c41'
  for(let i=0;i<4;i++)s.fillRect(107,478+i*24,5,9)
  s.fillRect(83,454,44,7);s.fillRect(90,434,30,20)
  polygon('#171129',84,434,105,417,126,434)
  s.fillStyle='#fff3c8';s.fillRect(97,438,16,12)
  s.strokeStyle='#191431';s.lineWidth=2;s.strokeRect(84,446,42,10)
  const water=s.createLinearGradient(0,640,0,981)
  water.addColorStop(0,day?'#598fa3':'#943553')
  water.addColorStop(.33,day?'#184772':'#252052')
  water.addColorStop(1,'#080d24')
  s.fillStyle=water;s.fillRect(0,640,454,344)
  s.textAlign='center';s.fillStyle='#fff6e8'
  s.font='600 20px system-ui';s.fillText('B A R I    /    I T',226,144)
  s.font='500 130px system-ui';s.fillText(clock,226,272,385)
  s.font='500 26px system-ui';s.fillText(local.format(now),226,324,392)
  s.fillStyle='#ffe7c5';s.beginPath();s.roundRect(149,938,154,6,3);s.fill()
 }
 function frame(on:boolean,ms:number,now=Date.now()){
  const m=Math.floor(now/60000)
  if(!on){
   if(last>=0&&!awake)return false
   c.fillStyle='#070912';c.fillRect(0,0,454,983)
   awake=false;last=ms;return true
  }
  if(awake&&m===minute&&(reduced||ms-last<100))return false
  if(m!==minute)skyAt(new Date(now))
  last=ms;minute=m;awake=true
  c.drawImage(sky,0,0,452,980)
  const t=reduced?0:ms*.001
  for(let i=1;i<=188;i++){
   const f=i/188,d=f*f,x=225+241*sin(i*6.01+.034*sin(i*.26+t))
   const y=642+d*276+(1+3*d)*sin(i*.79+1.3*t)
   const z=310+(8+42*d)*sin(i*1.38+1.6*t)
   c.fillStyle=i%3?'#a7c7ff43':'#45142d6e'
   c.fillRect(x,y,(2+27*d)*(2+sin(i+1.4*t)),.8+2.7*d)
   if(i%4){
    c.fillStyle=i%5?'#ffaf7952':'#ffdebda9'
    c.fillRect(z-12,y,2+(10+20*d)*(1+.92*cos(i+t)),1+1.53*d)
   }
  }
  const lamp=c.createRadialGradient(105,443,2,105,443,52+8*sin(t*1.35))
  lamp.addColorStop(0,'#ffecb5ee');lamp.addColorStop(1,'#ff985100')
  c.fillStyle=lamp;c.fillRect(35,378,135,130)
  return true
 }
 frame(false,0)
 return {canvas,frame}
}
