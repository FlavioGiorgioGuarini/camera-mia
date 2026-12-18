import * as T from 'three'
import {boardingAtlas} from './boarding'
import {brass} from './rome-brass'
import {sign} from './rome-art'
import {freeCar} from './rome-fleet'
import {canShop} from './rome-basket'

export const sill=6.30
export const enteredAt=sill+.13
export const canBoard=(x:number,z:number)=>z<5.33?canShop(x,z):
 z<5.82?Math.abs(x)<4.71:z<sill+.52&&Math.abs(x)<.68

// A retracting mural hides the original FBX exterior, call buttons and sill.
// Only the surrounds belong to the shop. The cabin travels on to the factory.
export function landing(shop:T.Object3D,env:T.Texture){
 const shutter=shop.getObjectByName('03:17 / aqueduct')
 const root=new T.Group()
 root.name='03:17 / B02'
 shop.add(root)
 const trim=brass()
 trim.envMap=env;trim.envMapIntensity=1.04
 const slab=new T.BoxGeometry()
 const dark=new T.MeshStandardMaterial({color:0x192528,metalness:.49,roughness:.36,envMap:env})
 const bulb=new T.MeshBasicMaterial({color:0xffe6bc})
 function panel(x:number,y:number,z:number,width:number,h:number,d:number,m:T.Material){
  const piece=new T.Mesh(slab,m)
  piece.position.set(x,y,z);piece.scale.set(width,h,d)
  root.add(piece)
 }
 // Original exterior spans -1.19 to +3.05 about the seam. Cover the
 // perimeter, never the swept door opening, status display or call plate.
 for(const side of [-1,1]){
  const edge=side<0?1.12:2.99
  panel(side*(6+edge)/2,1.9,6.41,6-edge,3.98,.17,dark)
  for(let i=0;i<6;i++)panel(side*(edge+.24+i*.091),1.85,6.301,.024,3.72,.05,trim)
  panel(side*1.033,1.403,6.119,.135,2.806,.11,trim)
  panel(side*1.034,1.4,6.056,.022,2.78,.017,bulb)
  panel(side*1.26,.031,6.111,.35,.066,.12,trim)
 }
 panel(0,3.503,6.258,12,.697,.17,dark)
 panel(0,2.795,6.115,2.19,.084,.12,trim)
 panel(0,.009,6.014,2.045,.019,.487,trim)
 panel(0,3.227,6.08,11.8,.044,.061,bulb)
 panel(1.95,1.557,6.042,.896,1.474,.062,dark)
 sign(root,'GARAGE',1.95,1.174,6.005,.811,.22,'#ffdea4','#111a1b',Math.PI)
 sign(root,'B  /  02',1.95,1.433,6.005,.811,.233,'#fff1c8','#111a1b',Math.PI)
 const atlas=new T.TextureLoader().load(boardingAtlas)
 atlas.colorSpace=T.SRGBColorSpace
 atlas.magFilter=atlas.minFilter=T.NearestFilter;atlas.generateMipmaps=false
 atlas.repeat.x=.5
 const screen=new T.Mesh(new T.PlaneGeometry(.492,.492),new T.MeshBasicMaterial({map:atlas,alphaTest:.5}))
 screen.position.set(1.95,1.91,6.003);screen.rotation.y=Math.PI
 root.add(screen)
 const light=new T.PointLight(0xffdec0,9,4.2,2)
 light.position.set(-.42,2.38,sill+.98);root.add(light)
 return {
  tick(panelLift:number,open:boolean){
   if(shutter)shutter.position.y=panelLift*4.12
   atlas.offset.x=open?.5:0
  },
  dispose(){
   if(shutter)shutter.position.y=0
   freeCar(root)
  }
 }
}
