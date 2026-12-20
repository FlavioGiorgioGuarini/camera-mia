import * as T from 'three'

type Point = [number,number,number]
type Section = [number,number,number,number,number?]
type Joint = T.Group
type Surface = { xyz:number[], rgb:number[], triangles:number[] }

// A swept oval follows the spine of each volume. Width is across the silhouette,
// depth along its binormal. Rings share vertices, including along the seam.
export function beast(id:number, high:boolean) {
 const bull=id===0, bird=id===1, ghost=id===2, insect=id===3, deer=id===4, crab=id===5, wyrm=id===6
 const light=[0xff713b,0x65eaff,0xb387ff,0xb9f361,0x85baff,0xff3861,0xffaf45,0x40ccff][id]
 const hide=[0x613534,0xcac1ab,0x4c4272,0x1e6758,0x72594e,0x46364c,0x463032][id]
 const mantle=[0x97392a,0xf5dfb1,0x7561ab,0x78a749,0x99a6ba,0x852d47,0xa63321][id]
 const plate=[0xa66436,0xc38a31,0x65598c,0x35948a,0xb9aca0,0x675c77,0x776044][id]
 const trim=ghost||crab||deer?0xc1cfeb:0xffc674
 const chalk=0xf5deba, iron=0x292335, black=0x120f1b, blood=0x471729
 const sides=[-1,1], pi=Math.PI, tau=2*pi
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const root=new T.Group()
 root.name=['Taurus','Gryps','Umbra','Mantis','Cervus','Scorpio','Draco','Nave'][id]
 const shell=new T.MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.55,side:T.DoubleSide})
 const fire=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const forge=new Map<Joint,Map<T.Material,Surface>>()
 const glow:T.Mesh[]=[]
 function joint(parent:Joint,x=0,y=0,z=0){
  const bone=new T.Group()
  bone.position.set(x,y,z)
  parent.add(bone)
  forge.set(bone,new Map())
  return bone
 }
 function surface(j:Joint,c:number) {
  const sheets=forge.get(j)!
  const m=c===light?fire:shell
  if(!sheets.has(m)) sheets.set(m,{xyz:[],rgb:[],triangles:[]})
  return sheets.get(m)!
 }
 const tint=new T.Color()
 function vertex(s:Surface,x:number,y:number,z:number,c:number,shade:number){
  s.xyz.push(x,y,z)
  tint.setHex(c).multiplyScalar(shade)
  s.rgb.push(tint.r,tint.g,tint.b)
 }
 function sweep(j:Joint,c:number,path:Section[],n=high?10:7) {
  const s=surface(j,c),start=s.xyz.length/3, a=v(),b=v(),dir=v(),u=v(),w=v()
  const front=v(0,0,1), up=v(0,1,0)
  for(let k=0;k<path.length;k++){
   const [x,y,z,rx,ry=rx]=path[k]
   const prev=path[Math.max(0,k-1)], nextPoint=path[Math.min(path.length-1,k+1)]
   a.set(prev[0],prev[1],prev[2])
   b.set(nextPoint[0],nextPoint[1],nextPoint[2])
   dir.subVectors(b,a).normalize()
   if(!k) u.crossVectors(Math.abs(dir.z)>.94?up:front,dir).normalize()
   else u.addScaledVector(dir,-u.dot(dir)).normalize()
   w.crossVectors(dir,u)
   for(let i=0;i<n;i++){
    const f=tau*i/n, cos=Math.cos(f), sin=Math.sin(f)
    const p=cos*rx,q=sin*ry
    const shade=c===light?1:(.83+.18*(u.y*cos+w.y*sin)+.09*(u.z*cos+w.z*sin)+.045*Math.sin(i*17+k*21+x*23))
    vertex(s,x+u.x*p+w.x*q,y+u.y*p+w.y*q,z+u.z*p+w.z*q,c,shade)
    if(k){
     const idx=start+k*n+i,next=idx-i+(i+1)%n
     s.triangles.push(idx-n,next-n,idx,idx,next-n,next)
    }
   }
  }
  for(let i=1;i<n-1;i++){
   const end=start+(path.length-1)*n
   s.triangles.push(start,start+i+1,start+i,end,end+i,end+i+1)
  }
 }
 function oval(j:Joint,c:number,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0) {
  const m=high?8:5,cos=Math.cos(tilt),sin=Math.sin(tilt),s=surface(j,c)
  const n=high?12:8,start=s.xyz.length/3
  for(let k=0;k<=m;k++){
   const a=pi*(k/m-.5),r=Math.max(.002,Math.cos(a)),q=Math.sin(a)
   for(let i=0;i<n;i++) {
    const b=tau*i/n,l=r*Math.cos(b),f=r*Math.sin(b)
    vertex(s,x+cos*w*l-sin*h*q,y+cos*h*q+sin*w*l,z+d*f,c,c===light?1:.86+.16*q+.1*f)
    if(k){
     const idx=start+k*n+i,next=idx-i+(i+1)%n
     s.triangles.push(idx-n,idx,next-n,idx,next,next-n)
    }
   }
  }
 }
 function barb(j:Joint,c:number,a:Point,b:Point,t:Point,r:number,flat=1){
  sweep(j,c,[[...a,r*.62,r*flat*.75],[...b,r,r*flat],[...t,.002,.003]],high?7:5)
 }
 function hoop(j:Joint,c:number,x:number,y:number,z:number,r:number,d:number){
  const n=high?32:18,path:Section[]=[]
  for(let i=0;i<=n;i++)path.push([x+r*Math.cos(i*tau/n),y+r*Math.sin(i*tau/n),z,d])
  sweep(j,c,path,high?6:4)
 }
 // One indexed buffer per joint and finish. Posing never allocates geometry.
 function finish(){
 forge.forEach((sheets,bone)=>sheets.forEach(({xyz,rgb,triangles},m)=>{
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setIndex(triangles)
  if(m===shell)geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,m)
  if(m===fire)glow.push(mesh)
  bone.add(mesh)
 }))
 forge.clear()
 }
 // Colossus of the drowned nave. Lengths stay in stage units for the city rig.
 if(id===7){
  const abyss=0x141d2a,basalt=0x354153,salt=0xbeb9a7,bone=0xf5ebd7,verdigris=0x527778
  const hips=joint(root),chest=joint(hips,0,1.22),mask=joint(chest,0,1.42,.258)
  const shoulders:Joint[]=[],elbows:Joint[]=[],knees:Joint[]=[]
  sweep(chest,abyss,[[0,-.224,-.085,.341,.213],[0,.036,-.104,.391,.283],[0,.369,-.138,.284,.248],[0,.836,-.143,.543,.383],[0,1.119,-.092,.711,.392],[0,1.298,-.137,.393,.244],[0,1.506,.06,.153,.177]],14)
  // Recessed luminous rose window.
  oval(chest,black,0,.83,.238,.272,.331,.143)
  hoop(chest,verdigris,0,.83,.362,.224,.022)
  hoop(chest,light,0,.83,.373,.192,.007)
  for(let k=0;k<12;k++){
   const a=tau*k/12,x=Math.sin(a),y=Math.cos(a)
   const f=k%2?.185:.222
   barb(chest,basalt,[x*.087,.83+y*.087,.387],[x*.143,.83+y*.143,.41],[x*f,.83+y*f,.378],.029,.514)
  }
  oval(chest,light,0,.83,.415,.086,.146,.069)
  oval(chest,abyss,0,.83,.482,.017,.089,.009)
  // The face is a split votive effigy with no lower jaw.
  oval(mask,abyss,0,-.031,-.059,.234,.289,.21)
  sweep(mask,salt,[[0,.312,-.028,.051,.041],[0,.182,.093,.198,.087],[0,.041,.134,.206,.109],[0,-.093,.138,.139,.11],[0,-.253,.166,.043,.049]],12)
  barb(mask,bone,[0,.059,.239],[0,-.041,.257],[0,-.343,.177],.043,.487)
  for(const s of sides){
   for(let k=0;k<3;k++){
    const x=s*(.076+.037*k),y=-k*.062
    oval(mask,black,x,y,.245-k*.027,.06,.032,.018,s*.34)
    oval(mask,light,x,y,.262-k*.027,.033,.011,.006,s*.34)
    barb(mask,bone,[x*.69,y+.029,.247-k*.027],[x*1.21,y+.063,.217-k*.025],[x*1.54,y+.121,.153-k*.026],.032,.57)
    barb(mask,salt,[x,-.143,.189],[x*.929,-.22,.212],[x*.793,-.358+k*.031,.195],.025,.48)
   }
   sweep(mask,bone,[[.048*s,.029,.204,.039],[.186*s,.114,.171,.089],[.241*s,.243,.07,.057],[.204*s,.409,-.034,.029],[.251*s,.536,-.107,.003]],9)
   // Exposed ribs sweep around the hollow thorax.
   for(let k=0;k<10;k++){
    const y=1.179-.111*k,x=s*(.27+.34*Math.sin(1.364+k*.149))
    const z=.31+.076*Math.cos(.7*k-1)
    const a=s*(.036+.223*Math.exp(-((k-3.1)**2)/5.7))
    sweep(chest,k%2?basalt:verdigris,[[x*.69,y,-.374,.086],[x,y,-.029,.092],[x*.834,y-.078,.234,.074],[a,y-.116,z,.047],[a*.89,y-.163,z+.025,.003]],8)
    if(k%2===0)barb(chest,salt,[x,y,.039],[x*1.13,y+.061,-.012],[x*1.269,y+.218,-.122],.047,.62)
   }
   // Stepped buttresses behind the shoulder line.
   for(let k=0;k<7;k++){
    const x=s*(.153+.093*k),h=1.37+.721*(.53+.47*Math.cos(2.612*(k-2)))-.012*k
    const z=-.359+.023*k
    sweep(chest,basalt,[[x*.71,.814,z,.133],[x,1.282,z,.105],[x*1.173,h-.235,z,.073],[x*1.183,h-.192,z,.079],[x*1.2,h,z,.002]],6)
    barb(chest,salt,[x*1.059,1.291,z+.093],[x*1.161,h-.191,z+.063],[x*1.2,h,z+.01],.019)
    if(h>1.528)barb(chest,light,[x*1.145,1.371,z+.087],[x*1.176,h-.243,z+.083],[x*1.18,h-.143,z+.064],.011)
   }
   const thigh=joint(hips,s*.233,1.254,-.061)
   knees.push(thigh)
   sweep(thigh,basalt,[[0,.108,0,.134],[s*.082,-.116,0,.204],[s*.128,-.485,.073,.152],[s*.116,-.614,.11,.14],[s*.157,-.878,-.033,.162],[s*.189,-1.153,-.031,.113]],9)
   oval(thigh,abyss,s*.207,-1.146,.053,.18,.108,.283)
   for(let k=0;k<4;k++){
    const x=s*(.074+.075*k)
    barb(thigh,salt,[x,-1.167,.183],[x,-1.182,.291],[x,-1.234,.43-.014*k],.051)
    barb(thigh,k%2?abyss:verdigris,[x,-.977,.007],[x,-.639,.201],[x*.694,-.409+.052*k,.198],.084,.693)
    barb(chest,k%2?basalt:abyss,[s*.14,.257,.122],[s*(.113+.089*k),.043,.26],[s*(.11+.122*k),-.409+.054*k,.184],.111,.497)
   }
   const arm=joint(chest,s*.604,1.063,-.059),hand=joint(arm,s*.223,-.793,-.066)
   shoulders.push(arm)
   elbows.push(hand)
   sweep(arm,abyss,[[0,.179,0,.17],[s*.061,-.119,-.021,.239],[s*.203,-.367,-.056,.174],[s*.223,-.821,-.066,.12]])
   for(let k=0;k<5;k++){
    const y=.224-.103*k,x=s*(.131+.031*k)
    sweep(arm,k%2?verdigris:basalt,[[0,y,.131,.124],[x,y-.091,.135,.139],[x*1.754,y-.048,.067,.095],[x*2.091,y+.246,-.011,.006]],7)
   }
   sweep(hand,basalt,[[0,.064,0,.119],[0,-.156,.027,.221],[0,-.342,.056,.204],[0,-.618,.139,.121],[0,-.773,.172,.177,.081]])
   for(let k=0;k<5;k++){
    const x=s*(k-2)*.073,y=-.967+.037*(k-2)**2
    barb(hand,k%2?abyss:verdigris,[x*.782,-.601,.181],[x,-.156,.246],[x*1.378,.217,.112],.053)
    sweep(hand,k%2?basalt:verdigris,[[x,-.694,.167,.046],[x*1.128,y,.191,.043],[x*1.246,y-.133,.294,.033],[x*1.267,y-.172,.415,.005]],7)
   }
   barb(hand,light,[0,-.557,.286],[0,-.249,.339],[0,.058,.215],.026)
  }
  finish()
  function pose(time:number,wind:number,impact:number,hurt:number,death:number,side:number){
   const t=.664*time,w=wind*(1-impact),up=1-T.MathUtils.smoothstep(time,0,1.21),drop=T.MathUtils.smoothstep(death,0,1)
   const roll=Math.sin(.91*t)
   hips.position.y=-2.816*drop
   chest.position.y=1.22+.012*Math.sin(2*t)-.107*up
   chest.rotation.set(.024*roll+.137*up-.168*w+.342*impact-.113*hurt+.61*drop,.069*roll+side*(.29*w-.23*impact),-.043*side*w+.12*hurt+.353*drop)
   mask.rotation.set(.137*up+.061*Math.cos(t*2.1)-.113*w-.147*hurt,-.121*roll-side*.184*w,.046*Math.sin(t)+.201*hurt)
   for(let i=0;i<2;i++){
    const s=sides[i],a=side===s?1:0
    shoulders[i].rotation.set(.074*s*roll-.962*a*w-1.339*a*impact-.311*hurt,s*(.041-.45*a*impact),s*(.11+.031*roll+.41*a*w+.164*drop))
    elbows[i].rotation.set(-.288+.144*roll-.491*w*a-.174*impact,s*.106,s*.028)
    knees[i].rotation.x=s*.018*roll
   }
   fire.color.setScalar((1.01+.29*Math.sin(t*5)+.87*w)*(1-drop))
   shell.emissive.setHex(0x89e2ff).multiplyScalar(hurt*.36)
  }
  pose(2,0,0,0,0,1)
  return {root,pose,chest}
 }
 const feet=joint(root), body=joint(feet,0,1), skull=joint(body,0,1.35,.32), jaw=joint(skull,0,-.17,.1)
 const arms:Joint[]=[],wings:Joint[]=[],claws:Joint[]=[],tails:Joint[]=[]
 const shoulder=bull?.73:crab?.74:insect?.42:ghost?.52:.55
 const lift=crab?.15:bird||deer||wyrm?.83:1.04
 const snout=deer?.65:wyrm?.78:bird?.59:bull?.53:.34
 // Planted hooves, reverse hocks and haunches.
 if(!ghost&&!crab) for(const side of sides){
  const x=side*(insect?.27:bull?.39:.35),z=side*.09,r=insect?.105:bull?.27:.2
  sweep(feet,hide,[[x*.64,1.23,0,r*.78],[x,.93,z,r*1.16],[x*1.29,.71,.13+z,r*.9],[x*1.45,.42,z-.16,r*.6],[x*1.57,.14,z+.04,r*.49]])
  oval(feet,plate,x*1.3,.7,.15+z,r*.86,r,r*.75)
  barb(feet,trim,[x*1.3,.69,z+.22],[x*1.34,.73,z+.17+r*.75],[x*1.57,.95,z+.25],r*.27,.5)
  if(insect) barb(feet,iron,[x*1.54,.21,z],[x*1.57,.075,z+.04],[x*1.95,.01,z+.33],.09)
  else {
   const hoof=bird||wyrm
   oval(feet,hoof?hide:iron,x*1.57,.132,z+.09,r*.8,.132,r*1.13)
   for(let i=0;i<(hoof?3:2);i++) {
    const t=i-(hoof?1:.5),u=x*1.57+t*r*.65
    barb(feet,hoof?chalk:plate,[u,.17,z+.1],[u,.107,z+.21],[u+t*.063,.024,z+(hoof?.48:.35)],r*.42)
   }
  }
  if(bird||deer||wyrm){
   sweep(feet,hide,[[x*.9,1.25,-.79,.27],[x*1.54,.85,-.63,.24],[x*1.91,.39,-1,.115],[x*2,.09,-.87,.083]])
   oval(feet,iron,x*2,.105,-.75,.165,.105,.25)
  }
 }
 if(crab){
  for(const s of sides)for(let i=0;i<4;i++){
   const z=.42-i*.4,f=s*(1.29+Math.sin(i*.94)*.6)
   sweep(feet,iron,[[s*.34,.93,z,.154],[f*.69,.69,z,.113],[f,1.08,z*1.7,.12],[f*1.174,.58,z*1.85,.092],[f*1.21,.008,z*2,.012]])
   barb(feet,plate,[f*.83,.87,z*1.42],[f,1.12,z*1.7],[f*1.13,1.34,z*1.85],.157)
   oval(feet,light,f,1.15,z*1.7+.13,.036,.034,.02)
  }
  for(let k=0;k<6;k++){
   const r=.33-k*.026
   const bone=k?joint(tails[k-1],0,.55):joint(body,0,.03,-.83)
   tails.push(bone)
   sweep(bone,plate,[[0,0,0,r*.75],[0,.16,0,r],[0,.42,0,r*.88],[0,.55,0,r*.56]])
   sweep(bone,iron,[[0,.46,0,r*.84],[0,.59,0,r*.8]])
   barb(bone,trim,[0,.04,r*.58],[0,.24,r*.92],[0,.45,r*.69],.065,.51)
   if(k===5){
    barb(bone,trim,[0,.31,0],[0,.76,0],[0,1.32,.34],.16)
    barb(bone,light,[0,.47,.12],[0,.74,.15],[0,1.29,.34],.04)
   }
  }
 } else if(ghost) {
  for(let k=0;k<17;k++){
   const a=tau*k/17,l=Math.sin(11*k)*.158
   const ribbon:Section[]=[]
   for(let i=0;i<=5;i++){
    const h=i/5,r=.31+h*h*.57,o=a+h*.79
    ribbon.push([r*Math.cos(o),.35-h*(1.019+l),r*Math.sin(o),.19*(1-h**5)+.003,.11*(1-h)+.01])
   }
   sweep(body,k%4===0?mantle:k%3===0?hide:iron,ribbon,6)
  }
 }
 // The cuirass bears a broken sun, repeated in each mask.
 if(crab)oval(body,hide,0,.24,-.36,shoulder,.56,1.12)
 else if(bird||deer||wyrm)oval(body,hide,0,.17,-.55,shoulder*.92,.423,.826)
 const wide=crab?.83:shoulder
 sweep(body,hide,[[0,-.185,0,wide*.46,.23],[0,.045,0,wide*.79,.39],[0,lift*.38,0,wide*.66,.32],[0,lift*.81,0,wide*1.055,.46],[0,lift+.07,-.04,wide,.42],[0,lift+.27,.04,wide*.56,.31]])
 if(!crab){
  sweep(body,iron,[[0,.08,0,wide*.84,.419],[0,.22,0,wide*.83,.416]])
  for(const y of [.08,.213])sweep(body,trim,[[0,y,0,wide*.86,.426],[0,y+.021,0,wide*.86,.429]])
  barb(body,ghost?mantle:plate,[-.04,.24,.42],[0,-.02,.446],[0,-.53,.59],wide*.4,.26)
 }
 const jewel=crab?.12:lift-.19
 for(const s of sides){
  const count=crab?2:5
  for(let i=0;i<count;i++){
   const f=i/count,y=jewel+.21-f*.6,x=s*wide*(1-f*.37),z=.392+.068*Math.cos(f*3)
   sweep(body,i%2?plate:mantle,[[0,y-.18,z,.02],[x*.5,y-.084,z-.01,.124,.05],[x*.93,y+.014,z*.54,.131,.08],[x*1.13,y+.19,z*.23,.013]])
   sweep(body,trim,[[0,y-.205,z+.016,.01],[x*.5,y-.17,z+.012,.018],[x,y-.05,z*.58,.009]],5)
  }
 }
 hoop(body,trim,0,jewel,.477,.155,.023)
 oval(body,iron,0,jewel,.464,.154,.156,.044)
 oval(body,light,0,jewel,.51,.059,.12,.034)
 if(!crab)sweep(body,hide,[[0,lift-.11,-.04,.36],[0,lift+.25,.13,.29],[0,lift+.34,.31,.25]])
 // A split mask, cheek guards and hinged jaws.
 const brow=bull?.4:insect?.37:deer?.244:.31
 oval(skull,ghost?iron:hide,0,.03,0,brow,.32,.316)
 if(bird){
  sweep(skull,trim,[[0,.121,.155,.16,.13],[0,.061,.356,.14,.139],[0,.005,.54,.088,.106],[0,-.183,.578,.008]])
  barb(jaw,plate,[0,.06,.073],[0,.044,.27],[0,.078,.405],.113,.49)
 } else if(!crab&&!insect&&!ghost){
  const nose=deer?.117:bull?.228:.213
  sweep(skull,deer?chalk:hide,[[0,.078,.055,brow*.82,.187],[0,-.045,snout*.77,nose,.113],[0,-.076,snout,nose,.106]])
  oval(skull,bull?iron:plate,0,-.085,snout,nose,.111,.077)
  sweep(jaw,hide,[[0,.031,.047,nose,.094],[0,-.047,snout*.52,nose*.88,.123],[0,-.024,snout-.094,nose*.89,.065]])
  oval(jaw,blood,0,.034,snout*.52,nose*.92,.068,snout*.45)
  for(const s of sides){
   oval(skull,black,nose*.56*s,-.074,snout+.064,nose*.207,.034,.018,s*.34)
   if(wyrm||bull) for(let k=0;k<5;k++) {
    const z=snout*(.5+k*.113),x=nose*.86*s
    barb(skull,chalk,[x,-.052,z],[x,-.123,z],[x,-.178-(k%2)*.08,z+.005],.029)
    barb(jaw,chalk,[x*.88,-.02,z-.122],[x*.86,.036,z-.129],[x*.87,.111,z-.127],.022)
   }
  }
  if(bull) hoop(skull,trim,0,-.173,snout+.07,.087,.019)
 } else {
  barb(skull,plate,[0,.19,.218],[0,.008,.326],[0,-.176,.321],.072)
  for(const s of sides){
   if(ghost) for(let i=0;i<4;i++){
    const x=(i+.5)*.045*s
    barb(jaw,chalk,[x,.036,.158],[x,-.02,.173],[x*1.12,-.149+i*.016,.113],.023)
   } else {
    barb(jaw,trim,[s*.22,.16,.069],[s*.23,.013,.234],[-s*.076,-.131,.457],.083,.69)
   }
  }
 }
 if(ghost){
  hoop(skull,trim,0,.061,-.269,.596,.023)
  hoop(skull,light,0,.061,-.269,.544,.008)
  for(let i=0;i<21;i++){
   const a=tau*i/21,x=Math.sin(a),y=Math.cos(a),r=i%3?.678:.821
   barb(skull,plate,[x*.545,.061+y*.545,-.26],[x*.596,.061+y*.596,-.264],[x*r,.061+y*r,-.274],.045,.52)
  }
 }
 for(const s of sides) {
  const x=(bull||wyrm?brow*1.14:brow)*s
  // Sunken sockets and swept brow.
  const a=insect?.119:bull?.105:.092
  oval(skull,black,x*.53,.056,.269,a*1.39,a*.84,.069,s*.33)
  oval(skull,light,x*.53,.053,.329,a,insect?.093:.037,.036,s*.345)
  oval(skull,black,x*.53,.053,.365,.011,insect?.078:.026,.007)
  if(crab)for(let k=0;k<2;k++)oval(skull,light,s*(.196+k*.079),.16,.22-k*.058,.043,.039,.037)
  sweep(skull,trim,[[s*.01,.064,.328,.016],[x*.47,.147,.31,.053,.041],[x,.211,.152,.073,.042],[x*1.15,.269,.012,.002]])
  barb(skull,ghost?chalk:plate,[x*.28,-.021,.296],[x*.82,-.047,.212],[x*1.17,-.278,.121],.089,.48)
  if(bull){
   sweep(skull,chalk,[[x*.67,.123,0,.173],[x*1.47,.137,.018,.151],[x*2.03,.256,.059,.119],[x*2.38,.47,.136,.076],[x*2.43,.715,.249,.036],[x*2.26,.862,.292,.003]],high?15:10)
   for(let i=0;i<4;i++){
    const p=.411+i*.055,r=.177-i*.01
    sweep(skull,i%2?plate:trim,[[p*s,.138,.016,r],[(p+.036)*s,.144,.019,r-.006]])
   }
   barb(skull,hide,[x*.62,.015,0],[x*1.17,-.044,-.08],[x*1.89,-.108,-.13],.12,.47)
  } else if(deer) {
   sweep(skull,chalk,[[x*.52,.15,-.065,.102],[x*1.32,.37,-.07,.084],[s*.694,.526,.072,.077],[s*.951,.84,-.067,.064],[s*1.26,1.065,-.194,.031],[s*1.434,1.385,-.189,.002]])
   for(let i=0;i<4;i++){
    const u=s*(.332+i*.259),y=.37+i*.221,z=i===1?.06:-.107
    barb(skull,chalk,[u,y,z],[u*.83,y+.22,z],[u*.8,y+.564+.084*(i%2),z+.12],.051)
    barb(skull,light,[u*.83,y+.247,z+.031],[u*.82,y+.38,z+.096],[u*.8,y+.576+.084*(i%2),z+.124],.018)
   }
   barb(skull,plate,[x*.78,.019,0],[x*1.51,.074,-.021],[x*2.652,.293,-.015],.101,.45)
  } else if(insect){
   sweep(skull,trim,[[x*.58,.189,-.062,.037],[x*.91,.46,-.086,.024],[s*.708,.715,.023,.02],[s*.949,.779,.124,.006]],6)
   oval(skull,light,s*.929,.778,.121,.031,.029,.03)
  } else if(!ghost) {
   for(let k=0;k<(wyrm?5:3);k++){
    const y=.161-k*.088
    barb(skull,k%2?plate:bird?chalk:trim,[x*.69,y,.043],[x*1.26,y+.102,-.113],[x*(2+k*.108),y+(wyrm?.71:.36)-k*.125,-.51],.122,.65)
   }
  }
  if(!crab&&!insect) for(let k=0;k<7;k++){
   const t=k*.063,y=.147-k*.081
   barb(skull,k%2?mantle:hide,[x*.61,y,.01],[x*(1+t),y-.111,-.059],[x*(1.71-t),y-(bird?.39:.26),-.162],.102,.57)
  }
 }
 barb(skull,plate,[0,.086,.291],[0,.251,.229],[0,.555,-.112],.145,.53)
 barb(skull,light,[0,.108,.334],[0,.217,.303],[0,.35,.175],.041,.32)
 // Ruff, mane and gorget bridge the head to the breastplate.
 if(bull||bird||deer||wyrm)for(const s of sides)for(let k=0;k<8;k++){
  const t=k/7,x=s*(.142+t*shoulder*.77),y=lift+.24-.17*t,z=.255-.33*t
  const len=bird?.55:deer?.803:bull?.326:.43
  const hue=bird?k%2?chalk:mantle:deer?k%2?trim:plate:bull?k%2?iron:hide:k%2?plate:mantle
  barb(body,hue,[x*.74,y,z],[x,y-.122,z+.113],[x*(bull?1.69:1.272),y-len*(1-t*.58),z+.146],.139,.452)
 }
 if(wyrm){
  for(const s of sides) {
   for(let i=0;i<6;i++) {
    const x=(.19+.017*i)*s,y=.05-.094*i
    barb(skull,i%2?plate:trim,[x*.74,y,.145],[x*1.27,y-.112,.103],[x*1.843,y-.33,-.014],.086,.452)
   }
   sweep(skull,chalk,[[.131*s,.158,-.123,.091],[s*.158,.435,-.133,.075],[s*.11,.573,.017,.041],[s*.184,.856,.267,.002]])
   for(let k=0;k<5;k++) {
    const z=.31+.087*k
    barb(skull,trim,[s*.18,-.045,z],[s*.208,-.111,z],[s*.164,-.314+k*.018,z+.043],.041)
   }
  }
 }
 if(ghost)for(const side of sides)for(let k=0;k<10;k++){
  const x=side*(.21+k*.034),y=1.264-.019*k,z=-.032*k
  sweep(body,k%2?hide:iron,[[x,y,z,.092],[x*1.61,y-.524,z-.253,.18,.067],[x*1.734,y-1.11,z-.424,.12,.064],[x*2.174,y-1.71+.236*Math.cos(3*k),z-.613,.004]],6)
 }
 if(wyrm){
  for(const s of sides){
   // Flared upper jaw with a serrated lip and layered dorsal shield.
   sweep(skull,plate,[[s*.127,.033,.247,.086],[s*.159,.03,.504,.079],[s*.191,-.038,.713,.067],[s*.221,-.018,.823,.028]],7)
   for(let k=0;k<4;k++){
    const z=.343+k*.102
    barb(skull,chalk,[s*.202,-.01,z],[s*.241,-.102,z],[s*.198,-.23+k*.012,z+.04],.045,.72)
    barb(skull,plate,[s*.108,.065,z],[s*.151,.092,z-.051],[s*.216,.178,z-.142],.051,.72)
   }
   for(let k=0;k<5;k++){
    const x=s*(.186+.039*k)
    barb(body,k%2?hide:plate,[x,.525,-.035],[x*1.713,.448,.135],[x*2.469,.113+.067*k,-.091],.136,.446)
   }
  }
  for(let k=0;k<5;k++){
   const z=.196+k*.111,y=.219-.03*k
   barb(skull,trim,[0,y-.105,z],[0,y,z-.084],[0,y+.151,z-.167],.057,.513)
  }
 }
 if(deer||bird)for(const s of sides)for(let k=0;k<8;k++){
  const x=s*(.104+.034*k)
  barb(body,k%2?chalk:plate,[x,.547,.21],[x*1.153,.29,.26],[x*1.646,-.298+k*.051,.221],.078,.36)
 }
 if(bull||deer||wyrm){
  for(const side of sides)for(let i=0;i<4;i++){
   const x=(.112+i*.075)*side
   barb(body,i%2?iron:plate,[x,.161,.381],[x*1.18,-.038,.428],[x*1.536,-.438+.052*i,.46],.073,.443)
   barb(body,trim,[x,.144,.423],[x*1.18,-.024,.463],[x*1.522,-.412+.052*i,.469],.016,.36)
  }
  barb(body,trim,[0,.191,.481],[0,.049,.52],[0,-.509,.599],.086,.39)
  barb(body,light,[0,.161,.527],[0,.05,.569],[0,-.25,.592],.024,.59)
 }
 if(bird||wyrm||insect) for(const s of sides) {
  const wing=joint(body,s*.414,lift,-.214)
  wings.push(wing)
  sweep(wing,plate,[[0,0,0,.137],[s*.43,.484,-.074,.146],[s*.956,1.196,-.083,.116],[s*1.527,.887,-.15,.08],[s*1.983,.304,-.173,.003]])
  if(insect){
   // Translucent-looking wing cells modelled as a lattice around the veins.
   for(let k=0;k<6;k++){
    const f=k/5
    const u=s*(1.747+.157*Math.sin(f*pi)),y=1.201-f*2.175
    const a:Point=[s*.081,.162,-.028],b:Point=[u*.613,y*.591+.081,-.107],t:Point=[u,y,-.248]
    barb(wing,k%2?plate:hide,a,b,t,.174,.141)
    sweep(wing,trim,[[...a,.015],[...b,.029],[...t,.01]],5)
    sweep(wing,mantle,[[s*.113,.212,-.117,.012],[b[0]+s*.101,b[1]+.186,b[2],.023],[...t,.012]],5)
    oval(wing,light,u*.891,y*.917,-.167,.037,.038,.031)
   }
  } else if(wyrm){
   barb(wing,chalk,[s*.897,1.072,-.092],[s*.973,1.278,-.087],[s*1.147,1.602,-.186],.086)
   const web=surface(wing,mantle),cols=high?28:16
   for(let i=0;i<=cols;i++){
    const f=i/cols,r=f*4%1,x=s*(.22+1.898*f),y=-.51+.91*f-1.6*Math.sin(f*pi)*.43+.263*Math.sin(r*pi)
    const p=web.xyz.length/3
    for(let k=0;k<=5;k++){
     const a=k/5
     vertex(web,s*.937*(1-a)+x*a,1.179*(1-a)+y*a,-.112-a*(.29-.14*Math.sin(r*pi)),blood,.72+1.166*Math.sin(r*pi))
     if(i&&k)web.triangles.push(p+k-7,p+k-6,p+k,p+k-7,p+k,p+k-1)
    }
    if(!r)sweep(wing,plate,[[s*.949,1.191,-.102,.069],[(s*.94+x)*.5,.586+y*.5,-.221,.054],[x,y,-.4,.026],[x+s*.009,y-.133,-.367,.002]],6)
   }
  } else {
   for(let row=0;row<3;row++)for(let k=0;k<12;k++){
    const f=k/11,y=.061+1.12*Math.sin(f*1.91),x=s*(.217+.931*f),u=1-row*.253,z=-.071+.082*row
    const t=x+s*u*(.52+.39*f)
    const edge=y-u*(1.33-1.454*f)
    barb(wing,row===1?plate:row?mantle:hide,[x*.93,y,z],[(x+t)*.5,(y+edge)*.5+.167,z+.006],[t,edge,z-.072],.179,.341)
    if(high||!row)barb(wing,trim,[x*.93,y,z+.03],[(x+t)*.5,(y+edge)*.5+.163,z+.041],[t,edge,z-.066],.014,.51)
   }
  }
 }
 // Each attack starts at a shoulder. The forearm follows through a second hinge.
 for(const s of sides) {
  const arm=joint(body,shoulder*s,lift,.008),hand=joint(arm,s*.285,-.564,.064)
  arms.push(arm)
  claws.push(hand)
  const r=bull||crab?.276:ghost||insect?.12:.183
  sweep(arm,hide,[[0,.079,0,r*.78],[s*.121,-.197,.028,r],[s*.232,-.339,.069,r*.93],[s*.285,-.564,.064,r*.69]])
  oval(arm,plate,s*.045,.015,0,r*1.42,r*1.225,r*1.59)
  for(let i=0;i<4;i++){
   const h=i*.079,x=s*.117
   barb(arm,i===0?trim:plate,[x*.14,.131-h,.089],[x*1.5,.021-h,r*.96],[s*(.563+.068*i),.43-h*2,-.186],.147,.72)
  }
  if(deer||bird||wyrm)for(let k=0;k<6;k++){
   const x=s*(.092+.042*k),y=.096-.052*k
   barb(arm,k%2?mantle:plate,[x*.51,y+.144,.108],[x*1.332,y+.052,.139],[x*1.973,y-.39,.12],.086,.452)
  }
  hoop(arm,trim,s*.049,.013,r*1.546,r*.477,.02)
  oval(arm,light,s*.049,.014,r*1.589,r*.21,r*.318,.023)
  sweep(hand,iron,[[0,.074,0,r*.54],[s*.034,-.064,.04,r],[s*.063,-.28,.071,r*1.118],[0,-.565,.1,r*.676]])
  for(let k=0;k<4;k++){
   const y=-k*.105-.129,x=s*(.049-.006*k),z=.045+.02*k,w=r*(1.164-.109*k)
   sweep(hand,k===3?trim:plate,[[x,y,z,w],[x,y-.087,z,w*.94]])
  }
  if(insect){
   // Folded serrated sickle.
   sweep(hand,mantle,[[s*.01,-.454,.089,.129],[s*.097,-.714,.197,.187],[s*.065,-1.035,.371,.12],[-s*.119,-1.264,.512,.077],[-s*.374,-1.49,.514,.002]])
   sweep(hand,trim,[[s*.092,-.467,.187,.043],[s*.263,-.712,.236,.054],[s*.191,-1.035,.381,.042],[-s*.067,-1.299,.551,.026],[-s*.38,-1.498,.519,.002]],6)
   for(let k=0;k<5;k++)barb(hand,light,[0,-.663-k*.112,.224+k*.055],[-s*.132,-.69-k*.112,.281+k*.054],[-s*.277,-.574-k*.112,.281+k*.054],.035)
  } else if(crab){
   oval(hand,hide,0,-.53,.129,.367,.43,.252)
   for(const t of sides){
    const x=t*.322
    sweep(hand,t===s?plate:mantle,[[x*.4,-.418,.161,.192],[x,-.644,.18,.189],[x*1.08,-1.061,.193,.094],[x*.418,-1.393,.369,.004]])
    for(let i=0;i<3;i++)barb(hand,chalk,[x,-.833-i*.125,.221],[x*.72,-.846-i*.121,.23],[x*.354,-.908-i*.118,.28],.059)
   }
  } else {
   const long=ghost?.37:bull?.212:wyrm?.387:.28
   oval(hand,hide,0,-.611,.15,r*.977,r*.778,r*.73)
   for(let k=0;k<5;k++){
    const u=(k-2)*.31*r*s,h=-.694+.021*(k-2)**2,w=(bull?.071:.047)
    sweep(hand,ghost?chalk:hide,[[u*.88,-.602,.174,w],[u,h,.207,w*1.014],[u*1.31,h-long*.57,.263,w*.729]],7)
    barb(hand,ghost?light:chalk,[u*1.28,h-long*.424,.25],[u*1.31,h-long*.764,.26],[u*1.083,h-long,.115],w*.68)
   }
   if(ghost) {
    hoop(hand,trim,0,-.876,.427,.214,.015)
    hoop(hand,light,0,-.876,.427,.176,.009)
    oval(hand,light,0,-.876,.429,.073,.073,.073)
    for(let i=0;i<7;i++){
     const a=tau*i/7
     barb(hand,trim,[.15*Math.cos(a),-.876+.15*Math.sin(a),.438],[.211*Math.cos(a),-.876+.211*Math.sin(a),.443],[.284*Math.cos(a),-.876+.284*Math.sin(a),.466],.034)
    }
   }
   if(bull){
    // Double crescent axe with a swollen grip and chased finial.
    const z=.344
    sweep(hand,iron,[[s*.049,-.661,-.258,.074],[0,-.624,.264,.063],[-s*.043,-.602,.946,.042]])
    for(let k=0;k<4;k++){
     const a=z+.035*k
     sweep(hand,k%2?trim:plate,[[0,-.618,a,.076],[0,-.615,a+.033,.076]])
    }
    for(const t of sides){
     const x=-s*.036,h=-.609
     const blade:Section[]=[]
     for(let k=0;k<=7;k++){
      const a=k/7,r=.077+.227*a*a
      blade.push([x,h+.431*t*a,.829,r,.051])
     }
     sweep(hand,plate,blade,8)
     sweep(hand,trim,[[x,h+.431*t,.52,.008],[x,h+.421*t,.763,.057,.058],[x,h+.431*t,.951,.067,.056],[x,h+.473*t,1.152,.008]],7)
     barb(hand,light,[x,h+.084*t,.882],[x,h+.298*t,.964],[x,h+.418*t,1.134],.019)
    }
    barb(hand,trim,[0,-.614,.825],[-.046*s,-.61,.969],[-.063*s,-.599,1.281],.089)
   }
   if(bull||deer||wyrm)for(let k=0;k<3;k++){
    const x=s*(.16+.023*k),y=-.12-k*.115
    barb(hand,trim,[x*.49,y,.11],[x,y,.131],[x*2.311,y+.293,.023],.067)
   }
  }
 }
 finish()
 const charge=fire.clone()
 const indicators=arms.map(arm=>glow.find(mesh=>mesh.parent===arm)!)
 const height=crab?.3:bird||deer||wyrm?1.19:1.35
 const baseZ=crab?.58:bird||deer||wyrm?.411:.321
 function pose(time:number,wind:number,impact:number,hurt:number,death:number,side:number) {
  const t=time*(1+id*.058),breath=Math.sin(2.2*t),sway=Math.sin(1.38*t)
  const intro=1-T.MathUtils.smoothstep(time,0,.91)
  const roar=Math.sin(pi*intro)
  const fall=T.MathUtils.smoothstep(death,.14,.94)
  const slump=Math.sin(pi*death)
  const shudder=hurt*Math.sin(time*45)
  const flinch=wind*(1-impact)
  const pulse=.98+.11*Math.cos(4.4*t)+flinch*.83+impact*.42
  fire.color.setScalar((1-death)*pulse)
  charge.color.setRGB(pulse+flinch*1.7,pulse+flinch*2.5,pulse+flinch*2.5).multiplyScalar(1-death)
  shell.emissive.setHex(0xf26238).multiplyScalar(hurt*.41)
  feet.position.set(0,0,-.578*intro)
  feet.scale.y=(deer?.897:1)*(1-.437*fall)
  body.position.set(.03*sway+side*(.139*flinch-.058*impact)+.052*shudder,1+(ghost?.089:.028)*breath-(ghost?.017:.17)*intro-.061*flinch-.191*fall,.164*impact-.114*flinch-.064*hurt)
  body.rotation.set(.019*breath+(ghost?.032:.25)*intro-.16*roar-.13*flinch+.282*impact-.25*hurt+.726*fall,.039*sway+side*(.292*flinch-.254*impact)+.122*shudder,.021*breath-side*.133*flinch+.217*slump)
  skull.position.set(.027*sway,height+.019*breath,baseZ+.209*impact)
  skull.rotation.set(.094+.037*breath+.219*intro-.328*roar+.273*flinch-.341*hurt+.269*fall,-.042*sway-side*(.127*flinch-.311*impact),.038*sway+.103*shudder+.394*slump)
  jaw.rotation.x=.084+.048*breath+.462*roar+.283*flinch+.464*impact+.282*hurt
  for(let i=0;i<2;i++){
   const s=sides[i],active=s===side?1:0,draw=flinch*active,hit=impact*active
   indicators[i].material=active?charge:fire
   indicators[i].scale.setScalar(1+draw*.63+hit*.236)
   const idle=breath*s*.061
   const raise=crab?.851:insect?.321:ghost?.612:deer?.374:bull?.265:wyrm?.195:.153
   arms[i].rotation.set(-raise+idle-.26*roar-(1.481-raise*.32)*draw-(1.537-raise)*hit-.34*hurt+.084*fall,s*(.092+.122*draw-.52*hit),s*(.059+.036*sway+.57*roar+.34*draw+.149*hurt+.118*slump))
   claws[i].rotation.set(-.344+idle*.64-(insect?.523:.236)*draw+.285*hit-.133*roar,s*(.068-.181*draw-.337*hit),s*((crab?.661:insect?.426:-.144)+.214*draw-.122*hit))
   if(wings.length){
    const flap=Math.sin(t*(insect?9:2.66)+.45)
    wings[i].rotation.set(.08*flap-.22*draw,s*(.51+.179*flap+.63*intro-.463*draw-.434*roar+.271*hit+.42*fall),s*((insect?-.08:-.014)+.076*flap+.111*roar+.133*draw-.54*fall))
   }
  }
  for(let k=0;k<tails.length;k++){
   const curl=k<1?-.464:k===1?.222:.535
   tails[k].rotation.set(curl+.044*Math.sin(t*2.48-k*.71)-.063*flinch+.257*impact-.163*fall,0,k<2?-.228-.056*sway-side*(.24*flinch-.109*impact):.094+.03*breath)
  }
 }
 if(deer) feet.scale.set(.981,.898,.964)
 pose(1,0,0,0,0,1)
 return {root,pose,chest:body}
}
