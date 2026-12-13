import type {Batch} from './cinema-sets'

const {PI,cos,sin}=Math
const pitch=0x130f1d,cast=0x352131,brass=0xe49439,light=0xffd683,ivory=0xfff0cc

// The winder is mounted in the operator's frame. All offsets are measured on
// the right-hand one; winding direction and pin positions mirror together.
export function spool(b:Batch,s:number,angle:number,col:number,trim:number,high:boolean){
 const slab=(kind:number,c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0)=>
  b.put(kind,c,s*x,y,z,w,h,d,0,0,s*a)
 const pin=(c:number,x:number,y:number,z:number,r:number,d:number)=>
  b.put(4,c,s*x,y,z,r,d,r,0,PI/2)
 const rim=(c:number,x:number,y:number,z:number,r:number)=>
  b.put(7,c,s*x,y,z,r,r,.074)
 const rod=(c:number,r:number,x:number,y:number,z:number,X:number,Y:number,Z:number)=>
  b.bar(c,r,s*x,y,z,s*X,Y,Z)

 // Splayed legs, ballast, stepped brass mouldings and a cross brace.
 for(let i=-1;i<=1;i+=2){
  const x=.775+.242*i
  slab(0,pitch,x,.035,-.01,.126,.07,.358)
  slab(1,brass,x,.081,-.01,.107,.022,.315)
  for(let j=-1;j<=1;j+=2){
   const z=j*.12-.018
   rod(cast,.035,x,.086,z,.775+i*.164,.787,z)
   if(high)rod(brass,.009,x,.099,z+.033,.775+i*.164,.769,z+.033)
  }
  rod(trim,.014,x,.169,.085,.775-i*.164,.678,.085)
 }
 slab(0,cast,.775,.162,-.012,.56,.052,.293)
 slab(0,pitch,.775,.753,-.013,.628,.106,.362)
 slab(1,brass,.775,.79,-.014,.65,.028,.366)
 slab(0,col,.775,1.017,-.02,.593,.426,.315)
 slab(0,pitch,.775,1.242,-.017,.634,.045,.346)
 slab(1,light,.775,1.27,-.015,.616,.013,.339)
 slab(0,cast,.775,1.011,.141,.554,.368,.018)
 for(let i=0;i<3;i++){
  slab(1,i===1?trim:brass,.775,.842+.022*i,.154,.465-.04*i,.011,.008)
 }

 // A dial beside the crank follows its eccentric. The small pilot stays lit.
 pin(pitch,.935,1.073,.155,.095,.019)
 rim(light,.935,1.073,.168,.083)
 const needle=1.61+.56*sin(angle*2)
 slab(1,ivory,.935+.03*cos(needle),1.073+.03*sin(needle),.172,.07,.01,.007,needle)
 b.put(3,col,s*.935,1.073,.173,.015,.015,.006)
 if(high)for(let i=-2;i<=2;i++){
  const a=PI*.5+i*.45
  slab(1,light,.935+.067*cos(a),1.073+.067*sin(a),.17,.012,.005,.006,a)
 }
 slab(1,col,.935,.951,.155,.125,.02,.009)

 // Rear fork and gate. The small reel runs twice as fast as the large one.
 // Film runs down the inner tangent of the full reel and back up the empty one.
 rod(trim,.036,.68,1.223,-.109,.623,1.584,-.109)
 rod(trim,.036,.88,1.223,-.109,.949,1.509,-.109)
 function reel(x:number,y:number,r:number,a:number,load:number){
  pin(pitch,x,y,-.021,r,.031)
  pin(brass,x,y,.011,load,.047)
  rim(light,x,y,.051,r*.911)
  rim(trim,x,y,.051,r*.328)
  for(let i=0;i<5;i++){
   const t=a+2*PI*i/5
   slab(1,brass,x+.572*r*cos(t),y+.572*r*sin(t),.048,.692*r,.183*r,.024,t)
   if(high)slab(1,light,x+.6*r*cos(t),y+.6*r*sin(t),.062,.474*r,.041*r,.002,t)
  }
  pin(cast,x,y,.022,r*.207,.237)
  b.put(3,ivory,s*(x+.104*r*cos(a)),y+.104*r*sin(a),.143,.011,.011,.006)
 }
 reel(.623,1.584,.157,-angle,.116)
 reel(.949,1.509,.136,-2*angle,.058)
 // The strip folds over the feed rollers at the top of the case. Its
 // perforations travel in opposite directions and wrap behind the guides.
 for(let i=-1;i<=1;i+=2){
  const x=.815+i*.076
  slab(0,pitch,x,1.423,.014,.032,.279,.042)
  slab(1,col,x+.01*i,1.423,.037,.005,.268,.003)
  const n=high?8:5,step=.224/n
  const phase=i*angle*3/PI
  const offset=phase-Math.floor(phase+1e-8)
  for(let k=0;k<n;k++){
   const y=1.303+step*(k+offset)
   slab(1,ivory,x-.005*i,y,.038,.011,.012,.004)
  }
  pin(cast,x,1.303,.009,.038,.091)
  rim(light,x,1.303,.061,.025)
 }
 slab(0,trim,.815,1.319,-.032,.218,.088,.068)
 slab(1,brass,.815,1.308,.017,.155,.021,.029)

 // Front crank. Its pin and the wrist use the same phase and radius.
 const hx=.64+.144*cos(angle),hy=1.09+.144*sin(angle)
 rim(brass,.64,1.09,.162,.09)
 pin(pitch,.64,1.09,.185,.054,.084)
 pin(light,.64,1.09,.23,.033,.021)
 rod(brass,.022,.64,1.09,.229,hx,hy,.229)
 pin(ivory,hx,hy,.247,.026,.057)
 pin(cast,hx,hy,.312,.034,.104)
 pin(light,hx,hy,.368,.036,.014)
}
