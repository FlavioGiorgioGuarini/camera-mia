import * as T from 'three'

// The engine and the illuminated scale read the same transmission.
// Cut the pitch on upshifts. Do not synthesise rpm from elapsed time.
const shift=[62,98,137,176,213]
const ratios=[1.89,1.36,1.04,.842,.704,.621]
export function transmission(kph:number){
 let index=0
 while(index<shift.length&&kph>=shift[index])index++
 const pitch=34+kph*ratios[index]
 return {index,pitch,load:T.MathUtils.clamp((pitch-17)/175,0,1)}
}

// Standing light in the fairing. In view space the street spotlight is
// inches away from the hands and would wash them out to solid white.
export function brushed(){
 return new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,
  uniforms:{phase:{value:0},glow:{value:0}},
  vertexShader:`
    varying vec3 pigment,n,p,eye;
    void main(){
      pigment=color;n=normalMatrix*normal;p=position;
      vec4 v=modelViewMatrix*vec4(position,1.);
      eye=-v.xyz;gl_Position=projectionMatrix*v;
    }
  `,
  fragmentShader:`
    uniform float phase,glow;
    varying vec3 pigment,n,p,eye;
    void main(){
     vec3 normal=normalize(n),view=normalize(eye);
     vec3 r=reflect(-view,normal);
     float steel=smoothstep(.15,.55,pigment.r+pigment.g);
     float edge=pow(1.-abs(dot(view,normal)),3.);
     float key=.5+.5*dot(normal,vec3(-.25,.84,.48));
     float strip=pow(max(0.,1.-abs(r.y-.65)),16.);
     float lamp=pow(max(0.,dot(r,normalize(vec3(.4*sin(phase),.62,.75)))),13.);
     float weave=.9+.1*sin(p.x*1344.)*sin(p.y*1344.);
     vec3 paint=pigment*(.24+.84*key)*mix(weave,1.,steel);
     paint+=vec3(.39,.61,1.)*(strip*.21+edge*.18)*(.39+steel);
     paint+=vec3(.006,.035,.063)*(1.-smoothstep(.055,.242,abs(p.x)))*(.25+.75*glow);
     paint+=vec3(1.,.51,.19)*lamp*(.071+.39*steel);
     gl_FragColor=vec4(paint,1.);
     #include <colorspace_fragment>
    }
  `
 })
}

export function cluster(dash:T.Group){
 // All backlight markings and ten numeral glyphs share one immutable atlas.
 const sheet=document.createElement('canvas'),g=sheet.getContext('2d')!
 sheet.width=1024;sheet.height=640
 const radial=g.createLinearGradient(0,0,40,384)
 radial.addColorStop(0,'#1c3744');radial.addColorStop(.7,'#08101e');radial.addColorStop(1,'#0e2031')
 g.fillStyle=radial;g.fillRect(0,0,1024,384)
 g.textAlign='center';g.textBaseline='middle'
 g.strokeStyle='#6997ac';g.lineWidth=4
 g.strokeRect(12,12,1000,360)
 g.fillStyle='#15394b';g.fillRect(43,135,202,195)
 g.fillStyle='#b8f4ff';g.font='600 42px monospace'
 g.fillText('KM/H',872,282);g.fillText('TCS',878,180)
 g.fillStyle='#48ed9c';g.fillRect(753,214,220,7)
 for(let i=0;i<32;i++){
  const x=52+i*29
  g.fillStyle=i>25?'#ff516e':'#bde6f8'
  g.fillRect(x,80,5,i%4===0?28:12)
 }
 g.fillStyle='#ffffff';g.font='italic 900 238px Arial'
 for(let i=0;i<10;i++)g.fillText(String(i),51.2+i*102.4,526,92)
 const atlas=new T.CanvasTexture(sheet)
 atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter
 atlas.colorSpace=T.SRGBColorSpace
 const speed={value:0},gear={value:1},load={value:0}
 const mat=new T.ShaderMaterial({
  uniforms:{atlas:{value:atlas},gear,speed,load},
  vertexShader:`
   varying vec2 v;
   void main(){
    v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 v;
   uniform sampler2D atlas;
   uniform float gear,speed,load;
   float digit(vec2 q,float glyph){
    if(q.x<=0.||q.x>=1.||q.y<=0.||q.y>=1.)return 0.;
    return texture2D(atlas,vec2(.1*(glyph+.02+.96*q.x),.004+.392*q.y)).a;
   }
   void main(){
    vec3 screen=texture2D(atlas,vec2(v.x,.401+.597*v.y)).rgb;
    float x=(v.x-.297)*7.;
    float index=floor(x);
    float number=mod(floor(speed/pow(10.,2.-index)),10.);
    if(index>=0.&&index<3.&&(index==2.||number>0.||speed>=100.)){
     screen=mix(screen,vec3(.92,.97,.99),digit(vec2(fract(x),(v.y-.057)*1.57),number));
    }
    screen=mix(screen,vec3(.093,.95,.43),digit((v-vec2(.084,.106))*vec2(8.15,1.86),gear));
    vec2 p=vec2(v.x-.058-.041*(v.y-.85),v.y-.82);
    if(p.x>0.&&p.x<.90&&p.y>0.&&p.y<.10&&fract(p.x*35.555)<.82){
     vec3 shade=mix(vec3(.049,.83,.39),vec3(1.,.045,.139),step(.72,p.x));
     screen=shade*mix(.093,1.,step(p.x,load*.9));
    }
    screen+=vec3(.018,.021,.029)*(1.-smoothstep(.01,.28,abs(v.x+v.y*.37-.3)));
    gl_FragColor=vec4(screen,1.);
    #include <colorspace_fragment>
   }`
 })
 const lcd=new T.Mesh(new T.PlaneGeometry(.219,.082),mat)
 lcd.name='Quadro · marcia, regime, km/h'
 lcd.position.set(0,-.214,-.539)
 dash.add(lcd)
 return (kph:number)=>{
  const motor=transmission(kph)
  speed.value=Math.round(kph);load.value=motor.load;gear.value=motor.index+1
 }
}
