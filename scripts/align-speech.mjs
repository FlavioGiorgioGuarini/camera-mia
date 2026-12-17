// Offline production step only. RHUBARB=/path/to/rhubarb node scripts/align-speech.mjs
// Rhubarb Lip Sync 1.14.0, FFmpeg and Node 24. No recognizer on the web client.
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {speech,keys} from '../src/lib/crossing/voices.ts'
import {encounterText} from '../src/lib/crossing/mars-lines.ts'
import takes from '../src/lib/crossing/takes.json' with {type:'json'}

const dir='public/crossing',out=dir+'/faces',tool=process.env.RHUBARB||'rhubarb'
const temp=mkdtempSync(join(tmpdir(),'dialogue-'))
const duet=['first','afterFirst','second','afterSecond']
const recordings=['tongue','reply','third','pineal','gift',...duet]
const version=execFileSync(tool,['--version'],{encoding:'utf8'}).trim()
const wave=join(temp,'line.wav'),script=join(temp,'words.txt')
mkdirSync(out,{recursive:true})

function align(lang,chapter){
 const local=lang!=='alien',file=out+'/'+chapter+'-'+lang+'.json'
 const names=!local?['tongue']:chapter===6?recordings:['save','home']
 const lines=names.map(key=>{
  const slot=duet.indexOf(key)
  const bank=!local?'alien-voice':(slot>=0?'duet-':'voice-')+lang
  const [offset,length]=!local?[0,3.762]:slot>=0?[4*slot,3.75]:takes[lang][key]
  const words=lang==='en'&&key!=='tongue'?(slot>=0?encounterText(lang)[key]:speech(lang)[keys.indexOf(key)]):''
  return {key,bank,offset,length,words}
 })
 const hash=createHash('sha256').update(JSON.stringify([1,version,lines]))
 for(const bank of new Set(lines.map(l=>l.bank)))hash.update(readFileSync(dir+'/'+bank+'.mp3'))
 const id=hash.digest('hex')
 if(existsSync(file)&&JSON.parse(readFileSync(file)).id===id)return
 const track={id}
 for(const {key,bank,offset,length,words} of lines){
  execFileSync('ffmpeg',['-v','error','-nostdin','-threads','1','-ss',String(offset),'-t',String(length),'-i',dir+'/'+bank+'.mp3','-ac','1','-ar','16000','-c:a','pcm_s16le','-y',wave])
  if(words)writeFileSync(script,words)
  const options=words?['-r','pocketSphinx','-d',script]:['-r','phonetic']
  const result=JSON.parse(execFileSync(tool,['-q','-f','json','--threads','1',...options,wave],{encoding:'utf8'}))
  const cues=result.mouthCues.map(c=>[Math.round(c.start*1000),c.value])
  if(!cues.some(([,v])=>'CDEF'.includes(v)))throw Error('No open vowels in '+file+' / '+key)
  track[key]=cues
 }
 writeFileSync(file,JSON.stringify(track)+'\n')
 console.log(file,names.length)
}
try{
 align('alien',6)
 for(const lang of Object.keys(takes))for(const chapter of [6,7])align(lang,chapter)
}finally{rmSync(temp,{recursive:true,force:true})}
