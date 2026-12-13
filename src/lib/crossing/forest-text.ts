type Entry={
  sites:[string,string,string,string,string,string,string,string]
  lines:[string,string,string,string,string,string]
  actions:[string,string,string,string,string,string,string,string,string,string,string,string,string,string]
}
const packs:Record<string,Entry>={
  it:{
    sites:['Antenna','Olmo cavo','Fattoria','Bunker','Pozzo','Traliccio','Cementificio','Frana'],
    lines:['Lucciole arancioni. Qualcuno ha appeso i miei ricordi.','Il navigatore ripete la mia voce. «Non voltarti.»','Taglia tra le barriere. Sta arrivando.','L’ultimo foglio. Corri.','La terra si è aperta. Il tempo no.','La luce rallenta i cavi. Per poco.'],
    actions:['Ricordo','Inseguimento sospeso','Riponi','Auto','Avvia','Leggi','Fogli','Salta','Strada del Sale','Non ha un’ombra','Frena alla frana','Sterza','La faglia','m']
  },
  en:{
    sites:['Aerial','Hollow elm','Farm','Bunker','Well','Pylon','Cement works','Landslide'],
    lines:['Amber lights. Someone hung my memories out to dry.','The satnav plays my own voice. “Do not look back.”','Weave through the barriers. It’s gaining.','The last page. Run.','The ground split open. Time did not.','The beam slows the cables. Briefly.'],
    actions:['Memory','Pursuit suspended','Put away','Car','Ignition','Read','Pages','Skip','Salt Road','It casts no shadow','Brake at the washout','Steer','Fault line','m']
  },
  fr:{
    sites:['Antenne','Orme creux','Ferme','Bunker','Puits','Pylône','Cimenterie','Éboulement'],
    lines:['Des lueurs ambrées. Quelqu’un a suspendu mes souvenirs.','Le GPS parle avec ma voix. « Ne te retourne pas. »','Évite les barrières. Ça se rapproche.','La dernière feuille. Cours !','La terre s’est fendue. Le temps a tenu bon.','Le faisceau ralentit les câbles quelques instants.'],
    actions:['Souvenir','Poursuite en pause','Ranger','Voiture','Démarrer','Lire','Feuilles','Passer','Route du Sel','Il n’a pas d’ombre','Freine à l’éboulement','Tourne','La faille','m']
  },
  es:{
    sites:['Antena','Olmo hueco','Granja','Búnker','Pozo','Torre eléctrica','Cementera','Derrumbe'],
    lines:['Luces de ámbar. Alguien ha colgado mis recuerdos.','El GPS reproduce mi voz. «No mires atrás».','Esquiva las barreras. Se acerca.','La última hoja. Corre.','La tierra se abrió. El tiempo siguió intacto.','La luz frena los cables por un momento.'],
    actions:['Recuerdo','Persecución en pausa','Guardar','Coche','Arrancar','Leer','Hojas','Saltar','Ruta de la Sal','No tiene sombra','Frena en el derrumbe','Gira','La falla','m']
  },
  ja:{
    sites:['アンテナ','うろのあるニレ','農場','地下壕','井戸','鉄塔','セメント工場','崩落現場'],
    lines:['琥珀色の光。誰かが僕の記憶を吊るした。','カーナビから僕の声がする。「振り向くな」','バリケードをよけろ。追いつかれる。','最後の一枚だ。走れ。','大地は裂けた。時はまだ続いている。','光を当てれば、ケーブルの動きが一瞬鈍る。'],
    actions:['記憶','追跡は一時停止中','しまう','車','始動','読む','紙片','スキップ','塩の道','影がない','崩落現場でブレーキ','ハンドル操作','断層','m']
  },
  uk:{
    sites:['Антена','Дуплистий в’яз','Ферма','Бункер','Криниця','Опора ЛЕП','Цементний завод','Зсув'],
    lines:['Бурштинові вогні. Хтось розвісив мої спогади.','З навігатора лунає мій голос. «Не озирайся».','Оминай загорожі. Воно наздоганяє.','Останній аркуш. Біжи.','Земля розкололася. Час уцілів.','Промінь ненадовго сповільнює кабелі.'],
    actions:['Спогад','Погоню призупинено','Сховати','Авто','Завести','Читати','Аркуші','Пропустити','Соляний шлях','Воно без тіні','Гальмуй біля зсуву','Керуй','Розлом','м']
  },
  ru:{
    sites:['Антенна','Дуплистый вяз','Ферма','Бункер','Колодец','Опора ЛЭП','Цементный завод','Оползень'],
    lines:['Янтарные огни. Кто-то развесил мои воспоминания.','Из навигатора звучит мой голос. «Не оглядывайся».','Объезжай заграждения. Оно догоняет.','Последний лист. Беги.','Земля раскололась. Время уцелело.','Свет ненадолго замедляет кабели.'],
    actions:['Воспоминание','Погоня приостановлена','Убрать','Машина','Завести','Читать','Листы','Пропустить','Соляная дорога','Оно не отбрасывает тени','Тормози у оползня','Рули','Разлом','м']
  },
  pl:{
    sites:['Antena','Wiąz z dziuplą','Gospodarstwo','Bunkier','Studnia','Słup wysokiego napięcia','Cementownia','Osuwisko'],
    lines:['Bursztynowe światła. Ktoś rozwiesił moje wspomnienia.','Z nawigacji słyszę własny głos. „Nie oglądaj się”.','Omijaj bariery. To coś jest coraz bliżej.','Ostatnia kartka. Biegnij.','Ziemia pękła. Czas ocalał.','Światło na chwilę spowalnia kable.'],
    actions:['Wspomnienie','Pościg wstrzymany','Schowaj','Auto','Uruchom','Czytaj','Kartki','Pomiń','Szlak solny','Nie rzuca cienia','Hamuj przy osuwisku','Skręcaj','Uskok','m']
  },
  'pt-BR':{
    sites:['Antena','Olmo oco','Fazenda','Bunker','Poço','Torre de energia','Fábrica de cimento','Deslizamento'],
    lines:['Luzes de âmbar. Alguém pendurou minhas lembranças.','O GPS toca a minha voz. “Não olhe para trás.”','Desvie das barreiras. Está chegando perto.','A última folha. Corra.','O chão se abriu. O tempo ficou intacto.','A luz desacelera os cabos por um instante.'],
    actions:['Lembrança','Perseguição pausada','Guardar','Carro','Ligar','Ler','Folhas','Pular','Estrada do Sal','Não tem sombra','Freie no deslizamento','Vire','A falha','m']
  },
  ar:{
    sites:['الهوائي','الدردار الأجوف','المزرعة','الملجأ','البئر','برج الكهرباء','مصنع الأسمنت','الانهيار الأرضي'],
    lines:['أضواء كهرمانية. أحدهم علّق ذكرياتي.','أسمع صوتي من جهاز الملاحة. «لا تلتفت».','تفادَ الحواجز. إنه يقترب.','الورقة الأخيرة. اركض.','انشقت الأرض. وبقي الزمن سليمًا.','يبطئ الضوء حركة الكابلات للحظات.'],
    actions:['ذكرى','المطاردة متوقفة مؤقتًا','إخفاء','السيارة','تشغيل','قراءة','الأوراق','تخطٍّ','طريق الملح','ليس له ظل','خفف السرعة عند الانهيار','توجيه','الصدع','م']
  },
  he:{
    sites:['אנטנה','בוקיצה חלולה','חווה','בונקר','באר','עמוד חשמל','מפעל מלט','מפולת'],
    lines:['אורות ענבר. מישהו תלה את הזיכרונות שלי.','הקול שלי בוקע ממכשיר הניווט. ״אל תביט לאחור״.','התחמק מהמחסומים. הוא מתקרב.','הדף האחרון. רוץ.','האדמה נבקעה. הזמן נותר שלם.','האור מאט את הכבלים לרגע.'],
    actions:['זיכרון','המרדף מושהה','להחזיר','מכונית','להתניע','לקרוא','דפים','דילוג','דרך המלח','אין לו צל','בלום ליד המפולת','היגוי','השבר','מ׳']
  },
  'zh-Hans':{
    sites:['天线','空心榆树','农场','掩体','水井','电塔','水泥厂','塌方处'],
    lines:['琥珀色的光。有人把我的记忆挂了起来。','导航里传来我自己的声音。“别回头。”','绕过路障。它快追上来了。','最后一页。快跑。','大地裂开了，时间却完好无损。','光束能暂时减缓线缆的动作。'],
    actions:['记忆','追逐已暂停','收起','汽车','启动','阅读','纸页','跳过','盐路','它没有影子','在塌方处刹车','转向','断层','米']
  },
  ko:{
    sites:['안테나','속이 빈 느릅나무','농장','벙커','우물','송전탑','시멘트 공장','산사태 현장'],
    lines:['호박색 불빛. 누군가 내 기억을 매달아 놓았다.','내비게이션에서 내 목소리가 나온다. “뒤돌아보지 마.”','바리케이드를 피해. 따라잡히겠어.','마지막 한 장이다. 달려.','땅은 갈라졌지만 시간은 멀쩡했다.','빛을 비추면 케이블이 잠시 느려진다.'],
    actions:['기억','추격 일시 정지','넣기','자동차','시동','읽기','종이','건너뛰기','소금길','그림자가 없다','산사태 지점에서 제동','방향 조절','단층','m']
  },
  sw:{
    sites:['Antena','Mti wenye shimo','Shamba','Handaki','Kisima','Mnara wa umeme','Kiwanda cha saruji','Maporomoko'],
    lines:['Taa za kaharabu. Mtu ametundika kumbukumbu zangu.','Nasikia sauti yangu kwenye kifaa cha kuongoza gari. “Usigeuke.”','Kwepa vizuizi. Anakukaribia.','Ukurasa wa mwisho. Kimbia.','Ardhi ilipasuka. Wakati ukabaki mzima.','Mwanga hupunguza kasi ya nyaya kwa muda mfupi.'],
    actions:['Kumbukumbu','Msako umesitishwa','Hifadhi','Gari','Washa','Soma','Kurasa','Ruka','Barabara ya Chumvi','Hana kivuli','Punguza mwendo kwenye maporomoko','Geuza usukani','Mpasuko','m']
  }
}
const beacon:Record<string,string>={
 it:'Ho dato tre segnali. Ora le lucciole mi fanno strada.',
 en:'I sent three signals. Now the fireflies are leading me.',
 fr:'J’ai envoyé trois signaux. Les lucioles me guident à présent.',
 es:'Envié tres señales. Ahora me guían las luciérnagas.',
 ja:'合図を三回送った。今度は蛍が道を教えてくれる。',
 uk:'Три сигнали з мого човна. Тепер світлячки ведуть мене.',
 ru:'Три сигнала с моей лодки. Теперь меня ведут светлячки.',
 pl:'Trzy sygnały z mojej łodzi. Teraz prowadzą mnie świetliki.',
 'pt-BR':'Enviei três sinais. Agora os vaga-lumes me guiam.',
 ar:'أرسلت ثلاث إشارات. والآن تدلّني اليراعات على الطريق.',
 he:'שלחתי שלושה אותות. עכשיו הגחליליות מראות לי את הדרך.',
 'zh-Hans':'我发了三次信号。现在，萤火虫在为我引路。',
 ko:'신호를 세 번 보냈다. 이제 반딧불이가 길을 안내한다.',
 sw:'Nilituma ishara tatu. Sasa vimulimuli vinanionyesha njia.'
}
export function localize(lang:string|undefined,it:boolean){
  const locale=lang&&Object.hasOwn(packs,lang)?lang:it?'it':'en'
  const book=packs[locale]
  const [frequency,mission,hold,find,heard]=signal[locale]
  const [wake,nav,run,last,split,beam]=book.lines
  const [memory,paused,away,carLabel,start,read,pages,skip,salt,shadow,brakes,steer,fault,metre]=book.actions
  return {guidance:beacon[locale],warnings:warnings[locale],sites:book.sites,frequency,mission,hold,find,heard,wake,nav,run,last,split,beam,memory,paused,away,carLabel,start,read,pages,skip,salt,shadow,brakes,steer,fault,metre}
}

// Short label, optional clue, hold action, second location hint, recovered transmission.
const signal:Record<string,[string,string,string,string,string]>={
  it:['La frequenza sommersa','Facoltativo · Sintonizza le due radio azzurre.','Tieni premuto','Cerca l’altra radio','«Ti sento.» Recuperi fino a 300 HP. I cavi rallentano.'],
  en:['Drowned frequency','Optional · Tune both blue radios.','Hold','Find the other radio','“I can hear you.” Restore up to 300 HP. The cables slow down.'],
  fr:['La fréquence engloutie','Facultatif · Règle les deux radios bleues.','Maintiens','Trouve l’autre radio','« Je t’entends. » Tu récupères jusqu’à 300 PV. Les câbles ralentissent.'],
  es:['Frecuencia sumergida','Opcional · Sintoniza las dos radios azules.','Mantén pulsado','Busca la otra radio','«Te oigo». Recuperas hasta 300 PS. Los cables van más despacio.'],
  ja:['沈んだ周波数','任意 · 青い無線機を2台とも調整しよう。','長押し','もう一台の無線機を探す','「聞こえるよ」HPが最大300回復し、ケーブルの動きが鈍くなる。'],
  uk:['Затонула частота','За бажанням · Налаштуй обидві блакитні рації.','Утримуй','Знайди другу рацію','«Я тебе чую». Відновлено до 300 HP. Кабелі сповільнилися.'],
  ru:['Затонувшая частота','По желанию · Настрой обе голубые рации.','Удерживай','Найди вторую рацию','«Я тебя слышу». Восстановлено до 300 HP. Кабели замедлились.'],
  pl:['Zatopiona częstotliwość','Opcjonalnie · Dostrój oba błękitne radia.','Przytrzymaj','Znajdź drugie radio','„Słyszę cię”. Odzyskujesz do 300 HP. Kable zwalniają.'],
  'pt-BR':['Frequência submersa','Opcional · Sintonize os dois rádios azuis.','Segure','Procure o outro rádio','“Estou te ouvindo.” Recupere até 300 HP. Os cabos ficam mais lentos.'],
  ar:['التردد الغارق','مهمة اختيارية · اضبط جهازي الراديو الأزرقين.','اضغط مطولًا','ابحث عن الراديو الآخر','«أسمعك». تستعيد حتى ٣٠٠ نقطة صحة وتتباطأ الكابلات.'],
  he:['התדר הטבוע','משימת רשות · כוון את שני מכשירי הרדיו הכחולים.','לחיצה ארוכה','מצא את הרדיו השני','״אני שומע אותך״. עד 300 נקודות חיים חוזרות והכבלים מאטים.'],
  'zh-Hans':['沉没的频率','支线任务 · 调好两台蓝色收音机。','长按','找到另一台收音机','“我听见了。”最多恢复300点生命值，线缆的速度下降。'],
  ko:['가라앉은 주파수','선택 · 파란 무전기 두 대의 주파수를 맞추세요.','길게 누르기','나머지 무전기 찾기','“들려요.” 체력이 최대 300 회복되고 케이블이 느려집니다.'],
  sw:['Masafa yaliyozama','Hiari · Rekebisha redio zote mbili za buluu.','Shikilia','Tafuta redio nyingine','“Nakusikia.” Unarejesha hadi HP 300. Nyaya zinapunguza kasi.']
}

// Short non-audio alternatives for the acoustic phases of the hunt.
const warnings:Record<string,[string,string,string,string,string]>={
 it:['Ascolta','Ti cerca','Si tende','Scatta','Luce inefficace'],
 fr:['Il écoute','Il te cherche','Il se tend','Il bondit','La lumière ne fait plus effet'],
 en:['Listening','Searching','Coiling','Lunging','Light resisted'],
 es:['Escucha','Te busca','Se tensa','Se lanza','Luz sin efecto'],
 ja:['聞き耳','捜索中','身構えた','突進','光の効果切れ'],
 uk:['Слухає','Шукає','Напружується','Ривок','Світло не діє'],
 ru:['Слушает','Ищет','Замер','Рывок','Свет не действует'],
 pl:['Słucha','Szuka','Napina się','Skok','Światło nie działa'],
 'pt-BR':['Ouvindo','Procurando','Em tensão','Avanço','Luz sem efeito'],
 ar:['ينصت','يبحث عنك','يتأهب','يندفع','الضوء بلا أثر'],
 he:['מקשיב','מחפש','נדרך','מסתער','האור לא משפיע'],
 'zh-Hans':['聆听','搜寻','蓄力','突袭','灯光失效'],
 ko:['듣는 중','수색 중','움츠린다','돌진','빛 효과 소진'],
 sw:['Anasikiliza','Anakutafuta','Anajiandaa','Anavamia','Mwanga hauna athari']
}
