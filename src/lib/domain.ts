import {follow as pointerDelta} from './look'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import texts from '../domain-text.json'
import sheetCSS from '../domain.css?inline'
const skin=document.createElement('style')
skin.textContent=sheetCSS
document.head.append(skin)

type GameOptions = {
  lang: string, lite: boolean, reduced: boolean, low: boolean, volume: number
  setVolume?: (v:number)=>void, onExit: ()=>void, mix: (threat:boolean)=>void
  fx:(frequency:number,pan:number,duration:number)=>void
}
type Vec = {x:number,z:number}
type Mode = 'active'|'pause'|'won'|'lost'
type Hunt = 'listening'|'alert'|'chase'
const grid=[
  '###########',
  '#...###...#',
  '#...#.#...#',
  '#.........#',
  '#.#.#.#.#.#',
  '#.#.#.#.#.#',
  '#.........#',
  '###.#.#.###',
  '###.....###',
  '####...####',
  '###########'
]
const unit=2.5, width=grid[0].length, tau=2*Math.PI
const cell=(x:number,z:number)=>({x:x*unit,z:z*unit})
const nodes=[cell(5,6),cell(2,3),cell(8,3)]
const exit=cell(5,9), spawn=cell(5,8)
const clamp=T.MathUtils.clamp
const distance=(a:Vec,b:Vec)=>Math.hypot(a.x-b.x,a.z-b.z)
const onFloor=(x:number,z:number)=>grid[Math.round(z/unit)]?.[Math.round(x/unit)]==='.'
const cellId=(p:Vec)=>Math.round(p.z/unit)*width+Math.round(p.x/unit)
const center=(id:number)=>cell(id%width,Math.floor(id/width))
// A breadth-first field lets the listener round corners without seeing through a wall.
function path(from:Vec,to:Vec){
  const first=cellId(from),last=cellId(to), queue=[first], parent=new Map([[first,-1]])
  for(let i=0;i<queue.length;i++){
    const a=queue[i]
    if(a===last)break
    for(const b of [a-1,a+1,a-width,a+width]){
      if(!parent.has(b)&&grid[Math.floor(b/width)]?.[b%width]==='.'){parent.set(b,a);queue.push(b)}
    }
  }
  const route:Vec[]=[]
  if(parent.has(last))for(let j=last;j!==first;j=parent.get(j)!)route.unshift(center(j))
  return route
}
function clear(a:Vec,b:Vec,r=.19){
  const steps=Math.ceil(distance(a,b)/.19)
  for(let i=1;i<=steps;i++){
    const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps
    if(!onFloor(x-r,z-r)||!onFloor(x+r,z+r)||!onFloor(x+r,z-r)||!onFloor(x-r,z+r))return false
  }
  return true
}
function tile(kind:'rack'|'floor'|'ceiling'|'mirror'|string){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=512
  const p=sheet.getContext('2d')!
  function rect(x:number,y:number,w:number,h:number,c:string){p.fillStyle=c;p.fillRect(x,y,w,h)}
  function write(txt:string,x:number,y:number,c:string,size:number){
    p.fillStyle=c;p.font='bold '+size+'px monospace';p.fillText(txt,x,y)
  }
  rect(0,0,512,512,'#080e13')
  if(kind==='rack'){
    for(let i=0;i<3;i++){
      const left=i*168+6
      rect(left,6,162,502,'#29323a');rect(left+6,10,150,490,'#12181e')
      for(let j=0;j<20;j++){
        const y=40+j*22
        rect(left+12,y,140,20,'#303943')
        for(let l=0;l<40;l++)rect(left+15+3*l,y+4,2,12,'#0e171c')
        rect(left+140,y+6,6,5,(i+j*3)%11?'#181c20':'#618481')
        if(j%5===0)rect(left+16,y+5,28,8,'#929493')
      }
      write('XS / 0'+(i+1),left+14,31,'#ccd2c5',15)
      for(let j=0;j<3;j++){
        p.lineWidth=3;p.strokeStyle=j?'#091112':'#85381f'
        p.beginPath();p.moveTo(left+138,144+j*7)
        p.bezierCurveTo(left+250,464,left-10,440,left+38,270);p.stroke()
      }
    }
  }else if(kind==='floor'||kind==='ceiling'){
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=128*i,y=128*j
      rect(x+1,y+1,125,125,kind==='floor'?'#656963':'#293033')
      rect(x+3,y+3,122,122,kind==='floor'?'#464d50':'#353b40')
      for(const a of [7,118])for(const b of [7,118])rect(x+a,y+b,3,3,'#151c1c')
      if(i===2&&j===0)for(let k=0;k<14;k++)rect(x+13,y+10+k*8,100,3,'#12191d')
    }
    const fade=p.createRadialGradient(260,240,40,256,256,350)
    fade.addColorStop(0,'#00000000');fade.addColorStop(1,'#040a0d99');p.fillStyle=fade;p.fillRect(0,0,512,512)
  }else if(kind==='mirror'){
    const fog=p.createLinearGradient(0,0,512,512)
    fog.addColorStop(0,'#131d29');fog.addColorStop(.52,'#46687b');fog.addColorStop(.6,'#39495b');fog.addColorStop(1,'#130f1d')
    p.fillStyle=fog;p.fillRect(0,0,512,512)
    for(let i=0;i<3;i++){
      p.save();p.translate(166*i+38,140+85*i);p.rotate(i*.12-.2)
      rect(0,0,128,64,'#111016');rect(3,3,122,56,'#384a61')
      for(let j=0;j<42;j++)rect(j*2.7+6,30,1,Math.sin(j*.72)*16,'#e68e57')
      rect(58,64,10,17,'#171c27');rect(-19,80,169,6,'#08101b');p.restore()
    }
    for(let i=0;i<512;i+=4)rect(0,i,512,1,'#08040644')
  }else{
    rect(2,2,508,508,'#c87342');rect(22,22,468,468,'#161b1f')
    write('D / M',54,115,'#da9668',68);write(kind,64,368,'#eaeadd',296)
    for(let j=0;j<16;j++)rect(j*25+60,420,14,24,'#da9668')
  }
  let seed=93171
  for(let i=0;i<21000;i++){seed=Math.imul(seed,1664525)+1013904223|0
    rect(seed&511,(seed>>>9)&511,2,2,seed<0?'#0910122a':'#d7c6ba22')}
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace
  return map
}
function archive(s:T.Scene,lite:boolean){
  const cube=new T.BoxGeometry(), lit=new T.MeshLambertMaterial(),glow=new T.MeshBasicMaterial()
  const material=(kind:string)=>new T.MeshLambertMaterial({map:tile(kind)})
  const rack=material('rack'),floor=material('floor'),ceil=material('ceiling')
  const rows=new Map<T.Material,{matrix:T.Matrix4,color:T.Color}[]>()
  function part(x:number,y:number,z:number,w:number,h:number,d:number,tint:number,m:T.Material=lit,rot=0){
    const r=rows.get(m)||[];rows.set(m,r)
    const matrix=new T.Matrix4().makeRotationZ(rot).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
    r.push({matrix,color:new T.Color(tint)})
  }
  for(const [j,row] of grid.entries())for(let i=0;i<width;i++){
    const x=i*unit,z=j*unit
    if(row[i]==='#'){
      part(x,1.58,z,unit,3.16,unit,0xffffff,rack)
      part(x,.12,z,unit+.05,.24,unit+.05,0x101419)
      part(x,2.95,z,unit+.08,.39,unit+.08,0x162029)
      part(x,.23,z,unit+.073,.018,unit+.073,0x32515a,glow)
      continue
    }
    part(x,-.06,z,unit,.12,unit,0xffffff,floor);part(x,3.2,z,unit,.08,unit,0xffffff,ceil)
    const direction=(i+j)%2===0, east=grid[j][i+1]==='.'
    part(x,3.06,z,.07,.17,unit,0x243138)
    part(x,3.02,z,unit,.17,.1,0x11151d)
    if(direction){
      part(x,2.93,z,east?1.24:.3,.11,east?.3:1.24,0x091923)
      part(x,2.87,z,east?1.12:.17,.04,east?.17:1.12,(i+2*j)%5?0x9fd2ce:0xf29762,glow)
    }
    if(!east){
      part(x+1.15,1.54,z-1.12,.19,3.08,.18,0x394550)
      part(x+1.15,1.6,z-1.12,.2,.08,.2,0xdf7e48,glow)
    }
    if(j===3||j===6)part(x,.003,z+.79,unit,.006,.048,0xe29b62)
    if(i===5)part(x-.79,.004,z,.048,.008,unit,0xb0cfc5)
  }
  // The recorder's desk has been repeated and stretched into the return portal.
  const X=exit.x,Z=exit.z+.85
  for(let i of [-1,1]){
    part(X+i*1.1,1.37,Z,.13,2.74,.22,0x963c1e)
    part(X+i*1.03,1.37,Z-.128,.032,2.74,.02,0xff7846,glow)
    part(X+i*2.12,.99,Z,1.88,.1,.76,0x0d0e17)
    for(let j=0;j<2;j++){
      part(X+i*(1.55+j*.77),1.45+j*.28,Z,.73,.68,.22,0x10131e,lit,i*j*.27)
      part(X+i*(1.55+j*.77),1.45+j*.28,Z-.114,.64,.58,.02,0x413447,glow,i*j*.27)
      part(X+i*(1.6+j*.94),.49,Z,.15,1,.43,0x151920)
    }
    for(let k=0;k<4;k++)part(X+i*(1.6+.1*k),.85,Z-.37,.02,1.64,.02,k===1?0x9c3821:0x151218,lit,i*k*.21)
  }
  part(X,2.72,Z,2.3,.14,.22,0xdc5422)
  const glass=new T.MeshBasicMaterial({map:tile('mirror')})
  part(X,1.33,Z,2.1,2.68,.04,0xffffff,glass)
  const relays=nodes.map(({x,z},i)=>{
    x+=.68;z-=.68
    part(x,.69,z,.58,1.38,.66,0x171e27)
    for(let j=0;j<7;j++)part(x,.29+j*.076,z,.6,.025,.69,0x46525b)
    part(x,1.18,z,.6,.47,.68,0x773b28)
    part(x,1.96,z,.6,.6,.6,0xffffff,new T.MeshBasicMaterial({map:tile('0'+(i+1))}))
    part(x,1.46,z,.09,.43,.09,0x45535b)
    const led=new T.MeshBasicMaterial({color:0xff9358})
    part(x,1.52,z,.645,.084,.73,0xffffff,led)
    const wheel=new T.Group();wheel.position.set(x,1.17,z);s.add(wheel)
    for(const k of [-1,1]){
      const rim=new T.Mesh(new T.TorusGeometry(.19,.035,6,18),led)
      rim.position.z=k*.37;wheel.add(rim)
      const crank=new T.Mesh(cube,led);crank.scale.set(.36,.03,.046);crank.position.z=k*.39;wheel.add(crank)
    }
    return {wheel,led}
  })
  const duct=new T.Group();s.add(duct)
  for(let j of [3,6])for(let n=0;n<(lite?3:6);n++){
    const points=[]
    for(let i=0;i<=40;i++)points.push(new T.Vector3(1.4+i*.56,2.97-Math.abs(Math.sin(.3*i+n*.17))*(.21+n*.09),j*unit+.5+n*.072))
    const cable=new T.TubeGeometry(new T.CatmullRomCurve3(points),64,.018,5,false)
    const m=new T.MeshLambertMaterial({color:n===1?0x9b432f:0x171722})
    duct.add(new T.Mesh(cable,m))
  }
  for(const [mat,batch] of rows){
    const mesh=new T.InstancedMesh(cube,mat,batch.length)
    for(const [k,d] of batch.entries()){mesh.setMatrixAt(k,d.matrix);mesh.setColorAt(k,d.color)}
    s.add(mesh)
  }
  const flecks=new T.BufferGeometry(),dust:number[]=[]
  for(let i=0;i<(lite?200:850);i++)dust.push((i*3.13)%25,(i*2.819)%3.05,(i*1.7791)%25)
  flecks.setAttribute('position',new T.Float32BufferAttribute(dust,3))
  const motes=new T.Points(flecks,new T.PointsMaterial({color:0xc3b89e,transparent:true,opacity:.36,size:.017,depthWrite:false}))
  s.add(motes);return {relays,glass,motes}
}

// A bundle is one deforming surface with independently planted connector tips.
// The outer strands lag the signal pulse. During listening only the core moves.
function listener(scene:T.Scene,lite:boolean) {
  const root=new T.Group(), heart=new T.Group()
  scene.add(root);root.add(heart)
  const center=new T.Mesh(new T.IcosahedronGeometry(.32,1),new T.MeshStandardMaterial({color:0x240e10,emissive:0x440700,roughness:.48}))
  heart.add(center)
  const live=new T.MeshBasicMaterial({color:0xff6937}),black=new T.MeshLambertMaterial({color:0x141721})
  const shell=new T.IcosahedronGeometry(1,1)
  for(let n=0;n<11;n++){
    const m=new T.Mesh(shell,n%3?black:live),a=n*2.39
    m.scale.set(.096,.26+.1*Math.sin(n),.075);m.rotation.set(.22,a,.4)
    m.position.set(Math.sin(a)*.25,.13*Math.sin(n*2),Math.cos(a)*.25);heart.add(m)
  }
  const lines=lite?18:32,segments=12,sides=5,geom=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(lines*(segments+1)*sides*3),3).setUsage(T.DynamicDrawUsage)
  const colors:number[]=[],triangles:number[]=[]
  for(let n=0;n<lines;n++){
    const color=new T.Color([0x132129,0x141519,0x1c1e19,0x64261a,0x1c2226,0x703423,0x10212a,0x523422][n%8])
    for(let i=0;i<=segments;i++)for(let j=0;j<sides;j++){
      colors.push(color.r,color.g,color.b)
      if(i===segments)continue
      const a=(n*(segments+1)+i)*sides,b=a+j,c=a+(j+1)%sides
      triangles.push(b,c,b+sides,b+sides,c,c+sides)
    }
  }
  geom.setIndex(triangles);geom.setAttribute('position',pos);geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const cords=new T.Mesh(geom,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true}))
  cords.frustumCulled=false;root.add(cords)
  // Clear modular plugs, a dark strain relief, an angled latch and eight contacts.
  const plugs = (parts:T.BufferGeometry[],material:T.Material)=>{
    const g=mergeGeometries(parts)
    parts.forEach(part=>part.dispose())
    const m=new T.InstancedMesh(g,material,8)
    m.frustumCulled=false;root.add(m);return m
  }
  const plugParts=[
    plugs([
      new T.BoxGeometry(.152,.128,.16).translate(0,0,.064),
      ...[0,1,2].map(z=>new T.BoxGeometry(.172,.146,.016).translate(0,0,z*.04+.048)),
    ],black),
    plugs([
      new T.BoxGeometry(.162,.11,.155).translate(0,0,-.083),
      new T.BoxGeometry(.078,.024,.15).rotateX(-.32).translate(0,.082,-.041)
    ],new T.MeshLambertMaterial({color:0xb6ccc5,transparent:true,opacity:.65,depthWrite:false})),
    plugs(Array.from({length:8},(_,j)=>new T.BoxGeometry(.011,.026,.13).translate((j-3.5)*.018,-.044,-.112)),
      new T.MeshBasicMaterial({color:0xffaf55}))
  ]
  const shadow=document.createElement('canvas');shadow.width=shadow.height=96
  const pShadow=shadow.getContext('2d')!,fade=pShadow.createRadialGradient(48,48,3,48,48,48)
  fade.addColorStop(0,'#000000f5');fade.addColorStop(.52,'#0000009e');fade.addColorStop(1,'#00000000')
  pShadow.fillStyle=fade;pShadow.fillRect(0,0,96,96)
  const shade=new T.Mesh(new T.PlaneGeometry(2.42,2.42),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}))
  shade.rotation.x=-Math.PI*.5;shade.position.y=.016;root.add(shade)
  const filaments=[]
  for(let n=0;n<8;n++){
    const points=[]
    for(let i=0;i<11;i++){
      const a=i/10,r=.26+.125*Math.sin(a*Math.PI)
      points.push(new T.Vector3(r*Math.cos(n*.785+a*3.1),-.28+.56*a,r*Math.sin(n*.785+a*3.1)))
    }
    filaments.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),12,.014,5,false))
  }
  heart.add(new T.Mesh(mergeGeometries(filaments),new T.MeshLambertMaterial({color:0x9ca5a1})))
  filaments.forEach(g=>g.dispose())
  const source=new T.PointLight(0xff431d,3,3);source.position.y=1.48;root.add(source)
  const end=Array.from({length:8},()=>new T.Vector3())
  const tip=new T.Object3D(),p=new T.Vector3(),v=new T.Vector3()
  const tangent=new T.Vector3(),normal=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3(0,1,0)
  let phase=0,alarm=0
  function move(t:number,elapsed:number,mode:Hunt){
    if(mode!=='listening')phase+=elapsed*(mode==='chase'?1.31:.56)
    alarm+=(Number(mode==='chase')-alarm)*Math.min(1,elapsed*3)
    const pulse=.98+.081*Math.sin(t*(4+alarm*5))
    heart.position.set(0,1.35+.15*Math.sin(phase*5),0);heart.scale.set(pulse,1.45/pulse,pulse)
    heart.rotation.y=.31*Math.sin(t)
    for(let n=0;n<8;n++){
      const leg=n<5,cycle=(phase+n*.367)%1,lift=Math.max(0,Math.sin((cycle-.51)*Math.PI/.49))
      const a=n*2.4,r=leg?.78:.95
      end[n].set(Math.sin(a)*r,leg?.082+lift*.48:2.1+.44*Math.sin(phase*3+n),Math.cos(a)*r)
      end[n].z+=leg?.52-1.04*Math.min(1,cycle/.51)+Math.max(0,cycle-.51)*2.12:.45*alarm
      if(n===6)end[n].x-=.48
    }
    for(let n=0;n<lines;n++){
      const arm=n%8,bend=n<8?.055:.023
      for(let j=0;j<=segments;j++){
        const u=j/segments,arc=Math.sin(Math.PI*u),delay=phase*5-3*u+arm,tight=1-.5*alarm
        p.lerpVectors(heart.position,end[arm],u)
        p.x+=arc*(Math.cos(arm)*.56+Math.sin(delay)*tight*.23)+Math.sin(n*1.6+u*7)*.055
        p.z+=arc*(Math.sin(arm)*.4+Math.cos(delay+arm)*tight*.24)+Math.cos(n*1.6+u*7)*.055
        p.y+=arc*((arm<5?.85:.22)+.38*Math.cos(arm*3)+.21*Math.sin(delay)*tight)
        p.x=clamp(p.x,-1.07,1.07)
        if(n<8&&j===segments){
          tip.position.copy(p);tip.lookAt(v);tip.updateMatrix()
          for(const part of plugParts)part.setMatrixAt(n,tip.matrix)
        }
        // Preserve the local frame as the cable bends toward its moving anchor.
        if(j===0){
          tangent.subVectors(end[arm],p).normalize()
          normal.crossVectors(tangent,up).normalize()
        }else tangent.subVectors(p,v).normalize()
        side.crossVectors(tangent,normal).normalize()
        normal.crossVectors(side,tangent).normalize()
        v.copy(p)
        const rad=bend*(1.46-u*.76)
        for(let k=0;k<sides;k++){
          const a=tau*k/sides,cs=Math.cos(a)*rad,sn=Math.sin(a)*rad
          pos.setXYZ((n*(segments+1)+j)*sides+k,p.x+normal.x*cs+side.x*sn,p.y+normal.y*cs+side.y*sn,p.z+normal.z*cs+side.z*sn)
        }
      }
    }
    pos.needsUpdate=true
    for(const part of plugParts)part.instanceMatrix.needsUpdate=true
  }
  return {root,move}
}
export function startGame(host:HTMLElement,options:GameOptions):()=>void {
  const t=texts[options.lang as keyof typeof texts]||texts.en
  const stop=new AbortController(),signal=stop.signal
  const renderer=new T.WebGLRenderer({antialias:!options.lite,powerPreference:'default',alpha:false})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(72,1,.04,39)
  const dark=0x07141c
  scene.background=new T.Color(dark);scene.fog=new T.FogExp2(dark,.082)
  const ambient=new T.HemisphereLight(0xc9f0ff,0x8a6771,1.23)
  const torch=new T.PointLight(0xc7edff,8,7.8,1.56)
  const beacon=new T.PointLight(0xff7536,4,4.7,1.9)
  scene.add(ambient,torch,beacon)
  const {relays,glass,motes}=archive(scene,options.lite),beast=listener(scene,options.lite)
  const make=<K extends keyof HTMLElementTagNameMap>(tag:K,cls:string,parent:HTMLElement,label='')=>{
    const el=document.createElement(tag);el.className='dg-'+cls;el.textContent=label;parent.append(el);return el
  }
  const game=make('div','shell',host)
  const view=renderer.domElement;game.append(view);view.className='dg-view';view.tabIndex=0;view.setAttribute('aria-label','Domain · '+t.title)
  const overlay=make('canvas','over',game),fog=overlay.getContext('2d')!
  const hud=make('div','hud',game)
  const objective=make('div','objective',hud)
  make('div','mark',objective,'DOMAIN   /   '+t.title)
  const targetText=make('div','target',objective);targetText.setAttribute('aria-live','polite')
  function button(parent:HTMLElement,label:string,cls:string,fn:()=>void){
    const b=make('button',cls,parent,label);b.type='button';b.onclick=fn;return b
  }
  const leave=()=>{if(!signal.aborted)options.onExit()}
  const pause=button(hud,'Ⅱ','key',()=>menu('pause'));pause.setAttribute('aria-label',t.pause)
  const close=button(hud,'×','key',leave);close.setAttribute('aria-label',t.exit)
  const radar=make('canvas','map',game);radar.width=220;radar.height=220
  const context=radar.getContext('2d')!
  const danger=make('div','danger',game)
  const caption=make('div','caption',game);caption.setAttribute('role','status')
  const near=button(game,'','connect',()=>{})
  make('div','dot',game,'·')
  const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
  game.classList.toggle('dg-touch',touch)
  const popup=make('div','popup',game),panel=make('div','panel',popup)
  panel.setAttribute('role','group');popup.hidden=true
  make('div','mark',panel,'DOMAIN / 07')
  const headline=make('h2','headline',panel)
  const controls=make('p','instructions',panel,touch?t.touch:t.look)
  const settings=make('div','settings',panel)
  function slider(name:string,min:number,max:number,initial:number,fn:(v:number)=>void){
    const label=make('label','adjust',settings,name)
    const input=make('input','slider',label);input.type='range';input.min=String(min);input.max=String(max);input.value=String(initial)
    input.oninput=()=>fn(Number(input.value))
  }
  let low=options.low,sway=!options.reduced,sensitivity=1,volume=options.volume,steps=false
  slider(t.sensitivity,25,220,100,v=>sensitivity=v/100)
  if(options.setVolume)slider(t.volume,0,100,Math.round(volume*100),v=>{volume=v/100;options.setVolume!(volume)})
  function box(label:string,checked:boolean,action:(value:boolean)=>void){
    const row=make('label','adjust',settings,label)
    const input=make('input','check',row);input.type='checkbox';input.checked=checked;input.onchange=()=>action(input.checked)
  }
  box(t.low,low,v=>low=v);box(t.motion,sway,v=>sway=v)
  box(t.step,steps,v=>{steps=v;game.classList.toggle('dg-grid',v);if(v){Object.assign(player,center(cellId(player)));yaw=pitch=0}})
  const actions=make('div','actions',panel)
  const resume=button(actions,t.resume,'resume',()=>menu('active'))
  const retry=button(actions,t.restart,'retry',reset)
  const goBack=button(actions,t.exit,'back',leave)
  const player={...spawn},hunter=cell(8,1)
  let yaw=0,pitch=0,time=0,walk=0,nearId=-1,progress=0,completed=0,held=false,captionEnd=0
  let mode:Mode='active',hunt:Hunt='listening',arrival=0,lastTone=0,frame=0,last=0,acc=0,contextLost=false
  let nextStep:Vec|null=null,route:Vec[]=[],follow=0
  let flash=0,lightCut=0,echo=0,moved=0
  const done=[false,false,false],keys=new Set<string>()
  const pads=[{x:0,z:0},{x:0,z:0}]
  const buttons=make('div','steps',game)
  const dirs:Record<string,number[]>={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1]}
  function step(dir:string){
    if(!steps||nextStep||mode!=='active')return
    const [dx,dz]=dirs[dir]
    const dest={x:player.x+dx*unit,z:player.z+dz*unit}
    if(onFloor(dest.x,dest.z)){
      yaw=Math.atan2(dx,-dz);pitch=0;nextStep=dest
    }
  }
  Object.keys(dirs).forEach((key,i)=>button(buttons,['←','↑','→','↓'][i],'direction',()=>step(key)))
  let mouse:{id:number,x:number,y:number}|undefined
  const stickHandles:HTMLElement[]=[]
  ;[t.move,t.turn].map((label,i)=>{
    const pad=make('div',i?'look':'move',game)
    const knob=make('div','handle',pad)
    stickHandles.push(knob)
    pad.setAttribute('role','img');pad.setAttribute('aria-label',label)
    let id=-1
    function update(e:PointerEvent){
      if(e.pointerId!==id||mode!=='active')return
      const r=pad.getBoundingClientRect(),rx=e.clientX-r.left-r.width/2,rz=e.clientY-r.top-r.height/2
      const limit=Math.max(r.width*.32,Math.hypot(rx,rz))
      pads[i].x=rx/limit;pads[i].z=rz/limit
      knob.style.transform='translate('+pads[i].x*66+'%,'+pads[i].z*66+'%)'
    }
    pad.onpointerdown=e=>{id=e.pointerId;pad.setPointerCapture(id);update(e)}
    pad.onpointermove=update
    pad.onlostpointercapture=()=>{id=-1;pads[i].x=pads[i].z=0;knob.style.transform=''}
    return pad
  })
  view.onpointerdown=e=>{if(steps||mode!=='active')return;view.setPointerCapture(e.pointerId);mouse={id:e.pointerId,x:e.clientX,y:e.clientY}}
  view.onpointermove=e=>{
    if(mouse?.id!==e.pointerId)return
    const d=pointerDelta(e.clientX-mouse.x,e.clientY-mouse.y,sensitivity);yaw+=d.yaw;pitch=clamp(pitch+d.pitch,-1,1)
    mouse.x=e.clientX;mouse.y=e.clientY
  }
  view.onlostpointercapture=()=>{mouse=undefined}
  near.onpointerdown=e=>{held=true;near.setPointerCapture(e.pointerId)}
  near.onlostpointercapture=()=>held=false
  near.onkeydown=e=>{if(e.key===' '||e.key==='Enter')held=true}
  near.onkeyup=()=>held=false;near.onblur=()=>held=false
  function clearInput(){
    keys.clear();held=false;mouse=undefined
    pads.forEach((v,i)=>{v.x=v.z=0;stickHandles[i].style.transform=''})
  }
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      e.preventDefault();e.stopImmediatePropagation()
      if(!e.repeat){if(mode==='active')menu('pause');else if(mode==='pause')menu('active');else leave()}
      return
    }
    if(mode!=='active')return
    if(e.code==='KeyP'&&!e.repeat)menu('pause')
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','KeyW','KeyS','KeyA','KeyD','KeyE'].includes(e.code))return
    e.preventDefault();e.stopImmediatePropagation();keys.add(e.code)
    if(steps&&dirs[e.code])step(e.code)
  },{signal,capture:true})
  window.addEventListener('keyup',e=>keys.delete(e.code),{signal})
  host.addEventListener('cancel',e=>{e.preventDefault();e.stopImmediatePropagation();if(mode==='active')menu('pause');else if(mode==='pause')menu('active');else leave()},{capture:true,signal})
  function suspend(){if(mode==='active')menu('pause')}
  window.addEventListener('blur',suspend,{signal})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()},{signal})
  view.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;suspend();resume.disabled=retry.disabled=true},{signal})
  view.addEventListener('webglcontextrestored',()=>{contextLost=false;resume.disabled=retry.disabled=false;resize()},{signal})
  function say(line:string,seconds:number){caption.textContent=line;captionEnd=time+seconds}
  function tone(frequency:number,panning:number,duration:number){
    if(volume>0)options.fx(frequency,clamp(panning,-1,1),duration)
  }
  function status(){
    targetText.textContent=completed===3?t.mirror:t.power+'   '+completed+' / 3'
    danger.textContent=completed?t[hunt]:''
    game.classList.toggle('dg-hot',hunt==='chase')
  }
  function menu(next:Mode){
    if(contextLost&&next==='active')return
    clearInput();mode=next
    const active=next==='active'
    cancelAnimationFrame(frame);popup.hidden=active
    for(const el of [pause,close,near,...Array.from(buttons.querySelectorAll('button'))])el.disabled=!active
    if(active){
      last=performance.now();acc=0;view.focus({preventScroll:true})
      options.mix(hunt==='chase')
      frame=requestAnimationFrame(loop)
    }else{
      options.mix(false)
      headline.textContent=t[next];resume.hidden=controls.hidden=settings.hidden=next!=='pause'
      goBack.textContent=t.exit
      ;(next==='pause'?resume:next==='lost'?retry:goBack).focus({preventScroll:true})
    }
  }
  function reset(){
    if(contextLost)return
    Object.assign(player,spawn);Object.assign(hunter,cell(8,1))
    yaw=pitch=walk=time=progress=completed=arrival=lastTone=follow=flash=lightCut=echo=moved=0
    interval=0;hunt='listening';nearId=-1;nextStep=null;route=[];done.fill(false)
    for(const relay of relays){relay.led.color.setHex(0xff9358);relay.wheel.rotation.z=0}
    glass.color.setHex(0xffffff);beast.root.visible=false;status()
    say(touch?t.touch:t.look,6);menu('active')
  }
  function valid(p:Vec){
    const r=.26
    return onFloor(p.x-r,p.z+r)&&onFloor(p.x+r,p.z+r)&&onFloor(p.x-r,p.z-r)&&onFloor(p.x+r,p.z-r)
      &&!nodes.some(n=>Math.abs(p.x-(n.x+.68))<.55&&Math.abs(p.z-(n.z-.68))<.56)
      &&!(p.z>exit.z+.35&&Math.abs(p.x-exit.x)<3.65)
  }
  function advance(v:Vec,dest:Vec,speed:number){
    const d=distance(v,dest)
    if(d<=speed){Object.assign(v,dest);return true}
    v.x+=(dest.x-v.x)*speed/d;v.z+=(dest.z-v.z)*speed/d
    return false
  }
  function steer(dt:number){
    const speed=3.55*dt,x0=player.x,z0=player.z
    if(steps){
      if(nextStep&&advance(player,nextStep,speed))nextStep=null
    }else{
      const k=(code:string)=>Number(keys.has(code))
      yaw+=dt*sensitivity*(k('ArrowRight')-k('ArrowLeft')+pads[1].x)*2.12
      pitch=clamp(pitch-dt*sensitivity*pads[1].z*1.52,-1,1)
      const dx=k('KeyD')-k('KeyA')+pads[0].x
      const dz=k('KeyW')-k('KeyS')+k('ArrowUp')-k('ArrowDown')-pads[0].z
      const f=speed/Math.max(1,Math.hypot(dx,dz))
      const x=x0+(Math.cos(yaw)*dx+Math.sin(yaw)*dz)*f
      const z=z0+(Math.sin(yaw)*dx-Math.cos(yaw)*dz)*f
      if(valid({x,z:z0}))player.x=x
      if(valid({x:player.x,z}))player.z=z
    }
    const d=Math.hypot(player.x-x0,player.z-z0)
    moved=d/dt;walk+=d
    if(Math.floor((walk-d)*.91)!==Math.floor(walk*.91))tone(61+Math.sin(walk)*5,Math.cos(walk*2)*.24,.055)
  }
  function react(){
    if(nearId===3){tone(293,0,.42);menu('won');return}
    const id=nearId
    done[id]=true;completed++;relays[id].led.color.setHex(0x5dfed8)
    relays[id].wheel.rotation.z=Math.PI;nearId=-1;progress=0
    tone(163+completed*65,0,.19)
    const target=nodes[id]
    // The organism crawls out of the side conduit beside the active terminal.
    Object.assign(hunter,id===0&&completed<3?spawn:{x:target.x,z:target.z-4.92})
    arrival=time;follow=0;route=[];hunt='listening'
    if(completed===1){echo=time+2.25;say(t.echo,2.4)}
    if(completed===2){flash=time+1.24;say(t.split,2.6);tone(78,-.63,.37)}
    if(completed===3){lightCut=time+2.55;say(t.blackout,3);glass.color.setHex(0x65ffde);tone(54,.24,.54)}
    status()
  }
  function interact(dt:number){
    const lastId=nearId
    nearId=completed===3?(distance(player,exit)<1.9?3:-1):
      nodes.findIndex((n,i)=>!done[i]&&distance(player,n)<1.76&&clear(player,n,.01))
    if(nearId!==lastId){progress=0;if(lastId>=0&&lastId<3&&!done[lastId])relays[lastId].wheel.rotation.z=0}
    if(nearId<0)return
    if(held||keys.has('KeyE'))progress+=dt/(nearId===3?.46:1.04)
    else progress=Math.max(0,progress-1.6*dt)
    if(nearId<3)relays[nearId].wheel.rotation.z=progress*Math.PI
    if(progress>=1)react()
  }
  function pursue(dt:number){
    if(!completed)return
    const now=time-arrival,d=distance(player,hunter),seen=d<9&&clear(hunter,player,.045)
    const next:Hunt=now<(completed===3?1.5:2.7)?'listening':completed===3||seen||now>13?'chase':'alert'
    if(hunt!==next){
      hunt=next;options.mix(hunt==='chase');status()
      if(hunt==='chase')tone(95,.25,.29)
    }
    if(hunt==='listening')return
    const speed=(hunt==='alert'?.86:low?1.09:1.96)*(steps?.87:1)
    if(time>=follow||!route.length){route=path(hunter,player);follow=time+.5}
    const dest=clear(hunter,player,.39)?player:route[0]||center(cellId(player))
    if(advance(hunter,dest,speed*dt))route.shift()
    if(time>lastTone&&d<12){
      const pan=(Math.cos(yaw)*(hunter.x-player.x)+Math.sin(yaw)*(hunter.z-player.z))/Math.max(.001,d)
      tone(63+37/(d+.5),pan,.14);lastTone=time+.32+d*.106
    }
    if(d<1.12&&seen){tone(51,0,.32);menu('lost')}
  }
  function simulation(dt:number){
    time+=dt;steer(dt);interact(dt)
    if(mode==='active')pursue(dt)
  }
  function map(){
    const c=context;c.clearRect(0,0,220,220)
    c.fillStyle='#758b914f'
    for(let j=1;j<10;j++)for(let i=1;i<10;i++)if(grid[j][i]==='.')c.fillRect(20*i,20*j,20,20)
    const xy=(u:number)=>10+20*u/unit
    nodes.forEach((v,i)=>{
      c.fillStyle=done[i]?'#82ffcb':'#ff8b49'
      c.fillRect(xy(v.x)-6,xy(v.z)-6,12,12)
      if(!done[i]){c.strokeStyle='#ffae76';c.strokeRect(xy(v.x)-8,xy(v.z)-8,16,16)}
    })
    c.fillStyle=completed===3?'#7bfff5':'#88a4aa';c.fillRect(99,197,22,6)
    if(completed){
      c.fillStyle='#ff4843';c.beginPath();c.arc(xy(hunter.x),xy(hunter.z),8,0,tau);c.fill()
    }
    c.save();c.translate(xy(player.x),xy(player.z));c.rotate(yaw)
    c.beginPath();c.moveTo(0,-12);c.lineTo(9,8);c.lineTo(0,4);c.lineTo(-9,8);c.closePath()
    c.strokeStyle='#08141b';c.lineWidth=3;c.stroke();c.fillStyle='#f9ffff';c.fill();c.restore()
  }
  function phenomena(){
    const p=fog,w=overlay.width,h=overlay.height
    p.clearRect(0,0,w,h)
    // The broken reflection twitches along the terminal edge before detaching.
    if(echo>time){
      const q=(echo-time)/2.25
      p.save();p.globalAlpha=(low?.26:.65)*Math.sin(q*Math.PI)
      p.translate(w*.57,h*.28);p.rotate(.032)
      const r=Math.min(w,h)*.15
      p.fillStyle='#141b20';p.fillRect(-r,-r,r*2,r*2.7)
      p.strokeStyle='#ecba71';p.lineWidth=2;p.strokeRect(-r,-r,r*2,r*2.7)
      p.fillStyle='#567378';p.fillRect(-r*.96,-r*.96,1.92*r,2.6*r)
      for(let i=0;i<13;i++){
        p.beginPath();p.strokeStyle=i===3?'#d4582c':'#0a0c12';p.lineWidth=r*.066
        p.moveTo(r*Math.sin(i+time*.5)*.81,r*1.62)
        p.quadraticCurveTo(r*Math.cos(i-q)*1.25,-r*.23,Math.sin(i)*r*.23,-r*.3)
        p.stroke()
      }
      p.restore()
    }
    if(flash>time&&!low){
      const q=(flash-time)/1.24
      p.save();p.globalAlpha=.87*Math.sin(q*Math.PI)
      for(let i=0;i<16;i++){
        p.beginPath();p.strokeStyle=i===4?'#a53823':'#090b0c';p.lineWidth=2+i*.55
        p.moveTo(w+12,h*.31+Math.sin(i)*h*.21)
        p.bezierCurveTo(w*q,h*.24,w*.65,h*(.45+Math.sin(i+q)*.12),w*(1-.63*Math.sin(q*Math.PI)),h*(.5+.09*Math.sin(i)))
        p.stroke()
      }
      p.restore()
    }
  }
  let activeQuality=options.lite?.82:Math.min(devicePixelRatio,1.45),interval=0
  function resize(){
    const w=game.clientWidth||innerWidth,h=game.clientHeight||innerHeight
    camera.aspect=w/h;camera.fov=w<h?84:72;camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(activeQuality,Math.sqrt((options.lite?1150000:2200000)/(w*h))))
    renderer.setSize(w,h,false);overlay.width=w;overlay.height=h
  }
  const observer=new ResizeObserver(resize);observer.observe(game);resize()
  function render(elapsed:number){
    const bob=sway?Math.sin(walk*6)*.024*Math.min(moved/3,1):0
    camera.position.set(player.x,1.57+bob,player.z);camera.rotation.set(pitch,-yaw,0,'YXZ')
    torch.position.copy(camera.position);beacon.position.set(exit.x,1.5,exit.z-.65)
    const outage=lightCut>time?Math.pow(Math.sin(Math.PI*(lightCut-time)/2.55),2):0
    ambient.intensity=1.38-outage*(low?.36:1.09)
    torch.intensity=8.2-outage*(low?1:4.7)
    beacon.color.setHex(completed===3?0x4afbea:0xff7c39)
    motes.position.y=.12*Math.sin(time*.7)
    beast.root.visible=completed>0
    if(completed){
      const root=beast.root
      root.position.set(hunter.x,0,hunter.z)
      root.rotation.y=Math.atan2(player.x-hunter.x,player.z-hunter.z)
      beast.move(time,elapsed,hunt)
    }
    near.hidden=nearId===-1
    if(nearId>=0){
      const msg=(touch?'':'[E]  ')+(nearId===3?t.open:t.hold)+'  '+Math.round(progress*100)+'%'
      if(near.textContent!==msg)near.textContent=msg
      near.style.setProperty('--charge',progress*100+'%')
    }
    if(time>captionEnd&&caption.textContent)caption.textContent=''
    if(time>interval){interval=time+.07;map()}
    phenomena();renderer.render(scene,camera)
  }
  let sample=0,count=0
  function loop(now:number){
    if(mode!=='active'||signal.aborted||contextLost)return
    const elapsed=Math.max(0,(now-last)/1000);last=now
    if(elapsed<.5){sample+=elapsed;count++}
    if(count>54){
      if(sample/count>.038&&activeQuality>.61){activeQuality=Math.max(.6,activeQuality*.8);resize()}
      count=0;sample=0
    }
    acc+=Math.min(.15,elapsed)
    while(acc>=1/60&&mode==='active'){simulation(1/60);acc-=1/60}
    render(Math.min(elapsed,.12))
    if(mode==='active')frame=requestAnimationFrame(loop)
  }
  reset()
  return ()=>{
    if(signal.aborted)return
    stop.abort();observer.disconnect();cancelAnimationFrame(frame)
    const geometry=new Set<T.BufferGeometry>(),mats=new Set<T.Material>(),textures=new Set<T.Texture>()
    scene.traverse(o=>{
      if(o instanceof T.InstancedMesh)o.dispose()
      if(o instanceof T.Mesh||o instanceof T.Points){
        geometry.add(o.geometry)
        for(const m of Array.isArray(o.material)?o.material:[o.material]){
          mats.add(m);if(m.map)textures.add(m.map)
        }
      }
    })
    for(const item of [...mats,...geometry,...textures])item.dispose()
    renderer.dispose();game.remove()
  }
}
