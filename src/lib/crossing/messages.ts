import {tideText} from './tide-copy.ts'
import {chapters as echoChapters} from './echo-copy.ts'
import {libretto} from './filo-copy.ts'
import {chapters as campaign} from './chapters.ts'
import {theatreMenu} from './theatre-menu.ts'
const rows:Record<string,string[]>={
 fr:['Violence','Continuer','Chapitres','Pleine mer','La forêt du retour','Les os de Rome','Dernière séance','Torche','Courir','Utiliser','Passer','Voix','Reprendre au dernier point','Rideau','Fin','Chargement interrompu','Faites glisser pour regarder. Un clic centre et bloque la souris. Échap la libère.','Stick gauche pour bouger. Glisse pour regarder. Touche Courir pour changer de vitesse.','Prologue','Commencer en mer','Repartir en mer'],
 it:['Sangue, terrore corporeo e minacce ravvicinate. Dialogo in inglese con sottotitoli.','Continua','Capitoli','Mare aperto','Selva di ritorno','Ossa di Roma','Ultimo spettacolo','Torcia','Corri','Usa','Salta','Voci','Riparti dal salvataggio','La sala si svuota','Hai restituito la voce a chi era rimasto fuori campo. Fine del terzo capitolo.','Caricamento interrotto','Trascina per guardare. Un clic blocca il mouse al centro. Esc per liberarlo.','Leva sinistra per muoverti. Trascina per guardare. Tocca Corri per alternare il passo.','Prologo','Inizia dal mare','Riparti dal mare'],
 en:['Blood, body horror and close encounters. English dialogue with captions.','Continue','Chapters','Open water','The returning grove','Bones of Rome','Last screening','Flashlight','Run','Use','Skip','Voices','Retry checkpoint','The theatre empties','You gave a voice to those left out of the picture. End of chapter three.','Loading interrupted','Drag to look. Click to lock the mouse to the centre. Press Esc to release it.','Left stick to move. Drag to look. Tap Run to change pace.','Prologue','Start at sea','Restart at sea'],
 es:['Sangre, horror corporal y encuentros cercanos. Diálogo en inglés con subtítulos.','Continuar','Capítulos','Mar abierto','El bosque del regreso','Huesos de Roma','Última sesión','Linterna','Correr','Usar','Saltar','Voces','Desde el punto de control','La sala se vacía','Has devuelto la voz a quienes quedaron fuera de plano. Fin del tercer capítulo.','Carga interrumpida','Arrastra para mirar. Haz clic para fijar el ratón en el centro. Pulsa Esc para soltarlo.','Muévete con la palanca izquierda. Arrastra para mirar. Toca Correr para cambiar de ritmo.','Prólogo','Empezar en el mar','Volver a empezar en el mar'],
 ja:['流血、身体の変形、至近距離の恐怖表現があります。音声は英語、字幕付き。','続きから','チャプター','大海原','帰還の森','ローマの骨','最後の上映','懐中電灯','走る','使う','スキップ','音声','セーブ地点から','無人の劇場','画面の外に消えた人々の声を取り戻した。第三章 終。','読み込み中断','ドラッグで視点を移動。クリックでポインターを中央に固定し、Esc で解除。','左スティックで移動、ドラッグで視点を操作。「走る」で速度を変更。','プロローグ','海から始める','海からやり直す'],
 uk:['Кров, тілесний горор і небезпека впритул. Англійська озвучка з субтитрами.','Далі','Розділи','Відкрите море','Гай повернення','Кістки Рима','Останній сеанс','Ліхтар','Біг','Дія','Пропустити','Голоси','Від точки збереження','Зала порожніє','Ти повертаєш голос тим, хто залишився за кадром. Кінець третього розділу.','Завантаження перервано','Тягніть мишу, щоб озирнутися. Клацніть, щоб зафіксувати курсор у центрі. Esc звільняє курсор.','Лівий стік для руху. Проведи, щоб озирнутися. Торкнися кнопки бігу для зміни темпу.','Пролог','Почати в морі','Почати заново в морі'],
 ru:['Кровь, телесный ужас и угроза вблизи. Английская речь с субтитрами.','Продолжить','Главы','Открытое море','Лес возвращения','Кости Рима','Последний сеанс','Фонарь','Бег','Действие','Пропустить','Голоса','С места сохранения','Зал пустеет','Теперь слышны голоса тех, кто остался за кадром. Конец третьей главы.','Загрузка прервана','Ведите мышью с зажатой кнопкой, чтобы осмотреться. Щелчок закрепляет курсор в центре, Esc освобождает его.','Левый стик для движения. Проведи, чтобы осмотреться. Нажми «Бег» для смены темпа.','Пролог','Начать в море','Начать заново в море'],
 pl:['Krew, makabryczne deformacje i bliskie zagrożenia. Dialogi po angielsku z napisami.','Kontynuuj','Rozdziały','Otwarte morze','Las powrotu','Kości Rzymu','Ostatni seans','Latarka','Bieg','Użyj','Pomiń','Głosy','Od punktu zapisu','Sala pustoszeje','Przywracasz głos tym, którzy zostali poza kadrem. Koniec trzeciego rozdziału.','Przerwano ładowanie','Przeciągnij, by się rozejrzeć. Kliknij, aby zablokować kursor pośrodku. Esc zwalnia kursor.','Lewy drążek steruje ruchem. Przeciągnij, aby się rozejrzeć. Dotknij Bieg, aby zmienić tempo.','Prolog','Zacznij na morzu','Zacznij od nowa na morzu'],
 'pt-BR':['Sangue, horror corporal e ameaças de perto. Diálogos em inglês com legendas.','Continuar','Capítulos','Mar aberto','Floresta do retorno','Ossos de Roma','Última sessão','Lanterna','Correr','Usar','Pular','Vozes','Do ponto salvo','A sala se esvazia','Você devolveu a voz a quem ficou fora de quadro. Fim do terceiro capítulo.','Carregamento interrompido','Arraste para olhar. Clique para fixar o mouse no centro. Pressione Esc para soltá-lo.','Mova com o controle esquerdo. Arraste para olhar. Toque em Correr para mudar o ritmo.','Prólogo','Começar no mar','Recomeçar no mar'],
 ar:['دماء ورعب جسدي ومواجهات قريبة. حوار بالإنجليزية مع نص على الشاشة.','متابعة','الفصول','البحر المفتوح','غابة العودة','عظام روما','العرض الأخير','مصباح','ركض','استخدم','تخطّ','الأصوات','من نقطة الحفظ','تفرغ القاعة','أعدت الصوت إلى من بقوا خارج الإطار. نهاية الفصل الثالث.','توقف التحميل','اسحب لتغيير اتجاه النظر. انقر لتثبيت المؤشر في المنتصف واضغط على Esc لتحريره.','تحرّك بالعصا اليسرى واسحب للنظر حولك. اضغط على ركض لتغيير السرعة.','المقدمة','ابدأ في البحر','أعد اللعب من البحر'],
 he:['דם, אימת גוף ומפגשים מקרוב. דיאלוג באנגלית עם כתוביות.','המשך','פרקים','ים פתוח','יער השיבה','עצמות רומא','הקרנה אחרונה','פנס','ריצה','שימוש','דילוג','קולות','מנקודת השמירה','האולם מתרוקן','הקול חזר למי שנותרו מחוץ לתמונה. סוף הפרק השלישי.','הטעינה נקטעה','גוררים כדי להביט סביב. לחיצה מקבעת את הסמן במרכז. מקש Esc משחרר אותו.','זזים בעזרת המוט השמאלי וגוררים כדי להביט. לחיצה על ריצה משנה את הקצב.','פרולוג','להתחיל בים','להתחיל מחדש בים'],
 'zh-Hans':['包含血腥、身体异变和近距离惊吓。英语对白，带字幕。','继续','章节','远海','归来之林','罗马遗骨','末场放映','手电筒','奔跑','使用','跳过','人声','从存档点重试','人去场空','你让画面之外的人重新发出了声音。第三章完。','加载中断','拖动调整视角。单击将鼠标锁定在中心，按 Esc 解锁。','用左摇杆移动，拖动观察。点击“奔跑”切换速度。','序章','从海上开始','从海上重新开始'],
 ko:['유혈, 신체 변형과 가까운 거리에서의 공포 연출이 있습니다. 영어 대사와 자막이 제공됩니다.','계속','챕터','먼바다','귀환의 숲','로마의 뼈','마지막 상영','손전등','달리기','사용','건너뛰기','목소리','저장 지점부터','텅 빈 상영관','화면 밖에 있던 이들의 목소리를 되찾았다. 3장 끝.','불러오기 중단','드래그하여 둘러보세요. 클릭하면 커서가 중앙에 고정되고 Esc를 누르면 해제됩니다.','왼쪽 스틱으로 이동하고 드래그하여 둘러보세요. 달리기를 누르면 속도가 바뀝니다.','프롤로그','바다에서 시작','바다에서 다시 시작'],
 sw:['Damu, mabadiliko ya kutisha ya mwili na hatari za karibu. Mazungumzo ya Kiingereza yenye manukuu.','Endelea','Sura','Bahari kuu','Msitu wa kurudi','Mifupa ya Roma','Onyesho la mwisho','Tochi','Kimbia','Tumia','Ruka','Sauti za wahusika','Anza ulipohifadhi','Ukumbi unabaki tupu','Umerudisha sauti kwa watu waliokuwa nje ya picha. Mwisho wa sura ya tatu.','Upakiaji umekatizwa','Buruta ili kutazama. Bofya kufunga kishale katikati. Bonyeza Esc kukiachia.','Tumia kidhibiti cha kushoto kusonga. Buruta ili kutazama. Gusa Kimbia kubadili mwendo.','Utangulizi','Anza baharini','Anza tena baharini']
}
const extension:Record<string,{flight:string;ether:string;mars:string;return:string;bari:string;warning:string}>={
 "it": {
  "flight": "Il gigante di Manhattan",
  "ether": "Le stanze del margine",
  "mars": "Il tempio di Marte",
  "return": "La Terra ricucita",
  "bari": "Bari Vecchia",
  "warning": "Violenza grafica, orrore corporeo e sostanze immaginarie. Voci sintetiche e sottotitoli."
 },
 "en": {
  "flight": "The Manhattan giant",
  "ether": "Rooms at the edge",
  "mars": "The temple of Mars",
  "return": "Earth, mended",
  "bari": "Old Bari",
  "warning": "Graphic violence, body horror and fictional substances. Synthetic voices and subtitles."
 },
 "fr": {
  "flight": "Le géant de Manhattan",
  "ether": "Les chambres du bord",
  "mars": "Le temple de Mars",
  "return": "La Terre recousue",
  "bari": "Le vieux Bari",
  "warning": "Violence graphique, horreur corporelle et substances fictives. Voix de synthèse et sous-titres."
 },
 "es": {
  "flight": "El gigante de Manhattan",
  "ether": "Cuartos del margen",
  "mars": "El templo de Marte",
  "return": "La Tierra cosida",
  "bari": "Bari Vieja",
  "warning": "Violencia gráfica, terror corporal y sustancias ficticias. Voces sintéticas y subtítulos."
 },
 "pt-BR": {
  "flight": "O gigante de Manhattan",
  "ether": "Quartos à margem",
  "mars": "O templo de Marte",
  "return": "A Terra costurada",
  "bari": "Bari antiga",
  "warning": "Violência gráfica, horror corporal e substâncias fictícias. Vozes sintéticas e legendas."
 },
 "ja": {
  "flight": "マンハッタンの巨人",
  "ether": "境界の部屋",
  "mars": "火星の神殿",
  "return": "縫い合わせた地球",
  "bari": "バーリ旧市街",
  "warning": "流血と暴力、身体の変形、架空の薬物表現。合成音声と字幕。"
 },
 "zh-Hans": {
  "flight": "曼哈顿巨人",
  "ether": "边缘房间",
  "mars": "火星神殿",
  "return": "缝合的地球",
  "bari": "巴里老城",
  "warning": "血腥暴力、身体恐怖与虚构药物。合成语音和字幕。"
 },
 "ko": {
  "flight": "맨해튼의 거인",
  "ether": "경계의 방",
  "mars": "화성 신전",
  "return": "봉합된 지구",
  "bari": "바리 구시가지",
  "warning": "유혈과 폭력, 신체 변형, 가상의 약물. 합성 음성과 자막."
 },
 "ar": {
  "flight": "عملاق مانهاتن",
  "ether": "غرف الهامش",
  "mars": "معبد المريخ",
  "return": "الأرض الملتئمة",
  "bari": "باري القديمة",
  "warning": "عنف دموي ورعب جسدي ومواد خيالية. أصوات اصطناعية وترجمة."
 },
 "he": {
  "flight": "ענק מנהטן",
  "ether": "חדרי השוליים",
  "mars": "מקדש מאדים",
  "return": "כדור הארץ המאוחה",
  "bari": "בארי העתיקה",
  "warning": "אלימות קשה, אימה גופנית וחומרים בדיוניים. קול סינתטי וכתוביות."
 },
 "pl": {
  "flight": "Olbrzym z Manhattanu",
  "ether": "Pokoje na skraju",
  "mars": "Świątynia Marsa",
  "return": "Zszyta Ziemia",
  "bari": "Stare Bari",
  "warning": "Drastyczna przemoc, horror cielesny i fikcyjne substancje. Głosy syntetyczne i napisy."
 },
 "ru": {
  "flight": "Гигант Манхэттена",
  "ether": "Комнаты на краю",
  "mars": "Храм Марса",
  "return": "Сшитая Земля",
  "bari": "Старый Бари",
  "warning": "Кровь, телесный ужас и вымышленные вещества. Синтетические голоса и субтитры."
 },
 "uk": {
  "flight": "Велетень Мангеттена",
  "ether": "Кімнати на краю",
  "mars": "Храм Марса",
  "return": "Зшита Земля",
  "bari": "Старе Барі",
  "warning": "Кров, тілесний жах і вигадані речовини. Синтетичні голоси й субтитри."
 },
 "sw": {
  "flight": "Jitu la Manhattan",
  "ether": "Vyumba vya ukingo",
  "mars": "Hekalu la Mirihi",
  "return": "Dunia iliyounganishwa",
  "bari": "Bari ya zamani",
  "warning": "Vurugu, damu, hofu ya mwili na vitu vya kubuni. Sauti sanisi na manukuu."
 }
}
export function labels(lang:string){
 const [,next,chapters,sea,forest,rome,cinema,light,run,use,skip,voices,retry,,,error,lock,touch,prologue,startSea,restartSea]=rows[lang]??rows.en
 const {warning,...more}=extension[lang]??extension.en
 const theatre=theatreMenu(lang)
 const [tide,print,bindery]=tideText(lang).titles
 const [roofs,rail,choir]=echoChapters(lang)
 const {room:copy,thread,tail}=libretto(lang)
 const titles={sea,forest,rome,cinema,...more,theatre:theatre.title,tide,print,bindery,roofs,rail,choir,copy,thread}
 return {warning,next,chapters,names:campaign.map(({key})=>titles[key]),light,run,use,skip,voices,retry,end:thread,final:tail,error,lock,touch,theatre,prologue,startSea,restartSea}
}
