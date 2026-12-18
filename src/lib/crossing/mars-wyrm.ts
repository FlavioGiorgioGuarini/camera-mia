import * as T from 'three'

// Section centres, half-width and optional half-depth. A transported frame
// follows each path so tendons and keratin keep their twist through a bend.
type Knot=[number,number,number,number,number?]
type Surface=(angle:number,u:number)=>number
type Flex=(x:number,y:number,z:number,index:number)=>number[]
const {PI:pi,sin,cos,abs,max,min}=Math
const tau=2*pi
const blood=0x701f21,wine=0x371627,coal=0x181521,deep=0x0d0911
const fire=0xd04422,ivory=0xbc9273,bone=0x8e573d,gold=0xc2833b
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function joint(base:T.Group,name:string,x=0,y=0,z=0){
 const node=new T.Group()
 node.name=name;node.position.set(x,y,z);base.add(node)
 return node
}

export function wyrm(dragon:T.Group,high:boolean){
 // One indexed mesh per moving part. Bake bronze highlights and atmospheric
 // fill at the apparition's scale, keeping the silhouettes dark at 1.6 km.
 const skin=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
 const colors=new Map<number,T.Color>()
 const key=vec(-.51,.7,.5).normalize(),sun=vec(.16,.4,-.9).normalize()
 const normal=vec(),half=vec(-.39,.31,.81).normalize()
 const small=high?7:5,medium=high?12:8,full=high?20:12
 const sub=high?3:2
 function carve(on:T.Group){
  const pos:number[]=[],rgb:number[]=[],index:number[]=[],spec:number[]=[]
  function point(x:number,y:number,z:number,tint:number,light=1,gloss=.22){
   let c=colors.get(tint)
   if(!c){c=new T.Color(tint);colors.set(tint,c)}
   pos.push(x,y,z)
   rgb.push(c.r*light,c.g*light,c.b*light)
   spec.push(gloss)
  }
  function patch(rows:number,cols:number,loop:boolean,sample:(j:number,i:number)=>void,reverse=false){
   const stride=loop?cols:cols+1,first=pos.length/3
   for(let j=0;j<=rows;j++)for(let i=0;i<stride;i++){
    sample(j,i)
    if(!j||i===cols)continue
    const a=first+(j-1)*stride+i,b=a-i+(i+1)%stride
    if(reverse)index.push(a,a+stride,b,b,a+stride,b+stride)
    else index.push(a,b,a+stride,b,b+stride,a+stride)
   }
  }
  function sweep(path:Knot[],tint:number|Surface,sides=small,steps=high?2:1,profile?:Surface,gloss=.22){
   const last=path.length-1,rows=last*steps
   const up=vec(0,0,1),side=vec(),axis=vec(),p=vec()
   let w=0,h=0
   function sample(t:number,k:number){
    const j=min(last-1,Math.floor(t)),u=t-j
    function at(i:number){
     const q=path[max(0,min(i,last))]
     return q[k]??q[3]
    }
    const a=at(j-1),b=at(j),c=at(j+1),d=at(j+2)
    return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
   }
   function centre(dst:T.Vector3,t:number){
    return dst.set(sample(t,0),sample(t,1),sample(t,2))
   }
   patch(rows,sides,true,(j,i)=>{
    const t=j/steps
    if(i===0){
     centre(p,t)
     centre(axis,min(last,t+.08)).sub(centre(side,max(0,t-.08))).normalize()
     if(!j&&abs(axis.z)>.7)up.set(0,1,0)
     if(abs(axis.dot(up))>.97)up.set(0,0,1)
     if(abs(axis.dot(up))>.97)up.set(0,1,0)
     side.crossVectors(axis,up).normalize()
     up.crossVectors(side,axis).normalize()
     w=max(.001,sample(t,3));h=max(.001,sample(t,4))
    }
    const a=tau*i/sides,u=j/rows,m=profile?profile(a,u):1
    const l=sin(a)*w*m,r=cos(a)*h*m
    point(p.x+l*side.x+r*up.x,p.y+l*side.y+r*up.y,p.z+l*side.z+r*up.z,
     typeof tint==='number'?tint:tint(a,u),1,gloss)
   })
  }
  function finish(flex?:Flex){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setIndex(index);g.computeVertexNormals()
   const normals=g.getAttribute('normal')
   for(let i=0;i<spec.length;i++){
    if(spec[i]<0)continue // the throat and eyes illuminate themselves
    normal.fromBufferAttribute(normals,i)
    const k=3*i
   const grain=.5+.5*sin(33*pos[k+1]+6*sin(17*pos[k]-.8*pos[k+2]))
   const shine=spec[i]*(.31+.52*grain)*max(0,normal.dot(half))**24
   const edge=max(0,normal.dot(sun))**3
   const l=(.25+1.12*max(0,normal.dot(key))+.56*edge)*(.82+.24*grain)
   rgb[k]=rgb[k]*l+shine+.34*edge+.005
   rgb[k+1]=rgb[k+1]*l+.61*shine+.116*edge+.004
   rgb[k+2]=rgb[k+2]*l+.48*shine+.07*edge+.008
   }
   // The creature is seen from a distance. Only position and baked RGB
   // travel to the GPU. Signed secondary motion uses one relative target.
   g.deleteAttribute('normal')
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   if(flex){
    const shift=new Float32Array(pos.length)
    for(let i=0;i<pos.length;i+=3)shift.set(flex(pos[i],pos[i+1],pos[i+2],i/3),i)
    g.morphTargetsRelative=true
    g.morphAttributes.position=[new T.BufferAttribute(shift,3)]
   }
   const mesh=new T.Mesh(g,skin)
   on.add(mesh)
   return mesh
  }
  return {point,patch,sweep,finish}
 }

 // A ventral keel with interleaved bony shields. Their roots disappear
 // into one broad shoulder girdle instead of a pile of separate beads.
 const heart=joint(dragon,'Sternum',0,2.52,0),body=carve(heart)
 body.sweep([[0,-2.16,-.25,.04],[0,-1.62,-.09,.77,.71],[0,-.8,0,1.29,.94],
  [0,.16,.03,1.75,1.12],[0,1,-.04,1.46,1.03],[0,1.6,-.13,.77],[0,1.93,-.2,.03]],
  (a,u)=>cos(a)>.76&&u>.31?wine:coal,full+6,sub,
  (a,u)=>1+.055*cos(7*a+.44*sin(13*u))+.024*sin(25*u+3*cos(a)))
 body.sweep([[0,-1.4,.61,.006],[0,-.72,.99,.14],[0,.14,1.13,.11],[0,.9,1.06,.062],[0,1.26,.9,.008]],fire)
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const u=i/5,w=.67+.74*sin(.47+u*1.94),y=-1.24+u*1.94,z=.7+.41*sin(2.06*u+.26)
   body.sweep([[s*.04,y,z+.04,.017],[s*w*.29,y+.12,z+.062,.156,.095],
    [s*w*.8,y+.41,z-.13,.235,.12],[s*w,y+.49,z-.36,.13],[s*(w+.15),y+.77,z-.72,.003]],
    (a,t)=>cos(a)>.85&&t<.62?blood:t>.7?coal:wine,small+1,high?2:1)
  }
  body.sweep([[s*.8,.92,-.16,.33],[s*1.34,.19,.12,.57,.53],[s*1.69,-.48,.57,.4],
   [s*1.85,-.83,.77,.28],[s*1.55,-1.36,1.1,.19],[s*1.54,-1.52,1.18,.06]],wine,medium,sub)
  for(let d=-1;d<=1;d++){
   const x=s*(1.55+d*.18)
   body.sweep([[s*1.56,-1.22,1,.086],[x,-1.42,1.27,.118],[x,-1.53,1.51,.081],
    [x-s*.06,-1.71,1.6,.043],[x-s*.127,-1.87,1.54,.002]],(a,t)=>t<.47?blood:bone)
  }
 }
 body.finish()
 const tail=joint(dragon,'Barbed tail',0,1.78,-.38),lash=carve(tail)
 lash.sweep([[0,0,0,.65],[-1.85,-1.02,.08,.42],[-3.4,-1.33,.68,.31],[-4.67,-.69,.2,.24],
  [-4.84,.25,-.1,.16],[-4.12,.92,.17,.1],[-3.44,.62,.06,.025],[-3.18,.39,.09,.003]],
  (a,u)=>cos(a)>.91?blood:wine,medium+2,sub+1,(a,u)=>1+.08*cos(4*a+u*10))
 for(let i=0;i<4;i++)lash.sweep([[-4.41+i*.22,.83,.14,.08],[-4.52+i*.24,1.17-.065*i,.11,.001]],bone)
 lash.finish()

 // The membrane follows the bones on all four boundaries. Pleats swell
 // between digits and the trailing edge cuts inwards under tension.
 const wings=[-1,1].map(s=>{
  const wing=joint(heart,'Patagium',s*.7,.9,-.85),b=carve(wing)
  const tips=[[.6,-.85],[2.51,-1.34],[4.32,-1.18],[5.41,.2],[5.92,2.38]]
  function tendon(i:number,u:number){
   const [x,y]=tips[i],bend=sin(pi*u)
   return vec(s*(4.25+(x-4.25)*u+.27*bend),4.82+(y-4.82)*u+.39*bend,
    -.6+.7*u-(.68+.17*cos(i*2))*bend)
  }
  function sail(i:number,u:number,v:number){
   const p=tendon(i,u).lerp(tendon(i+1,u),v)
   const arch=sin(v*pi)
   p.y+=arch*u**3*(.7+.23*cos(i*1.3))
   p.x-=s*.29*arch*u*u
   p.z+=arch*(.45*sin(pi*u)+.125*u*sin(17*v+.6*u))
   return p
  }
  b.sweep([[0,0,0,.33],[s*1.35,.8,-.81,.26],[s*2.52,1.9,-1.12,.31],
   [s*3.55,3.98,-.84,.165],[s*4.25,4.82,-.6,.182],[s*4.56,4.91,-.44,.086],
   [s*4.95,4.8,-.28,.004]],(a,t)=>t>.81?bone:wine,medium,sub)
  for(let i=0;i<tips.length;i++){
   const path:Knot[]=[]
   for(let j=0;j<=5;j++){
    const u=j/5,p=tendon(i,u)
    path.push([p.x,p.y,p.z,.12*(1-u)**1.5+.009])
   }
   b.sweep(path,(a,u)=>u>.79?bone:coal,small)
   if(!i)continue
   const rows=high?12:7,cols=high?12:7
   b.patch(rows,cols,false,(j,k)=>{
    const u=.025+.975*j/rows,v=k/cols,p=sail(i-1,u,v)
    const fold=sin(v*pi)*(.8+.24*sin(v*17+.6*u))
    const pool=.29+.75*u+.12*sin(2*k+3*j+i)+.22*fold
    b.point(p.x,p.y,p.z,fold>.25?0xae3b32:wine,pool,.021)
   },s>0)
   if(high)for(let branch=0;branch<2;branch++){
    const line:Knot[]=[]
    for(let j=0;j<=5;j++){
     const v=.055*j+.15*sin(j*.81),u=.37+.11*branch+.095*j
     const p=sail(i-1,u,branch?1-v:v)
     line.push([p.x,p.y,p.z+.022,.032-j*.006])
    }
    b.sweep(line,wine,4,1)
   }
  }
  const web=b.finish((x,y)=>{
   const u=min(1,abs(x)/5.5),drag=u*(.36+.36*cos(y*.72))
   return [.16*s*drag,.35*drag,drag+.12*sin(x*3)*u]
  })
  return {wing,web,s}
 })

 const heads=Array.from({length:7},(_,i)=>{
  const k=i-3,d=abs(k),s=Math.sign(k),x=k*1.57,y=[5.62,4.78,3.8,2.59][d],z=1.6-.42*d
  const neck=joint(heart,'Spine '+i,k*.26,.08,0),stem=carve(neck)
  const spine:Knot[]=[
   [0,0,-.13,.66,.57],[x*.25-.16,y*.24,-.25,.56,.47],
   [x*.56+.12,y*(d===3?.41:.48),-.24,.41,.38],
   [x*.83+.16*s,y*.65,z*.21,.36,.33],[x*.94-.09,y*.81,z*.63,.285,.28],
   [x-.11*s,y-.16,z-.28,.38,.35],[x,y,z,.19]
  ]
  // Ridges and the paired neck flexors are displacement on a continuous
  // surface. Throat scales meet in a chevron, never a stack of bands.
  const scale=(a:number,u:number)=>cos(39*u+2.6*cos(a*2)+.8*sin(7*u+i))
  stem.sweep(spine,(a,u)=>{
   const front=cos(a)
   if(front>.65)return scale(a,u)>.09?0x8f2d1f:0x461c1d
   if(front<0)return coal
   return cos(a*7+u*1.8)>.22?blood:wine
  },full,high?7:4,(a,u)=>1+.105*cos(4*a+u*1.85)+.055*cos(7*a-6*u)+.053*scale(a,u),.12)
  // Low hooked nuchal plates, swept back down the spine.
  const rib=s||1
  for(let j=1;j<=4;j++){
   const [a,b,c,r]=spine[j],h=1-j*.11
   const dx=rib*(.25+.13*d),dy=d*.15
   stem.sweep([[a,b,c,r*.49],[a+dx*.79,b+dy*.79,c-.06,r*.28],
    [a+dx*h+.22*rib,b+dy*h-.26,c-.27,.003]],(v,t)=>t<.62?wine:coal,small,high?2:1)
  }
  const flesh=stem.finish((a,b,c)=>{
   const u=max(0,min(1,(a*x+b*y+c*z)/(x*x+y*y+z*z)))
   const swell=sin(pi*u)**2
   return [.038*y*swell,-.041*x*swell,.29*swell]
  })

  const skull=joint(neck,'Skull '+i,x,y,z),h=carve(skull)
  // Unequal temples, elongated muzzles and a different gape for each head.
  skull.scale.set(.84+.055*sin(i*3.1+1),1.04+.04*cos(i*2),1.29+.17*cos(3*i))
  // Soft palate attached to both jaws. Only this patch follows the hinge,
  // with the fangs, eyes, horns and diadem held rigid on the upper skull.
  const rows=high?6:4,cols=high?10:6
  h.patch(rows,cols,false,(j,l)=>{
   const u=j/rows,v=2*l/cols-1,f=1-v*v
   const inside=f*sin(pi*u)
   h.point(v*(.391-.138*u),-.168-.296*u-.061*(1-f),.49+.18*u-.25*inside,
    inside>.71?deep:inside>.27?0x490d1c:0x802130,.85,.042)
  },true)
  h.sweep([[0,-.074,-.589,.08,.07],[0,.032,-.34,.53,.452],[0,.042,.083,.578,.442],
   [0,.005,.34,.51,.321],[0,-.042,.607,.357,.22],[0,-.093,.924,.29,.145],
   [0,-.128,1.077,.21,.122],[0,-.12,1.14,.003,.003]],
   (a,u)=>cos(a)<-.35?coal:cos(a)>.52?blood:wine,full,sub,
   (a,u)=>1+.075*cos(5*a)+.054*sin(7*a+8*u),.125)
  // Sagittal ridge split into brow shields sweeping back over the orbit.
  h.sweep([[0,-.05,1.11,.007],[0,.047,.89,.103,.08],[0,.17,.593,.128,.09],
   [0,.394,.28,.155,.13],[0,.5,-.016,.098],[0,.4,-.418,.006]],wine,medium,high?2:1)
  for(const a of [-1,1]){
   const arch=.026*sin(3.47*k+.89*a)
   h.sweep([[a*.12,.063,.76,.032],[a*.2,.211,.667,.091,.073],
    [a*.39,.268+arch,.548,.125,.095],[a*.57,.31+arch,.217,.138,.109],
    [a*.71,.346+arch,-.19,.009]],b=>cos(b)>.16?blood:coal,small+1,high?2:1)
   // Hollow orbit, a narrow molten iris and a vertical pupil.
   for(let layer=0;layer<2;layer++){
    const c=layer?11:6
    h.patch(2,c,false,(row,col)=>{
     const v=row-1,t=col/c,m=sin(pi*t),u=layer ? .251+t*.439 : t
     const x=.129+.414*u,y=.072+.129*u+.012*m
     const z=.789-.243*u-.148*u*u
     const pupil=col===5||col===6
     const pigment=!layer?deep:pupil?0x260709:row===1?0xffef91:0xff7c1c
     h.point(a*x,y+v*((layer?.029:.092)*m+.001),z+.035*layer+.032*m*(1-v*v),
      pigment,1,-1)
    },a<0)
   }
   h.sweep([[a*.227,-.035,.752,.009],[a*.397,.004,.538,.078],
    [a*.523,.073,.29,.136,.106],[a*.725,.127,-.122,.087],[a*.79,.106,-.394,.006]],wine,small)
   for(let l=0;l<3;l++){
    const b=.05-l*.137,flare=.046*cos(i+l*2+a)
    h.sweep([[a*.37,b,.212,.133],[a*.523,b-.095,.083,.102],
     [a*(.772-l*.069+flare),b-.22+flare,-.258,.003]],l===1?wine:coal,small,high?2:1)
   }
   h.sweep([[a*.08,-.127,1.141,.007],[a*.149,-.079,1.099,.044],
    [a*.232,-.042,1.014,.016]],deep,5,2)
   // Gum and irregular, recurved hollow-looking teeth.
   h.sweep([[a*.478,-.198,.221,.039],[a*.392,-.216,.535,.097,.083],
    [a*.279,-.202,.889,.086,.07],[a*.168,-.218,1.054,.051],[0,-.218,1.101,.034]],wine,small)
   const fangs=high?6:4
   for(let j=0;j<fangs;j++){
    const u=j/(fangs-1),w=.076+.324*sin(u*1.41),l=.084+.029*sin(4*j+i+2*a)+.139*(j===1?1:0)
    const b=1.069-.566*u**1.68,r=j===1?.046:.029
    h.sweep([[a*w,-.227,b,r],[a*(w-.013),-.27-l*.3,b+.013,r*.704],
     [a*(w-.051),-.239-l,b-.082,.002]],(v,t)=>t<.22?bone:ivory,high?6:4,high?2:1)
   }
  }
  // Three double-horned heads plus four single-horned heads.
  for(const a of d<2?[-1,1]:[s]){
   const twist=.076*sin(i*3+a)
   h.sweep([[a*.295,.28,-.056,.196],[a*.467,.594,-.239,.142],
    [a*(.596+twist),.847,-.433,.105],[a*(.594+twist),1.121,-.478,.054],
    [a*(.465+twist),1.39-.055*d,-.352,.002]],
    (v,u)=>u<.26?coal:u<.74?bone:ivory,medium,sub,(v,u)=>1+.119*cos(5*v-4*u)+.067*cos(31*u),.27)
  }
  // One chased circlet per head. The pointed centre hugs the nasal ridge.
  const sections=high?40:24
  const band=[.47,.582,.598,.585,.603,.47],rises=[0,0,.24,.63,1,1]
  h.patch(band.length-1,sections,true,(j,r)=>{
   const a=tau*r/sections,v=rises[j],front=max(0,cos(a)),crest=front**19
   const radius=band[j]+.031*crest
   const height=.357+v*(.112+.029*cos(a*7)+.154*crest)-.074*crest+.077*sin(a)**2
   h.point(radius*sin(a),height,radius*cos(a),j===3?0x994414:gold,j===2?1.37:.87,.46)
  })
  h.sweep([[0,.306,.633,.003],[0,.456,.645,.084,.057],[0,.631,.562,.002]],
    (a,u)=>u<.83&&cos(a)>.24?fire:gold,small,high?2:1)
  const palate=h.finish((a,b,c,idx)=>{
   if(idx>=(rows+1)*(cols+1))return [0,0,0]
   const u=Math.floor(idx/(cols+1))/rows,dy=b+.3,dz=c-.24
   return [0,u*(dy*(cos(.56)-1)-dz*sin(.56)),u*(dy*sin(.56)+dz*(cos(.56)-1))]
  })
  const jaw=joint(skull,'Hinge '+i,0,-.3,.24),j=carve(jaw)
  j.sweep([[0,.096,-.275,.202,.171],[0,.015,-.095,.411,.208],
   [0,-.085,.137,.402,.163],[0,-.213,.461,.274,.08],
   [0,-.248,.707,.205,.099],[0,-.211,.842,.003,.003]],(v,u)=>cos(v)>.2?wine:coal,medium,sub)
  j.sweep([[0,-.07,.049,.107],[0,-.135,.382,.18,.063],
   [0,-.151,.66,.111,.023],[0,-.169,.79,.005]],0xa91e28,small)
  for(const a of [-1,1]){
   j.sweep([[a*.336,.042,-.13,.089],[a*.391,-.075,.163,.093],
    [a*.262,-.143,.453,.067],[a*.166,-.174,.724,.045],[0,-.184,.789,.058]],
    (v,u)=>cos(v)>.6?blood:wine,small)
   for(let q=0;q<(high?4:2);q++){
    const w=.128+q*.067,b=.724-.111*q
    j.sweep([[a*w,-.194,b,.028],[a*(w-.016),-.15,b,.018],
     [a*(w-.051),-.103+.038*sin(3*q+i+a),b-.054,.002]],bone,high?5:4,1)
   }
  }
  j.finish()
  return {neck,skull,jaw,flesh,palate,k}
 })
 return (t:number,heat:number,breathe:number)=>{
  heart.scale.y=1+.016*breathe
  tail.rotation.z=.022*sin(t*1.5);tail.rotation.y=.176*sin(t*.86)
  wings.forEach(({wing,s,web})=>{
   const beat=t*1.42+s*.118
   wing.rotation.y=s*(.13+.21*sin(beat)+.08*heat)
   wing.rotation.z=s*.054*sin(.73*beat+.54)
   web.morphTargetInfluences![0]=.56*sin(beat-1.08)+.19*sin(t*2.7+.51*s)
  })
  heads.forEach(({neck,skull,jaw,flesh,palate,k})=>{
   const f=t*1.44+k*1.8
   neck.rotation.z=-k*.024+(.028+.027*heat)*sin(f)
   neck.rotation.x=.075*cos(f*.78)+heat*.093
   // The pulse travels up the neck before the bite. Each jaw hangs
   // at a different resting angle and holds through the inhalation.
   const phase=t*(1.46+k*.069)+2.36*k+.49*sin(f*.52)
   const call=(.5+.5*sin(phase))**3
   flesh.morphTargetInfluences![0]=.63*sin(f-.71)+.334*sin(phase*.61)
   skull.rotation.y=.108-k*.11+.094*sin(f*.94)
   skull.rotation.z=-neck.rotation.z+.098*cos(f)
   skull.rotation.x=.267-.04*abs(k)+.055*sin(f)-.12*call
   jaw.rotation.x=.021+.019*cos(f*.68)+(.3+.2*heat)*call
   palate.morphTargetInfluences![0]=jaw.rotation.x/.56
  })
 }
}
