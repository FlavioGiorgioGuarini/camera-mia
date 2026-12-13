import type {Batch} from './cinema-sets'

const {PI,sin,cos,abs,min,max}=Math
const ink=0x1b112d,slate=0x3c3453,ivory=0xffe6b5,white=0xfff8e4,gold=0xfeb550,rose=0xff496a,ice=0x48fff6
const sides=[-1,1]
const clamp=(x:number)=>max(0,min(1,x))

// The object projecting each film has escaped its own story. All parts stay
// in the operator batch, including the moving pupils and hat mechanisms.
export function mask(b:Pick<Batch,'put'|'bar'>,id:number,phase:number,signal:number,col:number,trim:number,high:boolean){
 const t=phase+id*1.371
 const call=max(0,signal),cue=signal>=.85?ice:trim
 const nod=sin(t*4),sway=sin(t*2),breath=.5-.5*cos(phase*8)
 // The eyes glance just before the machine moves, then lock on the audience.
 const gaze=(1-call)*Math.tanh(3*sin(2*t+.45))
 const lift=.12*sin(3*t)+.21*call
 const blink=clamp((abs(sin(t*2+.5))-.014)*9)
 const open=.09+.91*max(call,blink)
 function gem(c:number,x:number,y:number,z:number,r:number,h=r,d=r,a=0){
  b.put(3,c,x,y,z,r,h,d,0,0,a)
 }
 function line(c:number,x:number,y:number,z:number,w:number,h:number,a=0){
  b.put(1,c,x,y,z,w,h,.014,0,0,a)
 }
 function ring(c:number,x:number,y:number,z:number,r:number,h=r){
  b.put(7,c,x,y,z,r,h,min(r,.084))
 }
 function plate(c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0){
  b.put(0,c,x,y,z,w,h,d,0,0,a)
 }
 function brim(c:number,y:number,r:number,h:number){
  b.put(4,c,0,y,0,r,h,r*.89)
 }
 function eye(x:number,y:number,r:number,lean=0,square=false){
  const tone=signal>=.85?ice:white
  const pupilX=x+r*gaze*.27,pupilY=y+r*lift*open
  gem(ink,x,y,.177,r,.88*r,.049,lean)
  if(square){
   line(ink,x,y,.223,r*2.35,r*2.41)
   line(tone,x,y,.24,r*2,r*1.95*open)
  }else{
   gem(ink,x,y,.222,r*1.22,r*1.21,.025)
   gem(tone,x,y,.242,r,r*open,.02,lean)
  }
  if(open>.19){
   gem(ink,pupilX,pupilY,.262,r*.45,r*.69*open,.012)
   if(high)gem(white,pupilX+r*.16,pupilY+r*.31*open,.274,r*.144,r*.144*open,.004)
  }
  if(r<.1)line(ink,x,y+r*(1.16+.2*call+.12*sway),.253,r*1.63,.02,lean)
 }
 function pair(w=.107,r=.078,y=.022,tilt=.12){
  for(const s of sides)eye(s*w,y,r,-s*tilt)
 }
 function oval(c:number,w=.251,h=.257){
  b.put(2,c,0,0,0,w,h,.217)
  gem(c,0,0,.131,w*.87,h*.87,.087)
 }
 function whistle(y=-.128){
  const h=.022+.021*breath
  gem(ink,0,y,.217,.037,h,.012)
  ring(gold,0,y,.231,.036,h)
 }
 function grin(y=-.092){
  b.put(6,ink,0,y,.222,.081,.049,.048,0,0,PI)
 }
 switch(id){
  case 0:{ // A filing drawer, a wax seal and a quill writing into the air.
   plate(col,0,-.013,0,.478,.4,.37)
   line(ivory,0,-.006,.19,.441,.34)
   for(let j=0;j<3;j++){
    const x=(j-1)*.056
    plate(j===1?ivory:gold,x,.263+j*.024,0,.31,.29,.05,.16*(1-j))
    if(high)for(let k=0;k<4;k++)line(ink,x-.096+k*.05,.38+j*.016,.038,.023,.018)
   }
   const a=.373+.111*sway-.27*call
   b.bar(ink,.013,.116,.18,.093,.116+.24*sin(a),.18+.24*cos(a),.093)
   gem(cue,.116+.256*sin(a),.18+.256*cos(a),.093,.049,.134,.024,-a)
   if(high)line(ink,.116+.24*sin(a),.18+.24*cos(a),.121,.008,.207,-a)
   plate(ink,0,.19,0,.539,.041,.457)
   pair(.108,.077,.033,-.18)
   ring(cue,-.108,.033,.274,.101)
   gem(col,.012,-.151,.214,.072,.07,.031)
   ring(cue,.012,-.151,.245,.044)
   if(high)line(cue,.012,-.151,.25,.016,.051)
   break
  }
  case 1:{ // A caliper with an ever-shifting zero and mismatched lenses.
   plate(slate,0,-.014,0,.423,.473,.326)
   line(col,0,0,.17,.402,.433)
   for(const s of sides){
    const shift=.049*s*nod
    plate(gold,s*.192,.235+shift,0,.057,.612,.092)
    plate(trim,s*.14,.525+shift,0,.161,.073,.105)
    if(high)for(let i=0;i<6;i++)line(ink,s*.19,.262+i*.037+shift,.053,i%2?.02:.047,.009)
   }
   plate(ink,0,.249,0,.317,.055,.124)
   line(ivory,.118*sway,.251,.07,.022,.082)
   eye(-.098,.041,.064,-.22,true);eye(.099,.017,.089,.22,true)
   for(let i=0;i<6;i++)line(white,(i-2.5)*.043,-.14,.212,.031,i%2?.045:.073)
   break
  }
  case 2:{ // The baker weighs two unequal portions of the same loaf.
   oval(ivory,.233,.267);pair(.105,.078,.029,.21);whistle()
   for(const s of sides)gem(col,s*.157,-.076,.204,.044,.023,.015,-.33*s)
   brim(col,.231,.265,.074)
   const a=.21*sway
   b.bar(gold,.02,0,.261,0,0,.509,0)
   plate(gold,0,.497,0,.476,.031,.048,a)
   b.put(5,trim,0,.569,0,.051,.14,.051)
   for(const s of sides){
    const x=s*.219*cos(a),y=.497+s*.219*sin(a)
    for(const d of sides)b.bar(ink,.006,x,y,.059,x+d*.073,y-.141,.059)
    b.put(6,trim,x,y-.14,.066,.074,.042,.044,0,0,PI)
    gem(s<0?col:gold,x,y-.135,.054,s<0?.024:.062,s<0?.022:.052,.048)
   }
   break
  }
  case 3:{ // A recording horn grows from a porcelain vocoder.
   oval(col,.236,.253)
   for(const s of sides){
    b.put(4,ink,s*.232,0,0,.115,.08,.115,0,0,PI/2)
    gem(trim,s*.277,0,0,.025,.089,.082)
   }
   b.put(6,trim,0,.052,0,.242,.25,.103)
   b.bar(gold,.03,0,.257,0,.066,.372,0)
   b.put(5,col,-.035,.413,0,.149,.297,.149,0,0,-2.16)
   gem(ink,-.158,.491,.006,.051,.13,.139,.555)
   b.put(7,trim,-.158,.491,.007,.128,.133,.091,-1.31,0,.22)
   pair(.102,.075,.039)
   line(ink,0,-.112,.224,.288,.114)
   for(let i=-4;i<=4;i++)line(ice,i*.029,-.111,.236,.014,.025+.069*(.5+.5*sin(t*8+i*1.58)))
   break
  }
  case 4:{ // A gabled home with a chimney and a swinging key.
   plate(ivory,0,-.01,0,.445,.414,.36)
   for(const s of sides){
    plate(col,s*.129,.287,0,.344,.074,.426,-s*.673)
    line(trim,s*.129,.285,.221,.348,.016,-s*.673)
    eye(s*.103,.036,.074,-s*.19,true)
    line(col,s*.207,.028,.236,.024,.195)
   }
   plate(col,.148,.409,0,.074,.218,.088)
   plate(trim,.148,.517,0,.109,.039,.127)
   line(ink,0,-.132,.194,.113,.132)
   const x=.044*sway
   ring(gold,0,-.103,.228,.045)
   b.bar(gold,.012,0,-.143,.223,x,-.266,.223)
   line(gold,x+.024,-.251,.226,.069,.023)
   break
  }
  case 5:{ // Harbour keeper with a rotating lighthouse lantern.
   oval(col,.238,.246)
   for(const s of sides){
    ring(trim,s*.112,.027,.265,.102)
    eye(s*.112,.027,.075)
   }
   whistle()
   brim(ink,.195,.303,.055)
   b.put(5,ivory,0,.319,0,.174,.519,.161)
   brim(col,.308,.112,.065);brim(ink,.396,.145,.038)
   brim(trim,.464,.094,.1)
   gem(white,.07*sin(phase*4),.462,.092,.032,.048,.019)
   for(const s of sides)line(ink,s*.088,.464,.066,.015,.11)
   b.put(5,col,0,.556,0,.151,.116,.15)
   break
  }
  case 6:{ // The sun smiles as a tiny storm passes over its brow.
   for(let i=0;i<13;i++){
    const a=2*PI*i/13+.067*sway
    b.put(5,trim,.255*sin(a),.02+.255*cos(a),0,.054,.096,.06,0,0,-a)
   }
   oval(gold,.257,.257);pair(.094,.069,.027,-.17);grin(-.09)
   for(let i=-1;i<=1;i++)gem(i?slate:ink,i*.101+.059*sway,.455-i*i*.04,0,.116,.097,.097)
   for(let i=-1;i<=1;i++)gem(ice,.105*i,.315+.039*sin(t*6+i*2),.107,.011,.036,.012,-.25)
   break
  }
  case 7:{ // Auction clock, running backwards when the spectator answers.
   oval(col,.248,.251);ring(cue,0,0,.186,.234)
   gem(ivory,0,0,.168,.218,.218,.043)
   if(high)for(let i=0;i<12;i++){
    const a=i*PI/6
    line(ink,.195*sin(a),.195*cos(a),.216,.009,i%3?.016:.031,-a)
   }
   pair(.091,.069,.029,-.1);whistle(-.119)
   const a=phase*2-2.68*call
   b.bar(ink,.011,0,.004,.279,.155*sin(a),.155*cos(a),.279)
   gem(gold,0,.004,.281,.021,.021,.015)
   brim(ink,.244,.056,.074)
   for(const s of sides){
    b.put(5,cue,0,.409+s*.064,0,.104,.125,.098,0,0,s>0?PI:0)
    brim(col,.41+s*.143,.138,.034)
    b.bar(gold,.009,s*.119,.267,0,s*.119,.553,0)
   }
   break
  }
  case 8:{ // A single, enormous observatory lens under a ringed planet.
   oval(col,.253,.251)
   ring(ink,0,.025,.195,.192);ring(trim,0,.025,.219,.164)
   eye(0,.026,.13);whistle(-.167)
   b.bar(gold,.015,0,.18,0,0,.369,0)
   gem(trim,0,.412,0,.131)
   b.put(7,col,0,.417,0,.25,.224,.1,0,1.29)
   gem(rose,.25*cos(t*2),.417+.062*sin(t*2),.215*sin(t*2),.046)
   break
  }
  case 9:{ // The ballot comes straight back through the same slit.
   plate(col,0,0,0,.457,.419,.377)
   line(ivory,0,-.013,.191,.432,.352)
   pair(.107,.081,.021,.235)
   line(ink,0,-.119,.216,.19,.034)
   plate(ink,0,.213,0,.516,.061,.398)
   plate(trim,0,.259,0,.41,.035,.311)
   plate(white,.031*nod,.359+.066*sway,0,.271,.31,.023,.18*nod)
   for(const s of sides)line(col,.031*nod,.401+.066*sway,.021,.107,.026,s*.79+.18*nod)
   for(const s of sides)gem(trim,s*.253,.006,0,.034,.103,.101)
   break
  }
  case 10:{ // Mechanical sorter testing a sphere in a square aperture.
   plate(slate,0,0,0,.423,.464,.344)
   line(col,0,-.018,.191,.402,.397)
   eye(-.104,.043,.076,-.26,true);eye(.102,.032,.075,.1)
   ring(trim,.102,.032,.265,.093)
   for(const s of sides){
    plate(trim,s*.249,0,.03,.067,.219,.17)
    plate(ivory,s*.09,-.152,.218,.134,.05,.033,s*.195)
    const x=s*(.129+.043*nod)
    b.bar(ink,.028,s*.071,.206,0,x,.46,0)
    plate(trim,x,.493,0,.059,.127,.1)
   }
   gem(gold,0,.472+.056*sway,0,.096)
   break
  }
  case 11:{ // Folded paper bird. Two wings unfold against the film.
   oval(rose,.194,.269)
   for(const s of sides){
    const a=.39+.19*nod
    b.put(5,ivory,s*(.119+.124*sin(a)),.3,0,.099,.424,.109,0,0,-s*a)
    b.put(5,col,s*.119,.218,.045,.086,.36,.076,0,0,-s*a*.61)
    gem(white,s*.114,.033,.129,.125,.142,.065,-s*.41)
    eye(s*.108,.052,.066,-.39*s)
   }
   b.put(5,gold,0,-.108,.218,.071,.168,.067,0,0,PI)
   break
  }
  case 12:{ // Unequal smokestacks above a double filter.
   oval(trim,.226,.239)
   for(const s of sides){
    const y=.32+.048*s
    b.put(4,slate,s*.114,y,0,.077,.309,.077)
    b.put(4,col,s*.114,y+.116,0,.087,.051,.087)
    const r=.052+.014*sin(t*4+s)
    gem(ivory,s*.114+.038*sway,y+.209,.01,r,r*.75,r)
    ring(ink,s*.132,-.13,.205,.076)
    gem(slate,s*.132,-.13,.209,.071,.071,.034)
    if(high)for(let j=-1;j<=1;j++)line(trim,s*.132+.03*j,-.13,.245,.01,.062)
   }
   pair(.099,.072,.04,-.29)
   plate(ink,0,-.117,.214,.131,.074,.053)
   break
  }
  case 13:{ // The inverted reservoir only releases three glass drops.
   b.put(5,col,0,-.037,0,.248,.485,.218,0,0,PI)
   gem(col,0,.012,.081,.219,.18,.124)
   brim(trim,.204,.261,.046)
   for(let j=-1;j<=1;j++){
    gem(ivory,j*.147,.43-.036*abs(j),0,.14,j?.093:.143,.122)
    const v=.5+.5*sin(t*4+j*2)
    gem(ice,j*.149,.268+.063*v,.081,.022,.029+.014*v,.022)
   }
   pair(.093,.069,.028,.235);whistle(-.088)
   break
  }
  case 14:{ // Two spinning reels feed the little mechanical shutter.
   plate(col,0,0,0,.468,.376,.39)
   line(ink,0,.027,.212,.421,.213)
   pair(.099,.074,.028,0)
   for(const s of sides){
    const x=s*.141
    b.put(4,slate,x,.321,0,.143,.112,.143,0,PI/2)
    ring(cue,x,.321,.064,.136)
    const count=high?6:4
    for(let i=0;i<count;i++){
     const a=2*PI*i/count+phase*4+call
     gem(cue,x+.083*sin(a),.321+.083*cos(a),.066,.027,.027,.012)
    }
    gem(white,x,.321,.068,.018)
    plate(cue,s*.146,-.125,.204,.12,.044,.041)
   }
   line(ink,0,-.124,.212,.123,.029+.038*breath)
   break
  }
  case 15:{ // A heart-shaped queue ticket and a live pulse trace.
   oval(ivory,.24,.253);pair(.097,.075,.037,.14)
   for(const s of sides){
    const a=.92+.075*nod
    gem(rose,s*.063,.366,.015,.103*a,.175*a,.119,-s*.73)
    b.bar(slate,.024,s*.186,.121,-.034,s*.244,.35,-.061)
    gem(trim,s*.244,.364,-.061,.045)
   }
   line(ink,0,-.117,.207,.297,.096)
   for(let j=-2;j<=2;j++){
    const y=.023*sin(t*8+j*1.24)
    line(ice,j*.047,-.117+y,.221,.055,.013,.48*cos(t*8+j*1.24))
   }
   break
  }
  case 16:{ // A little proscenium that watches the audience in return.
   oval(ivory,.23,.269)
   for(const s of sides){
    b.put(2,col,s*.205,.038,.046,.09,.246,.13,0,0,-.16*s)
    gem(trim,s*.215,-.146,.092,.073,.029,.096)
    b.put(5,col,s*.226,-.202,.037,.069,.152,.093)
    b.put(6,trim,s*.112,.243,.059,.138,.121,.092)
    eye(s*.098,.029,.075,s*.297)
   }
   const a=.13*sway
   b.put(7,trim,0,.448,0,.154,.147,.079,0,0,a)
   gem(col,.036*cos(a),.472,.025,.126,.123,.047)
   gem(white,-.053+.091*sway,.438,.092,.032)
   grin(-.089)
   break
  }
 }
}
