import * as T from 'three'

const tau=Math.PI*2
const sealY=838,pinY=67
const fromPage=(y:number)=>.43*(.5-y/1024)
// Upper edge held by a single pin. The right corner lifts off the plaster.
function surface(u:number,v:number){
 return .0021+.0017*u*u+v*v*(.0032+.002*Math.sin(5*u+.7))+
  .007*v**7*((1+u)/2)**5+.0011*v*Math.sin(v*11+u*1.6)
}

function impression(title:string,roomName:string){
 const sheet=document.createElement('canvas')
 sheet.width=768;sheet.height=1024
 const p=sheet.getContext('2d')!
 let seed=1273
 function rnd(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
 p.fillStyle='#f6edd6';p.fillRect(0,0,768,1024)
 // Uneven sizing at the deckle and a faint, horizontal storage crease.
 for(let i=0;i<4;i++){
  const w=i%2?1024:768,h=i%2?768:1024
  p.save();p.translate([0,768,768,0][i],[0,0,1024,1024][i]);p.rotate(i*Math.PI/2)
  const g=p.createLinearGradient(0,0,0,118)
  g.addColorStop(0,'#70503187');g.addColorStop(.09,'#9474454a');g.addColorStop(.39,'#9b7c4718');g.addColorStop(1,'#ac8c5800')
  p.fillStyle=g;p.fillRect(0,0,w,h)
  for(let n=0;n<230;n++){
   p.fillStyle=n%3?'#7b542622':'#fff8e130'
   p.fillRect(rnd()*w,0,1+6*rnd(),rnd()**3*13)
  }
  p.restore()
 }
 for(let i=0;i<80;i++){
  const x=rnd()*768,y=rnd()*1024,r=18+100*rnd()
  const g=p.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,i%3?'#a56f310a':'#ffffef37');g.addColorStop(1,'#e5d4ac00')
  p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r)
 }
 for(let j=0;j<3200;j++){
  const x=rnd()*768,y=rnd()*1024
  p.strokeStyle=j%3?'#715d3926':'#fffaf184'
  p.lineWidth=.2+rnd()*.85;p.beginPath();p.moveTo(x,y)
  p.lineTo(x+rnd()*7-3,y+rnd()*3-1.5);p.stroke()
 }
 const fold=p.createLinearGradient(0,485,0,519)
 for(const [k,c] of [[0,'#8e745300'],[.47,'#79614225'],[.54,'#fffdf496'],[1,'#fffdf400']] as const)fold.addColorStop(k,c)
 p.fillStyle=fold;p.fillRect(0,485,768,34)
 const grain=p.getImageData(0,0,768,1024)
 for(let i=0;i<grain.data.length;i+=4){
  const n=15*(rnd()-.5)
  for(let c=0;c<3;c++)grain.data[i+c]+=n
 }
 p.putImageData(grain,0,0)
 const ink='#1c211d',green='#264737'
 p.strokeStyle=green;p.lineWidth=2.3;p.strokeRect(40,40,688,944)
 p.lineWidth=.9;p.strokeRect(48,48,672,928)
 for(const x of [48,720])for(const y of [48,976]){
  p.save();p.translate(x,y);p.rotate(Math.PI/4);p.fillStyle=green;p.fillRect(-6,-6,12,12);p.restore()
 }
 function rule(y:number){
  p.fillStyle=green
  for(const x of [98,406])p.fillRect(x,y,264,1.8)
  p.save();p.translate(384,y);p.rotate(Math.PI/4);p.fillRect(-6,-6,12,12);p.restore()
 }
 p.textAlign='center';p.textBaseline='middle'
 p.fillStyle=ink
 const mark=roomName.toLocaleUpperCase()
 p.direction=/[\u0590-\u08ff]/.test(mark)?'rtl':'ltr'
 let markSize=136
 p.font=`500 ${markSize}px "Times New Roman",serif`
 while(p.measureText(mark).width>603&&markSize>64){markSize-=4;p.font=`500 ${markSize}px "Times New Roman",serif`}
 p.fillText(mark,384,294,603)
 rule(468)
 p.direction=/[\u0590-\u08ff]/.test(title)?'rtl':'ltr'
 p.fillStyle=ink;p.font='650 69px "Manrope Variable",Arial,sans-serif'
 p.fillText(title,384,549,608)
 p.direction='ltr'
 rule(619)
 p.save();p.translate(384,710);p.rotate(-.048)
 p.fillStyle=ink;p.font='italic 76px "Instrument Serif","Times New Roman",serif'
 p.fillText('Flavio Giorgio Guarini',0,0,575)
 p.lineWidth=1.5;p.beginPath();p.moveTo(-235,46);p.bezierCurveTo(-118,28,139,56,248,35);p.stroke();p.restore()
 p.fillStyle=ink;p.font='33px "IBM Plex Mono",monospace';p.fillText('© 2026',384,941)
 for(const [y,r] of [[pinY,16],[sealY,66]]){
  p.save();p.fillStyle='#2e240e91';p.shadowColor='#38260dd9';p.shadowBlur=r*.27;p.shadowOffsetY=r*.16
  p.beginPath();p.arc(384,y,r,0,tau);p.fill();p.restore()
 }
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}

export function signedPaper(title:string,roomName:string):T.Group{
 const root=new T.Group()
 root.name=roomName+' · '+title
 const page=new T.PlaneGeometry(.32,.43,32,48),pos=page.attributes.position
 const shadow=page.clone(),back=shadow.attributes.position
 const shade:number[]=[]
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i)/.16,v=.5-pos.getY(i)/.43
  const lift=surface(u,v)
  const x=pos.getX(i)*(1-.0017*(1+Math.sin(53*v+u)))
  const y=pos.getY(i)*(.991-.0012*Math.sin(32*u+v))+.0015
  pos.setXYZ(i,x,y,lift)
  back.setXYZ(i,.16*u,.43*(.5-v),.00036)
  const fade=Math.min(1,(1-Math.abs(u))*16,48*v,48*(1-v))
  shade.push(0,0,0,Math.max(0,fade)*.22)
 }
 page.computeVertexNormals()
 shadow.setAttribute('color',new T.Float32BufferAttribute(shade,4))
 root.add(new T.Mesh(shadow,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})))
 const paper=new T.Mesh(page,new T.MeshStandardMaterial({map:impression(title,roomName),roughness:.92,side:T.DoubleSide}))
 paper.receiveShadow=true;root.add(paper)
 const pin=new T.Mesh(new T.SphereGeometry(.0057,18,12),new T.MeshStandardMaterial({color:0xb8a378,metalness:.71,roughness:.3}))
 pin.position.set(0,fromPage(pinY),.006);pin.scale.z=.8;root.add(pin)
 // Cast wax edge with a raised double die and a relief of the studio waveform.
 const wax=new T.MeshStandardMaterial({color:0x12553d,roughness:.4})
 const relief=new T.MeshStandardMaterial({color:0x39805d,roughness:.33})
 const outline=new T.Shape()
 for(let i=0;i<64;i++){
  const a=tau*i/64,r=.027+.0008*Math.sin(a*7)+.00065*Math.sin(a*11+1)
  if(i)outline.lineTo(r*Math.cos(a),r*Math.sin(a))
  else outline.moveTo(r,0)
 }
 outline.closePath()
 const seal=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.0039,bevelThickness:.001,bevelSize:.001,bevelSegments:2}),wax)
 seal.position.set(0,fromPage(sealY),surface(0,sealY/1024));root.add(seal)
 seal.add(new T.Mesh(new T.TorusGeometry(.0218,.00145,8,48),relief))
 seal.children[0].position.z=.005
 const die=new T.InstancedMesh(new T.CapsuleGeometry(.00145,1,3,8),relief,5)
 const m=new T.Matrix4()
 for(let i=0;i<5;i++){
  m.makeScale(1,[.009,.017,.026,.012,.018][i],1).setPosition((i-2)*.0057,0,.005)
  die.setMatrixAt(i,m)
 }
 seal.add(die)
 return root
}
