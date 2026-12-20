import {chromium,webkit} from 'playwright'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import theatre from '../src/lib/crossing/theatre-text.json' with {type:'json'}
import timing from '../src/lib/crossing/theatre-captions.json' with {type:'json'}

// The HUD is LTR even on an RTL page. A caption contains two independently
// directed text spans, including Latin names on Arabic and Hebrew screens.
const engine=process.env.CAPTION_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 const page=await browser.newPage()
 await page.setContent(`<!doctype html><style>
 *{box-sizing:border-box}#game{--cm-sans:sans-serif;--cm-mono:monospace;--cm-green:green}
 ${readFileSync('src/crossing.css','utf8')}
 ${readFileSync('src/stage.css','utf8')}
 ${readFileSync('src/stage-controls.css','utf8')}
 ${readFileSync('src/lib/crossing/theatre.css','utf8')}
 </style><div id="game"><div class="cr-shell cm-still-motion" dir="ltr">
 <div class="cr-caption" dir="auto"><span dir="auto" class="cm-strap"></span><span class="cm-separator"> · </span><span class="cm-words" dir="auto"></span></div>
 </div></div>`)
 // Read the same CSS sprites as the live page. A caption cannot borrow
 // the shield from the pause panel or fall back to the camera sprite.
 const template=readFileSync('src/pages/[...lang].astro','utf8')
 const art=Object.fromEntries(['pendant','talisman'].map(key=>{
  const file=template.split("'--cm-"+key+"':")[1].match(/stage\/[a-z-]+\.svg/)[0]
  assert.equal(file,key==='pendant'?'stage/flavio-pendant.svg':'stage/maria-talisman.svg')
  const data=readFileSync('public/'+file).toString('base64')
  return [key,'data:image/svg+xml;base64,'+data]
 }))
 const icons=await page.evaluate(async art=>{
  const game=document.getElementById('game'),shell=game.querySelector('.cr-shell')
  for(const [key,src] of Object.entries(art)){
   const image=new Image()
   image.src=src
   await image.decode()
   game.style.setProperty('--cm-'+key,'url("'+src+'")')
  }
  const voice=game.querySelector('.cm-strap')
  voice.dataset.voice='flavio'
  const pendant=getComputedStyle(voice,'::before').backgroundImage.includes(art.pendant)
  voice.dataset.voice='codex'
  const other=getComputedStyle(voice,'::before').backgroundImage
  const pause=document.createElement('button')
  pause.className='cm-souvenir'
  shell.append(pause)
  const talisman=getComputedStyle(pause,'::after').backgroundImage.includes(art.talisman)
  shell.classList.add('cm-no-props')
  const hidden=getComputedStyle(pause).display==='none'&&getComputedStyle(voice,'::before').display==='none'
  shell.classList.remove('cm-no-props')
  pause.remove()
  return {pendant,talisman,other:!Object.values(art).some(url=>other.includes(url)),hidden}
 },art)
 assert.deepEqual(icons,{pendant:true,talisman:true,other:true,hidden:true})
 console.log('PASS ·',engine.name(),'Flavio portrait, Maria shield, other speaker and hidden props')
 for(const [width,height] of [[388,818],[818,388],[1180,720]]){
  await page.setViewportSize({width,height})
  const checks=await page.evaluate(languages=>{
   const el=document.querySelector('.cr-caption'),name=el.firstChild,body=el.lastChild,fail=[]
   let n=0
   for(const lang of languages){
    const rtl=['ar','he'].includes(lang)
    document.documentElement.lang=lang
    document.documentElement.dir=rtl?'rtl':'ltr'
    for(const speaker of ['CODEX','القناع الأول','המסכה הראשונה'])for(const scale of [1,1.3]){
     name.textContent=speaker
     body.textContent=lang==='ar'?'انظروا إلي. ابقوا معي، أرجوكم.':lang==='he'?'הישארו איתי, בבקשה.':'Stay with me.'
     el.style.setProperty('--cm-size',String(scale))
     const css=getComputedStyle(name,'::before'),parent=el.getBoundingClientRect()
     const left=parent.left+parseFloat(css.left),right=left+parseFloat(css.width)
     const ok=[name,body].every(node=>{
      const rect=node.getBoundingClientRect()
      return rtl?left>rect.right+1:right<rect.left-1
     })
     if(!ok||getComputedStyle(el).direction!==document.documentElement.dir)
      fail.push({lang,speaker,left,right,dir:getComputedStyle(el).direction,content:body.getBoundingClientRect().toJSON()})
     n++
    }
   }
   return {fail:fail.slice(0,1),n}
  },Object.keys(theatre))
  assert.equal(checks.n,84)
  assert.deepEqual(checks.fail,[])
  console.log('PASS ·',engine.name(),width,height,checks.n,'caption and pendant placements')
 }
 await page.evaluate(()=>{
  const shell=document.querySelector('.cr-shell')
  shell.classList.add('cr-film','cr-theatre','cr-touch')
  const ui=document.createElement('div')
  ui.className='cr-ui'
  ui.append(shell.firstElementChild)
  ui.insertAdjacentHTML('beforeend','<div class="cr-actions"><button class="cr-skip">Пропустить</button></div>')
  shell.append(ui)
 })
 for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[1024,768]]){
  await page.setViewportSize({width,height})
  const result=await page.evaluate(({theatre,timing})=>{
   const caption=document.querySelector('.cr-caption'),body=caption.lastChild
   const skip=document.querySelector('.cr-skip').getBoundingClientRect()
   let n=0,min=1,first
   for(const [lang,{lines}] of Object.entries(theatre)){
    document.documentElement.lang=lang
    document.documentElement.dir=['ar','he'].includes(lang)?'rtl':'ltr'
    for(const scale of [1,1.4]){
     caption.style.setProperty('--cm-size',String(scale))
     for(const [i,line] of lines.entries()){
      const [name,words]=line.split(' · '),cuts=timing[lang][i]
      caption.firstChild.textContent=name
      for(let j=0;j<=cuts.length;j+=2){
       body.textContent=words.slice(j?cuts[j-2]:0,cuts[j]).trim()
       const r=caption.getBoundingClientRect()
       min=Math.min(min,r.top/innerHeight)
       const overlap=r.bottom>skip.top&&r.left<skip.right&&r.right>skip.left
       if(!first&&(overlap||r.top<innerHeight*.45||r.left<0||r.right>innerWidth||
        skip.width<44||skip.height<44||skip.right>innerWidth||
        body.scrollHeight>body.clientHeight+1||body.scrollWidth>body.clientWidth+1))
        first={lang,i,scale,text:body.textContent,r:r.toJSON(),skip:skip.toJSON(),height:body.scrollHeight}
       n++
      }
     }
    }
   }
   return {n,min,first}
  },{theatre,timing})
  assert.equal(result.first,undefined,JSON.stringify(result))
  console.log('PASS · theatre',width,height,result.n,'phrases, top',Math.round(result.min*100)+'%')
 }
}finally{await browser.close()}
