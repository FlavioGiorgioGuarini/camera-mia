import * as T from 'three'
import {Plate} from './club-print.ts'
import {carved} from './theatre-instruments.ts'

const {sin,cos,PI}=Math
const black=0x14141e,satin=0x292b3c,lapel=0x444854
const side=[-1,1]

// A split frock coat. The skirts share a high waist but part over the
// knees. Each gathered fold runs continuously from the belt to the hem.
function skirts(high:boolean,actor:number,trim:number){
 const rows=high?10:6,cols=high?84:48
 const pos:number[]=[],tri:number[]=[],edges:number[][][]=[[],[]]
 const cloth=new Plate()
 for(let j=0;j<=rows;j++){
  const t=j/rows
  for(let i=0;i<=cols;i++){
   const u=i/cols,angle=.075+.7*t*t+u*(2*PI-.15-1.4*t*t)
   const pleat=.016*cos(24*PI*u+.25*t)*(.3+.7*t)
   const flare=.035*sin(PI*t)
   const x=(.201+.108*t+flare+pleat)*sin(angle)
   const y=-t*(.53-.137*cos(angle)+actor*.05*sin(angle))
   const z=(.15+.094*t+pleat)*cos(angle)-.053*t
   const k=pos.length/3
   pos.push(x,y,z)
   if(i===0||i===cols)edges[i===0?0:1].push([x,y,z])
   if(i&&j)tri.push(k-cols-2,k-1,k-cols-1,k-1,k,k-cols-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(tri);g.computeVertexNormals()
 cloth.put(g,actor<0?0x202431:0x2d1f30)
 for(const edge of edges)cloth.cable(edge,.006,trim,0,rows,5)
 const skirt=carved(cloth),colour=skirt.getAttribute('color')
 // Indirect light fades beneath the belt and between the gathered folds.
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const k=j*(cols+1)+i,t=j/rows
  const light=(.71+.29*sin(PI*t*.85))*(1+.18*cos(24*PI*i/cols+.25*t))
  colour.setXYZ(k,light*colour.getX(k),light*colour.getY(k),light*colour.getZ(k))
 }
 return skirt
}

export function costume(high:boolean,actor:number){
 const b=new Plate(),n=high?24:14
 const trim=actor<0?0xb7bdcf:0xd9ae6b,piping=actor<0?0x4d8993:0x985673
 const wool=actor<0?0x1e2331:0x281e2e
 b.shell([[.86,.19,.128],[.965,.202,.143],[1.055,.182,.129],[1.148,.18,.124],
  [1.31,.221,.147],[1.414,.259,.132],[1.46,.232,.115],[1.516,.093,.092]],wool,0,n)
 b.shell([[.961,.214,.158],[.976,.214,.158],[1.022,.199,.148],[1.036,.198,.145]],satin,0,n)
 b.box(0,.997,.152,.091,.054,.013,trim)
 b.box(0,.997,.161,.067,.041,.009,black)
 b.box(0,.997,.168,.026,.026,.006,piping,0,PI/4)
 b.tube([0,1.458,0],[0,1.611,0],.118,black,0,.087,n)
 b.shell([[1.442,.163,.134],[1.494,.154,.128],[1.554,.144,.121],[1.577,.14,.12]],satin,0,n)
 for(const [y,r] of [[1.476,.157],[1.503,.153],[1.567,.144]])
  b.put(new T.TorusGeometry(r,.005,5,n).scale(1,.855,1),y===1.567?trim:lapel,0,0,y,0,PI/2)
 for(const s of side){
  const outside=s===actor
  // Raised lapels frame a layered plastron, with a different badge on each side.
  b.cable([[s*.125,1.536,.075],[s*.158,1.455,.1],[s*.102,1.372,.139],[s*.016,1.17,.128]],
   .019,lapel,0,n)
  b.cable([[s*.124,1.538,.092],[s*.157,1.455,.12],[s*.102,1.372,.16],[s*.016,1.17,.147]],
   .0037,trim,0,n)
  b.cable([[s*.102,1.047,.113],[s*.116,1.19,.1],[s*.171,1.35,.098],[s*.218,1.43,.063]],.007,satin,0,n)
  for(let i=0;i<(outside?3:1);i++){
   // Fit each braid around the raised shoulder instead of drawing a
   // chord through the sleeve. The top strand follows a smaller radius.
   const h=i*.016,braid=[[s*.108,1.493-h,.106]]
   for(let j=0;j<=7;j++){
    const theta=-.74+3.32*j/7,y=1.465-h+.012*cos(theta)
    const r=.106*Math.sqrt(1-((y-1.409)/.099)**2)+(outside?.009:.015)
    const x=.222+r*sin(theta),z=r*cos(theta)
    const front=.134*Math.sqrt(Math.max(0,1-(x/.246)**2))
    braid.push([s*x,y,Math.sign(z)*Math.max(Math.abs(z),front)])
   }
   b.cable(braid,.007,(!outside||i===1)?trim:piping,0,n)
  }
 }
 for(let i=0;i<5;i++){
  const y=1.419-i*.041,r=.078-.012*i
  b.cable([[-r,y,.14],[0,y-.029,.157],[r,y,.14]],.006,i%2?satin:piping,0,high?9:5)
 }
 for(let i=0;i<3;i++)b.oval(0,1.172-i*.045,.132,.007,.008,.006,trim,0,7)
 // A clasp and two fine chains drape from the outboard shoulder.
 b.box(actor*.137,1.377,.149,.046,.046,.016,trim,0,PI/4)
 b.box(actor*.137,1.377,.159,.031,.031,.009,piping,0,PI/4)
 for(let i=0;i<2;i++)b.cable([[actor*.137,1.36,.157],[actor*.104,1.26-.056*i,.146],
  [actor*.058,1.23-.05*i,.139],[actor*.018,1.256,.147]],.0028,trim,0,n,4)
 const coat=carved(b),c=coat.getAttribute('color'),levels=[.68,.74,.85,.96,1,.97,.91,.58]
 // Soft side darts on the wool only. Keep the chain, clasp and collar
 // colours independent of the folds stitched into the body.
 for(let j=0;j<8;j++)for(let i=0;i<n;i++){
  const k=j*n+i,a=2*PI*i/n
  const value=levels[j]*(1+.105*cos(6*a+.43*j)-.11*cos(a)**8)
  c.setXYZ(k,c.getX(k)*value,c.getY(k)*value,c.getZ(k)*value)
 }
 return {coat,tails:skirts(high,actor,trim)}
}

// The shoulders, wrists, gloves and individual finger segments are shared
// by the two performers. All pivots lie at the proximal end of each bone.
export function limbs(high:boolean){
 const top=new Plate(),cuff=new Plate(),palm=new Plate(),digit=new Plate(),n=high?14:9
 const hem=0x525364,gold=0xd4b275
 top.oval(0,0,0,.103,.087,.104,black,0,n)
 top.shell([[-.288,.067,.067],[-.249,.079,.078],[-.233,.073,.075],[-.15,.087,.087],
  [-.099,.089,.092],[-.078,.084,.085],[-.026,.105,.104],[.026,.093,.092]],black,0,n)
 top.oval(0,-.292,0,.071,.07,.07,satin,0,n)
 for(const s of side){
  top.cable([[0,.062,.047],[s*.075,-.02,.068],[s*.063,-.149,.059],[s*.052,-.267,.046]],.004,hem,0,n)
  cuff.cable([[s*.047,-.01,.058],[s*.05,-.067,.06],[s*.039,-.17,.045],[s*.037,-.23,.04]],.0036,hem,0,n)
 }
 cuff.shell([[-.253,.046,.048],[-.23,.057,.058],[-.203,.053,.055],[-.18,.059,.058],
  [-.159,.056,.058],[-.048,.079,.078],[0,.068,.07]],black,0,n)
 cuff.hoop(0,-.232,0,.056,.004,hem,0,PI/2,0,n)
 cuff.hoop(0,-.244,0,.053,.003,gold,0,PI/2,0,n)
 palm.oval(0,-.038,0,.049,.061,.029,satin,0,n)
 palm.oval(0,-.005,0,.039,.037,.036,black,0,n)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.021
  palm.cable([[x*.64,-.021,-.025],[x,-.053,-.023],[x,-.074,-.015]],.0036,hem,0,5,4)
  palm.oval(x,-.073,-.009,.011,.014,.013,lapel,0,7)
 }
 digit.tube([0,0,0],[0,-1,0],.93,satin,0,.79,high?8:6)
 digit.oval(0,0,0,1,.38,1,lapel,0,7)
 digit.oval(0,-1,0,.8,.29,.8,satin,0,6)
 const thigh=new Plate(),shin=new Plate(),boot=new Plate()
 thigh.shell([[-.432,.071,.074],[-.36,.085,.081],[-.24,.088,.097],[-.127,.106,.114],[.012,.108,.122]],black,0,n)
 thigh.oval(0,-.422,0,.077,.081,.082,satin,0,n)
 thigh.cable([[0,-.401,.079],[0,-.223,.099],[0,-.022,.119]],.004,hem,0,8)
 shin.shell([[-.441,.061,.069],[-.378,.07,.074],[-.332,.065,.067],[-.173,.084,.086,-.013],
  [-.1,.081,.082,-.009],[0,.071,.075]],satin,0,n)
 shin.hoop(0,-.1,-.01,.083,.005,hem,0,PI/2,0,n)
 boot.oval(0,-.053,.048,.077,.061,.151,black,0,n)
 boot.oval(0,-.014,-.006,.068,.08,.08,black,0,n)
 boot.oval(0,-.103,.049,.078,.017,.155,lapel,0,n)
 boot.cable([[-.059,-.054,.046],[0,.004,.079],[.059,-.054,.046]],.008,hem,0,n)
 return {top,cuff,palm,digit,thigh,shin,boot}
}
