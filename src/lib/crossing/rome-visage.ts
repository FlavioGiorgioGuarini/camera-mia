import * as T from 'three'

// Sections are [x, y, z, half width, half depth]. One indexed mesh per
// material on each moving piece, including the individual crest filaments.
type Ring=[number,number,number,number,number?]
type Point=[number,number,number]
const {sin,cos,PI}=Math
const TAU=2*PI
// Seamless mineral staining, spalled pits and dark capillary cracks. The same
// field modulates albedo and surface relief, also on the moving mandible.
export function* weathering(high:boolean){
 const n=high?512:256,pixels=new Uint8Array(4*n*n)
 let seed=81253
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const field=Float32Array.from({length:65536},rand)
 function noise(x:number,y:number,d:number){
  const u=x*d,v=y*d,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
  const p=i&(d-1),q=(i+1)&(d-1),r=(j&(d-1))*d,t=((j+1)&(d-1))*d
  return ((1-a)*field[r+p]+a*field[r+q])*(1-b)+((1-a)*field[t+p]+a*field[t+q])*b
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(!x&&y%16===0)yield
  const u=x/n,v=y/n,k=(x+y*n)*4
  const grain=rand(),salt=noise(u,v,128),fleck=noise(u,v,64)
  const crust=noise(u,v,16)*.44+fleck*.31+noise(u,v,32)*.25
  const hair=Math.abs(noise(u,v,8)+fleck*.042+salt*.024-.508)
  const crack=hair<.009&&crust<.5?.52:1
  const stain=Math.max(0,.52-crust)
  const pits=grain>.94&&salt>.64?.38:1
  const light=Math.min(255,(112+crust*147+salt*49+grain*43)*crack*pits)
  pixels[k]=light;pixels[k+1]=light*(1-.82*stain);pixels[k+2]=light*(1-1.11*stain);pixels[k+3]=255
 }
 const map=new T.DataTexture(pixels,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 return map
}
class Carving {
 private positions:number[]=[]
 private shades:number[]=[]
 private faces:number[]=[]
 private seed=7919
 private color=new T.Color()
 private vertex(x:number,y:number,z:number,shade:number,light=1){
  this.seed=Math.imul(this.seed,1664525)+1013904223>>>0
  const patina=.89+.23*this.seed/4294967296+.075*sin(y*37+x*23)*cos(z*61-x*17)
  this.positions.push(x,y,z)
  this.color.setHex(shade).multiplyScalar(light*patina)
  this.shades.push(this.color.r,this.color.g,this.color.b)
 }
 // Sweep across closed section rings. The path may curve or twist.
 sweep(n:number,rows:number,draw:(i:number,t:number)=>[number,number,number,number,number?],cap=true){
  const first=this.positions.length/3
  for(let i=0;i<rows;i++){
   for(let j=0;j<n;j++){
    this.vertex(...draw(i,TAU*j/n))
    if(i===0)continue
    const a=first+(i-1)*n+j,b=first+(i-1)*n+(j+1)%n
    this.faces.push(a,a+n,b,b,a+n,b+n)
   }
  }
  if(cap)for(let i=1;i<n-1;i++){
   const end=first+(rows-1)*n
   this.faces.push(first,first+i,first+i+1,end,end+i+1,end+i)
  }
 }
 stack(tint:number,rows:Ring[],n=8){
  this.sweep(n,rows.length,(i,t)=>{
   const [x,y,z,rx,rz=rx]=rows[i]
   return [x+rx*cos(t),y,z+rz*sin(t),tint]
  })
 }
 orb(c:number,x:number,y:number,z:number,rx:number,ry:number,rz:number,n=8){
  this.sweep(n,n/2+1,(i,t)=>{
   const a=(i*2/n-.5)*3.08
   return [x+cos(t)*rx*cos(a),y+ry*sin(a),z+sin(t)*rz*cos(a),c]
  })
 }
 // A variable radius strand with a transported frame. No cracks at bends.
 strand(c:number,rows:Ring[],n=5){
  const pts=rows.map(k=>new T.Vector3(k[0],k[1],k[2]))
  const x=new T.Vector3(1,0,0),z=new T.Vector3(),v=new T.Vector3(),d=new T.Vector3()
  this.sweep(n,rows.length,(i,t)=>{
   if(!t){
    d.subVectors(pts[Math.min(rows.length-1,i+1)],pts[Math.max(0,i-1)]).normalize()
    if(Math.abs(x.dot(d))>.98)x.set(0,0,1)
    z.crossVectors(x,d).normalize();x.crossVectors(d,z)
   }
   const [,,,r,h=r]=rows[i]
   v.copy(pts[i]).addScaledVector(x,r*cos(t)).addScaledVector(z,h*sin(t))
   return [v.x,v.y,v.z,c]
  })
 }
 attach(parent:T.Group,material:T.Material,at:Point=[0,0,0]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(this.shades,3))
  const uv=[]
  for(let i=0;i<this.positions.length;i+=3){
   const z=this.positions[i+2]
   uv.push(this.positions[i]+.47*z,this.positions[i+1]+.28*z)
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(this.faces)
  g.computeVertexNormals()
  g.translate(-at[0],-at[1],-at[2])
  const m=new T.Mesh(g,material)
  parent.add(m)
  return m
 }
}

function fullMap(high:boolean){
 const steps=weathering(high)
 for(;;){
  const step=steps.next()
  if(step.done)return step.value
 }
}
export function visage(high:boolean,map=fullMap(high)){
 const head=new T.Group(),hinge=new T.Group(),eye=new T.Group()
 const pivot:Point=[0,-.138,.018]
 hinge.position.set(...pivot);eye.position.set(-.178,.045,.36)
 head.add(hinge,eye)
 const bone=new Carving(),jaw=new Carving(),brass=new Carving(),velvet=new Carving()
 const enamel=0xeed9a2,ivory=0xc6aa79,root=0x8c704a,deep=0x110b0f,black=0x080506
 const bronze=0x755234,gold=0xd6a056,copper=0x9f6535,rust=0x563222,patina=0x37615a
 const smooth=high?28:18,detail=high?8:6
 // A shortened anterior cranial vault leaves hollow orbits in front of it.
 bone.stack(ivory,[[0,-.32,-.128,.168,.13],[0,-.23,-.098,.298,.257],
  [0,-.116,-.102,.367,.307],[0,.081,-.088,.398,.322],
  [0,.216,-.031,.422,.393],[0,.315,0,.382,.439],[0,.427,-.03,.256,.291]],smooth)
 bone.stack(root,[[0,-.322,.326,.149,.124],[0,-.259,.315,.211,.157],
  [0,-.194,.267,.218,.153],[0,-.133,.239,.131,.083]],smooth)
 // Orbital rims are wider at the temples. The interior folds back into the
 // cranium, so highlights move across the lip without filling the sockets.
 for(const s of [-1,1]){
  const rings=[
   [.79,.73,.208,black],[.95,.89,.324,deep],[1,1,.393,0x76513a],
   [1.15,1.19,.429,ivory],[1.33,1.36,.355,ivory],[1.42,1.43,.198,root]]
  bone.sweep(high?28:16,rings.length,(i,t)=>{
   const [w,h,z,c]=rings[i],edge=cos(t)*s
   const x=.178*s+.123*w*cos(t),y=.048+.115*h*sin(t)+edge*.016
   return [x,y,z-.084*edge-.022*sin(2*t)*s,c,.9+.14*sin(t)]
  },false)
  bone.orb(black,.178*s,.047,.259,.154,.153,.064,high?12:8)
  bone.strand(ivory,[[s*.012,.127,.477,.035],[s*.091,.163,.483,.051],[s*.247,.192,.414,.052],
   [s*.342,.187,.305,.04],[s*.363,.107,.232,.023]],detail)
  bone.strand(ivory,[[s*.361,-.041,.103,.025],[s*.333,-.039,.26,.061],
   [s*.27,-.083,.359,.067],[s*.221,-.152,.368,.042],[s*.16,-.237,.36,.065]],detail)
  bone.strand(ivory,[[s*.225,-.155,.346,.039],[s*.113,-.103,.426,.026],[s*.065,-.064,.45,.018]],detail)
 }
 bone.stack(ivory,[[0,-.093,.439,.052,.034],[0,.028,.436,.034,.064],[0,.158,.414,.069,.083]],detail)
 bone.stack(black,[[0,-.21,.433,.064,.023],[0,-.171,.447,.078,.032],[0,-.077,.462,.035,.026],[0,-.055,.451,.012]],detail)
 bone.strand(root,[[.008,-.215,.46,.008],[.005,-.137,.493,.006],[-.002,-.1,.48,.002]],4)
 // Hinge and mandibular angle are behind the molars. Lower teeth recede
 // when the mouth opens. The last three sockets on one side are empty.
 bone.orb(black,0,-.363,.171,.194,.154,.129,high?12:8)
 jaw.orb(black,0,-.403,.228,.178,.085,.098,high?12:8)
 // Flaked edges and delaminated skin gather under the blind orbit.
 for(let i=0;i<(high?22:14);i++){
  const u=i*.731,x=.20+.105*sin(u),y=-.091+.039*cos(u*3.1)
  const z=.39+.041*cos(u*2.7)-.45*(x-.2),end=.03+.11*(1+sin(u*2.46))
  bone.strand([0x341213,0x651e19,0xa0723e,0x7d4929][i%4],[
   [x,y+.033,z-.011,.008],[x-.017,y,z,.014],[x-.026,y-end*.65,z+.01,.007],
   [x-.048,y-end,z-.036,.002]],high?5:4)
 }
 for(let i=0;i<5;i++){
  const x=-.327+.024*i,z=.28+.032*i
  bone.strand(0x301710,[[x,.107,z,.004],[x-.018,.061,z+.038,.007],
   [x-.011,-.043,z+.031,.005],[x+.043,-.104,z+.014,.002]],4)
 }
 jaw.stack(ivory,[[.013,-.536,.351,.098,.061],[.008,-.507,.333,.181,.1],
  [.002,-.449,.331,.201,.105],[-.009,-.419,.351,.173,.071]],smooth)
 for(const s of [-1,1]){
  jaw.strand(ivory,[[s*.278,-.126,.025,.051],[s*.255,-.228,.038,.057],
   [s*.241,-.356,.092,.057],[s*.219,-.425,.212,.064],[s*.119,-.48,.384,.047]],detail)
  for(let i=0;i<7;i++){
   const t=.112+.211*i,x=.207*s*sin(t),z=.214+.243*cos(t)
   const damage=(s>0&&i===3)||(s<0&&i===6)||(s>0&&i===1)
   const end=-.357+(damage?.04:.018*sin(17*i+s))-(i===2?.045:0)
   bone.stack(i%3===0?ivory:enamel,[[x+.018*sin(i*3+s*.42),end,z+.01,.008,.015],[x,end+.018,z,.02,.025],
    [x,-.291,z-.025,.022,.028],[x*.98,-.251,z-.036,.014]],detail)
   if(s===1&&i>=4)continue
   const h=-.385-.009*sin(i*3+s)-(i===1&&s===-1?.026:0)
   jaw.stack(i===3?ivory:enamel,[[x,-.46,z-.071,.014],[x,-.428,z-.046,.021],
    [x+.006,h-.012,z-.029,.018],[x+.008,h,z-.021,.011,.016]],detail)
  }
 }
 // Bronze bowl with a flared neck guard, rolled brow band and a raised
 // median rib. Ageing is baked into the surface, including verdigris.
 const dome=[
  [.17,.439,.487,rust],[.197,.477,.514,gold],[.216,.49,.517,bronze],
  [.229,.488,.509,patina],[.293,.475,.509,bronze],[.303,.49,.523,gold],
  [.324,.486,.508,copper],[.358,.464,.487,bronze],[.469,.39,.395,bronze],
  [.538,.298,.301,copper],[.582,.146,.151,bronze],[.594,.079,.081,rust]]
 brass.sweep(high?44:28,dome.length,(i,t)=>{
  const [y,x,z,c]=dome[i],front=Math.max(0,sin(t))
  const oxidized=sin(t*19+i*.72)+sin(t*13-i*1.12)>1.55
  return [x*cos(t),y+.034*front*front,z*sin(t)-.006,oxidized?patina:c]
 })
 brass.strand(gold,[[0,.315,.522,.031],[0,.387,.473,.029],[0,.492,.383,.024],
  [0,.573,.242,.029],[0,.589,.051,.035]],detail)
 brass.stack(bronze,[[0,.558,-.074,.133,.093],[0,.592,-.074,.101,.084],
  [0,.63,-.074,.059],[0,.672,-.074,.089]],detail)
 brass.stack(bronze,[[0,-.191,-.365,.443,.208],[0,-.17,-.354,.413,.18],
  [0,-.031,-.322,.368,.131],[0,.196,-.19,.408,.298]],smooth)
 brass.orb(gold,0,.285,.519,.063,.071,.022,10)
 brass.orb(rust,0,.285,.54,.044,.052,.016)
 brass.orb(patina,0,.285,.551,.025,.033,.016)
 for(const s of [-1,1]){
  const red=s>0
  // One cheek plate has broken off above the last rivet.
  const length=red?-.32:-.506
  brass.stack(red?copper:bronze,[[s*.258,length,.283,.03,.041],[s*.318,length+.04,.241,.052,.107],
   [s*.362,-.188,.164,.052,.155],[s*.395,-.103,.143,.061,.16],
   [s*.408,.017,.108,.053,.106],[s*.437,.094,.077,.032,.135],[s*.439,.2,.08,.033,.128]],10)
  brass.strand(gold,[[s*.274,length,.308,.011],[s*.32,length+.058,.342,.014],
   [s*.369,-.141,.312,.014],[s*.397,-.074,.296,.009],[s*.428,.027,.206,.014]],detail)
  brass.orb(copper,s*.445,.107,.116,.071,.123,.123)
  brass.orb(gold,s*.507,.107,.116,.028,.058,.068)
  for(let i=1;i<7;i++){
   const a=i*.225
   brass.orb(i===4?patina:gold,s*sin(a)*.481,.263+.033*cos(a)**2,.509*cos(a),.018,.021,.022,6)
  }
  for(const [x,y,z] of [[.364,-.122,.318],[.329,length+.095,.32]]){
   brass.orb(gold,x*s,y,z,.022,.023,.02,6)
  }
 }
 // Transverse horsehair fan. The upper tips split unevenly and curl back.
 const strands=high?53:33
 const arc=(t:number,d:number,r:number):Ring=>[d*sin(t),.284+d*cos(t),-.076+.052*t*t,r]
 const rail=(d:number,r:number)=>Array.from({length:15},(_,i)=>arc((i-7)*.098,d,r))
 brass.strand(bronze,rail(.418,.083),detail)
 brass.strand(gold,rail(.359,.028),detail)
 brass.strand(copper,rail(.492,.019),detail)
 const hues=[0x3e080f,0x82171a,0x530d17,0x98211d,0x530612]
 for(let i=0;i<strands;i++){
  const t=(i/(strands-1)-.5)*1.28,l=.847+.045*sin(i*8.331)+.027*sin(i*2.613)
  const tuft=(d:number,j:number):Ring=>{
   const u=(d-.46)/.46
   return [sin(t)*d*(1-.067*u),.284+cos(t)*d,-.063-.151*u*u+.027*sin(i*3.43+u*4),
    (high?.016:.024)*j,(.076-.032*u)*j]
  }
  velvet.strand(hues[i%5],[tuft(.448,1),tuft(.593,1),tuft(.774,.98),tuft(l,.69),
   tuft(l+.023,.074)],high?6:4)
 }
 const tissue=new Carving(),sinew=new T.Group()
 head.add(sinew)
 sinew.position.set(0,-.125,.272)
 // Frayed tissue hangs between the upper cheek and the moving jaw.
 for(let i=0;i<(high?13:8);i++){
  const s=i%4?1:-1,x=s*(.167+.084*cos(i*.49)**2),z=.031+.058*sin(i*3.3),w=.006+.011*cos(i)**2
  tissue.strand([0x681b0d,0xc17a2e,0x8e3724,0xd29545][i%4],[
   [x,.038,z,w*1.65],[x*.944,-.053,z+.042,w],[x*.899,-.165,z+.029,w*.55],
   [x*.875,-.316,z+.025,w*.8]],high?6:4)
 }
 const grain=new T.MeshStandardMaterial({roughness:.71,vertexColors:true,map,bumpMap:map,bumpScale:.011})
 const alloy=new T.MeshStandardMaterial({metalness:.48,roughness:.5,vertexColors:true,map,bumpMap:map,bumpScale:.005})
 bone.attach(head,grain);jaw.attach(hinge,grain,pivot)
 brass.attach(head,alloy);velvet.attach(head,grain)
 tissue.attach(sinew,new T.MeshStandardMaterial({roughness:.31,vertexColors:true}))
 const bead=new Carving(),spark=new Carving()
 bead.orb(0x988367,0,0,0,.081,.077,.083,high?18:12)
 bead.orb(0x2d1f15,0,0,.067,.053,.055,.022,high?12:8)
 bead.orb(black,0,0,.081,.029,.035,.01)
 bead.attach(eye,new T.MeshStandardMaterial({roughness:.2,vertexColors:true}))
 spark.orb(0xffbf6d,0,0,.09,.013,.019,.005)
 spark.orb(0xffefd6,-.024,.016,.088,.009,.009,.006,6)
 const ember=new Carving()
 ember.orb(0xff621c,.178,.044,.331,.017,.009,.012)
 const glow=new T.MeshBasicMaterial({vertexColors:true,color:0xffffff})
 spark.attach(eye,glow);ember.attach(head,glow)
 function animate(time:number,awaken:number,attack:number,mild:boolean,reduced:boolean,speech=0,timbre=0){
  const t=reduced?0:time
  const stir=T.MathUtils.smoothstep(awaken,.13,.92)
  const cry=stir*Math.sqrt(Math.max(0,attack))*(mild?.58:1)
  const pant=.5+.5*sin(t*4.82+.42*sin(t*2.14))
  // The line starts while the head is still bowed. Let the recording move
  // the mandible independently of the rising torso and yield to the bite.
  const voice=reduced?0:speech*(mild?.6:1)*(1-cry)
  const gape=Math.min(.48,.012+stir*(.074+.059*pant)+.332*cry+voice*(.153+.053*timbre))
  hinge.rotation.x=gape
  hinge.position.z=pivot[2]+.369*gape+.014*voice*timbre
  hinge.rotation.z=-.049+.039*cry
  sinew.scale.y=1+.64*gape
  sinew.rotation.x=.24*gape
  sinew.visible=!mild
  eye.rotation.x=.71*(1-stir)+.075+.074*sin(t*1.67)
  eye.rotation.y=.118+.084*sin(t*3.04)*cos(t)
  glow.color.setScalar(stir*(1.72+.48*pant+1.6*cry))
 }
 animate(0,0,0,false,false)
 return {head,animate}
}
