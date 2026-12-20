// Run from the repository root with scripts/cm exec node scripts/score-theatre-captions.mjs
// when replacing the libretto or recordings. FFmpeg runs here, never in the browser.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {chapterDub} from '../src/lib/crossing/dub-cast.ts'
import script from '../src/lib/crossing/theatre-text.json' with {type:'json'}

// Balance short clauses for phone screens. Use the script's original offsets,
// including punctuation and spaces, so the libretto remains the only copy.
// Keep the plea, the reveal and the call back to the orchestra together.
const direction={
 it:{
  1:['È la terza','la stessa','Guardate','Vedete'],
  3:['Fuori','In Palestina','che cercano','Qui c’è','e alla terza','quale conto'],
  4:['il suo mestiere','L’azienda','decidere','Da venerdì'],
  5:['Ora siamo','Riunite','entro trenta','State lontani'],
  7:['per un istante','Posso','Restate'],
  8:['e il capitale','che abbiamo','Abbiamo chiesto','scuole aperte','e ore pagate','Ci ha risposto'],
  9:['Stasera','la possibilità'],
  10:['la violenza','Quel futuro','costruirlo','Domani in','Maestro']
 },
 en:{
  7:['I can bring','Stay with me'],
  8:['and capital','we’ve freed','We asked','to keep schools','and give','All we got'],
  9:['with you','Tonight','my right']
 },
 ja:{9:['ストを','今夜','選ぶ自由']}
}
function breaks(words,lang,line){
 const directed=direction[lang]?.[line]
 if(directed){
  let prev=0
  return directed.map(start=>{
   const next=words.indexOf(start,prev+1)
   if(next<0)throw Error([lang,line,start].join(' '))
   return prev=next
  })
 }
 const candidates=[0]
 for(const part of new Intl.Segmenter(lang,{granularity:'word'}).segment(words)){
  if(part.isWordLike&&part.index&&!/[（「『]$/u.test(words.slice(0,part.index)))candidates.push(part.index)
 }
 candidates.push(words.length)
 const best=new Map([[0,{cost:0,path:[]}]])
 for(const end of candidates.slice(1)){
  let cost=Infinity,path=[]
  for(const start of candidates){
   if(start>=end)break
   const phrase=words.slice(start,end).trim(),prev=best.get(start)
   const size=phrase.replace(/\p{Mark}/gu,'').replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu,'xx').length
   const gap=end===words.length||/[.!?。！？؟…]$/u.test(phrase)?0:/[,،;:、，]$/u.test(phrase)?.78:2.7
   const score=prev.cost+.86+gap+((size-30)/13)**2+Math.max(0,size-39)**2
   if(score<cost){cost=score;path=[...prev.path,end]}
  }
  best.set(end,{cost,path})
 }
 return best.get(words.length).path.slice(0,-1)
}

// Prefer a quiet interval near the estimated reading position. Bound the
// displacement so a prolonged pause cannot swallow the following subtitle.
function timecode(pcm,take,fraction,margin){
 if(!take)return Math.round(1000*fraction)
 const [start,duration]=take,rate=8000
 const window=Math.min(.46,duration*margin*.28)
 let best=Infinity,when=fraction
 for(let delta=-window;delta<window;delta+=.01){
  const pos=Math.round((start+fraction*duration+delta)*rate)
  let energy=0
  for(let i=pos-320;i<pos+320;i++)energy+=pcm[i]**2
  const cost=Math.log1p(energy/640)+3*(delta/window)**2
  if(cost<best){best=cost;when=fraction+delta/duration}
 }
 return Math.round(when*1000)
}
const timing={}
for(const [lang,{lines}] of Object.entries(script)){
 const cast=chapterDub(9,lang)
 const audio=cast&&execFileSync('ffmpeg',['-v','error','-i','public/crossing/'+cast.bank+'.mp3',
  '-ac','1','-ar','8000','-f','s16le','-'],{maxBuffer:4000000})
 const pcm=audio&&new Int16Array(audio.buffer,audio.byteOffset,audio.byteLength/2)
 timing[lang]=lines.map((line,i)=>{
  const words=line.split(' · ')[1],take=cast?.lines['theatre.'+String(i+1).padStart(2,'0')]
  const cuts=breaks(words,lang,i+1)
  return cuts.flatMap((end,i)=>{
   const margin=Math.min(end-(cuts[i-1]??0),(cuts[i+1]??words.length)-end)/words.length
   return [end,timecode(pcm,take,end/words.length,margin)]
  })
 })
}
writeFileSync('src/lib/crossing/theatre-captions.json','{\n'+Object.entries(timing).map(([k,v])=>' "'+k+'":'+JSON.stringify(v)).join(',\n')+'\n}\n')
