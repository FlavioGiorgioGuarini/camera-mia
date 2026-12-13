// Fixed inks for the label, the foil ring and the light reflected on the wall.
// Both renderers take their colours from this list, never from the text field.
export const inks={
 copper:{light:'#b4ffd7',base:'#48ed9c',edge:'#0fc677',wash:'#0c523e',line:'#075c41'},
 ice:{light:'#ddfffc',base:'#66e6fa',edge:'#279bff',wash:'#123a68',line:'#064157'},
 lilac:{light:'#ffe5fa',base:'#dcabff',edge:'#b151fb',wash:'#47206a',line:'#562455'}
} as const
export type Ink=keyof typeof inks
export type Proof={name:string,ink:Ink,cut?:Float32Array}

// One revolution, shared by the sampler, the wall pressing and the 4:5 print.
// A partial take keeps the quiet, unplayed part of the record visible.
export const segments=128
export function drawCut(g:CanvasRenderingContext2D,ink:Ink,cut:Float32Array,count=cut.length){
 if(!count)return
 const tone=inks[ink],step=2*Math.PI/segments
 g.save()
 g.lineCap='round'
 for(let i=0;i<segments;i++){
  const height=i<count?cut[i]*46+6:6
  g.strokeStyle=i===count-1?'#fff':i>=count?'#e8fff669':i%4?tone.base:tone.light
  g.lineWidth=i===count-1?5:3
  g.beginPath();g.moveTo(0,-110);g.lineTo(0,-110-height);g.stroke()
  g.rotate(step)
 }
 g.strokeStyle=tone.light;g.lineWidth=4
 g.beginPath();g.arc(0,0,169,-Math.PI/2,step*count-Math.PI/2);g.stroke()
 g.restore()
}
