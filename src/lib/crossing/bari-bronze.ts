import * as T from 'three'
import {Relief,type Section} from './bari-relief'

// Original stationary casting for the close view in the square, in metres.
// Dark wax in the recesses, rubbed highlights on projecting surfaces.
const dull=0x5d5a48,bronze=0x907451,lit=0xb18a5a,bright=0xd6ac6c,deep=0x40382c,patina=0x45665c
const {sin,cos,exp,abs}=Math
function portrait(g:Relief){
 const lock=0x65533b
 g.profile(bronze,[
  [2.945,.118,.123,.064],[3.015,.145,.165,.075],[3.065,.169,.175,.064],
  [3.112,.185,.189,.061],[3.157,.195,.197,.058],[3.203,.201,.201,.058],
  [3.239,.2,.188,.057],[3.267,.2,.197,.056],[3.292,.201,.204,.056],
  [3.335,.197,.199,.055],[3.38,.189,.185,.048],[3.421,.169,.163,.043],
  [3.451,.131,.131,.042],[3.475,.073,.077,.043],[3.483,.005,.006,.043],
 ],g.high?56:36,(p,a)=>{
  const x=abs(p.x),y=p.y,front=Math.max(0,cos(a))
  const socket=exp(-(((x-.087)/.051)**2+((y-3.239)/.03)**2))*front
  const cheek=exp(-(((x-.117)/.058)**2+((y-3.175)/.041)**2))*front
  const brow=exp(-(((x-.086)/.067)**2+((y-3.278)/.019)**2))*front
  p.z+=.021*cheek-.012*socket+.024*brow+.008*cos(x*21)*front
  return .93+.12*brow+.16*cheek-.54*socket
 })
 // Planes of the bridge and alae, then the lips behind the moustache.
 g.profile(lit,[[3.121,.017,.024,.266],[3.134,.043,.039,.266],[3.15,.048,.045,.268],
  [3.168,.037,.042,.267],[3.207,.026,.031,.256],[3.262,.023,.02,.254],[3.284,.033,.016,.25]],14)
 g.tube(deep,[[-.063,3.073,.272,.002],[0,3.071,.285,.008],[.063,3.073,.272,.002]])
 g.tube(lit,[[-.046,3.064,.27,.003],[0,3.058,.28,.009],[.046,3.064,.27,.003]])
 g.profile(lock,[[2.796,.025,.023,.182],[2.816,.066,.059,.175],[2.87,.125,.11,.162],
  [2.956,.172,.143,.141],[3.015,.177,.142,.133],[3.074,.159,.119,.131],[3.087,.131,.096,.134]],
  g.high?35:24,(p,a,i)=>{
   p.z+=Math.min(.008,i*.003)*sin(a*12+i*.54)
   return .86+.17*sin(a*12+i*.54)
  })
 for(const s of [-1,1]){
  const h=(x:number,y:number,z:number,r:number):Section=>[x*s,y,z,r]
  g.stud(bronze,.039*s,3.141,.272,.023,.017,.022)
  g.stud(deep,.036*s,3.13,.284,.011,.006,.007)
  // Eyes are incised into the same alloy. Eyelids, not emissive pupils.
  g.stud(dull,.083*s,3.227,.222,.045,.016,.018)
  g.stud(deep,.08*s,3.226,.24,.011,.011,.004)
  g.tube(lit,[h(.032,3.22,.241,.003),h(.058,3.236,.25,.006),h(.083,3.24,.249,.007),
   h(.109,3.235,.231,.006),h(.138,3.224,.203,.002)])
  g.tube(bronze,[h(.039,3.219,.244,.002),h(.082,3.211,.246,.005),h(.113,3.214,.22,.006),h(.135,3.224,.201,.002)])
  g.tube(lock,[h(.018,3.27,.261,.005),h(.06,3.282,.27,.014),h(.108,3.286,.243,.012),h(.149,3.263,.2,.004)])
  g.tube(dull,[h(.068,3.19,.25,.004),h(.104,3.191,.247,.006),h(.147,3.207,.204,.003)])
  g.stud(bronze,s*.201,3.175,.04,.034,.07,.044)
  g.tube(lit,[h(.214,3.203,.066,.009),h(.222,3.224,.036,.012),h(.23,3.185,.018,.009),h(.213,3.132,.047,.01)])
  for(let i=0;i<5;i++){
   const j=i*.014
   g.tube(i%2?dull:lock,[h(.179-j,3.365+j,.056-j,.011),h(.2-j,3.317+j,.115-j,.021),
    h(.189-j,3.253,.104+j,.019),h(.195-j,3.193,.067+j,.008)])
  }
  g.tube(lock,[h(.004,3.106,.266,.009),h(.034,3.106,.281,.021),h(.079,3.088,.276,.021),
   h(.119,3.038,.251,.015),h(.139,3.022,.236,.004)])
  for(let i=0;i<8;i++){
   const f=i/7,x=f*.179,y=2.798+f*.136,z=.282-f*f*.13
   g.tube(i%3===0?bronze:lock,[h(x+.009,3.035+f*.112,z-.023,.008),
    h(x,3.009+f*.102,z,.025),h(x+.01,2.966+f*.069,z+.012,.023),
    h(.77*x,2.899+f*.094,z-.002,.02),h(.66*x+.011,y+.025,z-.044,.014),h(.55*x,y,z-.07,.003)],.78)
  }
 }
 if(g.high)for(let k=0;k<2;k++){
  const y=3.325+.024*k
  g.tube(dull,[[-.127,y+.006,.204,.001],[-.07,y,.247-.005*k,.0027],[0,y+.004,.264-.006*k,.0027],[.07,y,.247-.005*k,.0027],[.127,y+.006,.204,.001]])
 }
}
function vestments(g:Relief){
 const levels=[[.989,.525,.364],[1.028,.533,.37],[1.127,.518,.357],[1.398,.49,.341],[1.76,.454,.321],
  [2.123,.43,.315],[2.363,.445,.315],[2.545,.449,.294],[2.669,.485,.263],[2.734,.415,.228],[2.81,.19,.181],[2.83,.148,.156]]
 g.profile(dull,levels,g.high?96:58,(p,a,i)=>{
  const top=i/(levels.length-1)
  const wave=a*13+.36*sin(a*5+top*3)+top*1.1+.61*top*sin(a*4+top*5)
  const fold=(.029*cos(wave)+.011*cos(wave*2)+.018*sin(7*a-top))*(1-top*.8)
  p.x+=sin(a)*fold;p.z+=cos(a)*fold;p.y+=.023*sin(3*a+1.23)*(1-top)
  return .85+.21*cos(wave)+.13*cos(wave*2)
 })
 const courses=g.high?60:34,hem:Section[]=[]
 g.profile(patina,[[2.454,.59,.312],[2.493,.592,.322],[2.618,.546,.309],[2.708,.471,.255],[2.81,.296,.214],
  [2.832,.212,.188],[2.865,.175,.179]],courses,(p,a,i)=>{
  const fall=1-i/6,pleat=cos(11*a+i*.49+.52*sin(4*a))
  const drape=.013*fall*pleat
  p.y-=fall*(.089*cos(a)+.045*sin(a+.7))+.004*pleat*fall
  p.x+=drape*sin(a);p.z+=(.053+drape)*cos(a)
  if(i===0)hem.push([p.x,p.y,p.z,.009])
  return .87+.15*pleat+.075*sin(7*a)+.11*fall
 })
 g.tube(lit,hem,1,g.high?6:5,true)
 g.profile(bronze,[[2.749,.177,.173,.013],[2.8,.182,.162,.023],[2.96,.144,.139,.035],[3.062,.137,.127,.046]],20)
 for(const s of [-1,1]){
  // A contoured back seats each band against the pleats. Sample the same
  // centreline for both halves of each cross, including over the shoulder.
  const stole:Section[]=[[.228,1.018,.376,.064],[.23,1.23,.371,.065],[.194,1.75,.338,.064],
   [.19,2.171,.33,.063],[.191,2.442,.365,.064],[.208,2.612,.347,.066],[.214,2.744,.261,.067],[.183,2.81,.172,.054]]
  const section=(y:number)=>{
   let i=1
   while(i<stole.length-1&&stole[i][1]<y)i++
   const a=stole[i-1],b=stole[i],u=(y-a[1])/(b[1]-a[1])
   return [(a[0]+u*(b[0]-a[0]))*s,a[2]+u*(b[2]-a[2])]
  }
  g.profile(bronze,stole.map(([x,y,z,w])=>[y,w,.019,z,x*s]),12,(p,a,i)=>{
   const k=cos(a)
   if(k<0)p.z=stole[i][2]+k*.088
   return .86+.16*k+.075*sin(i*2+a)
  })
  for(const a of [-1,1])g.tube(bright,stole.map(([x,y,z])=>[(x+.054*a)*s,y,z+.009,.005]),1,5)
  function inlay(y:number,w:number,h:number,offset:number){
   const breaks=stole.map(p=>p[1]).filter(v=>v>y-h&&v<y+h)
   const rows=[y-h,...breaks,y+h].map(v=>{
    const [x,z]=section(v)
    return [v,w,.006,z+offset,x]
   })
   g.profile(patina,rows,8,(p,a,i)=>{
    const u=sin(a),v=cos(a)
    p.x=rows[i][4]+Math.sign(u)*Math.abs(u)**.24*w
    p.z=rows[i][3]+Math.sign(v)*Math.abs(v)**.24*.006
    return .86+.13*v
   })
  }
  for(const y of [1.18,1.59,2.017,2.41,2.642]){
   inlay(y,.014,.073,.02)
   inlay(y+.012,.047,.014,.021)
   const [x,z]=section(y+.012)
   g.profile(bright,[[y,.004,.004,z+.026,x],[y+.012,.013,.008,z+.027,x],[y+.024,.004,.004,z+.026,x]],7)
  }
  g.stud(bronze,s*.166,1.016,.185,.13,.078,.248)
  g.tube(dull,[[.414*s,2.665,.008,.088],[.457*s,2.588,.049,.169],[.518*s,2.365,.082,.181],
   [.55*s,2.225,.143,.17],[.541*s,2.172,.237,.136]],1.06,16)
  const elbow:Section[]=s<0?[[-.546,2.176,.21,.128],[-.566,2.244,.376,.185],[-.59,2.364,.44,.155],
   [-.599,2.494,.474,.119],[-.6,2.557,.486,.086]]:[[.547,2.161,.185,.139],[.56,2.15,.297,.154],
   [.554,2.147,.402,.134],[.512,2.162,.458,.105],[.48,2.185,.49,.085]]
  g.tube(patina,elbow,1,16)
  for(const side of [-.57,0,.57]){
   const wrinkle:Section[]=elbow.map(([x,y,z,r],i)=>[x+r*side,y-(s>0?.67:0)*r,z+(s<0?.84:.43)*r,i&&i<4?.027:.005])
   g.tube(dull,wrinkle,.8)
  }
  g.tube(bronze,elbow.slice(2).map(([x,y,z,r],i)=>[x,y,z,r+(i?.011:-.018)]),1,16)
 }
}

function hands(g:Relief){
 // Taper through the wrist to the knuckles. The two raised digits keep
 // their own relaxed arc, the bent fingers turn back towards the thumb.
 g.profile(bronze,[[2.484,.072,.054,.455,-.6],[2.558,.064,.043,.492,-.596],
  [2.614,.082,.054,.518,-.598],[2.667,.093,.058,.536,-.604],
  [2.706,.09,.049,.547,-.604],[2.729,.078,.029,.552,-.605]],g.high?16:12,(p,a,i)=>{
   const tendons=cos(8*a+i*.19)*Math.max(0,cos(a))
   p.z+=.003*tendons
   return .93+.12*tendons+.052*cos(a)
  })
 for(let i=0;i<2;i++){
  const x=-.58+.042*i,t=i?-.021:0,s=i?.013:-.004
  g.tube(lit,[[x,2.698,.554,.022],[x,2.738,.558,.023],[x+s*.43,2.782+t*.4,.556,.019],
   [x+s*.77,2.817+t*.56,.557,.02],[x+s,2.855+t,.563,.016],
   [x+s,2.882+t,.573,.015],[x+s-.003,2.894+t,.579,.012],[x+s-.004,2.899+t,.581,.006]])
 }
 g.tube(bronze,[[-.666,2.693,.545,.021],[-.673,2.739,.559,.021],[-.682,2.77,.582,.018],
  [-.683,2.779,.61,.017],[-.677,2.771,.631,.016],[-.667,2.746,.639,.014],[-.662,2.74,.637,.007]])
 g.tube(lit,[[-.622,2.699,.549,.022],[-.626,2.747,.558,.022],[-.628,2.783,.581,.019],
  [-.627,2.793,.608,.018],[-.621,2.783,.63,.016],[-.614,2.763,.637,.013],[-.609,2.754,.633,.006]])
 g.tube(lit,[[-.564,2.6,.549,.038],[-.539,2.642,.569,.034],[-.535,2.689,.59,.028],
  [-.557,2.722,.611,.024],[-.585,2.742,.619,.019],[-.599,2.7505,.6225,.015],[-.608,2.7535,.6255,.007]])
 gospel(g)
}

// Bind the boards, fore-edge and supporting hand in one tilted frame.
// The forearm approaches below the lower board, away from the page block.
function gospel(g:Relief){
 const lean=-.1,c=cos(lean),s=sin(lean)
 const at=(u:number,v:number,z:number):[number,number,number]=>[.369+c*u-s*v,2.56+s*u+c*v,z]
 const section=(u:number,v:number,z:number,r:number):Section=>[...at(u,v,z),r]
 const board=(color:number,z:number,w:number,h:number,d:number,r:number)=>
  g.slab(color,at(0,0,z),[w,h,d],r,lean)
 board(deep,.4885,.394,.515,.03,.013)
 board(lit,.558,.374,.478,.111,.011)
 board(bronze,.628,.394,.515,.031,.013)
 board(patina,.646,.332,.451,.013,.006)
 // Rounded spine, gilded bands, lightly incised leaf edges and cover filet.
 g.tube(dull,[section(-.177,-.249,.557,.018),section(-.177,-.235,.557,.026),
  section(-.177,.235,.557,.026),section(-.177,.249,.557,.018)],2.94,12)
 for(const v of [-.194,-.123,.123,.194])g.tube(lit,[-.061,-.032,0,.032,.061].map(z=>
  section(-.177-.026*Math.sqrt(1-(z/.077)**2),v,.557+z,.005)),1,5)
 for(const z of [.523,.551,.575,.598]){
  g.tube(bronze,[-.223,-.11,0,.116,.223].map(v=>section(.187,v,z+.0015*sin(26*v),.0017)),1,4)
  g.tube(bronze,[-.166,0,.17].map(u=>section(u,-.239,z,.0015)),1,4)
 }
 const border:Section[]=[]
 for(let i=0;i<4;i++)for(let j=0;j<=3;j++){
  const a=(i+j/3)*Math.PI*.5
  border.push(section((i<2?.147:-.147)+.015*sin(a),(i===0||i===3?.207:-.207)+.015*cos(a),.652,.0036))
 }
 g.tube(lit,border,1,6,true)
 g.slab(bright,at(0,0,.660),[.039,.323,.016],.007,lean)
 g.slab(bright,at(0,.053,.661),[.219,.036,.018],.007,lean)
 for(const i of [-1,1])for(const j of [-1,1]){
  g.stud(lit,...at(.176*i,.235*j,.646),.014,.014,.009)
 }
 const n=g.high?28:18
 g.tube(lit,Array.from({length:n},(_,i)=>{
  const a=i*2*Math.PI/n
  return section(.063*cos(a),.053+.063*sin(a),.657,.006)
 }),1,g.high?6:5,true)
 g.stud(bronze,...at(0,.053,.674),.022,.022,.01)

 // Rows are height, half-width, half-depth and section centre. Horizontal
 // sections keep the pads tangent to the cover as the fingers curl around it.
 function grip(tone:number,rows:number[][],n:number){
  g.profile(tone,rows,n,(p,a,i)=>{
   p.set(...at(p.x,p.y,p.z))
   return .88+.14*cos(a)+.045*sin(i*2)
  })
 }
 grip(bronze,[[-.374,.029,.021,.517,.142],[-.356,.061,.047,.532,.136],
  [-.33,.092,.063,.552,.115],[-.304,.101,.074,.57,.106],
  [-.277,.093,.069,.575,.099],[-.2572,.078,.052,.585,.093]],g.high?16:12)
 for(let i=0;i<4;i++){
  const x=.042+.035*i,top=[-.144,-.132,-.148,-.178][i]
  const r=i===3?.014:.016
  grip(lit,[[-.326,.014,.022,.609,x+.01],[-.304,.021,.032,.641,x+.006],
   [-.281,.02,.025,.668,x+.002],[-.257,.018,.02,.671,x],
   [-.226,.017,.017,.674,x],[(top-.219)/2,r,.016,.67,x-.002],
   [top-.014,r,.015,.6674,x-.004],[top-.005,r*.83,.011,.664,x-.005],
   [top,r*.49,.006,.662,x-.006]],g.high?10:8)
 }
 grip(bronze,[[-.341,.021,.032,.536,.163],[-.316,.035,.035,.54,.183],
  [-.284,.03,.031,.552,.209],[-.247,.026,.027,.558,.22],[-.215,.024,.024,.56,.214],
  [-.171,.02,.021,.565,.207],[-.158,.013,.015,.563,.204],[-.154,.007,.008,.56,.203]],g.high?12:8)
}

export function bronzeFigure(root:T.Group,high:boolean,grain:T.Texture){
 const g=new Relief(high)
 vestments(g);portrait(g);hands(g)
 g.loop(lit,0,3.192,-.143,.365,.365,.021)
 g.loop(bronze,0,3.192,-.15,.399,.399,.007)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  const x=.38*cos(a),y=3.192+.38*sin(a)
  g.profile(bright,[[-.017,.006],[-.007,.016],[.007,.016],[.017,.006]].map(([h,r])=>
   [y+h,r,r,-.143,x]),high?9:6)
 }
 g.bake(root,'Bari · bronzo',new T.MeshStandardMaterial({vertexColors:true,metalness:.37,roughness:.5,map:grain}))
}
