import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {base} from './catalog'

export function label(w:number,h:number,paint:(x:CanvasRenderingContext2D)=>void){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d')!)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map,toneMapped:false})
}
export function station(id:string,detail=false,wake?:()=>void){
 const thm=id==='thm',g=new T.Group()
 g.userData.id=id
 const metal=new T.MeshStandardMaterial({color:0x718984,roughness:.34,metalness:.84})
 const black=new T.MeshStandardMaterial({color:0x0d191b,roughness:.41,metalness:.55})
 function plate(w:number,h:number,d:number,z:number,m:T.Material){
  const part=new T.Mesh(new RoundedBoxGeometry(w,h,d,detail?3:1,.056),m)
  part.position.z=z;g.add(part);return part
 }
 plate(2.76,1.77,.27,0,black);plate(2.78,1.78,.082,.068,metal);plate(2.7,1.70,.09,.121,black)
 const print=label(1000,620,x=>{
  x.fillStyle='#061413';x.fillRect(0,0,1000,620)
  for(let i=0;i<1000;i+=32){x.fillStyle='#132620';x.fillRect(i,0,1.4,620);x.fillRect(0,i,1000,1.4)}
  x.fillStyle='#7efcba';x.font='bold 30px monospace';x.fillText(thm?'01 / BLUE TEAM':'02 / BACKEND',50,78)
  x.font='bold 126px Arial';x.fillStyle='#f0fff9';x.fillText(thm?'Top 3%':'44/167',44,236)
  x.fillStyle='#64f7ae';x.font='bold 40px monospace';x.fillText(thm?'0xA WIZARD':'LV 09   PYTHON',50,310)
  x.fillStyle='#c1d9d4';x.font='32px monospace';x.fillText(thm?'151 ROOMS    115 DAYS    PLATINUM':'INTRO 11/11    VAR 16/16    FN 17/17',50,414)
  for(let i=0;i<89;i++){
   const h=thm?7+Math.abs(Math.sin(i*.17)*Math.sin(i*2.7))*91:48
   x.fillStyle=thm||i<23?'#66f8ac':'#21493e';x.fillRect(50+10.1*i,535-h/2,6,h)
  }
 })
 const screen=new T.Mesh(new T.PlaneGeometry(2.5,1.55),print);screen.position.z=.168;g.add(screen)
 const badge=new T.TextureLoader().load(base+'marks/'+id+'.webp',wake);badge.colorSpace=T.SRGBColorSpace;badge.anisotropy=4
 const logo=new T.Mesh(new T.PlaneGeometry(1.075,.517),new T.MeshBasicMaterial({map:badge,toneMapped:false}))
 logo.position.set(.56,.336,.171);g.add(logo)
 if(detail){
  for(const x of [-1,1])for(const y of [-1,1]){
   const pin=new T.Mesh(new T.CylinderGeometry(.036,.036,.024,12),metal)
   pin.rotation.x=Math.PI/2;pin.position.set(x*1.287,y*.795,.167);g.add(pin)
   const slot=new T.Mesh(new T.BoxGeometry(.044,.008,.004),black)
   slot.position.copy(pin.position);slot.position.z+=.012;slot.rotation.z=x*.68+y;g.add(slot)
  }
  for(let i=0;i<29;i++){
   const fin=new T.Mesh(new T.BoxGeometry(.039,1.215,.13),metal)
   fin.position.set((i-14)*.084,0,-.165);g.add(fin)
  }
  const credit=new T.Mesh(new T.PlaneGeometry(1.9,.46),label(760,184,x=>{
   x.fillStyle='#101c19';x.fillRect(0,0,760,184);x.fillStyle='#dcf1e8';x.font='bold 53px monospace'
   x.fillText(thm?'TRYHACKME':'BOOT.DEV',38,76);x.font='34px monospace';x.fillText('FGG   /   11 12 2026',38,148)
  }))
  credit.position.z=-.233;credit.rotation.y=Math.PI;g.add(credit)
 }
 const pin=new T.Mesh(new T.BoxGeometry(.105,.022,.018),new T.MeshBasicMaterial({color:0x72ffbc,toneMapped:false}))
 pin.position.set(0,-.822,.177);g.add(pin)
 return {g,tick(t:number){pin.position.x=.98*Math.sin(t*.86)}}
}
export function gallery(scene:T.Scene,targets:Record<string,T.Group>){
 const panels=['thm','boot'].map((key,i)=>{
  const panel=station(key)
  // The left jamb begins at x=.825. Keep the entire bezel and the
  // approach from the chair within the clear stretch of wall.
  scene.add(panel.g);panel.g.position.set(-.238+(i-.5)*.846,.828,1.923)
  panel.g.scale.setScalar(.277);panel.g.rotation.y=Math.PI
  targets[key]=panel.g;return panel
 })
 return (t:number)=>{panels[0].tick(t);panels[1].tick(t+2)}
}
