// Shimmer, 94 physical positions. Backspace and space use wide stabilisers.
// Centres are in the shelf's local axes, +Z towards the player.
export const unit=.01905
const keys:{code:string,legend:string,x:number,z:number,w:number,d:number,row:number}[]=[]
function row(r:number,offset:number,codes:string){
 let left=offset
 for(const raw of codes.split(' ')){
  const [code,label,w='1',d='1']=raw.split(':')
  keys.push({code,legend:label||code,x:(left+Number(w)/2-9.625)*unit,
   z:(r+Number(d)/2-3)*unit+(r===0?-.003:.001),w:Number(w),d:Number(d),row:r})
  left+=Number(w)
 }
}
const alpha=(text:string)=>[...text].map(c=>'Key'+c).join(' ')
row(0,0,'Escape:Esc')
for(let i=0;i<3;i++)row(0,2+4.5*i,Array.from({length:4},(_,j)=>'F'+(4*i+j+1)).join(' '))
row(1,0,'Backquote '+[...'1234567890'].map(n=>'Digit'+n).join(' ')+' Minus Equal Backspace:Backspace:2')
row(2,0,'Tab:Tab:1.5 '+alpha('QWERTYUIOP')+' BracketLeft BracketRight Backslash::1.5')
row(3,0,'CapsLock:Caps:1.75 '+alpha('ASDFGHJKL')+' Semicolon Quote Enter:Enter:2.25')
row(4,0,'ShiftLeft:Shift:2.25 '+alpha('ZXCVBNM')+' Comma Period Slash ShiftRight:Shift:1.75 ArrowUp:↑')
row(5,0,'ControlLeft:Ctrl:1.25 MetaLeft:◆:1.25 AltLeft:Alt:1.25 Space:␣:6.25 AltRight:AltGr Fn:Fn ControlRight:Ctrl ArrowLeft:← ArrowDown:↓ ArrowRight:→')
row(1,15.25,'NumLock:Num NumpadDivide:/ NumpadMultiply:× NumpadSubtract:−')
row(2,15.25,'Numpad7:7 Numpad8:8 Numpad9:9 NumpadAdd:+:1:2')
row(3,15.25,'Numpad4:4 Numpad5:5 Numpad6:6')
row(4,15.25,'Numpad1:1 Numpad2:2 Numpad3:3 NumpadEnter:↵:1:2')
row(5,16.25,'Numpad0:0 NumpadDecimal:.')
export const switches:ReadonlyArray<typeof keys[number]>=keys
export const noteCodes=[...'ASDFGHJK'].map(c=>'Key'+c)
export const indexOfKey=(code:string)=>keys.findIndex(k=>k.code===code)
export const knobX=.171,knobZ=-.05

// Four printing rows. Polish programmers and Swahili share US base legends.
// German is an optional QWERTZ overlay, independent of the interface locale.
const tables:Record<string,string[]>={
 'en': ["`1234567890-=qwertyuiop[]\\asdfghjkl;'zxcvbnm,./","~!@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:\"ZXCVBNM<>?"],
 'it': ["\\1234567890'ìqwertyuiopè+ùasdfghjklòàzxcvbnm,.-","|!\"£$%&/()=?^QWERTYUIOPé*§ASDFGHJKLç°ZXCVBNM;:_"],
 'es': ["º1234567890'¡qwertyuiop`+çasdfghjklñ´zxcvbnm,.-","ª!\"·$%&/()=?¿QWERTYUIOP^*ÇASDFGHJKLÑ¨ZXCVBNM;:_"],
 'fr': ["²&é\"'(-è_çà)=azertyuiop^$*qsdfghjklmùwxcvbn,;:!","³1234567890°+AZERTYUIOP¨£µQSDFGHJKLM%WXCVBN?./§"],
 'pt-BR': ["'1234567890-=qwertyuiop´[]asdfghjklç~zxcvbnm,.;","\"!@#$%¨&*()_+QWERTYUIOP`{}ASDFGHJKLÇ^ZXCVBNM<>:"],
 'uk': ["ʼ1234567890-=йцукенгшщзхїґфівапролджєячсмитьбю.","₴!\"№;%:?*()_+ЙЦУКЕНГШЩЗХЇҐФІВАПРОЛДЖЄЯЧСМИТЬБЮ,"],
 'ru': ["ё1234567890-=йцукенгшщзхъ\\фывапролджэячсмитьбю.","Ё!\"№;%:?*()_+ЙЦУКЕНГШЩЗХЪ/ФЫВАПРОЛДЖЭЯЧСМИТЬБЮ,"],
 'ar': ["ذ١٢٣٤٥٦٧٨٩٠-=ضصثقفغعهخحجد\\شسيبلاتنمكطئءؤر§ىةوزظ","ّ!@#$%٪&*)(_+ًٌَُٕإ‘÷×؛<>|ٍِ][أـ،/\":َ~ْ}{آ’ـ,.؟"],
 'he': [";1234567890-=/'קראטוןםפ][\\שדגכעיחלךף,זסבהנמצתץ.","~!@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:\"ZXCVBNM<>?"],
 'ja': ["ろぬふあうえおやゆよわほへたていすかんなにらせ゛゜むちとしはきくまのりれけつさそひこみもねるめ","ーぬふぁぅぇぉゃゅょをほへたてぃすかんなにらせ「」むちとしはきくまのりれけっさそひこみも、。・"],
 'ko': ["`1234567890-=ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ[]\\ㅁㄴㅇㄹㅎㅗㅓㅏㅣ;'ㅋㅌㅊㅍㅠㅜㅡ,./","~!@#$%^&*()_+ㅃㅉㄸㄲㅆㅛㅕㅑㅒㅖ{}|ㅁㄴㅇㄹㅎㅗㅓㅏㅣ:\"ㅋㅌㅊㅍㅠㅜㅡ<>?"],
 'zh-Hans': ["·1234567890-=qwertyuiop【】、asdfghjkl；‘zxcvbnm，。/","～！@＃￥％…＆*（）—＋QWERTYUIOP{}|ASDFGHJKL：“ZXCVBNM《》？"],
 'de': ["^1234567890ß´qwertzuiopü+#asdfghjklöäyxcvbnm,.-","°!\"§$%&/()=?`QWERTZUIOPÜ*'ASDFGHJKLÖÄYXCVBNM;:_"],
}
const third:Record<string,Record<string,string>>={
 it:{KeyE:'€',BracketLeft:'[',BracketRight:']',Semicolon:'@',Quote:'#',Comma:'<',Period:'>',Backslash:'\\'},
 fr:{KeyE:'€',Digit2:'~',Digit3:'#',Digit4:'{',Digit5:'[',Digit6:'|',Digit7:'`',Digit8:'\\',Digit9:'^',Digit0:'@',Minus:']',Equal:'}'},
 es:{KeyE:'€',Digit1:'|',Digit2:'@',Digit3:'#',Digit4:'~',BracketLeft:'[',BracketRight:']',Quote:'{',Backslash:'}'},
 pl:{KeyA:'ą',KeyC:'ć',KeyE:'ę',KeyL:'ł',KeyN:'ń',KeyO:'ó',KeyS:'ś',KeyX:'ź',KeyZ:'ż'},
 'pt-BR':{KeyQ:'/',KeyW:'?',KeyE:'°',KeyC:'₢',KeyZ:'\\'},
 de:{KeyQ:'@',KeyE:'€',Digit7:'{',Digit8:'[',Digit9:']',Digit0:'}',Minus:'\\',KeyM:'µ'},
}
export function keyMap(lang:string){
 const [plain,upper]=tables[lang]??tables.en
 let i=0
 return switches.map(k=>{
  const printable=/^(Digit|Key|Backquote|Minus|Equal|Bracket|Backslash|Semicolon|Quote|Comma|Period|Slash)/.test(k.code)
  let base=printable?plain[i]:k.legend
  const shift=printable?upper[i++]:k.legend,alt=third[lang]?.[k.code]||''
  if(lang==='ar'&&base==='§')base='لا'
  if(k.code==='NumpadDecimal'&&['it','fr','pt-BR','es','de','ru','uk','pl'].includes(lang))base=','
  return {base,shift,alt,printable}
 })
}
export type Mapping=ReturnType<typeof keyMap>
export function glyph(k:Mapping[number],shift:boolean,caps:boolean,alt:boolean){
 if(alt&&k.alt)return shift!==caps?k.alt.toUpperCase():k.alt
 if(caps&&k.base.toUpperCase()===k.shift&&k.base!==k.shift)shift=!shift
 return shift?k.shift:k.base
}
export function caption(lang:string){
 return ({fr:'AZERTY',de:'QWERTZ',ru:'ЙЦУКЕН',uk:'ЙЦУКЕН',ar:'ض ص ث',he:'עברית',ja:'かな',ko:'두벌식','zh-Hans':'拼音'} as Record<string,string>)[lang]||'QWERTY'
}
export function nativeCode(code:string){
 const aliases:Record<string,string>={MetaRight:'MetaLeft',IntlBackslash:'Backslash',IntlRo:'Backslash',IntlYen:'Backslash',Delete:'Backspace',Home:'Numpad7',End:'Numpad1',PageUp:'Numpad9',PageDown:'Numpad3',Insert:'Numpad0',NumpadComma:'NumpadDecimal'}
 return aliases[code]||code
}

// The overlay and orthographic view share these dimensions, including tilt.
export const frame={w:.4,h:.164,angle:.286}
export function footprint(x:number,z:number,w:number,d:number){
 const a=frame.angle
 return [(x-w/2)/frame.w+.5,((z-d/2)*Math.cos(a)-.016*Math.sin(a))/frame.h+.5,w/frame.w,d*Math.cos(a)/frame.h]
}
