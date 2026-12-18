import * as T from 'three'

// Keep the FBX's animation under a separate transform: the exported take
// moves the rig into its original stage space, about two metres behind zero.
export function liberty(model:T.Group,clips:T.AnimationClip[]){
 const idle=T.AnimationClip.findByName(clips,'Liberty_Chica--Idle')
 if(!idle)throw new Error('Missing Liberty Chica idle animation')
 const root=new T.Group()
 root.name='Liberty Chica'
 const pivot=new T.Group()
 root.add(pivot)
 pivot.scale.setScalar(1/1.82)
 pivot.add(model)
 model.position.set(-.009,.916,2.035)
 const mixer=new T.AnimationMixer(model)
 mixer.clipAction(idle).play()
 let bronze:T.MeshStandardMaterial|undefined
 model.traverse(o=>{
  if(!(o instanceof T.SkinnedMesh))return
  // Enclose the entire animated arc of the torch, not the bind-pose T.
  o.boundingSphere=new T.Sphere(new T.Vector3(.05,0,-1.87),1.52)
  const m=o.material
  if(m instanceof T.MeshStandardMaterial&&m.name==='Liberty_Chica_Body'){
   bronze=m
   m.metalness=.79
   m.aoMapIntensity=.76
   m.normalScale.set(.78,.78)
  }
 })
 function pose(seconds:number,calm:boolean){
  // Start just before the first head turn so the statue is already moving
  // during the flyby. The caller's clock also locks the eyelids on pause.
  const t=Math.max(0,seconds)*(calm?.62:1)
  mixer.setTime((3.22+t)%idle!.duration)
  if(bronze)bronze.emissiveIntensity=1.56+(calm?0:.18*Math.sin(t*7.9)+.09*Math.sin(t*13.4))
 }
 pose(0,false)
 return {root,pose}
}
