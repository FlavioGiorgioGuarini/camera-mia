import * as T from 'three'

// A rig with floor-locked boots and alternating weight shifts, driven by
// the same downbeat as the lights. The striped jumper follows the spine.
export function nightGuest(stage:T.Group){
 const root=new T.Group()
 root.position.set(-13.65,-1.23,-9)
 root.rotation.y=Math.PI/2;root.scale.setScalar(1.71)
 stage.add(root)
 const sphere=new T.SphereGeometry(1,12,9)
 const brown=0x451c16,hair=0x321613,skin=0xe29d75,denim=0x14182b,blue=0x28cfff
 function shape(parent:T.Group,x:number,y:number,z:number,a:number,b:number,c:number,color:number){
  const m=new T.Mesh(sphere,new T.MeshStandardMaterial({color,roughness:.55}))
  m.position.set(x,y,z);m.scale.set(a,b,c);parent.add(m);return m
 }
 const body=new T.Group(),head=new T.Group()
 root.add(body);body.add(head);head.position.set(0,.691,0)
 shape(body,0,0,0,.224,.15,.147,denim)
 shape(body,0,.28,0,.241,.321,.157,brown)
 for(let i=0;i<5;i++){
  const y=.1+i*.086,k=Math.sqrt(1-((y-.28)/.321)**2)
  shape(body,0,y,0,.251*k,.032,.17*k,blue)
 }
 shape(head,0,0,0,.136,.171,.124,skin)
 shape(head,0,.042,-.067,.184,.198,.155,hair)
 shape(head,0,-.013,.115,.014,.026,.023,skin)
 const up=new T.Vector3(0,1,0),d=new T.Vector3()
 const legs=[-1,1].map(s=>{
  for(let i=0;i<7;i++)shape(head,s*(.064+.101*Math.sin(i*.48)),.14-i*.054,i<2?.04:0,.072,.088,.084,hair)
  shape(head,s*.069,.013,.119,.076,.046,.026,0xfffcdd).rotation.z=s*.19
  shape(head,s*.069,.013,.13,.066,.037,.021,0x0d1523).rotation.z=s*.19
  shape(root,s*.229,.044,.035,.092,.063,.151,0x1b1414)
  const foot=new T.Vector3(s*.23,.076,0),knee=new T.Vector3(),hip=new T.Vector3()
  const top=shape(root,0,0,0,.107,1,.112,denim),shin=shape(root,0,0,0,.081,1,.085,denim)
  const arm=new T.Group();body.add(arm);arm.position.set(.204*s,.436,0)
  shape(arm,0,-.125,0,.09,.19,.09,brown)
  shape(arm,0,-.233,0,.082,.043,.082,blue)
  shape(arm,0,-.405,.025,.059,.174,.057,skin)
  shape(arm,0,-.561,.065,.06,.098,.05,skin)
  function aim(m:T.Mesh,from:T.Vector3,to:T.Vector3){
   m.position.lerpVectors(from,to,.5);d.subVectors(to,from)
   m.scale.y=d.length()*.58;m.quaternion.setFromUnitVectors(up,d.normalize())
  }
  return (t:number)=>{
   hip.copy(body.position);hip.x+=s*.114
   knee.lerpVectors(hip,foot,.5);knee.x+=s*.06
   knee.z=Math.sqrt(Math.max(0,.43**2-hip.distanceToSquared(foot)*.25))
   aim(top,hip,knee);aim(shin,knee,foot)
   arm.rotation.set(-.86+.44*Math.cos(t+s),0,s*(1.07+.8*Math.sin(t*.5+s)))
  }
 })
 return (beat:number)=>{
  body.position.set(.103*Math.sin(beat),.843-.094*Math.cos(2*beat),0)
  body.rotation.set(.16+.09*Math.sin(2*beat),.34*Math.sin(beat),.16*Math.sin(beat+.7))
  head.rotation.set(.14*Math.sin(beat*2),-.23*Math.sin(beat),-.23*Math.sin(beat))
  legs.forEach(update=>update(beat))
 }
}
