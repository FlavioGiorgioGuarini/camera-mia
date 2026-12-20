import * as T from 'three'
import {shutterPrint} from './club-passage'
import {group,halo,sign,vec,type Art} from './rome-art'

export const doorX=-149, roofY=15, exitDuration=1.86
// The closed shutter is seen from both levels. Project its print from the
// same angle and distance in units of slat width as the start of chapter III.
const printX=-5.55,scale=.74
export const handoffX=doorX+printX+scale*(4.52-2-.12*.31)
const {smoothstep}=T.MathUtils
const jamb=1.31
export function onRoof(x:number,z:number){
  const u=x-doorX,v=Math.abs(z)
  if(u<=-7||u>=12||v>=11)return false
  // Leave room to slide around the plant room, tanks and return pipes.
  if(u<=.46&&v<=3.92)return false
  if((u+4)**2+(v-6.28)**2<1.46**2)return false
  return !(u>=-4&&u<=-1.11&&v<6.68)
}
export function thresholdPose(t:number){
  const centre=smoothstep(t,0,.61),step=smoothstep(t,.32,exitDuration)
  const left=smoothstep(t,.29,1.14),right=smoothstep(t,.385,1.24)
  const bar=smoothstep(t,.075,.22)*(1-smoothstep(t,.27,.54))
  // Latch first, then a short rebound at each hydraulic stop.
  const hinge=(u:number)=>1.487*u+.053*Math.sin(Math.PI*u**4)
  return {centre,step,left:hinge(left),right:hinge(right),bar}
}

// +X faces out across the roof. Each fire door swings into a real passage.
export function rooftop(a:Art,bowl:T.Group,high:boolean){
  const root=group(bowl,doorX,roofY,0)
  root.name='CINE XVII · terrazza'
  const box=a.box.bind(a),put=a.put.bind(a),pi=Math.PI
  const iron=0x32353a,black=0x0e171c,jade=0x155345,brass=0xc39c61,trim=0x659681
  const leaves:{node:T.Group,bar:T.Group,side:number}[]=[]
  box(root,0x834f3c,2,-8,0,21,16,24,0,'wall')
  box(root,0x726555,2,-.24,0,21.5,.44,24.5,0,'wet')
  box(root,0x624939,-2.98,3.83,0,5.7,1.41,7,0,'wall')
  box(root,iron,-2.98,4.555,0,5.84,.12,7.24,0,'iron')
  box(root,black,-5.69,1.55,0,.175,3.17,2.95)
  box(root,black,-.02,3.155,0,.48,.17,3.04,0,'iron')
  box(root,0xaaffd5,.229,3.13,0,.043,.053,2.8,0,'light')
  box(root,black,.022,3.651,0,.25,.593,2.38,0,'iron')
  sign(root,'USCITA   ↗',.152,3.65,0,2.21,.464,'#b3ffdb','#042c25',pi/2)
  if(typeof document!=='undefined'){
    const print=new T.Mesh(new T.PlaneGeometry(3.508*scale,3.84*scale),
      new T.MeshBasicMaterial({map:shutterPrint(high?1024:512)}))
    print.position.set(printX,1.64+scale*(.044+1.92-1.64),0)
    print.rotation.y=pi/2
    root.add(print)
  }
  // Recessed floor lights and signal reflections on damp aggregate.
  for(let i=0;i<7;i++){
    const u=-.27-i*.782
    box(root,0x283140,u,.001,0,.731,.035,2.71,0,'iron')
    box(root,0x1b1b2d,u,3.042,0,.724,.045,2.72)
    box(root,i%2?0xf7533b:0x50cfc5,u,3,0,.054,.03,2.61,0,'light')
  }
  for(const side of [-1,1]){
    const z=(v:number)=>side*v
    const light=side===1?0x48ffe8:0xff6945
    box(root,0x8c6654,2,.49,z(11.74),21,1,1,0,'wall')
    // Cisterns, rolled seams, supply lines and pipe saddles.
    put(root,'round',0x856545,-4,1.8,z(6.28),2.1,3.55,2.1,0,'iron')
    for(let i=0;i<6;i++)put(root,'round',iron,-4,.38+i*.587,z(6.28),2.157,.081,2.157)
    a.rod(root,vec(-3,3.27,z(6.3)),vec(-1.48,3.27,z(6.3)),.128,brass,'iron')
    a.rod(root,vec(-1.48,3.27,z(6.3)),vec(-1.48,.25,z(6.3)),.128,brass,'iron')
    a.rod(root,vec(-1.48,.25,z(6.3)),vec(-1.48,.25,z(3.4)),.128,brass,'iron')
    for(const y of [.42,1.87,3.14])put(root,'round',iron,-1.48,y,z(6.3),.172,.108,.172,0,'iron')
    box(root,0x714e41,-2.98,1.55,z(2.435),5.7,3.16,2.13,0,'wall')
    box(root,black,-2.92,1.51,z(1.368),5.72,3.07,.062)
    box(root,iron,.019,1.53,z(1.418),.296,3.12,.186,0,'iron')
    box(root,trim,.18,1.53,z(1.362),.034,3.07,.025,0,'iron')
    box(root,black,-.053,1.1,z(1.98),.22,2.22,.087,0,'iron')
    box(root,iron,.023,1.25,z(1.98),.144,.49,.28,0,'iron')
    for(let i=0;i<5;i++){
      const u=-1.52-i*.903
      box(root,iron,u,1.5,z(1.304),.141,3,.109,0,'iron')
      box(root,light,u+.081,1.61,z(1.256),.018,2.72,.041,0,'light')
      box(root,light,u,.033,z(1.12),.55,.015,.029,0,'light')
      put(root,'pool',light,u,.043,z(1.04),.714,1,1.43,0,'sheen')
    }
    for(const x of [.3,1.9,3.48,5.04]){
      box(root,black,x,-.005,z(1.5),1.552,.023,.278,0,'iron')
      for(let j=-6;j<=6;j++)box(root,iron,x+j*.111,.012,z(1.5),.037,.018,.261,0,'iron')
    }
    halo(root,0x3affae,.338,3.118,z(.852),2.94,1.62,.31)
    put(root,'pool',0x54fbc3,1.44,.01,z(.67),4.63,1,.38,0,'sheen')
    put(root,'pool',0x111016,.05,.003,z(1.84),1.22,1,3.243,0,'shade')

    const node=group(root,0,0,z(jamb)),bar=group(node,.126,1.138,z(-.66))
    node.name='CINE XVII · '+(side===1?'L':'R')
    leaves.push({node,bar,side})
    const c=z(-.654)
    box(node,jade,0,1.536,c,.094,3.038,1.299,0,'iron')
    box(node,0x134032,.055,1.57,c,.026,2.81,1.151,0,'iron')
    box(node,black,0,1.531,z(-1.301),.074,3.024,.018)
    box(node,brass,.077,.202,c,.023,.281,1.132,0,'iron')
    for(const dz of [-.54,.54]){
      box(node,trim,.075,1.62,c+dz,.03,2.477,.024,0,'iron')
      for(const y of [.105,.29,.93,1.31,2.83])put(node,'round',brass,.089,y,c+dz,.026,.018,.026,0,'iron',0,pi/2)
    }
    for(const y of [.267,1.47,2.791])put(node,'round',brass,.042,y,0,.078,.28,.078,0,'iron')
    // Frosted wired pane in a double rebated frame.
    box(node,black,.088,2.152,c,.067,1.174,.811)
    box(node,trim,.123,2.152,c,.029,1.121,.759,0,'iron')
    box(node,side===1?0x26656c:0x633839,.141,2.152,c,.012,1.024,.662,0,'light')
    for(let j=-2;j<=2;j++)box(node,iron,.152,2.152,c+j*.109,.014,1.032,.012,0,'iron')
    if(high)for(let j=-4;j<=4;j++)box(node,iron,.151,2.152+j*.106,c,.014,.012,.67,0,'iron')
    for(const dz of [-.438,.438])box(node,black,.104,1.14,c+dz,.135,.223,.165,0,'iron')
    box(bar,brass,.058,0,0,.079,.102,1.028,0,'iron')
    box(bar,0xc0ad8e,.102,.016,0,.019,.016,.989,0,'iron')
    for(let j=0;j<4;j++)box(node,black,.1,.567+j*.062,c,.045,.026,.714,0,'iron',0,.19)
    box(node,0x91eed0,.104,1.425,c,.015,.02,.432,0,'light')
  }
  function move(t:number){
    const pose=thresholdPose(t)
    for(const {node,bar,side} of leaves){
      node.rotation.y=side*(side===1?pose.left:pose.right)
      bar.position.x=.126-.049*pose.bar
    }
    return pose
  }
  return {root,move}
}
