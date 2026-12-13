const en={
 wake:'Wake the screen',welcome:'Welcome',file:'File',view:'View',open:'Open',close:'Close',
 info:'Get Info',background:'Change background',about:'About This Mac',clock:'Clock',
 hint:'Double-click or double-tap “Camera mia”',enter:'Open Camera mia',note:'Notes',save:'Save',
 saved:'Saved on this device',local:'Notes stay in this browser.',empty:'No notes',sound:'Sound',on:'On',off:'Off'
}
type ClassicCopy=typeof en
const copy:Record<string,ClassicCopy>={
 en,
 it:{
  wake:'Attiva lo schermo',welcome:'Benvenuto',file:'File',view:'Vista',open:'Apri',close:'Chiudi',
  info:'Informazioni',background:'Cambia sfondo',about:'Informazioni sul Mac',clock:'Orologio',
  hint:'Doppio clic o doppio tocco su «Camera mia»',enter:'Apri Camera mia',note:'Appunti',save:'Salva',
  saved:'Salvato su questo dispositivo',local:'Gli appunti rimangono in questo browser.',empty:'Nessun appunto',sound:'Suono',on:'Attivo',off:'Disattivo'
 },
 es:{
  wake:'Activa la pantalla',welcome:'Bienvenido',file:'Archivo',view:'Ver',open:'Abrir',close:'Cerrar',
  info:'Información',background:'Cambiar fondo',about:'Acerca de este Mac',clock:'Reloj',
  hint:'Haz doble clic o toca dos veces «Camera mia»',enter:'Abrir Camera mia',note:'Notas',save:'Guardar',
  saved:'Guardado en este dispositivo',local:'Las notas se quedan en este navegador.',empty:'Sin notas',sound:'Sonido',on:'Activado',off:'Desactivado'
 },
 ja:{
  wake:'画面をオンにする',welcome:'ようこそ',file:'ファイル',view:'表示',open:'開く',close:'閉じる',
  info:'情報を見る',background:'背景を変更',about:'このMacについて',clock:'時計',
  hint:'「Camera mia」をダブルクリックまたはダブルタップ',enter:'「Camera mia」を開く',note:'メモ',save:'保存',
  saved:'このデバイスに保存しました',local:'メモはこのブラウザ内にのみ保存されます。',empty:'メモはありません',sound:'サウンド',on:'オン',off:'オフ'
 },
 uk:{
  wake:'Увімкніть екран',welcome:'Вітаємо',file:'Файл',view:'Вигляд',open:'Відкрити',close:'Закрити',
  info:'Відомості',background:'Змінити тло',about:'Про цей Mac',clock:'Годинник',
  hint:'Двічі клацніть «Camera mia» або двічі торкніться значка',enter:'Відкрити «Camera mia»',note:'Нотатки',save:'Зберегти',
  saved:'Збережено на цьому пристрої',local:'Нотатки зберігаються лише в цьому браузері.',empty:'Нотаток немає',sound:'Звук',on:'Увімкнено',off:'Вимкнено'
 },
 ru:{
  wake:'Включите экран',welcome:'Добро пожаловать',file:'Файл',view:'Вид',open:'Открыть',close:'Закрыть',
  info:'Свойства',background:'Сменить фон',about:'Об этом Mac',clock:'Часы',
  hint:'Дважды щёлкните «Camera mia» или дважды коснитесь значка',enter:'Открыть «Camera mia»',note:'Заметки',save:'Сохранить',
  saved:'Сохранено на этом устройстве',local:'Заметки остаются только в этом браузере.',empty:'Нет заметок',sound:'Звук',on:'Вкл.',off:'Выкл.'
 },
 pl:{
  wake:'Włącz ekran',welcome:'Witamy',file:'Plik',view:'Widok',open:'Otwórz',close:'Zamknij',
  info:'Informacje',background:'Zmień tło',about:'Ten Mac',clock:'Zegar',
  hint:'Kliknij lub stuknij dwukrotnie ikonę „Camera mia”',enter:'Otwórz „Camera mia”',note:'Notatki',save:'Zachowaj',
  saved:'Zapisano na tym urządzeniu',local:'Notatki pozostają w tej przeglądarce.',empty:'Brak notatek',sound:'Dźwięk',on:'Wł.',off:'Wył.'
 },
 'pt-BR':{
  wake:'Ative a tela',welcome:'Boas-vindas',file:'Arquivo',view:'Visualizar',open:'Abrir',close:'Fechar',
  info:'Obter informações',background:'Mudar fundo',about:'Sobre Este Mac',clock:'Relógio',
  hint:'Clique ou toque duas vezes em “Camera mia”',enter:'Abrir Camera mia',note:'Notas',save:'Salvar',
  saved:'Salvo neste dispositivo',local:'As notas ficam neste navegador.',empty:'Nenhuma nota',sound:'Som',on:'Ativado',off:'Desativado'
 },
 ar:{
  wake:'شغّل الشاشة',welcome:'مرحبًا',file:'ملف',view:'عرض',open:'فتح',close:'إغلاق',
  info:'معلومات',background:'تغيير الخلفية',about:'حول هذا الـ Mac',clock:'الساعة',
  hint:'انقر أو اضغط مرتين على «Camera mia»',enter:'فتح «Camera mia»',note:'ملاحظات',save:'حفظ',
  saved:'تم الحفظ على هذا الجهاز',local:'تبقى الملاحظات في هذا المتصفح فقط.',empty:'لا توجد ملاحظات',sound:'الصوت',on:'مفعّل',off:'متوقف'
 },
 he:{
  wake:'הפעלת המסך',welcome:'ברוכים הבאים',file:'קובץ',view:'תצוגה',open:'פתיחה',close:'סגירה',
  info:'מידע',background:'שינוי הרקע',about:'אודות Mac זה',clock:'שעון',
  hint:'לחצו פעמיים או הקישו פעמיים על ״Camera mia״',enter:'פתיחת ״Camera mia״',note:'פתקים',save:'שמירה',
  saved:'נשמר במכשיר זה',local:'הפתקים נשמרים בדפדפן זה בלבד.',empty:'אין פתקים',sound:'צליל',on:'פעיל',off:'כבוי'
 },
 'zh-Hans':{
  wake:'唤醒屏幕',welcome:'欢迎',file:'文件',view:'显示',open:'打开',close:'关闭',
  info:'显示简介',background:'更换背景',about:'关于本机',clock:'时钟',
  hint:'双击或轻点两下“Camera mia”',enter:'打开“Camera mia”',note:'备忘录',save:'保存',
  saved:'已保存到此设备',local:'备忘录仅保存在此浏览器中。',empty:'暂无备忘录',sound:'声音',on:'开',off:'关'
 },
 ko:{
  wake:'화면 켜기',welcome:'환영합니다',file:'파일',view:'보기',open:'열기',close:'닫기',
  info:'정보 가져오기',background:'배경 변경',about:'이 Mac에 관하여',clock:'시계',
  hint:'‘Camera mia’를 이중 클릭하거나 두 번 탭하세요',enter:'‘Camera mia’ 열기',note:'메모',save:'저장',
  saved:'이 기기에 저장됨',local:'메모는 이 브라우저에만 저장됩니다.',empty:'메모 없음',sound:'사운드',on:'켬',off:'끔'
 },
 sw:{
  wake:'Washa skrini',welcome:'Karibu',file:'Faili',view:'Mwonekano',open:'Fungua',close:'Funga',
  info:'Taarifa',background:'Badili mandharinyuma',about:'Kuhusu Mac hii',clock:'Saa',
  hint:'Bofya au gusa “Camera mia” mara mbili',enter:'Fungua Camera mia',note:'Madokezo',save:'Hifadhi',
  saved:'Imehifadhiwa kwenye kifaa hiki',local:'Madokezo hubaki kwenye kivinjari hiki pekee.',empty:'Hakuna madokezo',sound:'Sauti',on:'Imewashwa',off:'Imezimwa'
 },
 fr:{
  wake:'Activez l’écran',welcome:'Bienvenue',file:'Fichier',view:'Présentation',open:'Ouvrir',close:'Fermer',
  info:'Lire les informations',background:'Changer le fond',about:'À propos de ce Mac',clock:'Horloge',
  hint:'Double-cliquez ou touchez deux fois « Camera mia »',enter:'Ouvrir Camera mia',note:'Notes',save:'Enregistrer',
  saved:'Enregistré sur cet appareil',local:'Les notes restent dans ce navigateur.',empty:'Aucune note',sound:'Son',on:'Activé',off:'Désactivé'
 }
}

export function classicCopy(lang:string):ClassicCopy{
 return Object.prototype.hasOwnProperty.call(copy,lang)?copy[lang]:en
}
