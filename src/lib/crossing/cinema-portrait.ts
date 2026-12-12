// The witnesses. Each reel pairs a character with an object that changes
// between the establishing shot and the countershot. All drawing is local.
type Mark=[number,number]|[number,number,number,number]|[number,number,number,number,number,number]
type Pen=CanvasRenderingContext2D
const {PI,sin,cos}=Math
const TAU=2*PI
const ink='#170f24',coal='#2c2138',white='#fff7da',honey='#ffcc78',paper='#f7e1be'
const skins=[
  ['#ffd4ad','#df8c73','#a95256','#ffebc5'],
  ['#c97e59','#99464a','#733140','#ffbe82'],
  ['#a05a48','#79374a','#55263b','#fca872'],
  ['#f5b688','#c86454','#8a3d4d','#ffddaa'],
  ['#f8d7bd','#c78e84','#935663','#fff4d2']
]
const hair=[
  ['#21182c','#41344b','#777091'],['#622334','#a9493a','#f49850'],
  ['#29283c','#354d61','#6ca59e'],['#80615c','#c39474','#ffe6ab'],
  ['#463147','#908098','#f4e3d8'],['#231925','#3c273a','#885357']
]
// Skin, hair palette, silhouette, mirror, final mood, tilt in radians.
// Moods 0 = call, 1 = grief, 2 = quiet defiance, 3 = recognition.
const cast=[
  [3,0,0,0,2,-.08],[1,1,1,1,0,.03],[2,5,2,0,0,.11],[4,2,3,1,2,-.12],
  [1,0,4,0,1,-.04],[2,0,5,1,3,.13],[4,1,2,0,0,.06],[3,4,3,1,2,-.1],
  [0,5,1,0,2,-.04],[2,2,2,1,0,.06],[3,0,6,0,3,-.08],[1,1,0,1,0,.12],
  [2,4,5,0,2,.05],[0,2,4,1,1,-.08],[1,5,6,0,0,-.12],[4,4,1,1,1,.08],
  [3,0,3,0,3,.03]
]
function drawing(g:Pen){
  function outline(commands:Mark[]){
    g.beginPath()
    g.moveTo(commands[0][0],commands[0][1])
    for(let i=1;i<commands.length;i++){
      const m=commands[i]
      if(m.length===2)g.lineTo(...m)
      else if(m.length===4)g.quadraticCurveTo(...m)
      else g.bezierCurveTo(...m)
    }
  }
  function shape(color:string,...commands:Mark[]){
    outline(commands);g.closePath();g.fillStyle=color;g.fill()
  }
  function pen(color:string,width:number,...commands:Mark[]){
    outline(commands);g.lineWidth=width;g.strokeStyle=color;g.stroke()
  }
  function paint(color:string,x:number,y:number,w:number,h:number){
    g.fillStyle=color;g.fillRect(x,y,w,h)
  }
  function oval(color:string,x:number,y:number,rx:number,ry:number,turn=0){
    g.beginPath();g.ellipse(x,y,rx,ry,turn,0,TAU);g.fillStyle=color;g.fill()
  }
  function ring(color:string,x:number,y:number,r:number,width:number){
    g.beginPath();g.arc(x,y,r,0,TAU);g.lineWidth=width;g.strokeStyle=color;g.stroke()
  }
  function layer(x:number,y:number,s:number,r:number,draw:()=>void){
    g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);draw();g.restore()
  }
  function cut(path:Mark[],draw:()=>void){
    g.save();outline(path);g.closePath();g.clip();draw();g.restore()
  }
  return {shape,pen,paint,oval,ring,layer,cut}
}
type Tools=ReturnType<typeof drawing>
const smooth=(a:number)=>{
  const u=Math.min(1,Math.max(0,a));return u*u*(3-2*u)
}

// A divided frame, seen once in the institution's colours and again in the
// colours of the march. The crowd carries silhouettes, never printed text.
function procession(d:Tools,id:number,t:number,u:number,red:string){
  const {oval,pen,shape,paint,layer}=d
  const water=id===4||id===5||id===13
  paint(ink,-60,-60,1160,720)
  shape(red,[-64,25],[1080,-90],[1080,524],[-64,655])
  oval(paper,251,242,219,218)
  oval(white,233,238,193,194)
  for(let i=0;i<13;i++){
    const y=30+29*i
    const x=430+41*sin(t*.4+i*4.8)
    shape(red,[x,y],[1010,y-76],[1075,y-22],[x-125,y+9])
  }
  for(let i=0;i<11;i++){
    const x=(i*89+9*t)%953-110,y=44+(i*59)%309
    shape(paper,[x,y],[x+56,y-6],[x+103,y-5],[x+41,y+1])
  }
  if(water){
    for(let j=0;j<5;j++){
      const y=336+34*j,color=[red,coal,red,paper,ink][j]
      for(let i=-1;i<10;i++){
        const x=i*122+17*sin(j+t)
        shape(color,[x,y+68],[x,y+11],[x+27,y+17,x+73,y-42,x+108,y-21],
          [x+75,y-20,x+97,y+21,x+124,y+11],[x+124,y+68])
      }
    }
  }else{
    for(let i=0;i<12;i++){
      const x=-19+i*65,y=317+52*sin(i*3.48+id)
      paint(coal,x,y,66,235)
      paint(ink,x,y,10,235)
      paint(ink,x+24,y-31,3,31)
      for(let j=0;j<4;j++)paint(j%3===0?red:paper,x+24+j*9,y+12,5,23)
    }
  }
  for(let row=0;row<2;row++){
    const col=row?ink:coal
    for(let i=-1;i<14;i++){
      const k=i*1.72+id*.43+row
      const x=i*55+18*row+8*sin(k+t*.6),y=455+55*row+13*cos(k)-17*u
      const lift=32+18*sin(k+t)+51*u
      layer(x,y,1+row*.28,.14*sin(k),()=>{
        oval(col,0,0,15,19)
        shape(col,[-41,119],[-28,36,-16,11],[11,8],[37,25,48,119])
        pen(col,13,[13,25],[31,8],[30,-lift])
        shape(col,[23,-lift+4],[18,-lift-11],[27,-lift-20],[40,-lift-13],[36,-lift+4])
        pen(red,2,[22,-lift-9],[32,-lift-5],[30,-lift])
        if((i+id)%4===0){
          pen(col,4,[30,11],[26,-lift-47])
          shape(col,[23,-lift-49],[5,-lift-80],[-65,-lift-19],[-89,-lift-51],
            [-53,-lift+2],[-9,-lift-38],[25,-lift-21])
          pen(red,3,[22,-lift-37],[-2,-lift-62],[-42,-lift-26])
        }
      })
    }
  }
}
function allegory(d:Tools,id:number,t:number,u:number,red:string){
  const {oval,shape,paint,pen,ring,layer}=d
  function bird(x:number,y:number,s:number,a:number){
    const flap=sin(5*t+x)*13
    layer(x,y,s,a,()=>{
      shape(ink,[-48,-30+flap],[-6,-15],[0,-5],[27,-25-flap],[55,-19-flap],
        [14,0],[4,10],[-11,14],[-1,2])
      shape(white,[-48,-30+flap],[-7,-12],[4,2],[-12,-2])
      shape(paper,[0,-2],[27,-25-flap],[48,-20-flap],[8,1])
    })
  }
  function page(x:number,y:number,r:number){
    layer(x,y,1,r,()=>{
      shape(ink,[-64,-79],[34,-79],[66,-46],[66,84],[-64,84])
      shape(paper,[-57,-73],[29,-73],[59,-43],[59,77],[-57,77])
      shape(red,[30,-72],[30,-43],[58,-43])
      for(let j=0;j<4;j++)paint(ink,-42,-23+j*16,85-j*8,6)
      oval(red,29,44,14,14)
    })
  }
  function gaze(x:number,y:number,k:number){
    layer(x,y,k,0,()=>{
      shape(ink,[-102,-2],[1,-103,102,-2],[10,91,-102,-2])
      shape(paper,[-84,0],[2,-73,86,-2],[4,67,-84,0])
      oval(red,19-24*u,0,33,34);oval(ink,19-24*u,0,19,30)
      oval(white,10-24*u,-12,7,8)
    })
  }
  function drop(x:number,y:number,s:number){
    layer(x,y,s,0,()=>{
      shape(ink,[0,-61],[1,-38,37,-12,36,13],[36,61,-38,61,-36,12],[-35,-13,-6,-37,0,-61])
      shape(red,[0,-44],[4,-33,30,-5,28,12],[26,53,-28,48,-28,13],[-29,-4,-1,-31,0,-44])
      pen(white,4,[-8,-12],[-29,17,-12,25])
    })
  }
  function card(x:number,y:number,k:number){
    layer(x,y,k,-.09,()=>{
      paint(ink,-62,-35,124,70);paint(white,-55,-28,110,56)
      for(let i=0;i<7;i++)paint(ink,-41+i*12,-20,3+(i%3),40)
    })
  }
  // Coordinates are relative to the centre of the eclipsed sun.
  switch(id){
    case 0:{
      page(-67,-1,-.25);page(63,-13,.23);page(0,22,-.03)
      for(let i=0;i<4;i++){
        const y=-50+i*39,gap=(49+13*i)*u
        shape(ink,[-227,y-7],[-gap-9,y],[-gap+4,y+11],[-gap-13,y+20],[-230,y+20])
        shape(ink,[gap-15,y],[235,y-7],[198,y+21],[gap-3,y+22],[gap+6,y+9])
      }
      if(u>.3)gaze(1,4,.76*u)
      break
    }
    case 1:{
      for(let j=0;j<6;j++){
        const x=j*44-118,y=104-j*15*u
        paint(ink,x,y-104,20,122+j*16*u);oval(ink,x+10,y-123,15,16)
        pen(ink,9,[x+1,y-95],[x-11,y-69],[x-2,y-46])
      }
      for(const s of [-1,1])layer(s*4,-47,.98,s*u*.52,()=>{
        paint(ink,0,-47,209*s,51)
        for(let i=1;i<20;i++)paint(paper,i*s*10,-46,3,i%4?18:32)
      })
      break
    }
    case 2:{
      const tilt=-.21+.53*u
      pen(ink,13,[0,-176],[0,100]);oval(red,0,-66,21,21)
      layer(0,-66,1,tilt,()=>pen(ink,10,[-149,0],[149,0]))
      for(const s of [-1,1])layer(120*s*cos(tilt),-66+120*s*sin(tilt),1,0,()=>{
        pen(ink,4,[-64,124],[0,0],[64,124])
        if(s<0){
          oval(ink,0,103,54,24);oval(honey,0,99,49,21)
          for(let j=-1;j<2;j++)pen(ink,4,[j*22-6,83],[j*22+5,95])
        }else{
          shape(ink,[-51,59],[0,21],[51,59])
          for(let i=0;i<4;i++)paint(ink,-41+24*i,63,12,56)
        }
        shape(red,[-75,119],[0,211,75,119])
      })
      break
    }
    case 3:{
      for(let j=0;j<3;j++){
        const y=-86+j*86,drift=sin(t*3+j)*8
        shape(ink,[-149,y],[-77,y-40],[-80,y+40]);paint(ink,-169,y-14,40,28)
        pen(red,7,[-57,y],[2,y-33+drift,12,y+36-drift,70,y])
        pen(ink,4,[-57,y+11],[3,y-17,16,y+46,70,y+11])
        gaze(119+drift,y,.57)
      }
      pen(ink,7,[-147,-87],[-219,-24,-208,44,-147,86])
      break
    }
    case 4:{
      layer(60,-55+77*u,.83,.09*u,()=>{
        shape(ink,[-95,78],[-95,-16],[-121,-16],[0,-107],[124,-16],[95,-16],[95,78])
        paint(red,-30,3,60,75);paint(paper,42,-3,31,34)
      })
      for(let i=0;i<4;i++)pen(red,9,[-56,40+17*i],[0,18+17*i,103,70+17*i,179,31+17*i])
      layer(-82,13,1,-.31+.06*sin(t*3),()=>{
        ring(ink,0,-73,52,21);ring(honey,0,-73,53,7)
        paint(ink,-13,-24,26,168);paint(ink,0,84,54,27);paint(ink,0,123,36,23)
        paint(honey,-4,-24,6,121)
      })
      break
    }
    case 5:{
      for(let i=-3;i<=3;i++)layer(i*62,-42-(65*u*Math.abs(i)),1,-.31,()=>{
        pen(ink,17,[-24,-16],[33,-16,45,19,-28,16],[-51,16,-53,-16,-24,-16])
      })
      layer(-38+60*u,55+7*sin(4*t),1,.09*sin(t*4),()=>{
        shape(ink,[-126,-20],[117,-20],[83,23],[-68,33])
        shape(red,[-104,-16],[36,-114],[26,-16])
        pen(white,4,[-48,-19],[29,-100])
      })
      bird(72,-105,1,.22)
      break
    }
    case 6:{
      for(let j=0;j<18;j++)layer(0,-26,1,j*TAU/18+t*.16,()=>paint(red,-5,85,10,57))
      oval(red,0,-26,74,74)
      for(let j=0;j<18;j++){
        const y=(j*71+t*136)%274-137,x=j*23-186
        pen(ink,3,[x,y],[x-11,y+27])
      }
      layer(12,65-125*u,.96,.2-.36*u,()=>{
        pen(ink,7,[0,-48],[0,87],[-1,119,23,105])
        shape(ink,[-154,0],[-132,-130,125,-153,154,0],[99,-26,56,2],[8,-21,-48,2],[-98,-19,-154,0])
        shape(coal,[-139,-12],[-62,-122,43,-125,124,-32],[8,-82,-139,-12])
      })
      break
    }
    case 7:{
      pen(ink,6,[-113,-232],[-65,-143],[-66,-99])
      ring(ink,-66,-93,19,7)
      oval(ink,-65,9,91,92);oval(paper,-65,9,81,81)
      layer(-65,9,1,0,()=>{
        for(let j=0;j<12;j++)layer(0,0,1,TAU*j/12,()=>paint(ink,-2,61,5,15))
        layer(0,0,1,t*1.72,()=>pen(red,6,[0,13],[0,-69]))
        pen(ink,7,[0,0],[34,-25])
      })
      for(let j=0;j<3;j++)layer(29+j*56,90-85*u+17*j,1,.19*j-.15,()=>{
        pen(ink,9,[0,120],[0,0]);oval(ink,0,0,43,43);ring(red,0,0,32,5)
      })
      break
    }
    case 8:{
      layer(-36,-67,1,.25+.25*u,()=>{
        paint(ink,-110,-49,194,88);paint(coal,-94,-30,158,17)
        shape(ink,[84,-35],[135,-18],[135,36],[84,30])
        oval(red,135,6,17,33);oval(white,139,3,6,16)
        pen(ink,16,[-46,9],[-52,96],[-140,95])
      })
      gaze(61-27*u,77,.97+u*.36)
      break
    }
    case 9:{
      layer(-4,-2,1,-.38,()=>{
        pen(ink,29,[-111,-33],[-204,-75,-190,95,-101,54],[114,-44],[208,-94,210,82,106,58],[-111,-33])
        pen(red,5,[-111,-33],[-204,-75,-190,95,-101,54],[114,-44],[208,-94,210,82,106,58],[-111,-33])
      })
      paint(ink,-78,9,156,117);paint(red,-53,20,106,9)
      if(u<.5)page(0,-54,.19)
      else bird(-5,-87,2.1,-.34)
      break
    }
    case 10:{
      layer(8,-5,1.1,t*.16,()=>{
        ring(ink,0,0,117,43)
        for(let j=0;j<12;j++)layer(0,0,1,j*TAU/12,()=>paint(ink,-15,113,30,43))
      })
      layer(-43+84*u,-9,1,-.16+u*.44,()=>{
        for(let j=0;j<6;j++)layer(0,0,1,j*PI/3,()=>oval(red,0,37,11+14*u,48))
        oval(ink,0,0,18,18);oval(honey,0,0,8,8)
      })
      break
    }
    case 11:{
      shape(ink,[-192,-64],[-60,-31],[22,-84],[140,-19],[14,45],[-48,28],[-186,39])
      for(let j=0;j<3;j++){
        const a=j*47+36
        pen(red,7,[a,-95+j*13],[a+62,-23,a-4,69])
      }
      for(let i=0;i<5;i++)bird(-114+65*i+23*u,62-25*i-60*u,.91,-.17*i)
      break
    }
    case 12:{
      for(let i=0;i<3;i++){
        const x=-126+i*73,y=26-34*i
        paint(ink,x,y,40,122+34*i);paint(red,x,y+11,40,15)
        for(let j=0;j<6;j++){
          const r=19+j*4
          oval(coal,x+18+j*8+9*sin(i+t+j),y-13-15*j,r,r*.79)
        }
      }
      layer(77,23-48*u,1,.16,()=>{
        shape(red,[-14,100],[-64,-18,36,-60,69,-132],[103,11,45,63,-14,100])
        pen(ink,5,[-43,149],[-3,62,52,-54]);pen(white,4,[-12,76],[58,9])
      })
      break
    }
    case 13:{
      for(let i=0;i<7;i++){
        const x=-143+i*49
        oval(ink,x,-81+15*cos(i),39,41)
        pen(ink,6,[x,-83],[x,16],[x+18,36],[x+18,98])
        oval(red,x+18,104,8,8)
      }
      paint(ink,-126,-109,247,62)
      for(let j=0;j<3;j++){
        paint(red,-106,-120+22*j,204,12)
        for(let i=0;i<4;i++)oval(white,45+i*13,-114+22*j,3,3)
      }
      oval(white,0,63,70,69);drop(0,66-23*u,1.28)
      break
    }
    case 14:{
      for(let j=0;j<6;j++){
        const x=-133+j*47,y=44-13*j
        oval(ink,x,y,19,21);shape(ink,[x-25,130],[x-24,y+13],[x+26,y+16],[x+30,130])
        shape(red,[x-29,y+27],[x+32,y+27],[x+24,y+50],[x-26,y+50])
      }
      layer(130-133*u,-29,.93+u*.16,.07-.16*u,()=>{
        for(const x of [-1,1])for(const y of [-1,1]){
          pen(ink,14,[x*76,y*110],[x*147,y*110],[x*147,y*55])
          pen(honey,4,[x*76,y*110],[x*147,y*110],[x*147,y*55])
        }
      })
      break
    }
    case 15:{
      for(let j=0;j<5;j++)card(-91+j*46,-99+10*cos(j+t),.72)
      const beat=1+.088*sin(6*t)
      layer(12,40,beat,0,()=>{
        shape(red,[0,105],[-75,32,-151,-42,-92,-84],[-46,-118,-8,-72,0,-52],
          [35,-120,113,-108,113,-44],[113,1,44,74,0,105])
        const k=1-u*.61
        pen(ink,10,[-188,0],[-83,0],[-61,-20*k],[-32,24*k],[-2,-82*k],[24,54*k],[51,0],[184,0])
        pen(white,4,[-188,0],[-83,0],[-61,-20*k],[-32,24*k],[-2,-82*k],[24,54*k],[51,0],[184,0])
      })
      break
    }
    case 16:{
      paint(ink,-170,-126,340,185);paint(paper,-154,-107,308,148)
      gaze(0,-38,1+.46*u)
      for(const s of [-1,1])layer(0,0,1,0,()=>{
        shape(red,[s*191,-162],[s*(27+80*u),-159],[s*81,-20,s*194,105],[s*198,-132])
      })
      for(let j=0;j<6;j++){
        const x=-133+j*55
        oval(ink,x,84,29,26);paint(ink,x-29,81,58,50)
        if(u>.3)gaze(x,91,.25)
      }
    }
  }
}

function witness(d:Tools,id:number,t:number,u:number,red:string,still:boolean){
  const {oval,shape,pen,paint,ring,layer,cut}=d
  const [tone,palette,style,,mood,tilt]=cast[id]
  const [skin,half,deep,light]=skins[tone]
  const [mane,lock,shine]=hair[palette]
  const wind=still?0:sin(t*3.5+id*.53),sway=still?0:sin(t*2.15+.7)
  const cry=mood===0?u:0,sad=mood===1?u:0,defy=mood===2?u:0,smile=mood===3?u:0
  const opening=t<2
  const eyelid=still?1:1-.98*Math.exp(-(((t-(opening?.51+.027*(id%6):6.81+.04*(id%4)))/.073)**2))
  const glance=still?0:smooth((t-(opening?.48:6.62))/.32)
  const focus=opening?-7-8*glance:-10+14*glance
  const breath=still?0:sin(4.6*t)
  // Cloth arcs radiate from a fixed clavicle. The far scarf end has its
  // own delayed pose so the figure remains rooted to the lower frame.
  shape(ink,[-270,336],[-252,189,-138,202,-73,142],[91,126],
    [149,174,320,180,387,331],[309,449],[-284,449])
  shape(coal,[-248,362],[-242,235,-151,204,-74,182],[64,154],
    [215,199,325,217,362,361],[253,295],[192,382])
  shape(red,[-246,352],[-239,240,-172,217,-113,208],[-172,233,-194,270,-200,301],
    [-163,268],[-204,350])
  shape(ink,[22,161],[111,120],[157,175],[113,224],[99,299],[-10,338],[-107,187])
  shape(half,[-55,65],[83,33],[92,138],[108,201],[31,267],[-53,209])
  shape(deep,[-50,111],[64,57],[93,144],[-24,217],[-53,191])
  shape(skin,[65,122],[98,138],[78,208],[29,227])
  shape(ink,[-37,271],[-132,212],[-108,153],[-62,166],[-50,231])
  shape(paper,[-45,246],[-117,209],[-101,161],[-80,184])
  shape(ink,[49,277],[108,163],[198,113],[177,213],[225,227],[110,294],[13,386])
  shape(red,[73,267],[115,173],[187,130],[138,218],[180,227],[77,302],[23,374])
  pen(white,3,[175,149],[130,221],[157,227])
  pen(lock,5,[269,280],[206,265],[139,336])
  for(let i=0;i<6;i++)pen(ink,3,[150+i*9,281-i*6],[165+i*11,300-i*6])
  if([1,4,5,11,12,14].includes(id)){
    const tail=wind*14
    shape(ink,[-91,194],[-208,230,-245,167,-363,176+tail],[-404,194+tail],[-321,198+tail],[-391,219+tail],[-238,196,-181,304,-76,260])
    shape(red,[-96,208],[-200,241,-249,173,-369,183+tail],[-298,198+tail],[-342,204+tail],[-239,200,-174,275,-82,259])
    shape(red,[-122,157],[-93,192,42,224,145,154],[129,240],[12,298],[-104,247])
    shape(ink,[-119,185],[-32,243,92,203],[128,178],[54,221],[118,213],[23,257],[-99,208])
    pen(honey,3,[-101,235],[-24,258,8,259])
  }
  layer(0,breath*3-9*u,1,tilt+.026*sway-.047*cry+.069*sad,()=>{
    // Back volume. The seven silhouettes have different negative spaces.
    if(style===0||style===4||style===6){
      shape(ink,[71,-152],[267,-110,146,101,304+24*wind,139],
        [222,145,211,119],[245,188,306,191+18*wind],[155,243,106,117],[127,206],[28,58])
      shape(mane,[86,-116],[251,-60,142,102,272+24*wind,135],
        [219,137,178,88],[192,159,236,190],[155,177,89,82])
      pen(lock,9,[132,-28],[171,113,209,138])
    }
    if(style===0||style===6){
      oval(ink,127,-154,89,79,.14)
      oval(mane,130,-164,78,59,.14)
      for(let i=0;i<4;i++)pen(lock,5,[122+i*17,-209],[205+i*6,-163,154,-117])
      pen(red,20,[70,-188],[135,-170,147,-100])
      pen(honey,4,[80,-185],[139,-158,142,-108])
    }
    oval(ink,-3,-43,177,193,-.16)
    oval(mane,-3,-47,171,182,-.16)
    if(style===2||style===5){
      for(let i=0;i<11;i++){
        const a=-.22+i*.339,x=158*cos(a),y=-65-145*sin(a)
        const r=(style===2?49:29)+10*cos(i*4)
        oval(ink,x,y,r+6,r+7);oval(mane,x,y,r,r)
        pen(lock,4,[x-r*.79,y],[x-r*.7,y-r*.77,x+r*.23,y-r*.67])
      }
    }
    // Three-quarter view. The contour bends under the cheek and never
    // passes over the mouth, even on the shouted vowels.
    const jaw=cry*(18+2*breath)
    const face:Mark[]=[[-149,-51],[-145,-202,58,-209,126,-110],[151,-64,122,16,104,55],
      [87,106,19,157+jaw,-42,181+jaw],[-66,191+jaw,-82,182+jaw,-91,162+jaw],
      [-121,126+jaw*.64,-146,97,-148,53],[-151,19,-146,7,-149,-51]]
    shape(ink,...face)
    cut(face,()=>{
      paint(skin,-148,-190,276,393+jaw)
      shape(half,[-171,-172],[202,-174],[167,220],[-86,215],[-103,159+jaw],
        [-62,178+jaw,33,122,37,86],[83,68,67,13,91,-24],[31,-82,4,-66],[-64,-91],[-91,-71],[-158,-75])
      shape(deep,[106,-126],[154,-100],[112,67],[41,124],[83,68,88,-12])
      shape(half,[-155,-53],[-127,-68,-91,-35],[-114,14],[-140,38],[-134,104],[-154,116])
      shape(light,[-79,-43],[-42,-68,-15,-24],[-41,14],[-24,43],[-64,25])
      shape(light,[-46,57],[-7,39,41,46],[22,62],[2,62],[-26,83])
      shape(half,[-20,102],[15,84,42,68],[17,105],[38,97],[-7,134],[-63,167])
      shape(deep,[53,62],[92,17,88,-96],[142,-64],[113,111],[21,137])
      pen(light,7,[-139,43],[-134,111,-84,163+jaw])
      for(let j=0;j<7;j++){
        const x=22+j*6;pen(deep,1.35,[x,42-j*.68],[x-7,54-j*.64])
      }
      if([0,2,5,7,13,14].includes(id)){
        for(let i=0;i<10;i++)oval(deep,-52+9*i,46+4*sin(5*i+id),1+i%3*.45,1.33)
      }
    })
    pen(ink,5,...face)
    // Ear, inner helix and a pendant catching the object colour.
    layer(121,19,1,.27,()=>{
      shape(ink,[-18,-38],[36,-79,58,-14,11,33],[3,52,-27,46,-26,20])
      shape(half,[-15,-30],[30,-67,47,-12,6,32],[-7,42,-20,32,-20,17])
      pen(light,4,[-9,-26],[19,-48,32,-26,24,-8])
      shape(deep,[-6,13],[-8,-24,31,-38,13,-8],[3,-13],[9,9])
      oval(ink,-6,32,8,8);oval(honey,-6,31,5,5)
      if(id%3!==1)layer(-6,35,1,.06+wind*.1,()=>{
        pen(ink,3,[0,1],[0,42]);ring(honey,0,21,11,3)
        shape(ink,[0,30],[10,51],[0,67],[-10,51]);oval(red,0,50,5,11)
      })
    })
    // The compressed far eye shares the same sight line, but not the same
    // catchlight. The iris and the lower lashes disappear under the lid.
    for(const s of [-1,1]){
      const near=s===1
      const x=near?3:-109,y=near?1:0
      const wide=1+.088*cry-.19*defy-.12*smile
      const height=(near?31:26)*eyelid*wide
      const crease=20*(cry+defy)-17*sad-7*smile-7
      layer(x,y,1,near?-.092:.059,()=>{
        const w=near?52:32
        const top:Mark[]=[[-w,3],[-w*.53,-height*1.29,w*.42,-height*1.42,w,0]]
        const bottom:Mark[]=[[w,0],[w*.67,height*.68,-w*.31,height*.86,-w,3]]
        const aperture:Mark[]=[...top,bottom[1]]
        const brow=near?ink:coal
        // Push the inner brow down on the shout, lift it independently on grief.
        layer(0,-39-6*cry+4*sad,1,0,()=>{
          const a=-s*crease*.64+3*breath
          const b=s*crease*.63
          shape(brow,[-w-1,a],[-w*.53,a-18,w*.4,b-21,w+5,b],
            [w*.38,b-10,-w*.26,a-5,-w+1,a+5])
          pen(deep,1.8,[-w*.43,a+6],[w*.13,b-3,w*.73,b+5])
        })
        shape(white,...aperture)
        cut(aperture,()=>{
          const k=near?1:.72
          const iris=focus*k-1.6*s,down=2+5*(1-u)-3*cry
          oval(ink,iris,down-4,24*k,30)
          oval(red,iris,down-3,20*k,26)
          oval(shine,iris,down+6,16*k,16)
          pen(honey,4,[iris-14*k,down+5],[iris,down+27,iris+14*k,down+5])
          for(let i=0;i<9;i++){
            const a=.31+i*.304
            pen(ink,1,[iris+13*k*cos(a),down+14*sin(a)],[iris+17*k*cos(a),down+18*sin(a)])
          }
          oval(ink,iris,down-6,11.3*k,18)
          shape(coal,[-w,-39],[w,-40],[w,0],[w*.3,-13,-w*.5,-16,-w,3])
          oval(white,iris-11*k,down-12,7.2*k,7.4)
          oval(white,iris-3*k,down-18,3*k,3.2)
          oval(white,iris+10*k,down+6,2.4*k,3.2)
          pen(white,2,[w*.58,height*.36],[w*.79,height*.22])
        })
        pen(ink,near?5.8:4.7,...top)
        pen(ink,2.3,...bottom)
        shape(ink,[s*w,2],[s*(w+13),-13],[s*(w-1),-6],[s*(w+4),-14],
          [s*w*.49,-height*.85-2],[s*w*.53,-height*.69])
        if(near){
          pen(deep,2,[-25,27],[9,36,37,17])
          for(let j=0;j<3;j++)pen(ink,1.6,[31+6*j,13-3*j],[36+6*j,18-3*j])
          if(sad>.15){
            const dy=21+81*sad
            shape(paper,[19,22],[38,16],[38,14,31,42,37,dy],[29,dy],[30,51,19,22])
            oval(light,33,dy,5,8);oval(white,31,dy-2,2,3)
          }
        }
      })
    }
    // A small angular bridge, two planes under the nose, open-vowel lip sync.
    shape(half,[-74,6],[-86,48],[-98,63],[-68,75],[-52,67],[-67,63])
    shape(light,[-79,24],[-96,58],[-82,62],[-75,54])
    pen(ink,2.8,[-76,24],[-81,46,-97,60],[-93,65,-80,66])
    pen(deep,2.3,[-67,70],[-62,63,-55,67])
    const vowel=cry*(31+5*breath)+2*(1-u)
    layer(-58,110+5*jaw/18,1,-.08-.12*smile,()=>{
      const lift=7*sad-11*smile-5*cry
      const width=31+9*cry
      shape(ink,[-width,1],[-19,-10*cry,-6,-2-8*cry],
        [9,-9*cry,23,lift-4*cry,width,lift],[16,8+vowel,-18,8+vowel,-width,1])
      if(vowel>6){
        shape(white,[-31,0],[-10,-9,29,-6],[24,3],[4,2,-14,8,-31,0])
        shape(deep,[-18,15],[0,9,16,14],[10,17+vowel*.24,-16,16+vowel*.2,-18,15])
      }
      pen(ink,2.7,[-width,1],[-20,-2-8*cry,-2,-1-6*cry,width,lift])
      pen(light,4,[-15,12+vowel*.74],[1,17+vowel*.74,13,10+vowel*.74])
      shape(half,[-9,24+vowel*.65],[17,17+vowel*.65],[3,29+vowel*.63])
    })
    // Hand-cut fringe, keyed wisps, and a second edge of reflected light.
    const tip=wind*10
    shape(ink,[-165,29],[-219,-213,40,-293,135,-135],[177,-48,118,16],
      [108,53+tip],[95,-39],[58,-52],[33,-107],[14,-85,20,-68],
      [-40,-99],[-19,-65],[-100,-134],[-123,-90],[-140,-39])
    shape(mane,[-163,-10],[-184,-208,27,-265,130,-132],[162,-73,116,-12],
      [109,22],[98,-53],[63,-63],[31,-121],[11,-97],[5,-131],
      [-6,-91],[-71,-149],[-52,-110],[-108,-149],[-141,-70])
    shape(lock,[-144,-73],[-127,-172,-58,-193,21,-181],
      [-36,-173,-54,-148],[-41,-169],[-106,-154,-120,-106],[-106,-134])
    shape(lock,[19,-182],[155,-160,154,-65,114,-25],[110,-80],[93,-72],[99,-92],[66,-113],[85,-119])
    shape(shine,[-145,-99],[-110,-176,-50,-177],[-85,-157],[-63,-161],[-106,-143],[-123,-119],[-117,-141])
    pen(shine,4,[54,-170],[112,-145,121,-111])
    if(style===0||style===3||style===6){
      const end=style===3?112:64
      shape(ink,[13,-176],[14,-89,-56,-85,-68+tip*.4,-8],
        [-72,-63,-26,-109,-24,-138],[-31,-76,-125,-74,-121+tip,15],
        [-170,-76,-79,-189,13,-176])
      shape(lock,[-4,-171],[-58,-138,-75,-129,-119,-69],
        [-104,-130,-62,-167,-4,-171])
      shape(ink,[59,-134],[116,-68,58,18,98+tip,end],[81+tip,23,123,-30,112,-100])
      pen(ink,3,[41,-135],[81,-62,43,-17,69+tip,27])
      if(style===3){
        shape(mane,[127,-123],[181,-44,151,82,179+tip,139],[142,118],[119+tip,148],[133,77,102,76,121,35])
        pen(shine,5,[144,-53],[142,48,147+tip,68])
      }
    }else if(style===2||style===5){
      for(let i=0;i<6;i++){
        const x=-126+i*43,y=-97+15*cos(i*4+id)
        oval(mane,x,y,32,31)
        pen(ink,4,[x-25,y-3],[x-24,y+34,x+18,y+28,x+5,y+5])
        pen(shine,3,[x-24,y-6],[x-20,y-16,x-5,y-14])
      }
    }else if(style===4){
      shape(ink,[-157,97],[-236,-131,-124,-250,-17,-247],
        [183,-272,262,-58,214,178],[143,226],[178,-31,85,-125,36,-165],
        [-50,-193,-140,-138,-157,97])
      shape(red,[-166,20],[-193,-163,-88,-240,11,-227],
        [177,-210,243,-69,200,163],[162,199],[186,33,167,-87,54,-168],
        [-77,-220,-148,-98,-166,20])
      pen(honey,5,[-158,-50],[-130,-202,32,-277,146,-111])
      pen(coal,7,[136,-162],[222,-54,189,68])
    }else{
      for(let i=0;i<6;i++){
        const x=-110+i*34,y=-76-24*sin(i*.88)
        shape(mane,[x-21,y-52],[x,y+21+tip],[x+26,y-11],[x+25,y-68])
      }
    }
    if(id===3||id===8||id===13){
      pen(ink,24,[54,-205],[208,-166,145,3])
      pen(red,7,[65,-201],[192,-152,143,-27])
      oval(ink,130,22,44,65,.19);oval(lock,135,20,36,53,.17)
      oval(ink,138,20,25,44,.16);oval(red,143,17,14,29,.19)
      pen(ink,5,[142,62],[151,146,101,151,108,194])
    }
    if(id===0||id===7||id===15){
      for(const x of [-110,4]){
        const r=x<0?39:54
        ring(ink,x,7,r,5);ring(honey,x,7,r-3,2)
        pen(white,2,[x-12,-r*.51],[x-27,3])
      }
      pen(ink,5,[-71,0],[-61,-8,-49,0])
      pen(ink,6,[56,-5],[117,-25])
    }
    if([1,5,9,11,14,16].includes(id)){
      layer(-4,-121,1,-.11+.08*sin(id),()=>{
        shape(ink,[-169,-7],[28,-39,153,-2],[161,38],[77,12,-169,32])
        shape(red,[-164,-3],[31,-34,149,3],[156,31],[100,7,-164,27])
        pen(honey,3,[-155,19],[-21,9,85,11])
        for(let i=0;i<5;i++)pen(ink,4,[58+10*i,-10],[49+10*i,12])
      })
    }
  })
}

// The caller decides which part of each eight-second reel to expose. Paint
// in logical 16:9 coordinates, preserving its active transform and alpha.
export function portrait(ctx:CanvasRenderingContext2D,id:number,seconds:number,reduced:boolean,accent:string){
  const role=cast[id]
  if(!role)return
  const returning=seconds>=4
  const elapsed=returning?seconds-6.2:seconds
  const t=reduced?(returning?7.3:.38):Math.floor(seconds*12)/12
  const arc=reduced?1:smooth(elapsed/(returning?1.38:1.26))
  const u=returning?.53+.47*arc:.22*arc
  const offset=reduced?0:arc
  const d=drawing(ctx)
  ctx.save()
  try{
    ctx.setTransform(ctx.canvas.width/1024,0,0,ctx.canvas.height/576,0,0)
    ctx.lineJoin='round';ctx.lineCap='round'
    if(role[3]){ctx.translate(1024,0);ctx.scale(-1,1)}
    procession(d,id,t,u,accent)
    d.layer(235+13*offset,208+6*sin(1.7*t),.96+.037*offset,.032*sin(t),()=>{
      allegory(d,id,t,u,accent)
    })
    // The camera reframes towards the speaker on the second cut.
    const x=returning?689-31*offset:745-18*offset
    const scale=returning?1.32+.074*offset:1.17+.053*offset
    d.layer(x,278+6*cos(id),scale,0,()=>witness(d,id,t,u,accent,reduced))
    // Deliberately sparse cel flecks, held on the same exposure as the art.
    for(let i=0;i<20;i++){
      const x=((i*389+37*id)+t*19)%1090-43,y=61+(i*83+21*id)%495-21*t
      if(x>457&&x<930&&y>109&&y<402)continue
      d.shape(i%3?paper:accent,[x,y],[x+8+i%7,y-7],[x+3,y+1],[x-4,y+2])
    }
  }finally{ctx.restore()}
}
