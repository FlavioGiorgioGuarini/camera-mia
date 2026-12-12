type Encounter = {
  prism:string; smoke:string; take:string; leave:string
  first:string; second:string; afterFirst:string; afterSecond:string
}

const lines:Record<string,Encounter> = {
  it:{
    prism:'Visione', smoke:'Spinello', take:'Accetta', leave:'Rifiuta',
    first:'Una piccola iride di cristallo. La vuoi?',
    second:'Ti passo uno spinello?',
    afterFirst:'Il tuo terzo occhio balla fuori tempo.',
    afterSecond:'Mi sa che hai esagerato.'
  },
  en:{
    prism:'Vision', smoke:'Joint', take:'Accept', leave:'Decline',
    first:'A tiny crystal iris. Want it?',
    second:'Want me to pass you a joint?',
    afterFirst:'Your third eye is dancing off beat.',
    afterSecond:'I think you overdid it.'
  },
  fr:{
    prism:'Vision', smoke:'Joint', take:'Accepter', leave:'Refuser',
    first:'Un petit iris de cristal. Tu le veux ?',
    second:'Je te passe un joint ?',
    afterFirst:'Ton troisième œil danse à contretemps.',
    afterSecond:'Je crois que tu as un peu abusé.'
  },
  es:{
    prism:'Visión', smoke:'Porro', take:'Aceptar', leave:'Rechazar',
    first:'Un pequeño iris de cristal. ¿Lo quieres?',
    second:'¿Te paso un porro?',
    afterFirst:'Tu tercer ojo baila a destiempo.',
    afterSecond:'Creo que te has pasado.'
  },
  ja:{
    prism:'幻視', smoke:'ジョイント', take:'受け取る', leave:'断る',
    first:'小さな水晶の虹彩だ。欲しいか？',
    second:'ジョイント、回そうか？',
    afterFirst:'君の第三の目、踊りのリズムがずれてるぞ。',
    afterSecond:'ちょっとやりすぎたみたいだな。'
  },
  uk:{
    prism:'Видіння', smoke:'Косяк', take:'Прийняти', leave:'Відмовитись',
    first:'Крихітна кришталева райдужка. Хочеш?',
    second:'Передати тобі косяк?',
    afterFirst:'Твоє третє око танцює не в такт.',
    afterSecond:'Схоже, це вже було занадто.'
  },
  ru:{
    prism:'Видение', smoke:'Косяк', take:'Принять', leave:'Отказаться',
    first:'Крошечная хрустальная радужка. Хочешь?',
    second:'Передать тебе косяк?',
    afterFirst:'Твой третий глаз танцует невпопад.',
    afterSecond:'Похоже, это уже перебор.'
  },
  pl:{
    prism:'Wizja', smoke:'Joint', take:'Przyjmij', leave:'Odmów',
    first:'Maleńka kryształowa tęczówka. Chcesz?',
    second:'Podać ci jointa?',
    afterFirst:'Twoje trzecie oko tańczy nie do rytmu.',
    afterSecond:'Chyba trochę za dużo, co?'
  },
  'pt-BR':{
    prism:'Visão', smoke:'Baseado', take:'Aceitar', leave:'Recusar',
    first:'Uma pequena íris de cristal. Quer?',
    second:'Quer que eu te passe um baseado?',
    afterFirst:'Seu terceiro olho tá dançando fora do ritmo.',
    afterSecond:'Acho que você exagerou.'
  },
  ar:{
    prism:'رؤيا', smoke:'سيجارة قنّب', take:'قبول', leave:'رفض',
    first:'قزحية صغيرة من البلور. أتريدها؟',
    second:'هل أمرّر لك سيجارة قنّب؟',
    afterFirst:'عينك الثالثة ترقص خارج الإيقاع.',
    afterSecond:'أظنّ أنك بالغت قليلاً.'
  },
  he:{
    prism:'חיזיון', smoke:'ג׳וינט', take:'לקבל', leave:'לסרב',
    first:'קשתית קטנה מבדולח. רוצה אותה?',
    second:'להעביר לך ג׳וינט?',
    afterFirst:'העין השלישית שלך רוקדת מחוץ לקצב.',
    afterSecond:'נראה לי שקצת הגזמת.'
  },
  'zh-Hans':{
    prism:'幻象', smoke:'大麻卷', take:'接受', leave:'拒绝',
    first:'一枚小小的水晶虹膜，想要吗？',
    second:'要我递给你一支大麻卷吗？',
    afterFirst:'你的第三只眼跳舞都踩不准拍子。',
    afterSecond:'我看你有点过头了。'
  },
  ko:{
    prism:'환상', smoke:'대마초 담배', take:'받기', leave:'거절',
    first:'작은 수정 홍채야. 가질래?',
    second:'대마초 담배 건네줄까?',
    afterFirst:'네 세 번째 눈이 엇박자로 춤을 추네.',
    afterSecond:'아무래도 좀 과했나 봐.'
  },
  sw:{
    prism:'Maono', smoke:'Bangi', take:'Kubali', leave:'Kataa',
    first:'Hii ni irisi ndogo ya fuwele. Unaitaka?',
    second:'Nikupatie sigara ya bangi?',
    afterFirst:'Jicho lako la tatu linacheza nje ya mdundo.',
    afterSecond:'Nadhani umezidisha kidogo.'
  }
}

export function encounterText(lang?:string):Encounter {
  return lang && Object.hasOwn(lines,lang) ? lines[lang] : lines.en
}
