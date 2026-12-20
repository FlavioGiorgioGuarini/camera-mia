import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {routeLabels} from './route-labels'

// Vertical 9:16, 50 inches corner to corner, dimensions in metres.
export function cvDisplay(g:T.Group,lite:boolean){
 const diagonal=50*.0254,unit=diagonal/Math.hypot(9,16),w=9*unit,h=16*unit
 const frame=(width:number,height:number,depth:number,z:number,color:number)=>{
  const panel=new T.Mesh(new RoundedBoxGeometry(width,height,depth,2,.009),
   new T.MeshStandardMaterial({color,roughness:.29,metalness:.63}))
  panel.position.z=z;g.add(panel)
 }
 frame(.35,.47,.031,-.032,0x151819)
 frame(w+.029,h+.029,.04,0,0x606968)
 frame(w+.022,h+.022,.014,.017,0x090d10)
 const canvas=document.createElement('canvas')
 const scale=lite?1:2
 canvas.width=1080*scale;canvas.height=1920*scale
 const c=canvas.getContext('2d')!
 c.scale(scale,scale)
 c.fillStyle='#061711';c.fillRect(0,0,1080,1920)
 const mint='#63f7aa'
 c.fillStyle=mint;c.font='bold 51px monospace';c.fillText('FGG    /    01 — 09',78,130)
 // Three offset paper edges behind the tab, in the same palette as the reader.
 for(let i=0;i<3;i++){
  c.fillStyle=['#34735b','#8aa895','#f6f5eb'][i]
  c.beginPath();c.roundRect(138-i*18,282+i*37,802+i*17,967,30);c.fill()
 }
 c.fillStyle=mint;c.beginPath();c.moveTo(72,363);c.lineTo(72,259);c.quadraticCurveTo(72,220,111,220)
 c.lineTo(449,220);c.lineTo(548,363);c.lineTo(970,363);c.quadraticCurveTo(1008,363,1008,405)
 c.lineTo(1008,1285);c.quadraticCurveTo(1008,1323,970,1323);c.lineTo(110,1323);c.quadraticCurveTo(72,1323,72,1285);c.fill()
 c.fillStyle='#091e16';c.font='bold 65px monospace';c.fillText('DOSSIER',122,317)
 c.font='bold 594px Arial';c.fillText('CV',106,948,850)
 c.fillRect(131,1023,823,8)
 for(let i=0;i<118;i++)c.fillRect(132+i*6.92,1107,1.9+Math.sin(i*8)*1.5+1,120)
 c.fillStyle='#fffef5';c.font='bold 84px Arial';c.fillText('Flavio Giorgio',77,1505,926);c.fillText('Guarini',77,1599)
 // Keep the full-size touch target below the surname as the screen recedes.
 const baseline=new T.Object3D()
 baseline.name='CV name baseline'
 baseline.position.set(-w*.26,h*(.5-1599/1920),.0246);g.add(baseline)
 // At small sizes a single native touch target replaces the printed action.
 const action=document.createElement('canvas')
 action.width=944*scale;action.height=164*scale
 const ink=action.getContext('2d')!
 ink.scale(scale,scale)
 ink.fillStyle=mint;ink.beginPath();ink.roundRect(0,0,944,164,82);ink.fill()
 ink.fillStyle='#062419';ink.textAlign='center';ink.font='bold 69px Arial'
 ink.fillText(routeLabels(document.documentElement.lang).cv+'   ↗',472,109,850)
 const print=new T.CanvasTexture(action);print.colorSpace=T.SRGBColorSpace;print.anisotropy=lite?2:6
 const invitation=new T.Mesh(new T.PlaneGeometry(w*944/1080,h*164/1920),new T.MeshBasicMaterial({map:print,toneMapped:false,alphaTest:.5}))
 invitation.name='CV invitation'
 invitation.position.set(0,h*(.5-1762/1920),.0252);g.add(invitation)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=lite?2:6
 const glass=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 glass.position.z=.0246;g.add(glass)
 const led=new T.Mesh(new T.PlaneGeometry(.032,.0026),new T.MeshBasicMaterial({color:0x63f7aa}))
 led.position.set(0,-h/2-.006,.0246);g.add(led)
}
