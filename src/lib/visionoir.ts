import * as T from 'three'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import artwork from '../../public/art/visionoir.svg?raw'

export function edition(frame:T.Group,lite:boolean,reduced:boolean){
 // Keep the original paths in the lazy room bundle. A missing request for
 // this small wall relief must not prevent the visitor entering the studio.
 const svg=new SVGLoader().parse(artwork)
 // A single black sheet. Only the actual paths of the mark cross its plane in projection.
 const board=new T.Mesh(new RoundedBoxGeometry(.94,1.24,.025,2,.005),
  new T.MeshBasicMaterial({color:0x030303,toneMapped:false}))
 board.position.z=.013
 frame.add(board)
 const relief=new T.ExtrudeGeometry(svg.paths.flatMap(path=>SVGLoader.createShapes(path)),{
  depth:36,bevelEnabled:true,bevelSize:1.55,bevelThickness:2.6,bevelSegments:lite?2:4
 })
 relief.center();relief.rotateX(Math.PI)
 relief.computeBoundingBox()
 // Leave clearance even when the longest tip points into the wall.
 const scale=.54/(relief.boundingBox!.max.x-relief.boundingBox!.min.x)
 relief.scale(scale,scale,scale)
 const mark=new T.Mesh(relief,[
  new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),
  new T.MeshStandardMaterial({color:0xfafafa,emissive:0x858585,metalness:.22,roughness:.33})
 ])
 const space=new T.Group(),eye=new T.Vector3()
 mark.position.z=.306
 space.position.z=.026
 space.add(mark);frame.add(space)
 let phase=0
 return (dt:number,visible:boolean,camera:T.Camera)=>{
  if(!visible)return
  // Limit the depth of the floating relief at grazing angles. The longest
  // tip must still project onto black even from the far end of the desk.
  frame.worldToLocal(camera.getWorldPosition(eye))
  const distance=eye.z-space.position.z
  space.visible=distance>0
  if(!space.visible)return
  space.scale.z=Math.min(1,.32*distance,.26*distance/Math.max(.001,Math.hypot(eye.x,eye.y)))
  if(reduced)return
  phase=(phase+Math.min(dt,.06)*.91)%(Math.PI*4)
  mark.rotation.y=phase-.31*Math.sin(phase*2)
  mark.position.y=.038*Math.sin(phase*1.5)
 }
}
