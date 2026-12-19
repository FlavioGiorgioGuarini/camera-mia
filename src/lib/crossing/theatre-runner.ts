// Distances in metres in the plane of the stalls. Keep the vintage carpet
// flush to avoid new geometry over shoe, paper and chair contact shadows.
export const runner=`
 vec2 clearance=vec2(.964,10.14737)-abs(stall-vec2(0.,1.6));
 float inward=min(clearance.x,clearance.y);
 float trim=abs(inward-.067);
 vec2 footPrint=max(vec2(.0001),fwidth(stall));
 float edge=max(.001,clearance.x<clearance.y?footPrint.x:footPrint.y);
 float weaveWidth=max(footPrint.x,footPrint.y);
 float textile=smoothstep(-edge*.55,edge*.55,inward);
 float goldThread=0.;
 if(inward>-.55*edge){
  // Two rows of lozenges framing a twisted silk braid. Average very
  // fine stitches as they fall below a pixel, even at grazing angles.
  float along=clearance.x<clearance.y?stall.y:stall.x;
  vec2 loom=stall*vec2(104.,116.);
  vec2 n=fract(floor(loom)*vec2(.1073,.1137));
  float seed=fract(dot(n,n.yx+vec2(19.553,17.793)));
  float thread=1.-smoothstep(.003,.012,weaveWidth);
  float pile=thread*(seed-.5)*.24;
  float sheen=cos(17.16*stall.y+2.86*sin(26.8*stall.x))*.018;
  // A low contrast cut velvet repeat. No plank albedo or knots show
  // through the fabric. Separate the motif from the coarser binding.
  float curl=cos(28.56*stall.x)*cos(14.28*stall.y);
  float rib=abs(.31-curl);
  float damask=(1.-smoothstep(.062,.16,rib))*(1.-smoothstep(.018,.1,weaveWidth));
  float dye=.91+sheen+pile+.043*curl+.082*damask;
  float binding=1.-smoothstep(.121-edge,.121+edge,inward);
  vec3 wool=mix(vec3(.185,.008,.019),vec3(.087,.004,.012),binding)*dye;
  if(inward<.15+edge){
   float line=min(abs(trim-.043),abs(trim-.051));
   float bands=1.-smoothstep(.0008,.0027+edge,line);
   bands*=min(1.,.0038/edge);
   float threadWidth=1.-smoothstep(.009,.058,weaveWidth);
   float bead=abs(fract(along/.139)-.5);
   float lattice=abs(trim+bead*.072-.034)*.78;
   float chain=1.-smoothstep(.0012,.003+weaveWidth*.66,lattice);
   float twist=sin(along*244.+inward*367.)*(1.-smoothstep(.003,.014,weaveWidth));
   float centre=1.-smoothstep(.006,.010+edge,trim);
   centre*=min(1.,.016/edge);
   float plait=centre*(.82+.19*twist);
   goldThread=clamp(bands+plait+.6*chain*threadWidth,0.,1.);
   wool+=vec3(.54,.232,.053)*goldThread*(.88+pile+.085*twist);
  }
  diffuseColor.rgb=mix(diffuseColor.rgb,wool,textile);
 }
`

// A reflection of the edge, stretched along the nap as the iris grazes
// the floor. When it contracts it lifts off the floor before it vanishes.
export const thresholdSpill=`
 vec2 q=stall-vec2(0.,9.);
 if(thresholdLight.x>0. && abs(q.x)<2.2 && abs(q.y)<2.5){
  float clock=thresholdLight.y;
  float blur=dot(q,q*vec2(.24,.18));
  float halo=1.-smoothstep(.0,1.,blur);
  float foot=q.y+.026*sin(10.*q.x+clock*1.6);
  float sheen=1./(1.+6.*q.x*q.x+36.*foot*foot);
  float strand=cos(17.*foot+4.8*q.x+clock*1.73);
  vec3 spill=mix(vec3(.035,.65,.95),vec3(1.,.46,.082),
                 .5+.5*sin(clock*.17+1.57+3.46*q.x));
  float contact=smoothstep(.815,.998,thresholdLight.x);
  float filament=contact/(1.+8.*q.x*q.x+390.*foot*foot);
  vec3 pool=spill*halo*(.051+(.32+.06*strand)*sheen+.14*goldThread);
  totalEmissiveRadiance+=thresholdLight.x*(pool+filament*(spill*.76+vec3(.19,.132,.096)));
 }
`
