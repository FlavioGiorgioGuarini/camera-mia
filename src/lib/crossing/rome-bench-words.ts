// Short command labels are also used in the three-column touch layout.
type Bench = readonly [
 inspect:string,launch:string,reference:string,maker:string,parts:string,spread:string,
 part:string,all:string,simulation:string,visual:string,cutaway:string,orbit:string,
 isolate:string,reset:string,closer:string,farther:string,rotate:string
]
const words:Record<string,Bench>={
 it:['Esploso','Partenza','Scheda tecnica','Costruttore','Ricambi','Apertura esploso','Componente 3D','Modello completo','Simulazione di gioco','Componente visivo','Motore in sezione','mesh auto · trascina per ruotare','Isola','Intera','Avvicina','Allontana','Ruota con le frecce'],
 en:['Explode','Launch','Reference specs','Manufacturer','Parts','Exploded view','3D part','Whole model','Game simulation','Visual part','Engine cutaway','car meshes · drag to orbit','Isolate','Reset','Zoom in','Zoom out','Rotate with the arrow keys'],
 es:['Despiece','Salida','Ficha técnica','Fabricante','Piezas','Separación de piezas','Pieza 3D','Modelo completo','Simulación de juego','Pieza visual','Corte del motor','mallas · arrastra para girar','Aislar','Todo','Acercar','Alejar','Gira con las flechas'],
 fr:['Éclaté','Départ','Fiche technique','Constructeur','Pièces','Écart des pièces','Pièce 3D','Modèle complet','Simulation du jeu','Élément visuel','Moteur en coupe','maillages · glisser pour tourner','Isoler','Tout','Zoom avant','Zoom arrière','Faire pivoter avec les flèches'],
 'pt-BR':['Explodir','Largada','Ficha técnica','Fabricante','Peças','Separação das peças','Peça 3D','Modelo completo','Simulação do jogo','Peça visual','Motor em corte','malhas · arraste para girar','Isolar','Tudo','Aproximar','Afastar','Gire com as setas'],
 pl:['Rozłóż','Start','Dane techniczne','Producent','Części','Rozsunięcie części','Część 3D','Cały model','Symulacja w grze','Element wizualny','Przekrój silnika','siatek · przeciągnij, aby obrócić','Izoluj','Całość','Przybliż','Oddal','Obracaj strzałkami'],
 uk:['Розбір','Старт','Технічні дані','Виробник','Запчастини','Розсування деталей','3D-деталь','Уся модель','Ігрова симуляція','Візуальна деталь','Двигун у розрізі','сіток · тягніть, щоб обертати','Окремо','Усе','Наблизити','Віддалити','Обертайте стрілками'],
 ru:['Разбор','Старт','Характеристики','Производитель','Запчасти','Раздвижение деталей','3D-деталь','Вся модель','Игровая симуляция','Элемент модели','Двигатель в разрезе','сеток · тяните для поворота','Отдельно','Всё','Приблизить','Отдалить','Вращайте стрелками'],
 ja:['分解','発進','主要諸元','メーカー','部品','分解の度合い','3Dパーツ','モデル全体','ゲーム内の仕様','モデル部品','エンジン断面','メッシュ · ドラッグで回転','単独表示','全体','拡大','縮小','矢印キーで回転'],
 'zh-Hans':['分解','出发','技术参数','制造商','零件','零件分离程度','3D 零件','完整模型','游戏模拟','模型部件','发动机剖面','个网格 · 拖动旋转','单独显示','整体','放大','缩小','按方向键旋转'],
 ko:['분해','출발','차량 제원','제조사','부품','부품 분리 정도','3D 부품','전체 모델','게임 시뮬레이션','모델 부품','엔진 단면','개 메시 · 드래그하여 회전','분리','전체','확대','축소','화살표 키로 회전'],
 ar:['تفكيك','انطلاق','المواصفات','الشركة المصنّعة','القطع','تباعد القطع','قطعة ثلاثية الأبعاد','النموذج الكامل','محاكاة في اللعبة','جزء من النموذج','مقطع المحرك','مجسّمات · اسحب للتدوير','عزل','الكل','تقريب','إبعاد','استخدم الأسهم للتدوير'],
 he:['פירוק','זינוק','מפרט טכני','יצרן','חלפים','מרווח בין החלקים','חלק תלת־ממדי','דגם מלא','הדמיה במשחק','חלק בדגם','חתך המנוע','רשתות · גרירה לסיבוב','בידוד','הכול','הגדלה','הקטנה','סיבוב באמצעות החצים'],
 sw:['Tenganisha','Anza','Vipimo','Mtengenezaji','Vipuri','Nafasi kati ya vipuri','Kipande cha 3D','Muundo kamili','Uigaji wa mchezo','Kipande cha muundo','Sehemu ya ndani ya injini','miundo · buruta kuzungusha','Tenga','Yote','Kuza','Punguza','Zungusha kwa vitufe vya mishale']
}
export function benchWords(lang:string){
 const [inspect,launch,reference,maker,parts,spread,part,all,simulation,visual,cutaway,orbit,isolate,reset,closer,farther,rotate]=words[lang]??words.en
 return {inspect,launch,reference,maker,parts,spread,part,all,simulation,visual,cutaway,orbit,isolate,reset,closer,farther,rotate}
}
