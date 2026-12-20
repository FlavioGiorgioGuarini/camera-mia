// These cues belong to the HUD only. The spoken track and captions keep their own clock.
const orientation:Record<string,[string,string]>={
 it:['Ascolta l’uomo','Ora cerca la luce dell’altra barca'],
 en:['Listen to the man','Now look for the light on the other boat'],
 fr:['Écoutez l’homme','Cherchez maintenant la lumière de l’autre bateau'],
 es:['Escucha al hombre','Ahora busca la luz de la otra barca'],
 ja:['男の話を聞こう','次はもう一隻の船の明かりを探そう'],
 uk:['Слухай чоловіка','Тепер знайди вогник на іншому човні'],
 ru:['Слушай мужчину','Теперь найди огонёк на другой лодке'],
 pl:['Posłuchaj mężczyzny','Teraz poszukaj światła na drugiej łodzi'],
 'pt-BR':['Ouça o homem','Agora procure a luz do outro barco'],
 ar:['استمع إلى الرجل','ابحث الآن عن ضوء القارب الآخر'],
 he:['הקשיבו לאיש','עכשיו חפשו את האור בסירה השנייה'],
 'zh-Hans':['听这个人说话','现在找找另一艘船上的灯光'],
 ko:['남자의 말을 들으세요','이제 다른 배의 불빛을 찾으세요'],
 sw:['Msikilize mwanamume','Sasa tafuta mwanga wa mashua nyingine']
}

const calls=[10,20,30,40,50,59]
export function seaSignals(lang:string,start:number,end:number,look:string){
 const [listen,seek]=orientation[lang]??orientation.en
 let answered=-1,received=0,lastResponse=-5
 return (t:number,press:boolean,looking=false)=>{
  if(looking)look=''
  const call=calls.findIndex(x=>t>=x&&t<x+4.4)
  const ready=call>=0&&call!==answered&&received<3
  const reply=ready&&press
  if(reply){answered=call;received++;lastResponse=t}
  const cue=t<start?look:t<end?listen:t<calls[0]?seek:''
  return {call,ready,reply,received,lastResponse,cue}
 }
}
