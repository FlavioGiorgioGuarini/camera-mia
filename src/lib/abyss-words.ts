function words(
 again:string,warning:string,enter:string,shoot:string,move:string,evade:string,hit:string,
 pause:string,resume:string,retry:string,back:string,win:string,loss:string,depth:string,skip:string,failed:string
){
 return {again,warning,enter,shoot,move,evade,hit,pause,resume,retry,back,win,loss,depth,skip,failed}
}

const copy={
 it:words(
  'Ancora?','Qualcosa tira la lenza…','Qualcosa risale dal fondo.','Mira e spara','Schiva','Schiva ora','Colpito',
  'Pausa','Riprendi','Riprova','Torna sul balcone','Leviatano abbattuto','Sei negli abissi','Profondità','Salta','Segnale perso'),
 en:words(
  'Again?','Something’s pulling on the line…','Something’s rising from the depths.','Aim and fire','Dodge','Dodge now','Hit',
  'Pause','Resume','Try again','Back to the balcony','Leviathan down','You’re in the abyss','Depth','Skip','Signal lost'),
 fr:words(
  'Encore ?','Quelque chose tire sur la ligne…','Quelque chose remonte des profondeurs.','Vise et tire','Esquive','Esquive vite','Touché',
  'Pause','Reprendre','Réessayer','Retour au balcon','Léviathan abattu','Tu es dans les abysses','Profondeur','Passer','Signal perdu'),
 es:words(
  '¿Otra vez?','Algo tira del sedal…','Algo sube desde el fondo.','Apunta y dispara','Esquiva','Esquiva ya','Impacto',
  'Pausa','Reanudar','Reintentar','Volver al balcón','Leviatán abatido','Estás en el abismo','Profundidad','Saltar','Señal perdida'),
 ja:words(
  'もう一度？','何かが釣り糸を引いている…','海底から何かが上がってくる。','狙って撃つ','回避','今すぐ回避','命中',
  '一時停止','再開','再挑戦','バルコニーに戻る','リヴァイアサンを倒した','深淵に沈んだ','深度','スキップ','信号途絶'),
 uk:words(
  'Ще раз?','Щось тягне за волосінь…','Щось піднімається з дна.','Цілься й стріляй','Ухились','Ухились зараз','Влучання',
  'Пауза','Продовжити','Спробувати ще','Назад на балкон','Левіафана здолано','Ти в безодні','Глибина','Пропустити','Сигнал втрачено'),
 ru:words(
  'Ещё раз?','Что-то тянет за леску…','Что-то поднимается со дна.','Целься и стреляй','Увернись','Увернись сейчас','Попадание',
  'Пауза','Продолжить','Повторить','Назад на балкон','Левиафан повержен','Ты в бездне','Глубина','Пропустить','Сигнал потерян'),
 pl:words(
  'Jeszcze raz?','Coś ciągnie za żyłkę…','Coś wynurza się z głębin.','Celuj i strzelaj','Unik','Zrób unik teraz','Trafienie',
  'Pauza','Wznów','Spróbuj ponownie','Wróć na balkon','Lewiatan pokonany','Jesteś w otchłani','Głębokość','Pomiń','Utracono sygnał'),
 'pt-BR':words(
  'De novo?','Algo está puxando a linha…','Algo está subindo das profundezas.','Mire e atire','Desvie','Desvie agora','Acerto',
  'Pausa','Retomar','Tentar de novo','Voltar à varanda','Leviatã abatido','Você está no abismo','Profundidade','Pular','Sinal perdido'),
 ar:words(
  'مرة أخرى؟','شيء ما يشدّ خيط الصيد…','شيء ما يصعد من الأعماق.','صوّب وأطلق النار','تفادَ','تفادَ الآن','إصابة',
  'إيقاف مؤقت','استئناف','حاول مجددًا','العودة إلى الشرفة','سقط ليفياثان','أنت في الهاوية','العمق','تخطّ','فُقدت الإشارة'),
 he:words(
  'שוב?','משהו מושך בחוט הדיג…','משהו עולה מהמעמקים.','כוון וירה','התחמק','התחמק עכשיו','פגיעה',
  'השהיה','המשך','נסה שוב','חזרה למרפסת','הלווייתן הובס','אתה בתהום','עומק','דלג','האות אבד'),
 'zh-Hans':words(
  '再来一次？','有什么东西在拉鱼线…','有什么东西正从海底升起。','瞄准射击','闪避','立即闪避','命中',
  '暂停','继续','重试','返回阳台','已击败利维坦','你已坠入深渊','深度','跳过','信号丢失'),
 ko:words(
  '한 번 더?','무언가 낚싯줄을 잡아당긴다…','무언가 바닷속 깊은 곳에서 올라온다.','조준 후 발사','회피','지금 회피','명중',
  '일시 정지','계속하기','다시 시도','발코니로 돌아가기','레비아탄 처치','심연에 빠졌다','수심','건너뛰기','신호 끊김'),
 sw:words(
  'Tena?','Kitu kinavuta mshipi wa uvuvi…','Kitu kinapanda kutoka kilindini.','Lenga na ufyatue','Kwepa','Kwepa sasa','Umemgonga',
  'Sitisha','Endelea','Jaribu tena','Rudi roshani','Leviathani ameangushwa','Uko kilindini','Kina','Ruka','Mawasiliano yamekatika')
}

export function abyssWords(lang:string){
 return Object.hasOwn(copy,lang)?copy[lang as keyof typeof copy]:copy.en
}
