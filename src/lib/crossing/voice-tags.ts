// The three cinema voices are named in speaking order, not by room number.
const en={
 traveller:'Traveller',legion:'Legion guard',reel1:'First voice',reel8:'Second voice',reel15:'Third voice',
 giant:'Giant',reader:'Reader',visitor:'Martian',dj:'DJ',prism:'Guest with the iris',smoke:'Smoker',
 lady:'Guide',pilot:'Onboard voice',greyA:'First witness',greyB:'Second witness',curtain:'Theatre voice',ada:'Ada'
}

const labels:Record<string,typeof en>={
 en,
 it:{
  traveller:'Viaggiatore',legion:'Custode della legione',reel1:'Prima voce',reel8:'Seconda voce',reel15:'Terza voce',
  giant:'Colosso',reader:'Lettrice',visitor:'Marziano',dj:'DJ',prism:'Ospite con l’iride',smoke:'Fumatore',
  lady:'Guida',pilot:'Voce di bordo',greyA:'Primo testimone',greyB:'Seconda testimone',curtain:'Voce del teatro',ada:'Ada'
 },
 fr:{
  traveller:'Voyageur',legion:'Gardien de la légion',reel1:'Première voix',reel8:'Deuxième voix',reel15:'Troisième voix',
  giant:'Colosse',reader:'Lectrice',visitor:'Martien',dj:'DJ',prism:'Invitée à l’iris',smoke:'Fumeur',
  lady:'Guide',pilot:'Voix de bord',greyA:'Premier témoin',greyB:'Deuxième témoin',curtain:'Voix du théâtre',ada:'Ada'
 },
 es:{
  traveller:'Viajero',legion:'Guardián de la legión',reel1:'Primera voz',reel8:'Segunda voz',reel15:'Tercera voz',
  giant:'Coloso',reader:'Lectora',visitor:'Marciano',dj:'DJ',prism:'Invitada con el iris',smoke:'Fumador',
  lady:'Guía',pilot:'Voz de a bordo',greyA:'Primer testigo',greyB:'Segunda testigo',curtain:'Voz del teatro',ada:'Ada'
 },
 'pt-BR':{
  traveller:'Viajante',legion:'Guardião da legião',reel1:'Primeira voz',reel8:'Segunda voz',reel15:'Terceira voz',
  giant:'Colosso',reader:'Leitora',visitor:'Marciano',dj:'DJ',prism:'Convidada com a íris',smoke:'Fumante',
  lady:'Guia',pilot:'Voz de bordo',greyA:'Primeira testemunha',greyB:'Segunda testemunha',curtain:'Voz do teatro',ada:'Ada'
 },
 ja:{
  traveller:'旅人',legion:'軍団の番人',reel1:'一人目の声',reel8:'二人目の声',reel15:'三人目の声',
  giant:'巨人',reader:'朗読者',visitor:'火星人',dj:'DJ',prism:'虹彩を持つ客',smoke:'煙をくゆらす客',
  lady:'案内人',pilot:'機内アナウンス',greyA:'一人目の証人',greyB:'二人目の証人',curtain:'劇場の声',ada:'エイダ'
 },
 uk:{
  traveller:'Мандрівник',legion:'Вартовий легіону',reel1:'Перший голос',reel8:'Другий голос',reel15:'Третій голос',
  giant:'Велетень',reader:'Читачка',visitor:'Марсіанин',dj:'Діджей',prism:'Гостя з райдужкою',smoke:'Курець',
  lady:'Провідниця',pilot:'Бортовий голос',greyA:'Перший свідок',greyB:'Друга свідкиня',curtain:'Голос театру',ada:'Ада'
 },
 ru:{
  traveller:'Путешественник',legion:'Страж легиона',reel1:'Первый голос',reel8:'Второй голос',reel15:'Третий голос',
  giant:'Великан',reader:'Чтица',visitor:'Марсианин',dj:'Диджей',prism:'Гостья с радужкой',smoke:'Курильщик',
  lady:'Проводница',pilot:'Бортовой голос',greyA:'Первый свидетель',greyB:'Вторая свидетельница',curtain:'Голос театра',ada:'Ада'
 },
 pl:{
  traveller:'Podróżnik',legion:'Strażnik legionu',reel1:'Pierwszy głos',reel8:'Drugi głos',reel15:'Trzeci głos',
  giant:'Olbrzym',reader:'Lektorka',visitor:'Marsjanin',dj:'DJ',prism:'Dziewczyna z tęczówką',smoke:'Palacz',
  lady:'Przewodniczka',pilot:'Głos pokładowy',greyA:'Pierwszy świadek',greyB:'Druga świadkini',curtain:'Głos teatru',ada:'Ada'
 },
 ar:{
  traveller:'المسافر',legion:'حارس الفيلق',reel1:'الصوت الأول',reel8:'الصوت الثاني',reel15:'الصوت الثالث',
  giant:'العملاق',reader:'القارئة',visitor:'المريخي',dj:'منسّق الموسيقى',prism:'صاحبة القزحية',smoke:'المدخّن',
  lady:'المرشدة',pilot:'صوت المركبة',greyA:'الشاهد الأول',greyB:'الشاهدة الثانية',curtain:'صوت المسرح',ada:'آدا'
 },
 he:{
  traveller:'הנוסע',legion:'שומר הלגיון',reel1:'הקול הראשון',reel8:'הקול השני',reel15:'הקול השלישי',
  giant:'הענק',reader:'הקריינית',visitor:'איש המאדים',dj:'די־ג׳יי',prism:'האורחת עם הקשתית',smoke:'המעשן',
  lady:'המדריכה',pilot:'קול החללית',greyA:'העד הראשון',greyB:'העדה השנייה',curtain:'קול התיאטרון',ada:'אדה'
 },
 'zh-Hans':{
  traveller:'旅行者',legion:'军团守卫',reel1:'第一个声音',reel8:'第二个声音',reel15:'第三个声音',
  giant:'巨人',reader:'朗读者',visitor:'火星人',dj:'DJ',prism:'拿着虹膜的客人',smoke:'抽烟的客人',
  lady:'向导',pilot:'飞船广播',greyA:'第一位证人',greyB:'第二位证人',curtain:'剧院之声',ada:'艾达'
 },
 ko:{
  traveller:'여행자',legion:'군단의 파수꾼',reel1:'첫 번째 목소리',reel8:'두 번째 목소리',reel15:'세 번째 목소리',
  giant:'거인',reader:'낭독자',visitor:'화성인',dj:'DJ',prism:'홍채를 든 손님',smoke:'담배 피우는 손님',
  lady:'안내인',pilot:'기내 방송',greyA:'첫 번째 증인',greyB:'두 번째 증인',curtain:'극장의 목소리',ada:'에이다'
 },
 sw:{
  traveller:'Msafiri',legion:'Mlinzi wa kikosi',reel1:'Sauti ya kwanza',reel8:'Sauti ya pili',reel15:'Sauti ya tatu',
  giant:'Jitu',reader:'Msomaji',visitor:'Mkaaji wa Mirihi',dj:'DJ',prism:'Mgeni mwenye irisi',smoke:'Mvutaji sigara',
  lady:'Mwongozaji',pilot:'Sauti ya chombo',greyA:'Shahidi wa kwanza',greyB:'Shahidi wa pili',curtain:'Sauti ya ukumbi',ada:'Ada'
 }
}

export function tagName(lang:string,role:string):string{
 if(role==='witness')return 'Bruno Bucciarati'
 if(role==='guest1')return 'Shrek'
 if(role==='guest2')return 'Snoop Dogg'
 const names=Object.hasOwn(labels,lang)?labels[lang]:en
 return Object.hasOwn(names,role)?names[role as keyof typeof en]:''
}
