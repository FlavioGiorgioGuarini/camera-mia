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

// A flattened hand section carries the seams all the way to the knuckles.
// Widths and front/back depths may differ. The phalanges use a rounder
// section and a single closed skin instead of overlapping spheres at joints.
function gloveSkin(n:number,rows:number[][],low:number,high:number,flat=false){
 const pos=[0,low,0],tri:number[]=[]
 const shape=(v:number)=>flat?Math.sign(v)*Math.sqrt(Math.abs(v)):v
 for(const [y,width,back,pad] of rows){
  const start=pos.length/3
  for(let i=0;i<n;i++){
   const a=2*PI*i/n,z=shape(cos(a))
   pos.push(width*shape(sin(a)),y,z*(z>0?pad:back))
   const j=start+i,k=start+(i+1)%n
   if(start===1)tri.push(0,k,j)
   else tri.push(j-n,k-n,j,j,k-n,k)
  }
 }
 const pole=pos.length/3
 pos.push(0,high,0)
 for(let i=0;i<n;i++)tri.push(pole-n+i,pole-n+(i+1)%n,pole)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(tri)
 g.computeVertexNormals()
 return g
}

// The shoulders, wrists, gloves and individual finger segments are shared
// by the two performers. All pivots lie at the proximal end of each bone.
export function limbs(high:boolean){
 const palm=new Plate(),digit=new Plate(),boot=new Plate(),n=high?14:9
 const hem=0x777785
 palm.put(gloveSkin(high?16:12,[
  [-.079,.037,.013,.012],[-.074,.042,.016,.017],[-.053,.046,.024,.021],
  [-.034,.044,.026,.025],[-.021,.04,.026,.026],[-.008,.036,.023,.024]
 ],-.086,.007,true),satin)
 palm.oval(0,-.005,0,.039,.037,.036,black,0,n)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.021
  palm.cable([[x*.64,-.021,-.025],[x,-.053,-.023],[x,-.074,-.015]],.0036,hem,0,5,4)
  palm.oval(x,-.073,-.009,.011,.014,.013,lapel,0,7)
 }
 digit.put(gloveSkin(high?8:7,[
  [-1.17,.54,.49,.59],[-1.02,.826,.76,.884],[-.81,.876,.825,.936],
  [-.45,.88,.891,.899],[-.17,.988,1.05,.94],[.058,.923,.99,.804]
 ],-1.24,.24),0x36394a)
 boot.oval(0,-.053,.048,.077,.061,.151,black,0,n)
 boot.oval(0,-.014,-.006,.068,.08,.08,black,0,n)
 boot.oval(0,-.103,.049,.078,.017,.155,lapel,0,n)
 boot.cable([[-.059,-.054,.046],[0,.004,.079],[.059,-.054,.046]],.008,hem,0,n)
 return {palm,digit,boot}
}
