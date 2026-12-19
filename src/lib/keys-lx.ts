import * as T from 'three';
import {lxPads,lxPresets,profiles as instruments} from './profiles.ts';
import {lxFaderRest,lxKnobRest} from './keys-controls.ts';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Millimetres. Project the top photo onto the documented 1276 × 279 mm footprint.
const {widthMM,depthMM,firstNote,keyCount} = instruments.lx;
const X = (u: number) => (u - 750) * widthMM / 1468;
const Z = (v: number) => (v - 573.5) * depthMM / 315;
const PI = Math.PI;
const {faders,buttons:switches,knobs:pots} = lxPresets[0];
const sliderU = [413,441,470,499,528,557,585,614,643];
const potU = [870,904,939,974,887,922,957,991];
const padU = [1057,1101,1144,1187], wheelU = [211,258];
const transportU = [880,901,921,943,964,986];
const value = (n: number) => Math.min(1, Math.max(0, n));

// A single printed layer for the deck and one for the keycaps, in photo coordinates.
function printPanel(c: CanvasRenderingContext2D, buttons: boolean) {
  const ash = '#ced1d7', blue = '#7fbbdc';
  c.scale(2.5, 2.5);
  c.translate(-16, -416);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  function label(x: number, y: number, t: string, w: number, h = 4, ink = ash) {
    c.fillStyle = ink;
    c.font = 'bold ' + h + 'px Arial, sans-serif';
    c.fillText(t, x, y, w);
  }
  function line(a: number, b: number, x: number, y: number, color = ash, width = .6) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke();
  }
  if (buttons) {
    ['Mixer','Inst','Preset'].forEach((s,i) => label(727 + i*23, 482, s, 15, 4.3));
    ['Shift','◀ Track','Track ▶','◀ Patch','Patch ▶'].forEach((s,i) => label(704 + 23*i, 503, s, 16, 4.1));
    ['↻','◀◀','▶▶','■','▶','●'].forEach((s,i) => label(transportU[i], 502, s, 13, 8, i === 5 ? '#ec4d42' : ash));
    label(810, 459, 'Page', 15);
    label(1235, 437, 'Clips', 15);
    label(1235, 457, 'Scenes', 15);
    return;
  }
  c.save();
  c.translate(100, 435);
  c.scale(1.75, 1);
  c.font = '22px Arial, sans-serif';
  c.fillStyle = '#bfc6ce';
  c.fillText('nektar', 0, 0, 61);
  c.restore();
  c.save(); c.translate(1356,437); c.scale(1.7,1);
  label(-22, 0, 'IMPACT   LX', 67, 14); label(36, 0, '88', 19, 15, blue); label(49, 0, '+', 8, 13);
  c.restore();
  line(317,446,317,441); line(317,441,351,441); line(351,441,351,446);
  label(334,437,'Set Split',27);
  [317,351].forEach((x,i) => {
    label(x,446,i ? 'Split' : 'Layer',28,4.2,blue);
    label(x,493,i ? 'Transpose +' : 'Transpose −',28);
  });
  const envelopes = ['Attack','Decay','Sustain','Release'];
  faders.forEach((_,i) => {
    const x = sliderU[i];
    label(x,421,i===8 ? 'Volume' : envelopes[i%4],25,4.2,blue);
    for (let j=0; j<=10; ++j) {
      const v = 435 + j*4.4;
      for (const sign of [-1,1]) line(x+sign*10,v,x+sign*(j%5 ? 13:15),v);
    }
    label(x,491,i===8 ? 'Master' : String(i+1),26);
    if (i<2) label(x,518,i ? 'Bank ▶' : '◀ Bank',23);
  });
  ['Mute','Snapshot','Null','Pad Learn','Setup'].forEach((s,i) => label(704+23*i,516,s,21));
  ['|◀','Set L','Set R','Undo','Click','Mode'].forEach((s,i) => label(transportU[i],515,s,19));
  label(804,433,'Default',18,4,blue); label(804,443,'User',18);
  line(822,433,828,433); line(828,433,828,483); line(828,483,866,483);
  line(828,450,856,450,blue);
  potU.forEach((u,i) => {
    const v = i<4 ? 435 : 467;
    for (let j=0;j<=12;j++) {
      const a = (j-6)*PI/7.2, sin = Math.sin(a), cos = Math.cos(a), r = j%3 ? 13 : 14;
      line(u+11*sin,v-11*cos,u+r*sin,v-r*cos);
    }
    label(u,v+15,['Osc Tune','Osc Level','Osc Mod 1','Osc Mod 2','Cutoff','Resonance','Env Amt','LFO'][i],31,4.1,blue);
  });
  for (let i=0;i<4;i++) label(padU[i],519,'Pad Map '+(i+1),33,4.5);
  ['Ctrl Assign','Data 1','MIDI Ch Assign','Data 2','Assign Options','Drawbar','Save','Load',
    'Global MIDI Ch','Velocity Curve','Pad Vel Curve','Panic','Program','Bank LSB','Bank MSB','Memory Dump',
    'Low Pwr Mode','MIDI Out','−','+'].forEach((s,i) => label(303 + i*18,539+i%2*4.5,s,30,3.8));
  for (let i=0;i<=10;i++) label(968+i*26.6,543,i===10?'Enter':String(i),23);
}

function keyProfile(black: boolean, left: number, right: number) {
  if (black) {
    const g = new RoundedBoxGeometry(13.7,25,91,1,.75).translate(0,12.5,45.5);
    const p = g.getAttribute('position'), normals = g.getAttribute('normal');
    const n = new T.Vector3(), taper = .1/25, slope = 8.5/(91*25);
    for (let i=0;i<p.count;i++) {
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const sx=1-y*taper, sz=1-y*slope;
      p.setXYZ(i,x*sx,y,z*sz);
      // Transform the original rounded normals by the inverse transpose
      // of the taper. Recomputing per-triangle normals facets the shoulder.
      n.fromBufferAttribute(normals,i);
      n.x/=sx; n.z/=sz;
      n.y+=x*taper*n.x+z*slope*n.z;
      n.normalize();
      normals.setXYZ(i,n.x,n.y,n.z);
    }
    return g;
  }
  const h = (1205/52-1.6)/2;
  const path = new T.Shape();
  path.moveTo(-h+left,0); path.lineTo(h-right,0);
  if (right) { path.lineTo(h-right,-93); path.lineTo(h,-93); }
  path.lineTo(h,-141); path.lineTo(-h,-141);
  if (left) { path.lineTo(-h,-93); path.lineTo(-h+left,-93); }
  path.closePath();
  return new T.ExtrudeGeometry(path,{depth:21,bevelSegments:2,bevelSize:.4,bevelThickness:.4}).rotateX(-PI/2);
}

// Shallow saddle and rolled ends seen in the oblique product view. The
// nine moving caps share the section and their index marks follow its low point.
function sliderCap(){
  const section=new T.Shape();
  section.moveTo(-4.25,-3.15);
  section.lineTo(-5.1,2.7);
  section.quadraticCurveTo(-5.1,3.83,-4,3.8);
  section.quadraticCurveTo(0,1.8,4,3.8);
  section.quadraticCurveTo(5.1,3.83,5.1,2.7);
  section.lineTo(4.25,-3.15);
  section.closePath();
  return new T.ExtrudeGeometry(section,{depth:14.8,curveSegments:4,
    bevelSegments:1,bevelSize:.4,bevelThickness:.4}).translate(0,0,-7.4).rotateY(PI/2);
}

export function buildLX(restored?:ReadonlyMap<number,number>) {
  const root = new T.Group();
  root.name = 'Nektar Impact LX88+';
  const unit = new T.Group();
  unit.scale.setScalar(.001);
  root.add(unit);
  const model = new T.Group();
  unit.add(model);
  const part = (id: string, owner = model) => {
    const g = new T.Group();
    g.name = id;
    g.userData.part = id;
    owner.add(g);
    return g;
  };
  const frame = part('frame'), shell = part('shell'), keys = part('keys'), ports = part('ports');
  const controls = part('controls'), wheels = part('wheels'), pads = part('pads'), bag = part('case',unit);
  const paint = (color:number, roughness=.5, metalness=.05) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const polymer = paint(0x333438,.44), lower = paint(0x212327,.49);
  const ivory = paint(0xecebef,.27), ebony = paint(0x121317,.26), rubber = paint(0x19191c,.68);
  const dark = paint(0x060609,.79), nickel = paint(0xa6a5a4,.27,.68), mark = paint(0xe0e1e3,.37);
  const glow = (color:number) => new T.MeshBasicMaterial({color,toneMapped:false});
  const green = glow(0x36fa65), red = glow(0xee2726), amber = glow(0xffcd6c);
  // User Guide p. 13. With note assignments the idle LEDs identify the map.
  const mapLights = [green,glow(0xff8024),glow(0xffea38),red];
  const strikeLight = glow(0xff9a93);
  let mapLight = mapLights[0];
  const geoCache = new Map<string,T.BufferGeometry>();
  function rounded(w:number,h:number,d:number,r=0) {
    const id = [w,h,d,r].join('/');
    if (!geoCache.has(id)) geoCache.set(id,r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d));
    return geoCache.get(id)!;
  }
  function cylinder(r:number,h:number,top=r) {
    const id = [r,h,top].join('/');
    if (!geoCache.has(id)) geoCache.set(id,new T.CylinderGeometry(top,r,h,32));
    return geoCache.get(id)!;
  }
  function place(parent:T.Object3D,geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number) {
    const m = new T.Mesh(geo,mat);
    m.position.set(x,y,z);
    parent.add(m);
    return m;
  }
  // Aggregate repeated fixed details by parent, geometry and material.
  const batches = new Map<string,{parent:T.Object3D,geo:T.BufferGeometry,mat:T.Material,poses:T.Matrix4[]}>();
  function stamp(parent:T.Object3D,geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number,rx=0,ry=0) {
    const id = [parent.id,geo.id,mat.uuid].join('/');
    if (!batches.has(id)) batches.set(id,{parent,geo,mat,poses:[]});
    batches.get(id)!.poses.push(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0)).setPosition(x,y,z));
  }
  const base = place(frame,rounded(1270,24,272,4),lower,0,15,0);
  base.receiveShadow = true;
  for (const x of [-572,0,572]) for (const z of [-96,96]) stamp(frame,cylinder(13,4),rubber,x,2,z);
  // Leave the full key travel unobstructed. Only the rear lip rises to
  // meet the key pivots. The lowest moving edge reaches y=27.8 mm.
  place(frame,rounded(1216,1.3,153,.55),dark,0,26.7,53);
  place(frame,rounded(1216,10,5,.55),dark,0,32,-21);
  place(frame,rounded(1214,14,10,1.3),polymer,0,33,134);
  const U = new T.Shape();
  U.moveTo(-636.5,-138); U.lineTo(-606,-138); U.lineTo(-606,21);
  U.lineTo(606,21); U.lineTo(606,-138); U.lineTo(636.5,-138); U.lineTo(636.5,138);
  U.lineTo(-467,138); U.lineTo(-467,131.4); U.lineTo(-599,131.4); U.lineTo(-599,138);
  U.lineTo(-636.5,138); U.closePath();
  for (const u of wheelU) {
    const x=X(u), z=-Z(472), hole = new T.Path();
    hole.moveTo(x-9,z-25); hole.lineTo(x-9,z+25); hole.lineTo(x+9,z+25); hole.lineTo(x+9,z-25); hole.closePath();
    U.holes.push(hole);
  }
  const top = new T.ExtrudeGeometry(U,{depth:36,bevelSize:1.5,bevelThickness:1.5,bevelSegments:3}).rotateX(-PI/2);
  place(shell,top,polymer,0,28.5,0).receiveShadow = true;

  if (typeof document !== 'undefined') {
    for (const buttons of [false,true]) {
      const canvas = document.createElement('canvas');
      canvas.width = 3670; canvas.height = 335;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      printPanel(ctx,buttons);
      const tex = new T.CanvasTexture(canvas);
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 4;
      const ink = new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false});
      const legend = place(buttons ? controls:shell,new T.PlaneGeometry(1276,Z(550)-Z(416)),ink,0,buttons?69.6:66.12,Z(483));
      legend.rotation.x = -PI/2;
      legend.raycast = () => {};
    }
  }

  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 528; canvas.height = 76;
    const c = canvas.getContext('2d');
    if (c) {
      c.scale(1.7,1);
      c.fillStyle='#bdc9d9';
      c.font='60px Arial, sans-serif';
      c.textBaseline='middle';
      c.fillText('nektar',2,37,300);
      const tex = new T.CanvasTexture(canvas);
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 4;
      const back = place(shell,new T.PlaneGeometry(94,16),
        new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}),544,45,-139.5);
      back.rotation.y=PI;
      back.material.polygonOffset=true;
      back.material.polygonOffsetFactor=-1;
      back.material.polygonOffsetUnits=-1;
      back.raycast = ()=>{};
    }
  }

  // Group by notch shape. Every key pivots from its rear edge, including the raised accidentals.
  // The G♯ lies on the gap. C♯/D♯ and F♯/A♯ are offset by different
  // amounts in the top photograph. Use the same centres for the notches.
  const offsets:Record<number,number> = {1:-2.2,3:2.2,6:-3.35,8:0,10:3.35};
  type Key = {note:number,x:number,press:number};
  const profiles = new Map<string,{black:boolean,geo:T.BufferGeometry,rows:Key[]}>();
  let whiteIndex = 0;
  for (let n=firstNote;n<firstNote+keyCount;++n) {
    const black = n%12 in offsets;
    const left = !black && n>21 && (n-1)%12 in offsets ? 7.7+offsets[(n-1)%12] : 0;
    const right = !black && n<108 && (n+1)%12 in offsets ? 7.7-offsets[(n+1)%12] : 0;
    const id = black?'black':left+'/'+right;
    if (!profiles.has(id)) profiles.set(id,{black,geo:keyProfile(black,left,right),rows:[]});
    const x = -602.5+(whiteIndex+(black?0:.5))*1205/52 + (black ? offsets[n%12]:0);
    profiles.get(id)!.rows.push({note:n,x,press:0});
    if (!black) whiteIndex++;
  }
  const matrix = new T.Matrix4();
  const keyGroups = Array.from(profiles.values(),({black,geo,rows}) => {
    const mesh = new T.InstancedMesh(geo,black?ebony:ivory,rows.length);
    mesh.userData.notes = rows.map(k=>k.note);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const pivot = black ? 47:37.5;
    rows.forEach(({x},i) => mesh.setMatrixAt(i,matrix.makeTranslation(x,pivot,-19)));
    mesh.receiveShadow = mesh.castShadow = true;
    mesh.computeBoundingSphere();
    mesh.boundingSphere!.radius += 10;
    keys.add(mesh);
    return {mesh,rows,black,pivot};
  });

  // CC 128 is a local view convention for the pitch wheel, centred at .5.
  type Control = {id:number,initial:number,current:number,received:boolean,draw:(v:number,received:boolean)=>void};
  const driven:Control[] = [];
  function bind(node:T.Object3D,id:number,kind:string,initial:number,draw:Control['draw']) {
    Object.assign(node.userData,id===128 ? {bend:true,kind}:{cc:id,kind});
    // Rehydrate the physical pose without treating a held CC as new input.
    const current=value(restored?.get(id)??initial), received=restored?.has(id)??false;
    draw(current,received);
    driven.push({id,initial,current,received,draw});
  }
  // Keep the crest at the same height while clearing the 47 mm slot
  // throughout rotation and removal. Follow the thumb recess with each rib.
  const wheel = new T.Shape();
  const radius = (a:number)=>22-4.8*Math.exp(-a*a/.067);
  for (let k=0;k<96;++k) {
    const t = k*PI/48, r = radius(Math.min(t,2*PI-t));
    const a = Math.sin(t)*r, b = Math.cos(t)*r;
    if (k===0) wheel.moveTo(a,b); else wheel.lineTo(a,b);
  }
  wheel.closePath();
  const rotor = new T.ExtrudeGeometry(wheel,{depth:12.8,bevelSize:.72,bevelThickness:.7,bevelSegments:2})
    .translate(0,0,-6.4).rotateY(-PI/2);
  const rib = new T.CylinderGeometry(.425,.425,11,8).rotateZ(PI/2).scale(1,.84,1);
  for (const [i,u] of wheelU.entries()) {
    const x = X(u), z = Z(472);
    stamp(wheels,rounded(14.55,1.8,46,.7),dark,x,29.2,z);
    const m = place(wheels,rotor,rubber,x,55,z);
    for (let j=-6;j<=6;j++) {
      if (Math.abs(j)<3) continue;
      const a = j*.106, r = radius(a)+.81;
      stamp(m,rib,lower,0,Math.cos(a)*r,Math.sin(a)*r,a);
    }
    bind(m,i ? 1:128,'wheel',i ? 0:.5,v=>{m.rotation.x=(.5-v)*.87;});
  }
  const zoneButtons=[317,351].map((u,i)=>{
    stamp(controls,cylinder(7.6,1),red,X(u),66.6,Z(459));
    const face=paint(0x561116,.33);
    const button=place(controls,cylinder(6.6,3,6.1),face,X(u),67.65,Z(459));
    button.userData.kind=i?'split':'layer';
    stamp(controls,cylinder(7.6,3,7),rubber,X(u),67.5,Z(481));
    return {button,face};
  });
  const lamp = [red,green,red,amber,green,green,red,amber,green];
  // Small trim shares draw calls. The actual controls remain individually pickable.
  const stripe = new T.InstancedMesh(rounded(13,.8,1,.28),polymer,faders.length);
  const stripes = new T.InstancedMesh(rounded(1.15,.28,6),mark,pots.length);
  const ends = new T.InstancedMesh(rounded(1,7,.4),mark,pots.length);
  for (const mesh of [stripe,stripes,ends]) {
    mesh.frustumCulled=false;
    mesh.raycast=()=>{};
    controls.add(mesh);
  }
  const cap=sliderCap();
  faders.forEach((id,i)=>{
    const x=X(sliderU[i]);
    stamp(controls,rounded(16,.85,51, .42),lower,x,66.43,Z(457));
    stamp(controls,rounded(3,1,44,.45),dark,x,66.7,Z(457));
    const grip=place(controls,cap,rubber,x,70.7,Z(457));
    bind(grip,id,'slider',lxFaderRest[i],v=>{
      grip.position.z=Z(479-44*v);
      stripe.setMatrixAt(i,matrix.makeTranslation(x,73.94,grip.position.z));
      stripe.instanceMatrix.needsUpdate=true;
    });
    const ring = place(controls,cylinder(7.65,1.25),lamp[i],x,66.77,Z(503));
    const sw = place(controls,cylinder(6.55,3.25,5.86),rubber,x,68,Z(503));
    bind(sw,switches[i],'toggle',0,(v,received)=>{
      sw.position.y=68.15-v*1.1;
      // Photo state until the first CC. User Guide p. 18 specifies
      // off at 0, green at 1–126 and red at 127.
      const code=Math.round(v*127);
      ring.material = !received ? lamp[i]:code===0 ? dark:code===127 ? red:green;
    });
    ring.userData = {...sw.userData};
  });
  potU.forEach((u,i)=>{
    const x=X(u), z=Z(i<4 ? 435:467);
    stamp(controls,cylinder(8.7,1.5),dark,x,66.85,z);
    const knob=place(controls,cylinder(7.8,20.4,7.05),rubber,x,77.7,z);
    bind(knob,pots[i],'knob',lxKnobRest,v=>{
      const a = knob.rotation.y = (.5-v)*5.1;
      stripes.setMatrixAt(i,matrix.makeRotationY(a).setPosition(x-3.56*Math.sin(a),87.86,z-3.56*Math.cos(a)));
      ends.setMatrixAt(i,matrix.makeRotationY(a).setPosition(x-7.2*Math.sin(a),84.48,z-7.2*Math.cos(a)));
      stripes.instanceMatrix.needsUpdate = ends.instanceMatrix.needsUpdate = true;
    });
  });
  function button(u:number,v:number) {
    stamp(controls,rounded(17,3.5,12,1),ebony,X(u),67.75,Z(v));
  }
  for (let i=0;i<3;i++) button(727+23*i,482);
  for (let i=0;i<5;i++) button(704+23*i,503);
  for (const u of transportU) button(u,502);
  button(810,459); button(1235,437); button(1235,457);
  stamp(controls,cylinder(1.15,.9),green,X(817),66.5,Z(433));
  stamp(controls,cylinder(1.15,.9),ebony,X(817),66.5,Z(443));
  const padNodes = Array.from({length:8},(_,i)=>{
    const x=X(padU[i%4]), z=Z(i<4 ? 494:451);
    const rim = place(pads,rounded(33.5,3.4,33.5,1.5),green,x,67.8,z);
    const pad = place(pads,rounded(29.35,4.7,29.35,2.1),rubber,x,69.8,z);
    pad.userData = {midi:lxPads[0][i],pad:i+1};
    rim.userData = {...pad.userData};
    return {pad,rim};
  });

  // Smoked lens and a three-digit LED display. Update its segments only on input.
  place(controls,rounded(63,2,36,1),ebony,0,67,Z(445));
  place(controls,rounded(59,.55,32,.25),paint(0x190f16,.14),0,68.25,Z(445));
  const led = new T.InstancedMesh(rounded(8.2,.3,1.7,.14),glow(0xffffff),21);
  const ledOn = new T.Color(0xff1741), ledOff = new T.Color(0x37121b);
  const numerals = [63,6,91,79,102,109,125,7,127,111];
  for (let d=0;d<3;d++) {
    const segments = [[0,-9],[4.8,-4.5],[4.8,4.5],[0,9],[-4.8,4.5],[-4.8,-4.5],[0,0]];
    segments.forEach(([x,z],k)=>{
      led.setMatrixAt(7*d+k,matrix.makeRotationY(x?PI/2:0).setPosition((d-1)*15+x,68.8,Z(445)+z));
    });
  }
  controls.add(led);
  let readout = -2, until = 0;
  function show(n:number) {
    if (readout === n) return;
    readout=n;
    const digits = n<0?'---':String(n).padStart(3);
    for (let d=0;d<3;d++) {
      const a = digits[d];
      const bits = a==='-'?64:a===' '?0:numerals[Number(a)];
      for (let k=0;k<7;k++) led.setColorAt(d*7+k,(bits & (1<<k)) ? ledOn:ledOff);
    }
    led.instanceColor!.needsUpdate=true;
  }
  show(-1);

  // Visible rear connectors only. The exploded view does not reconstruct undocumented PCBs.
  place(ports,rounded(124,29,1.3,.57),lower,-533,44,-139.65);
  place(ports,rounded(15,18,4,1),dark,-580,44,-141);
  place(ports,rounded(11,14,4,1),rubber,-580,44,-143).rotation.x=.17;
  const jack = (x:number,r:number) => {
    stamp(ports,cylinder(r,3),nickel,x,44,-141,-PI/2);
    stamp(ports,cylinder(r-.85,3.3),dark,x,44,-141,-PI/2);
  };
  jack(-559,5.3);
  stamp(ports,cylinder(.9,3.7),nickel,-559,44,-141,-PI/2);
  place(ports,rounded(13,11.3,3,.6),nickel,-536,44,-141);
  place(ports,rounded(11.9,10,3.3,.4),dark,-536,44,-141);
  place(ports,rounded(7,4.8,3.4,.4),ivory,-536,44,-141);
  jack(-511,8.5);
  for (let i=-2;i<=2;i++) {
    const a=PI*i/4;
    stamp(ports,cylinder(.9,.6),lower,-511+Math.sin(a)*4.5,44+Math.cos(a)*4.5,-142.82,-PI/2);
  }
  jack(-487,6.25);
  // The slot beside the rear wordmark belongs to the shell, not the
  // connector bank at the opposite end of the instrument.
  const slot = paint(0x050506,.77);
  slot.polygonOffset=true;slot.polygonOffsetUnits=-1;slot.polygonOffsetFactor=-1;
  place(shell,new T.PlaneGeometry(7.6,2.6),slot,605,42.5,-139.5).rotation.y=PI;

  // Illustrative unbranded sleeve. Only perimeter padding surrounds the
  // keyboard. The lid clears the top of the knobs, even before the last frame.
  const fabric = paint(0x21242a,.91,0), edge = paint(0x31343b,.78,0);
  const yarn = new Uint8Array(64*64*4);
  let seed = 59;
  for(let i=0;i<yarn.length;i+=4){
    seed=Math.imul(seed,1664525)+1013904223|0;
    const thread = ((i>>3)^(i>>9))&1;
    yarn[i]=yarn[i+1]=yarn[i+2]=255-(seed>>>26)-thread*45;
    yarn[i+3]=255;
  }
  const weave = new T.DataTexture(yarn,64,64);
  weave.wrapS=weave.wrapT=T.RepeatWrapping;
  weave.repeat.set(28,7);
  weave.generateMipmaps=true;
  weave.minFilter=T.LinearMipmapLinearFilter;
  weave.magFilter=T.LinearFilter;
  weave.needsUpdate=true;
  fabric.map=weave;
  const lid = new T.Group();
  lid.name='Cover';
  bag.add(lid);
  lid.position.set(0,55,-159.5);
  function wall(height:number,thickness:number,offset:number) {
    const outline=(path:T.Path,inset:number)=>{
      const x=659-inset,z=158.5-inset,r=19-inset;
      path.moveTo(-x+r,-z);
      path.absarc(x-r,-z+r,r,-PI/2,0,false);
      path.absarc(x-r,z-r,r,0,PI/2,false);
      path.absarc(-x+r,z-r,r,PI/2,PI,false);
      path.absarc(-x+r,-z+r,r,PI,1.5*PI,false);
      path.closePath();
    };
    const contour=new T.Shape(),inside=new T.Path();
    outline(contour,offset);outline(inside,offset+thickness);
    contour.holes.push(inside);
    const geo=new T.ExtrudeGeometry(contour,{depth:height,curveSegments:3,
      bevelSize:.9,bevelThickness:.9,bevelSegments:2}).rotateX(-PI/2);
    const {position:p,uv}=geo.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+p.getZ(i))/1320,p.getY(i)/319);
    return geo;
  }
  const cushion=(height:number)=>new RoundedBoxGeometry(1320,40,319,2,19).scale(1,height/40,1);
  place(bag,cushion(13),fabric,0,-6.5,0);
  place(bag,wall(59.3,11,0),fabric,0,-5.5,0);
  place(lid,cushion(16),fabric,0,45,159.5);
  place(lid,wall(42.8,11,0),fabric,0,1.1,159.5);
  const piping=wall(2,2,-1.7);
  place(bag,piping,dark,0,51.7,0);
  place(lid,piping,edge,0,1.3,159.5);
  for (const x of [-94,94]) {
    stamp(bag,rounded(32,43,6,2.4),edge,x,26,158);
    stamp(lid,rounded(32,34,6,2.4),edge,x,23,317.5);
  }
  for(const sign of [-1,1]){
    const x=-171+sign*7;
    stamp(lid,rounded(11,7,5,1.4),nickel,x,2,320);
    stamp(lid,rounded(5,16,2,.95),lower,x+sign*2,11,322);
  }
  const strap = new T.CatmullRomCurve3([[-94,0],[-81,38],[-55,47],[55,47],[81,38],[94,0]].map(([x,z])=>new T.Vector3(x,0,z)));
  const handle = new T.TubeGeometry(strap,28,8.5,8,false);
  place(bag,handle,edge,0,29,157);
  place(lid,handle,edge,0,24,316.5);
  for (const {parent,geo,mat,poses} of batches.values()) {
    const mesh = new T.InstancedMesh(geo,mat,poses.length);
    poses.forEach((m,i)=>mesh.setMatrixAt(i,m));
    parent.add(mesh);
  }
  batches.clear();

  function tick(dt:number, active:ReadonlyMap<number,number>, explode:number, cover:number, cc:ReadonlyMap<number,number>, now=performance.now()) {
    // The stage animates both controls concurrently. Finish reassembly
    // first so that neither the case nor its hinge sweeps through the keys.
    const c = value(cover-explode), e = value(explode-cover);
    model.visible = c<1;
    bag.visible = c>0;
    bag.position.y = -448*(1-T.MathUtils.smoothstep(c,0,.33));
    lid.rotation.x = -(1-T.MathUtils.smoothstep(c,.33,1))*1.56;
    shell.position.set(0,90*e,-55*e);
    ports.position.set(0,75*e,6.6-165*e);
    // Clear the front rail even with a fully depressed key. The same
    // path is safe in reverse and while switching from play to inspection.
    keys.position.set(0,55*e,95*T.MathUtils.smoothstep(e,.12,1));
    controls.position.set(0,172*e,-55*e);
    wheels.position.set(0,172*e,-55*e);
    pads.position.set(0,172*e,-55*e);
    for(let i=0;i<zoneButtons.length;i++){
      const {button,face}=zoneButtons[i];
      const on=(cc.get(129+i)??0)>.5;
      button.position.y=67.65-(on?.8:0);
      face.emissive.setHex(on?0xe01320:0x000000);
    }
    const press = 1-Math.exp(-dt*72), release = 1-Math.exp(-dt*34);
    for (const {mesh,rows,black,pivot} of keyGroups) {
      let dirty=false;
      for (let i=0;i<rows.length;i++) {
        const k=rows[i], velocity=value(active.get(k.note)??0);
        const target = velocity>0 ? .62+.38*velocity:0;
        if (k.press===target) continue;
        k.press += (target-k.press)*(target>k.press?press:release);
        if (Math.abs(k.press-target)<.001) k.press=target;
        mesh.setMatrixAt(i,matrix.makeRotationX((black ? .079 : .066)*k.press).setPosition(k.x,pivot,-19));
        dirty=true;
      }
      if (dirty) mesh.instanceMatrix.needsUpdate=true;
    }
    for (const {pad,rim} of padNodes) {
      const velocity = value(active.get(-pad.userData.pad)??0);
      pad.position.y = 69.8-velocity*1.65;
      rim.material = velocity ? (mapLight===red ? strikeLight:red):mapLight;
    }
    for (const ctrl of driven) {
      const v=value(cc.get(ctrl.id)??ctrl.initial);
      const received=cc.has(ctrl.id);
      if (ctrl.current===v&&ctrl.received===received) continue;
      ctrl.current=v;ctrl.received=received;
      ctrl.draw(v,received);
      if(received){show(Math.round(v*127));until=now+1300;}
    }
    if (now>=until){show(-1);until=0;}
    return until;
  }
  bag.visible=false;
  bag.position.y=-448;
  ports.position.z=6.6;
  function dispose() {
    const geometry = new Set<T.BufferGeometry>(), materials = new Set<T.Material>([...mapLights,amber,strikeLight]);
    root.traverse(node=>{
      if (!(node instanceof T.Mesh)) return;
      if (node instanceof T.InstancedMesh) node.dispose();
      geometry.add(node.geometry);
      materials.add(node.material);
    });
    for (const g of geometry) g.dispose();
    for (const m of materials) {
      if (m instanceof T.MeshBasicMaterial || m instanceof T.MeshStandardMaterial) m.map?.dispose();
      m.dispose();
    }
    root.clear();
  }
  function padMap(index:number,announce=true) {
    const notes=lxPads[index]
    if (!notes) return
    mapLight=mapLights[index]
    for (const [i,{pad,rim}] of padNodes.entries()) {
      pad.userData.midi=rim.userData.midi=notes[i]
      rim.material=mapLight
    }
    if(announce){show(index+1);until=performance.now()+1300;}
  }
  return {root,tick,dispose,padMap};
}
