import * as T from 'three'
import {parts} from './fittings.ts'
import {travelBook} from './travel-book.ts'

// Millimetre details around the keyboard runners and the open centre bay.
// All moving parts remain on the existing tray pivot.
export function workbench(desk:T.Group,tray:T.Group,lite:boolean,lang:string,portrait:string){
 const {panel,disc,mesh}=parts(lite)
 const frame=new T.MeshStandardMaterial({color:0x101014,roughness:.55,envMapIntensity:.35})
 const trim=new T.MeshStandardMaterial({color:0x222127,roughness:.33,metalness:.24,envMapIntensity:.63})
 const rail=new T.MeshStandardMaterial({color:0x69696e,roughness:.33,metalness:.73})
 const felt=new T.MeshStandardMaterial({color:0x08070b,roughness:.97,envMapIntensity:.13})
 // The cheek sweeps inward below the shelf, then flares at the toe.
 // Model the local side elevation, extrude it across the thickness of the board.
 const shape=new T.Shape()
 shape.moveTo(-.28,-.022);shape.lineTo(.281,-.022)
 shape.lineTo(.281,-.141)
 shape.bezierCurveTo(.281,-.235,.195,-.352,.215,-.555)
 shape.bezierCurveTo(.221,-.625,.261,-.698,.261,-.721)
 shape.quadraticCurveTo(.261,-.73,.249,-.73)
 shape.lineTo(-.27,-.73);shape.quadraticCurveTo(-.28,-.73,-.28,-.717);shape.closePath()
 for(const d of [-1,1]){
  const side=new T.ExtrudeGeometry(shape,{depth:.046,bevelSegments:lite?2:4,bevelThickness:.003,bevelSize:.003,curveSegments:lite?7:14})
  side.rotateY(-Math.PI/2)
  mesh(desk,side,frame,d*.694+.023,0,0)
  for(const z of [-.225,.21]){
   panel(desk,felt,d*.694,-.739, z,.044,.012,.072,.004)
   panel(desk,trim,d*.694,-.733,z,.046,.006,.076,.002)
  }
  // Fixed runner and telescoping inner leaf. The tray may extend 29 cm.
  panel(desk,trim,d*.665,-.092,.029,.008,.047,.48,.002)
  panel(desk,rail,d*.660,-.094,.114,.004,.012,.321,.001)
  panel(tray,trim,d*.657,-.009,0,.006,.031,.33,.0015)
  for(let i=0;i<3;i++){
   const pin=disc(desk,rail,d*.66,-.081,.241-.171*i,.003,.003)
   pin.rotation.z=Math.PI/2
  }
  panel(desk,frame,.583*d,.085,-.219,.047,.136,.174,.003)
  panel(desk,trim,.583*d,.144,-.219,.068,.009,.196,.003)
  panel(desk,trim,.583*d,.026,-.219,.067,.012,.19,.003)
  panel(desk,frame,d*.116,.084,-.233,.016,.129,.19,.002)
 }
 panel(tray,frame,0,-.026,.17,1.307,.02,.004,.0015)
 panel(desk,frame,0,.087,-.315,.226,.13,.021,.002)
 panel(desk,felt,0,.023,-.219,.216,.006,.175)

 // The hinge rests above the felt. A dark wedge supports the back,
 // behind the cover, independently of the sliding keyboard tray.
 const passport=travelBook(lite,lang,portrait)
 const tilt=.435,z=-.182,depth=.088,seat=.026
 const top=seat+depth*Math.cos(tilt)
 passport.userData.id='passport'
 passport.rotation.x=-tilt
 passport.position.set(0,top,z)
 const stand=new T.Shape()
 stand.moveTo(-.044,0)
 stand.lineTo(depth*Math.sin(tilt),0)
 stand.lineTo(.027*Math.sin(tilt),(depth-.027)*Math.cos(tilt))
 stand.lineTo(-.044,.009)
 stand.closePath()
 const wedge=new T.ExtrudeGeometry(stand,{depth:.07,bevelEnabled:false})
 mesh(desk,wedge.rotateY(-Math.PI/2),trim,.035,seat,z)
 desk.add(passport)
 return passport
}
