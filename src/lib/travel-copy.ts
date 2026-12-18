type Copy={stamps:[string,string,string],name:string,open:string,close:string,fields:[string,string][]}
const entries:Record<string,Copy>={
 it:{stamps:['BARI','ROMA','MARTE'],name:'Passaporto di scena',open:'Apri',close:'Chiudi',fields:[
  ['Iperfocus','Quel pixel è storto.'],['Schede aperte','Tutte. Mi servono.'],
  ['Voci robotiche','Le sento anche in muto.'],['«Solo una piccola modifica»','Rifaccio l’universo.']
 ]},
 en:{stamps:['BARI','ROME','MARS'],name:'Prop passport',open:'Open',close:'Close',fields:[
  ['Hyperfocus','That pixel is crooked.'],['Open tabs','All of them. I need them.'],
  ['Robot voices','I hear them even on mute.'],['“Just one small change”','I rebuild the universe.']
 ]},
 fr:{stamps:['BARI','ROME','MARS'],name:'Passeport de scène',open:'Ouvrir',close:'Fermer',fields:[
  ['Hyperfocus','Ce pixel est de travers.'],['Onglets ouverts','Tous. J’en ai besoin.'],
  ['Voix robotiques','Je les entends même sans le son.'],['« Juste une petite retouche »','Je refais l’univers.']
 ]},
 es:{stamps:['BARI','ROMA','MARTE'],name:'Pasaporte de utilería',open:'Abrir',close:'Cerrar',fields:[
  ['Hiperfoco','Ese píxel está torcido.'],['Pestañas abiertas','Todas. Las necesito.'],
  ['Voces robóticas','Las oigo hasta sin sonido.'],['«Solo un pequeño cambio»','Rehago el universo.']
 ]},
 'pt-BR':{stamps:['BARI','ROMA','MARTE'],name:'Passaporte cenográfico',open:'Abrir',close:'Fechar',fields:[
  ['Hiperfoco','Esse pixel está torto.'],['Abas abertas','Todas. Preciso delas.'],
  ['Vozes robóticas','Eu ouço até no mudo.'],['“Só uma mudancinha”','Refaço o universo.']
 ]},
 ru:{stamps:['БАРИ','РИМ','МАРС'],name:'Бутафорский паспорт',open:'Открыть',close:'Закрыть',fields:[
  ['Гиперфокус','Этот пиксель кривой.'],['Открытые вкладки','Все. Мне все нужны.'],
  ['Голоса роботов','Слышу их даже без звука.'],['«Всего одна правка»','Переделываю вселенную.']
 ]},
 uk:{stamps:['БАРІ','РИМ','МАРС'],name:'Бутафорський паспорт',open:'Відкрити',close:'Закрити',fields:[
  ['Гіперфокус','Цей піксель кривий.'],['Відкриті вкладки','Усі. Усі потрібні.'],
  ['Голоси роботів','Чую їх навіть без звуку.'],['«Лише одна дрібна зміна»','Переробляю всесвіт.']
 ]},
 ar:{stamps:['باري','روما','المريخ'],name:'جواز سفر مسرحي',open:'فتح',close:'إغلاق',fields:[
  ['فرط التركيز','هذا البكسل مائل.'],['علامات التبويب المفتوحة','كلها. أحتاج إليها كلها.'],
  ['الأصوات الآلية','أسمعها حتى بعد كتم الصوت.'],['«مجرد تعديل بسيط»','أعيد بناء الكون.']
 ]},
 he:{stamps:['בארי','רומא','מאדים'],name:'דרכון במה',open:'פתיחה',close:'סגירה',fields:[
  ['מיקוד יתר','הפיקסל הזה עקום.'],['לשוניות פתוחות','כולן. אני צריך את כולן.'],
  ['קולות רובוטיים','שומע אותם גם על השתק.'],['״רק שינוי קטן״','אני בונה את היקום מחדש.']
 ]},
 sw:{stamps:['BARI','ROMA','MIRIHI'],name:'Pasipoti ya jukwaani',open:'Fungua',close:'Funga',fields:[
  ['Umakini mkubwa','Pikseli ile imepinda.'],['Vichupo vilivyofunguliwa','Vyote. Navihitaji vyote.'],
  ['Sauti za roboti','Nazisikia hata nikizima sauti.'],['“Badiliko dogo tu”','Naujenga ulimwengu upya.']
 ]},
 pl:{stamps:['BARI','RZYM','MARS'],name:'Paszport sceniczny',open:'Otwórz',close:'Zamknij',fields:[
  ['Hiperfokus','Ten piksel jest krzywy.'],['Otwarte karty','Wszystkie. Są mi potrzebne.'],
  ['Głosy robotów','Słyszę je nawet po wyciszeniu.'],['„Tylko drobna poprawka”','Buduję wszechświat od nowa.']
 ]},
 'zh-Hans':{stamps:['巴里','罗马','火星'],name:'道具护照',open:'打开',close:'合上',fields:[
  ['超专注','那个像素歪了。'],['打开的标签页','全开着。每个都要用。'],
  ['机械音','静音了我都听得见。'],['“就改一个小地方”','我把整个宇宙重做了。']
 ]},
 ko:{stamps:['바리','로마','화성'],name:'무대 소품용 여권',open:'열기',close:'닫기',fields:[
  ['과몰입','저 픽셀, 삐뚤어졌네.'],['열어 둔 탭','전부요. 다 필요해요.'],
  ['로봇 목소리','음소거해도 들려요.'],['“딱 한 군데만 살짝 수정”','우주를 다시 만들어요.']
 ]},
 ja:{stamps:['バーリ','ローマ','火星'],name:'舞台用パスポート',open:'開く',close:'閉じる',fields:[
  ['過集中','あのピクセルが傾いてる。'],['開いたタブ','全部。どれも必要。'],
  ['ロボットの声','ミュートでも聞こえる。'],['「ちょっとだけ直して」','宇宙を一から作り直す。']
 ]}
}

export function travelCopy(lang:string):Copy{
 const key=lang==='zh'?'zh-Hans':lang==='pt'?'pt-BR':lang
 return Object.hasOwn(entries,key)?entries[key]:entries.en
}
