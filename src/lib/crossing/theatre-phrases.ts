// The score is in eighth notes. Each pair is a complete pass, followed
// by the player's counter. Capitals reverse the line; a/b/c select the
// three rig gestures of a particular guardian. Never retarget a shown cue.
type Phrase = [bpm:number, first:string, reply:string, lengths:string]
const parts: [Phrase,Phrase,Phrase][]=[
 // Asterion: horn thrust, lateral sweep, hooves. Commit to one lane
 // before crossing the labyrinth, then charge into the previous dodge.
 [[118,'aa','Ba','564'],[157,'aBb','BA','665'],[169,'cAA','aBC','565']],
 // Gryps: stoop, wing buffet, talons. Alternate altitude on the return.
 [[141,'aB','ba','576'],[126,'BbA','ab','654'],[173,'cBA','AcC','756']],
 // Umbra: organ pipes, enclosing bars, delayed apparition.
 [[86,'aA','Aa','343'],[113,'bAb','Ab','455'],[152,'cAc','CaB','564']],
 // Mantis: draw, crossed blades, spring. A quiet draw before the cut.
 [[162,'ab','Ba','746'],[153,'bBa','BA','654'],[178,'acB','bcA','756']],
 // Cernunnos: root, reaping arc, antlers.
 [[108,'aB','aa','554'],[131,'bA','aaB','655'],[145,'cba','AcB','566']],
 // Scorpius: sting, pincers, burrowing rush.
 [[150,'aA','ba','575'],[174,'Bb','AbA','657'],[139,'cAB','Bca','455']],
 // Draco: wing, breath, dive.
 [[164,'ba','AB','675'],[135,'aBB','bA','564'],[177,'bCa','aBC','675']],
 // Abisso: breaking road, undertow, collapsing horizon.
 [[99,'aa','Ab','434'],[156,'bAa','Bb','565'],[181,'cBA','bAc','657']]
]
export function phrase(id:number,extra:number,rank:number,assist:boolean,
                       pass:number,chain:number,memory:number,early:boolean){
 const [tempo,first,reply,lengths]=parts[id][extra-1]
 const alternate=(pass+Math.max(0,rank-1))%2===1
 const line=alternate?reply:first
 const beat=line[chain]
 let gesture=beat.toLowerCase().charCodeAt(0)-97
 let side=beat===beat.toLowerCase()?1:-1
 if(!assist){
  // Answer a repeated direction, conceal the leading hand in later
  // rounds, then punish early rolls. The signal always gives the answer.
  if(rank>=2&&alternate)side=-side
  if(rank>=3&&chain&&pass%2)gesture=(gesture+1)%3
  if(memory&&extra===2&&chain)side=-memory
  if(memory&&extra===3)side=early?memory:-memory
  if(rank>=4&&memory&&!chain&&pass)side=early?-memory:memory
  if(rank>=6&&memory&&chain===1&&early){
   gesture=(gesture+2)%3
   side=extra===2?memory:-memory
  }
 }
 const notes=Number(lengths[gesture])
 const speed=assist?notes+2:notes-Math.floor((rank-1)/3)-(chain&&rank>=5?1:0)
 const seconds=30/tempo
 const interval=Math.max(speed,Math.ceil((assist?1.06:.68)/seconds))*seconds
 return {side,gesture,interval,length:line.length}
}
