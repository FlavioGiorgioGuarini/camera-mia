import * as T from 'three'

const {smoothstep}=T.MathUtils
const {sin}=Math

/** The supplied scan has a rig on its right arm, including three joints per finger. */
export function horse(scene:T.Group){
 const skin=scene.getObjectByName('Horse')
 if(!(skin instanceof T.SkinnedMesh)||!(skin.material instanceof T.MeshStandardMaterial))
  throw new Error('Missing Rome horse skin')
 const bone=(name:string)=>{
  const joint=skin.skeleton.getBoneByName(name)
  if(!joint)throw new Error('Missing Rome horse joint '+name)
  return joint
 }
 const chest=bone('Chest'),look=bone('Look'),shoulder=bone('Shoulder')
 const bend=bone('Bend'),elbow=bone('Elbow'),twist=bone('Twist')
 const palm=bone('Palm'),thumb=bone('Thumb')
 function finger(name:string){
  const base=bone(name),mid=bone(name+'Mid'),tip=bone(name+'Tip')
  return (curl:number)=>{
   base.rotation.z=curl*1.35
   mid.rotation.z=curl*1.42
   tip.rotation.z=curl*.68
  }
 }
 const index=finger('Index'),middle=finger('Middle'),ring=finger('Ring'),little=finger('Little')
 const root=new T.Group()
 root.name='Rome horse'
 // Keep the soles at ground level and the spine over the placement point.
 const scale=2.15/(.951662+.951755)
 scene.scale.setScalar(scale)
 scene.position.set(0,.951755*scale,.155*scale)
 root.add(scene)
 skin.boundingSphere=new T.Sphere(new T.Vector3(),1.15)
 const mat=skin.material
 mat.emissiveMap=mat.map
 mat.emissive.set(0xffead8)
 mat.emissiveIntensity=.24

 function pose(seconds:number,reduced:boolean){
  // Absolute time also supports skipping, pausing and replaying the encounter.
  const t=Math.max(0,seconds)
  const lift=smoothstep(t,.5,1.42)*(1-smoothstep(t,13,14))
  const flex=smoothstep(t,.65,1.46)*(1-smoothstep(t,13,13.9))
  const close=smoothstep(t,.81,1.3)*(1-smoothstep(t,13.12,13.83))
  const accent=reduced?0:smoothstep(t,1.14,1.43)*(1-smoothstep(t,1.43,1.8))
  const breath=reduced?0:sin(t*1.95)
  chest.rotation.set(.012*breath-.035*lift,.07*lift,.025*lift)
  look.rotation.set(.057*lift-.01*breath,-.082*lift,-.086*lift-.055*accent)
  shoulder.rotation.set(-1.23*lift-.095*accent,0,-.31*lift)
  // Two hinges share the elbow fold to preserve the sleeve's thickness.
  bend.rotation.x=elbow.rotation.x=-.795*flex
  twist.rotation.y=-.83*flex
  palm.rotation.set(-.05*flex,-.74*flex,-.105*flex+.02*breath*lift)
  thumb.rotation.x=.58*close
  index(close)
  ring(close*.98)
  little(close*.94)
  middle(.48*close*(1-smoothstep(t,1.17,1.5)))
 }
 pose(0,false)
 return {root,pose}
}
