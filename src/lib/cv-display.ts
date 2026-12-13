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
 c.fillStyle=mint;c.font='bold 49px monospace';c.fillText('FGG   /   01 — 09',78,130)
 const grad=c.createLinearGradient(0,450,860,1280)
 grad.addColorStop(0,'#e1fff2');grad.addColorStop(.58,mint);grad.addColorStop(1,'#137855')
 c.strokeStyle=grad;c.lineWidth=6
 c.save();c.translate(533,987)
 for(let i=0;i<62;i++){
  c.beginPath();c.ellipse(6*i-160,0,315,185+.72*i,i*.056,0,2*Math.PI);c.stroke()
 }
 c.restore()
 c.fillStyle='#fffef5';c.font='bold 550px Arial';c.fillText('CV',52,585,940)
 c.font='bold 84px Arial';c.fillText('Flavio Giorgio',77,1505,926);c.fillText('Guarini',77,1599)
 c.fillStyle=mint;c.beginPath();c.roundRect(68,1680,944,164,92);c.fill()
 c.fillStyle='#062419';c.textAlign='center';c.font='bold 69px Arial'
 c.fillText(routeLabels(document.documentElement.lang).cv+'   ↗',540,1789,850)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=lite?2:6
 const glass=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 glass.position.z=.0246;g.add(glass)
 const led=new T.Mesh(new T.PlaneGeometry(.032,.0026),new T.MeshBasicMaterial({color:0x63f7aa}))
 led.position.set(0,-h/2-.006,.0246);g.add(led)
}
