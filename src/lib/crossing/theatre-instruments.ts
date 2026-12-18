import * as T from 'three'
import {Plate} from './club-print.ts'
import {pianoNote} from './theatre-score.ts'

const {PI,sin,cos}=Math
const black=0x171418,iron=0x35323a,ebony=0x231819,brass=0xc8994b,glint=0xf5d58b,paper=0xffefd8
export const pit=1.2

// Reuse the cinema geometry builder, replace the printed shading with lit colours.
export function carved(p:Plate){
 const g=p.bake()
 g.setAttribute('color',g.getAttribute('pigment'))
 g.deleteAttribute('pigment');g.deleteAttribute('finish')
 return g
}
function cut(path:T.Shape,depth:number,high:boolean,bevel=.004){
 const g=new T.ExtrudeGeometry(path,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:high?5:3})
 g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 return g
}

// Local Y follows the fingerboard. The same luthier's outline is scaled down for violins.
export function bowed(high:boolean){
 const b=new Plate(),path=new T.Shape()
 path.moveTo(0,-.37)
 path.bezierCurveTo(-.21,-.37,-.29,-.23,-.163,-.09)
 path.bezierCurveTo(-.079,-.04,-.102,.1,-.169,.126)
 path.bezierCurveTo(-.195,.25,-.155,.35,0,.36)
 path.bezierCurveTo(.155,.35,.195,.25,.169,.126)
 path.bezierCurveTo(.102,.1,.079,-.04,.163,-.09)
 path.bezierCurveTo(.29,-.23,.21,-.37,0,-.37)
 b.put(cut(path,.12,high,.008),0x6a2b17,0,0,0,-.06)
 b.put(cut(path,.008,high),0xc96027,0,0,0,.066)
 b.oval(0,0,.072,.107,.316,.024,0xbc5021,0,high?12:7)
 b.tube([0,.27,.005],[0,.76,.045],.033,0x74311c,0,.028)
 b.tube([0,.025,.096],[0,.626,.071],.041,ebony,0,.024)
 b.oval(0,.758,.047,.036,.051,.041,0xc1652c)
 b.tube([0,-.35,.067],[0,-.213,.109],.016,ebony,0,.032)
 b.box(0,-.079,.11,.089,.033,.071,0xfed299)
 for(const s of [-1,1]){
  b.cable([[s*.067,.065,.08],[s*.085,.054,.079],[s*.072,-.02,.08],[s*.087,-.098,.079],[s*.104,-.098,.079]],.006,ebony,0,high?11:5,4)
  for(const y of [.64,.701])b.tube([0,y,.057],[s*.061,y+s*.012,.057],.007,ebony,0,.014,5)
  if(high)b.cable([[0,-.36,.074],[s*.166,-.307,.073],[s*.206,-.208,.073],[s*.144,-.091,.074],[s*.105,.042,.074],[s*.157,.142,.074],[s*.145,.276,.074],[0,.351,.074]],.0033,0x51221d,0,22,3)
 }
 for(let i=0;i<(high?4:2);i++){
  const x=(i/(high?3:1)-.5)*.043
  b.tube([x,-.21,.119],[x,-.064,.146],.0019,paper,0,.0019,3)
  b.tube([x,-.064,.146],[x*.69,.69,.083],.00155,paper,0,.00155,3)
 }
 return carved(b)
}

export function wind(kind:'horn'|'flute'|'reed'|'drum',high:boolean){
 const p=new Plate()
 if(kind==='horn'){
  const tube=new T.LatheGeometry([[.017,0],[.023,.285],[.034,.39],[.071,.473],[.126,.5],[.121,.504],[.066,.481],[.028,.393],[.009,.33]].map(([r,y])=>new T.Vector2(r,y)),high?16:10)
  p.put(tube,glint,0,0,0,0,PI/2)
  p.hoop(0,0,.5,.122,.007,brass)
  p.cable([[0,0,.27],[.078,-.01,.32],[.1,-.12,.29],[.048,-.13,.061],[0,-.08,.04],[0,0,.073]],.016,brass,0,18)
  for(let i=0;i<3;i++){
   p.tube([.04,-.139,.13+i*.04],[.04,.032,.13+i*.04],.014,glint)
   p.tube([.04,.032,.13+i*.04],[.04,.072,.13+i*.04],.004,iron,0,.013)
  }
 }else if(kind==='drum'){
  p.put(new T.LatheGeometry([[.02,.27],[.134,.294],[.248,.402],[.327,.57],[.33,.81],[.362,.83]].map(([r,y])=>new T.Vector2(r,y)),high?20:12),0xaf5427)
  p.tube([0,.814,0],[0,.848,0],.354,paper,0,.354,high?20:12)
  p.hoop(0,.837,0,.36,.011,glint,0,PI/2)
  for(let j=0;j<8;j++){
   const x=cos(PI*j/4),z=sin(PI*j/4)
   p.tube([x*.315,.545,z*.315],[x*.369,.842,z*.369],.009,iron)
   if(!(j%2))p.tube([x*.32,0,z*.32],[x*.244,.447,z*.244],.013,black)
  }
 }else{
  const flute=kind==='flute'
  p.tube([0,0,0],[0,.63,0],flute?.014:.01,flute?0xd4d3c7:ebony,0,flute?.014:.028)
  if(!flute)p.tube([0,.567,0],[0,.68,0],.024,iron,0,.061)
  for(let i=0;i<9;i++){
   const y=.082+i*.056
   p.tube([0,y,0],[0,y+.008,0],flute?.018:.028,glint,0,flute?.018:.028,6)
   if(high)p.box(.014,y,.014,.018,.016,.018,paper)
  }
 }
 return carved(p)
}

export function stand(high:boolean){
 const b=new Plate()
 b.tube([0,0,0],[0,.847,0],.013,iron)
 for(let i=0;i<3;i++)b.tube([cos(i*2*PI/3)*.153,.016,sin(i*2*PI/3)*.153],[0,.16,0],.01,black)
 b.put(new T.BoxGeometry(.417,.315,.014),black,0,0,.9,0,.37)
 b.box(0,.751,-.086,.416,.012,.069,iron)
 for(const s of [-1,1]){
  b.put(new T.BoxGeometry(.184,.278,.008),paper,0,s*.094,.909,-.014,.37,-s*.05)
  if(high)for(let i=0;i<7;i++)b.box(s*.094,.82+i*.03,-.076+i*.0115,.15,.003,.001,ebony)
 }
 return carved(b)
}

export function podium(parent:T.Group,mat:T.Material){
 const p=new Plate()
 p.box(0,.077,0,1.08,.154,.98,0x503126)
 p.box(0,.157,0,1.065,.01,.972,0x681b26)
 p.box(0,.121,.49,1.08,.017,.007,brass)
 for(const s of [-1,1])p.tube([s*.46,.15,.439],[s*.46,1.038,.439],.018,brass)
 p.tube([-.46,1.038,.439],[.46,1.038,.439],.022,glint)
 const obj=new T.Mesh(carved(p),mat)
 obj.position.set(0,pit,-14.35);parent.add(obj)
}

// A0–C8. The keyboard runs along Z, hinged lid along X.
const naturals=[0,2,4,5,7,9,11]
function keyIndex(midi:number){return Math.floor(midi/12)*7+naturals.indexOf(midi%12)-12}
export const noteZ=(midi:number)=>(keyIndex(midi)-25.5)*.0236
export function grand(parent:T.Group,high:boolean){
 const body=new Plate(),path=new T.Shape(),origin=new T.Group()
 origin.name='Pianoforte · lacca nera'
 origin.position.set(-4.52,pit,-14.63);parent.add(origin)
 path.moveTo(.23,-.716);path.lineTo(2.28,-.716)
 path.bezierCurveTo(2.82,-.716,2.89,.205,2.19,.246)
 path.bezierCurveTo(1.33,.226,1.26,.716,.815,.716)
 path.lineTo(.23,.716);path.closePath()
 const lid=.984
 body.put(cut(path,.304,high,.008),black,0,0,lid,0,PI/2)
 body.put(cut(path,.021,high),brass,0,0,lid+.004,0,PI/2)
 body.box(.147,.666,0,.354,.085,1.43,black)
 for(const s of [-1,1]){
  body.box(.118,.768,s*.666,.282,.211,.085,black)
  body.box(.13,.852,s*.709,.29,.012,.013,brass)
 }
 for(const [x,z] of [[.25,.586],[.25,-.59],[2.25,-.376]]){
  body.tube([x,.07,z],[x,.691,z],.05,black,0,.097,8)
  body.tube([x,.018,z],[x,.099,z],.059,brass)
  body.oval(x,.031,z,.053,.031,.053,iron)
 }
 for(const d of [-1,1])body.tube([.22,.084,d*.077],[.32,.629,d*.118],.025,black)
 body.box(.222,.082,0,.1,.073,.237,black)
 for(let i=-1;i<=1;i++)body.tube([.221,.057,i*.051],[.04,.042,i*.051],.012,glint,0,.021)
 body.tube([.577,lid,.456],[.637,2.124,-.026],.017,black)
 for(let j=0;j<(high?42:19);j++){
  const z=j/(high?41:18)*1.246-.636
  body.tube([.338,.999,z],[2.398-.74*(z+.61)**2,.999,z-.42*(z+.61)],.0027,glint,0,.0027,3)
 }
 const angled=cut(path,.033,high,.009)
 angled.rotateX(PI/2).translate(0,0,.716).rotateX(-1.06)
 body.put(angled,0x12121a,0,0,lid,-.716)
 body.tube([.24,lid,-.72],[2.28,lid,-.72],.008,glint)
 body.cable([[.23,.995,.716],[.78,.995,.716],[1.12,.995,.621],[1.62,.995,.327],[2.29,.995,.222]],.008,glint)
 const keyboard=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.27}),88)
 const ivory=new T.Object3D(),color=new T.Color()
 const strike=(midi:number,down:number)=>{
  const white=naturals.includes(midi%12)
  ivory.scale.set(white?.253:.152,.042,white?.02265:.0137)
  ivory.position.set(white?.12:.17,(white?.73:.756)-down*.009,white?noteZ(midi):noteZ(midi-1)+.0118)
  ivory.rotation.z=down*.05;ivory.updateMatrix()
  keyboard.setMatrixAt(midi-21,ivory.matrix)
 }
 for(let i=21;i<=108;i++){
  strike(i,0)
  keyboard.setColorAt(i-21,color.setHex(naturals.includes(i%12)?paper:black))
 }
 keyboard.instanceMatrix.setUsage(T.DynamicDrawUsage);origin.add(keyboard)
 const piano=new T.Mesh(carved(body),new T.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.19}))
 origin.add(piano)
 // An impossible reflection on the underside of the lid. No downloaded type or clock asset.
 const clock=new Plate()
 for(const [i,digit] of [3,0,-1,0,0].entries()){
  const x=(i-2)*.295
  if(digit===-1){
   for(const s of [-1,1])clock.oval(x,.079*s,0,.02,.02,.01,0xdafff4)
   continue
  }
  for(const s of [-1,1]){
   clock.box(x,.192*s,0,.203,.025,.009,0xbafbea)
   clock.box(x+.105,.096*s,0,.024,.17,.009,0xe3fff5)
   if(digit===0)clock.box(x-.105,.096*s,0,.024,.17,.009,0xe3fff5)
  }
  if(digit===3)clock.box(x,0,0,.199,.025,.009,0xc1fffd)
 }
 const reflection=new T.Mesh(carved(clock),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}))
 reflection.rotation.x=PI/2-1.06
 origin.add(reflection)
 let last=-1
 return (beat:number,press:number,show:number,time:number)=>{
  const note=pianoNote(beat)
  if(note!==last&&last>=0)strike(last,0)
  strike(note,press);last=note;keyboard.instanceMatrix.needsUpdate=true
  reflection.visible=show>.001
  reflection.material.opacity=show*(.84+.08*sin(time*2.7))
  const across=.727+sin(time*1.53)*.014
  reflection.position.set(1.265+.024*sin(time*1.14),lid+across*sin(1.06)-.031,-.716+across*cos(1.06)+.056)
 }
}
