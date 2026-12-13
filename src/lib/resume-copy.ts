const labels:Record<string,string>={
 it:'Scarica il CV|Dossier completo|Candidature|Europa|Stati Uniti|Pagina|Leggi il CV con un clic',
 en:'Download CV|Full dossier|Job applications|Europe|United States|Page|Click once to read the CV',
 es:'Descargar el CV|Dossier completo|Candidaturas|Europa|Estados Unidos|Página|Un clic para leer el CV',
 fr:'Télécharger le CV|Dossier complet|Candidatures|Europe|États-Unis|Page|Un clic pour lire le CV',
 ja:'履歴書をダウンロード|詳細版|応募用|欧州|米国|ページ|クリックして履歴書を表示',
 uk:'Завантажити резюме|Повне досьє|Для відгуку на вакансію|Європа|США|Сторінка|Один клік, щоб прочитати резюме',
 ru:'Скачать резюме|Полное досье|Для отклика на вакансию|Европа|США|Страница|Один клик для просмотра резюме',
 pl:'Pobierz CV|Pełne CV|Aplikacje o pracę|Europa|Stany Zjednoczone|Strona|Kliknij raz, aby przeczytać CV',
 'pt-BR':'Baixar currículo|Dossiê completo|Candidaturas|Europa|Estados Unidos|Página|Um clique para ler o currículo',
 ar:'تنزيل السيرة الذاتية|الملف الكامل|طلبات التوظيف|أوروبا|الولايات المتحدة|صفحة|اضغط مرة واحدة لقراءة السيرة الذاتية',
 he:'הורדת קורות החיים|התיק המלא|הגשת מועמדות|אירופה|ארצות הברית|עמוד|לחיצה אחת לקריאת קורות החיים',
 'zh-Hans':'下载简历|完整档案|求职简历|欧洲|美国|页|单击阅读简历',
 ko:'이력서 다운로드|전체 문서|입사 지원용|유럽|미국|페이지|한 번 눌러 이력서 보기',
 sw:'Pakua wasifu|Wasifu kamili|Maombi ya kazi|Ulaya|Marekani|Ukurasa|Bonyeza mara moja kusoma wasifu'
}
export function resumeCopy(lang:string){
 const [download,full,apply,europe,us,page,read]=(labels[lang]||labels.en).split('|')
 return {download,full,apply,europe,us,page,read}
}
