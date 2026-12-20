import type domain from '../../domain-text.json'

const it={
 sound:'Audio',screen:'Grafica',controls:'Comandi',access:'Accessibilità',
 subtitles:'Sottotitoli',names:'Mostra nomi',size:'Dimensione testo',
 props:'Oggetti dei personaggi',talisman:'Talismano di protezione',effects:'Effetti sonori',reset:'Ripristina',
 mixerHelp:'Regola voci, musica ed effetti separatamente.',
 screenHelp:'Scegli il livello di dettaglio adatto al dispositivo.',
 accessHelp:'Adatta testi e animazioni per seguire meglio le scene.',
 controlsHelp:'Regola la sensibilità della visuale.'
}

const copy={
 it,
 en:{
  sound:'Audio',screen:'Graphics',controls:'Controls',access:'Accessibility',
  subtitles:'Subtitles',names:'Show names',size:'Text size',
  props:'Character props',talisman:'Protective talisman',effects:'Sound effects',reset:'Reset',
  mixerHelp:'Adjust voices, music and effects separately.',
  screenHelp:'Choose a level of detail that suits your device.',
  accessHelp:'Adjust text and animations to make scenes easier to follow.',
  controlsHelp:'Adjust how quickly the camera turns.'
 },
 es:{
  sound:'Audio',screen:'Gráficos',controls:'Controles',access:'Accesibilidad',
  subtitles:'Subtítulos',names:'Mostrar nombres',size:'Tamaño del texto',
  props:'Objetos de los personajes',talisman:'Talismán protector',effects:'Efectos de sonido',reset:'Restablecer',
  mixerHelp:'Ajusta las voces, la música y los efectos por separado.',
  screenHelp:'Elige el nivel de detalle adecuado para tu dispositivo.',
  accessHelp:'Adapta el texto y las animaciones para seguir mejor las escenas.',
  controlsHelp:'Ajusta la sensibilidad de la cámara.'
 },
 fr:{
  sound:'Audio',screen:'Graphismes',controls:'Commandes',access:'Accessibilité',
  subtitles:'Sous-titres',names:'Afficher les noms',size:'Taille du texte',
  props:'Accessoires des personnages',talisman:'Talisman protecteur',effects:'Effets sonores',reset:'Réinitialiser',
  mixerHelp:'Réglez séparément les voix, la musique et les effets.',
  screenHelp:'Choisissez le niveau de détail adapté à votre appareil.',
  accessHelp:'Adaptez le texte et les animations pour mieux suivre les scènes.',
  controlsHelp:'Réglez la sensibilité de la caméra.'
 },
 'pt-BR':{
  sound:'Áudio',screen:'Gráficos',controls:'Controles',access:'Acessibilidade',
  subtitles:'Legendas',names:'Mostrar nomes',size:'Tamanho do texto',
  props:'Objetos dos personagens',talisman:'Talismã de proteção',effects:'Efeitos sonoros',reset:'Restaurar',
  mixerHelp:'Ajuste as vozes, a música e os efeitos separadamente.',
  screenHelp:'Escolha o nível de detalhe ideal para o seu dispositivo.',
  accessHelp:'Ajuste o texto e as animações para acompanhar melhor as cenas.',
  controlsHelp:'Ajuste a sensibilidade da câmera.'
 },
 pl:{
  sound:'Dźwięk',screen:'Grafika',controls:'Sterowanie',access:'Dostępność',
  subtitles:'Napisy',names:'Pokaż imiona',size:'Rozmiar tekstu',
  props:'Rekwizyty postaci',talisman:'Talizman ochronny',effects:'Efekty dźwiękowe',reset:'Przywróć domyślne',
  mixerHelp:'Ustaw osobno głośność głosów, muzyki i efektów.',
  screenHelp:'Wybierz poziom szczegółów odpowiedni dla urządzenia.',
  accessHelp:'Dostosuj tekst i animacje, by łatwiej śledzić przebieg scen.',
  controlsHelp:'Dostosuj czułość kamery.'
 },
 uk:{
  sound:'Звук',screen:'Графіка',controls:'Керування',access:'Доступність',
  subtitles:'Субтитри',names:'Показувати імена',size:'Розмір тексту',
  props:'Реквізит персонажів',talisman:'Захисний талісман',effects:'Звукові ефекти',reset:'Скинути',
  mixerHelp:'Налаштуй гучність голосів, музики й ефектів окремо.',
  screenHelp:'Вибери рівень деталізації для свого пристрою.',
  accessHelp:'Налаштуй текст і анімацію, щоб легше стежити за подіями.',
  controlsHelp:'Налаштуй чутливість камери.'
 },
 ru:{
  sound:'Звук',screen:'Графика',controls:'Управление',access:'Спецвозможности',
  subtitles:'Субтитры',names:'Показывать имена',size:'Размер текста',
  props:'Реквизит персонажей',talisman:'Защитный талисман',effects:'Звуковые эффекты',reset:'Сбросить',
  mixerHelp:'Настрой громкость голосов, музыки и эффектов по отдельности.',
  screenHelp:'Выбери уровень детализации для своего устройства.',
  accessHelp:'Настрой текст и анимацию, чтобы легче следить за действием.',
  controlsHelp:'Настрой чувствительность камеры.'
 },
 ar:{
  sound:'الصوت',screen:'الرسومات',controls:'التحكم',access:'إمكانية الوصول',
  subtitles:'الترجمة',names:'إظهار الأسماء',size:'حجم النص',
  props:'أغراض الشخصيات',talisman:'تعويذة للحماية',effects:'المؤثرات الصوتية',reset:'إعادة الضبط',
  mixerHelp:'اضبط مستوى الحوار والموسيقى والمؤثرات كلًّا على حدة.',
  screenHelp:'اختر مستوى التفاصيل المناسب لجهازك.',
  accessHelp:'عدّل النصوص والحركة لتسهيل متابعة المشاهد.',
  controlsHelp:'اضبط حساسية حركة الكاميرا.'
 },
 he:{
  sound:'שמע',screen:'גרפיקה',controls:'שליטה',access:'נגישות',
  subtitles:'כתוביות',names:'הצגת שמות',size:'גודל הטקסט',
  props:'אביזרי הדמויות',talisman:'קמע הגנה',effects:'אפקטים קוליים',reset:'איפוס',
  mixerHelp:'מכוונים בנפרד את עוצמת הקולות, המוזיקה והאפקטים.',
  screenHelp:'בוחרים את רמת הפירוט המתאימה למכשיר.',
  accessHelp:'מתאימים את הטקסט וההנפשות כדי להקל על המעקב אחר המתרחש.',
  controlsHelp:'מכוונים את רגישות המצלמה.'
 },
 ja:{
  sound:'サウンド',screen:'グラフィック',controls:'操作',access:'アクセシビリティ',
  subtitles:'字幕',names:'名前を表示',size:'文字サイズ',
  props:'キャラクターの小道具',talisman:'守護のお守り',effects:'効果音',reset:'リセット',
  mixerHelp:'ボイス、音楽、効果音の音量を個別に調整します。',
  screenHelp:'端末に合った描画の細かさを選びます。',
  accessHelp:'場面を把握しやすいように文字やアニメーションを調整します。',
  controlsHelp:'視点移動の感度を調整します。'
 },
 'zh-Hans':{
  sound:'音频',screen:'画面',controls:'操作',access:'辅助功能',
  subtitles:'字幕',names:'显示姓名',size:'文字大小',
  props:'角色道具',talisman:'守护护符',effects:'音效',reset:'重置',
  mixerHelp:'分别调节人声、音乐和音效的音量。',
  screenHelp:'选择适合当前设备的画面细节等级。',
  accessHelp:'调整文字和动画，让场景更容易看懂。',
  controlsHelp:'调整视角灵敏度。'
 },
 ko:{
  sound:'오디오',screen:'그래픽',controls:'조작',access:'접근성',
  subtitles:'자막',names:'이름 표시',size:'글자 크기',
  props:'캐릭터 소품',talisman:'수호 부적',effects:'효과음',reset:'초기화',
  mixerHelp:'음성, 음악, 효과음의 볼륨을 따로 조절합니다.',
  screenHelp:'기기에 맞는 그래픽 품질을 선택합니다.',
  accessHelp:'장면을 더 쉽게 이해할 수 있도록 글자와 애니메이션을 조절합니다.',
  controlsHelp:'시점 이동 감도를 조절합니다.'
 },
 sw:{
  sound:'Sauti',screen:'Picha',controls:'Vidhibiti',access:'Ufikivu',
  subtitles:'Manukuu',names:'Onyesha majina',size:'Ukubwa wa maandishi',
  props:'Vifaa vya wahusika',talisman:'Hirizi ya ulinzi',effects:'Athari za sauti',reset:'Rejesha mipangilio',
  mixerHelp:'Rekebisha sauti za wahusika, muziki na athari za sauti kila moja kivyake.',
  screenHelp:'Chagua kiwango cha maelezo ya picha kinachofaa kifaa chako.',
  accessHelp:'Rekebisha maandishi na uhuishaji ili ufuatilie matukio kwa urahisi.',
  controlsHelp:'Rekebisha kasi ya kugeuza kamera.'
 }
} satisfies Record<keyof typeof domain,typeof it>

export function stageCopy(lang:string){
 return Object.hasOwn(copy,lang)?copy[lang as keyof typeof copy]:copy.en
}
