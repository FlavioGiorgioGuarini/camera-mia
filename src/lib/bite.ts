// One simulation clock per cast. Measure a pull against the last displayed
// frame so a late frame, paused room or hidden tab cannot steal the bite.
export function bite(assist:boolean){
 const open=1.6,close=open+(assist?2.45:.85),end=close+.55
 let time=0,result:'early'|'late'|'hit'|undefined
 function step(dt:number){
  if(result||!(dt>0))return
  time=Math.min(end,time+Math.min(dt,.1))
  // Keep the inclusive edges identical after summing fractional frame times.
  if(Math.abs(time-open)<1e-9)time=open
  if(Math.abs(time-close)<1e-9)time=close
  if(time>=end)result='late'
 }
 function phase(){return time<open?'early':time<=close?'ready':'late'}
 function pull(){result??=phase()==='ready'?'hit':time<open?'early':'late'}
 return {step,pull,phase,get result(){return result},get position(){return time/end},start:open/end,stop:close/end}
}

export const words:Record<string,string[]>={
 it:['Prova a pescare un pesce','Tira!','Aspetta…','Troppo presto','Troppo tardi','Pesce preso!','Più tempo'],
 en:['Try to catch a fish','Pull!','Wait…','Too soon','Too late','Fish caught!','More time'],
 fr:['Essaie de pêcher un poisson','Tire !','Attends…','Trop tôt','Trop tard','Poisson attrapé !','Plus de temps'],
 es:['Intenta pescar un pez','¡Tira!','Espera…','Demasiado pronto','Demasiado tarde','¡Pescaste un pez!','Más tiempo'],
 'pt-BR':['Tente pescar um peixe','Puxe!','Espere…','Muito cedo','Muito tarde','Você pegou um peixe!','Mais tempo'],
 pl:['Spróbuj złowić rybę','Ciągnij!','Poczekaj…','Za wcześnie','Za późno','Ryba złowiona!','Więcej czasu'],
 sw:['Jaribu kuvua samaki','Vuta!','Subiri…','Mapema sana','Umechelewa','Umepata samaki!','Muda zaidi'],
 uk:['Спробуй зловити рибу','Тягни!','Чекай…','Зарано','Запізно','Є риба!','Більше часу'],
 ru:['Попробуй поймать рыбу','Тяни!','Жди…','Слишком рано','Слишком поздно','Рыба поймана!','Больше времени'],
 ar:['جرّب صيد سمكة','اسحب!','انتظر…','مبكر جدًا','متأخر جدًا','اصطدت سمكة!','وقت إضافي'],
 he:['נסו לדוג דג','משכו!','חכו…','מוקדם מדי','מאוחר מדי','תפסתם דג!','עוד זמן'],
 ja:['魚を釣ってみよう','引いて！','待って…','早すぎた','遅すぎた','魚が釣れた！','時間を延ばす'],
 ko:['물고기를 낚아 보세요','당겨요!','기다려요…','너무 빨라요','너무 늦었어요','물고기를 잡았어요!','시간 늘리기'],
 'zh-Hans':['试着钓一条鱼','拉！','等等…','太早了','太晚了','钓到鱼了！','延长时间'],
}
