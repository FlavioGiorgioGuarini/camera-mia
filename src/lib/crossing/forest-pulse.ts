import * as T from 'three'
import {group,mesh,seed,vec,TAU,halo} from './forest-land'
import {strands,membrane} from './filaments'

// Dorsal roots split along the sternum. Ribs lift in two opposed groups,
// exposing live fibres which contract in pairs, like a valve and its echo.
export function thorax(body:T.Group,head:T.Group,glow:T.Texture,high:boolean){
 const grain=membrane(441)
 const shell=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.0018,roughness:.27,metalness:.27,vertexColors:true})
 const wet=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.003,roughness:.195,metalness:.16,vertexColors:true})
 const veins=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.002,roughness:.23,metalness:.07,vertexColors:true,emissiveMap:grain})
 const light=new T.MeshBasicMaterial({map:grain,vertexColors:true})
 const rand=seed(1883),rings=high?21:13,sides=high?8:5
 const lobes=[-1,1].map(side=>{
  const pivot=group(body,0,.61,-.033),cage=strands(),ties=strands()
  for(let j=0;j<9;j++){
   const k=j/8,swelling=Math.sin(k*3.1)
   const z=.136+.04*swelling+.011*rand(),x=.113+.067*swelling+.011*rand(),y=(k-.5)*.303
   const gap=.012+.039*swelling+.024*rand()
   const r=.009+.005*rand()
   const knots=[
    vec(.023*side,y+.042,-.067),vec(.72*x*side,y+.068,-.048),
    vec(x*side,y+.04,.063),vec(.75*x*side,y-.013,z*.85),
    vec(side*gap,y-.032+.02*rand(),z),vec(side*(gap-.012),y-.017,z+.004)
   ]
   cage.add(knots,rings,sides,t=>r*(.8+.41*Math.sin(t*3.5))*(1-.82*t**5),j%3===0?0x765040:0x493339,.073)
   if(j%2||high){
    const lower=knots.map((v,i)=>v.clone().add(vec(.002*side,-.014,.011*Math.sin(i*.72))))
    ties.add(lower,rings,5,t=>.005*(1-.83*t),0xa64228)
    ties.add([knots[2],knots[3],vec(.079*side,y-.065,z*.74),vec(.024*side,y-.09,z*.8)],10,4,t=>.0035*(1-.83*t),0x6d160e)
   }
  }
  mesh(pivot,cage.build(),shell).castShadow=true
  mesh(pivot,ties.build(),wet)
  return pivot
 })
 const core=group(body,0,.609,.098)
 const tissue=strands(),wires=strands()
 for(let n=0;n<(high?26:15);n++){
  const a=n*2.399,rad=.049+.02*rand(),rx=Math.cos(a)*rad,rz=Math.sin(a)*rad
  const path=[
   vec(.021*Math.sin(a),-.166,.003),vec(rx*.57-.014,-.079,rz*.62+.015),
   vec(rx,.002+rand()*.041,rz+.007),vec(rx*.71+.02,.093,rz*.76),
   vec(.02+.025*Math.cos(a+.7),.125+rand()*.059,-.031+.011*Math.sin(a))
  ]
  tissue.add(path,rings,sides,t=>.003+.014*Math.sin(t*Math.PI)**1.4,n%3?0xac2b1d:0x75161b,.125)
  if(n%2)wires.add(path,rings,5,t=>.002+.016*Math.sin(t*Math.PI)**1.2,0xffe6be,.06)
 }
 // The perforated sheath casts individual shadows over the luminous organ.
 const net=strands()
 for(let n=0;n<(high?22:13);n++){
  const a=TAU*n/(high?22:13),d=n%3?.86:-1.17
  const path=Array.from({length:10},(_,i)=>{
   const u=i/9,b=a+d*(u-.5),r=.012+.078*Math.sin(Math.PI*u)**.91
   return vec((u-.5)*.043+Math.cos(b)*r,-.15+u*.305,Math.sin(b)*r-.009+.018*Math.sin(Math.PI*u))
  })
  net.add(path,rings,5,t=>(.004+.004*(n%4===0?1:0))*(1+.19*Math.sin(20*t)),n%4?0x47141b:0x1f1314,.11)
 }
 mesh(core,net.build(),shell)
 mesh(core,tissue.build(),veins)
 mesh(core,wires.build(),light)
 // Edge of the mouth extends into a split conductor crown. Longer, broken
 // strands hang to the right, opposite the fan of feelers on the left.
 const crest=strands(),spines=strands()
 for(let i=0;i<(high?23:14);i++){
  const a=i*2.399,drop=rand(),x=Math.cos(a),z=Math.sin(a),r=.007+.012*rand()
  const hanging=i%3!==0
  crest.add([vec(.02*x,.037,.023*z),vec(.061*x,.096+.013*x,.055*z),
   vec(.083*x+.025,.115+drop*.046,.086*z-.02),
   hanging?vec(.13*x+.053,.063,.133*z-.05):vec(.098*x+.066,.146+drop*.032,.126*z-.064),
   hanging?vec(.142*x+.09,-.071-.18*drop,.11*z-.103):vec(.132*x+.136,.179+drop*.012,.16*z-.128)
  ],rings,6,t=>r*(1-.97*t**1.6),i%4?0x211c23:0x652e22,.102)
 }
 for(let i=0;i<18;i++){
  const a=i*TAU/18
  spines.add([vec(.076*Math.cos(a),.068*Math.sin(a),.009),
   vec(.072*Math.cos(a),.092*Math.sin(a)-.009,.055),
   vec(.059*Math.cos(a),.08*Math.sin(a)-.014,.09+.019*rand())
  ],9,5,t=>.011*(1-.93*t),i%3?0x72352a:0xbf8c57,.127)
 }
 mesh(head,crest.build(),shell).castShadow=true;mesh(head,spines.build(),wet)
 const spill=halo(body,glow,0xff3514,0,.62,.18,.43,.45)
 const warm=new T.Color(0xff3d16),cold=new T.Color(0x37edff),gold=new T.Color(0xffac59)
 let blocked=0,burn=0,time=0
 function update(dt:number,beam:boolean,spent:boolean,wind:number,lunging:number,low:boolean,attack:number){
  blocked=T.MathUtils.damp(blocked,+beam,8,dt)
  burn=T.MathUtils.damp(burn,+spent,6,dt)
  time=(time+dt*(1.17+.77*wind+lunging*.34-.47*blocked))%1
  const beat=Math.sin(time*Math.PI)**18+.47*Math.sin((time-.195)*Math.PI)**28
  const breathe=.5+.5*Math.sin(time*TAU)
  const opening=.022+.048*beat+.19*wind+.114*attack+.093*burn-.099*blocked
  lobes[0].rotation.y=-opening;lobes[1].rotation.y=opening
  lobes[0].rotation.z=.032*breathe;lobes[1].rotation.z=-.046*breathe
  core.scale.set(.98+beat*.125,.91+.074*breathe-.046*beat,1+beat*.112)
  core.rotation.y=.118*breathe-.105
  veins.color.setRGB(1-.91*blocked,1-.16*blocked,1)
  veins.emissive.copy(low?gold:warm).lerp(cold,blocked).multiplyScalar(.072+.162*beat+.107*burn+.61*blocked)
  light.color.copy(low?gold:warm).lerp(cold,blocked).multiplyScalar(1.07+beat*.88+.26*wind)
  spill.material.color.copy(low?gold:warm).lerp(cold,blocked)
  spill.material.opacity=(low?.56:1)*(.145+.155*beat+.117*wind+.121*burn+.29*blocked)
  return blocked
 }
 return update
}
