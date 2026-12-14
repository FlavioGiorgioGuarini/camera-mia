import {inks,drawCut,type Proof} from './foil'
import {email} from './catalog'

// A 4:5 print rendered entirely on the visitor's device. No user text in the
// filename, a request, or an SVG. Keep the price identical to the invitation.
export function poster({name,ink,cut}:Proof,t:Record<string,string>,budget:string){
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1350
 const c=canvas.getContext('2d',{alpha:false})
 if(!c)throw new Error('Canvas 2D')
 const tone=inks[ink],cream='#ebfff1',dark='#091712',tau=Math.PI*2
 const fill=(color:string|CanvasGradient,x:number,y:number,w:number,h:number)=>{
  c.fillStyle=color;c.fillRect(x,y,w,h)
 }
 function type(s:string,x:number,y:number,size:number,width:number,fg:string,align:CanvasTextAlign='left',mono=false){
  c!.save()
  c!.textAlign=align;c!.fillStyle=fg
  c!.direction=/^[^a-zA-Z]*[\u0590-\u08ff]/.test(s)?'rtl':'ltr'
  const font=(n:number)=>mono?'400 '+n+'px "IBM Plex Mono",monospace':'800 '+n+'px "Manrope Variable",Arial,sans-serif'
  c!.font=font(size)
  c!.font=font(Math.min(size,size*width/Math.max(1,c!.measureText(s).width)))
  c!.fillText(s,x,y,width);c!.restore()
 }
 const halo=c.createRadialGradient(780,480,70,540,650,760)
 halo.addColorStop(0,tone.light);halo.addColorStop(.38,tone.edge)
 halo.addColorStop(.72,tone.wash);halo.addColorStop(1,dark)
 fill(halo,0,0,1080,1350)
 // The tilted foil rings on the physical sign, carried over to the sleeve.
 c.save();c.translate(540,651)
 for(let i=-16;i<=16;i++){
  c.beginPath();c.ellipse(0,0,616,321,i*.043-.59,0,tau)
  c.lineWidth=1.6;c.strokeStyle=i%4?tone.base+'8a':tone.light;c.stroke()
 }
 const disk=(r:number,paint:string|CanvasGradient)=>{
  c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=paint;c.fill()
 }
 c.shadowBlur=42;c.shadowOffsetY=27;c.shadowColor='#080509de'
 disk(404,tone.light);c.shadowBlur=0;c.shadowColor='transparent';c.shadowOffsetY=0
 disk(402,dark)
 // Pairs of narrow specular reflections, with individually cut lead-out bands.
 const glare=c.createConicGradient(-.91,0,0)
 const stops:[number,string][]=[[0,'#070813'],[.047,'#0d241a'],[.077,tone.base],[.09,tone.light],[.107,tone.base],[.151,'#0b271a'],[.188,'#0e0e14'],[.28,'#101d19'],[.33,'#46404d'],[.348,'#aaa4a0'],[.36,'#484550'],[.39,'#101d19'],[.47,'#070813']]
 for(const side of [0,.5])for(const [x,color] of stops)glare.addColorStop(x+side,color)
 disk(398,glare)
 for(let r=152;r<=396;r+=2.35){
  c.beginPath();c.arc(0,0,r,0,tau)
  const gap=r%58<4
  c.lineWidth=gap?2:1.55
  c.strokeStyle=gap?'#070410d4':r%8<3?'#050512a8':'#05051270';c.stroke()
 }
 if(cut){
  c.save();c.scale(2.18,2.18);drawCut(c,ink,cut);c.restore()
 }
 disk(148,'#0a0811');disk(143,tone.light);disk(141,dark)
 const label=c.createLinearGradient(-96,-126,94,116)
 label.addColorStop(0,tone.light);label.addColorStop(.66,tone.base);label.addColorStop(1,tone.edge)
 disk(135,label)
 type(name,0,-34,36,232,dark,'center')
 type('CM  ·  001   /   A',0,62,15,170,dark,'center',true)
 disk(11,'#ffffffaa');disk(8,dark)
 c.restore()
 // Hold a quiet margin for the title and contact line in every colourway.
 const vignette=c.createLinearGradient(0,0,0,1350)
 vignette.addColorStop(0,dark);vignette.addColorStop(.14,dark+'b8')
 vignette.addColorStop(.235,dark+'00');vignette.addColorStop(.754,dark+'00')
 vignette.addColorStop(.845,dark+'da');vignette.addColorStop(1,dark)
 fill(vignette,0,0,1080,1350)
 fill(tone.base,62,51,17,17)
 type(t.myRoom.toLocaleUpperCase()+'    /    001',96,70,26,438,cream,'left',true)
 type(t.sponsor+'   /   '+t.proof,1018,70,26,490,tone.light,'right',true)
 type(name,54,213,122,963,cream)
 fill(tone.light,62,1140,956,2)
 type(t.projectBudget,62,1197,25,412,tone.light,'left',true)
 type(budget,60,1279,66,415,cream)
 type('Flavio Giorgio Guarini',1018,1213,34,490,cream,'right')
 type(email,1018,1274,28,490,tone.light,'right',true)
 return new Promise<Blob>((resolve,reject)=>canvas.toBlob(
  blob=>blob?resolve(blob):reject(new Error('PNG')),'image/png'))
}
