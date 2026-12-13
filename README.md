# Camera mia

Portfolio interattivo di Flavio Giorgio Guarini. [Visita il sito](https://flaviogiorgioguarini.github.io/camera-mia/) · [Portfolio HTML](https://flaviogiorgioguarini.github.io/camera-mia/it/#portfolio).

## Avvio

Con Node 24.11.1 e npm, eseguire dalla cartella del progetto

```sh
npm ci
npm run check
npm run build
npm test
npm run preview -- --host 127.0.0.1 --port 4377
```

Aprire [l’anteprima](http://127.0.0.1:4377/camera-mia/). Per lavorare ai sorgenti usare `npm run dev` e aprire il percorso `/camera-mia/` sulla porta indicata. Non aprire i file direttamente con file://. Il sito è statico, senza backend, telemetria di pagina, account o microfono. La lingua scelta è memorizzata sul dispositivo. I sensori sono facoltativi.

## Visita

Durante l’avvio il nome ruota in caratteri ASCII. La barra avanza per fasi di preparazione della stanza e raggiunge il 100% con il primo fotogramma WebGL. Con il movimento ridotto la firma resta ferma. Puoi scegliere **Portfolio** già dal terminale per leggere il sito mentre la connessione è lenta.

Al 100% premi il vetro del Macintosh Classic. Sul desktop fai doppio clic o doppio tocco su **Camera mia**. Puoi anche premere Invio o scegliere **File → Apri**. Il menu con il simbolo dell’onda apre le informazioni, gli appunti locali, l’orologio e il portfolio. La modalità con movimento ridotto conserva i due passaggi e disattiva gli zoom. [Apri direttamente il portfolio](https://flaviogiorgioguarini.github.io/camera-mia/it/#portfolio) anche senza WebGL.

Il desktop vintage è una simulazione interattiva del sito. La prima immagine è un fotogramma del modello originale in `src/lib/classic-model.ts` e `src/lib/classic-keys.ts`. Il computer e lo studio condividono il contesto WebGL. I crediti si aprono dal foglio sulla parete accanto al letto, da **Oggetti**, dalla pausa di Domain e dal fondo del portfolio. Le attribuzioni e le licenze complete rimangono accessibili dal foglio.

Sul desktop trovi tre file. Per **Camera mia** usa doppio clic, doppio tocco o Invio. Apri **CV** o **Cover Letter Motivazionale vi supplico vi prego!** con un clic o un tocco. Entrambe le finestre consentono di scegliere fra le 14 lingue del sito. La lettera è scaricabile come TXT UTF-8. Il CV conserva la pagina quando cambi lingua. La sezione 04 descrive il progetto. **PDF ↓** offre il dossier di nove pagine nella lingua selezionata e tre versioni compatte a colonna singola per le candidature in Europa (italiano o inglese in A4) e negli Stati Uniti (inglese in formato Letter). Il portfolio HTML offre anche i file senza WebGL.

Trascina la cartella dalla barra a righe. Puoi cambiare vista, ingrandire o chiudere. Riaprila dal disco Macintosh HD. Il Cestino simula un solo scomparto per gli Appunti del sito. Le operazioni restano locali e il salvataggio degli Appunti cambia solo con Salva. La cartella non accede ai file personali del dispositivo.

Scegli **Visualizza CV** sul display verticale a sinistra della scrivania o nel menu **Oggetti**. Nel dossier scorri il testo o scegli una linguetta da 01 a 09. Il modello 3D cambia con la sezione. Trascinalo per ruotarlo o usa il comando di ingrandimento per ispezionarlo. Alla chiusura ritrovi la stessa riga. Nella sezione 08 trovi lo stesso anello di León della scrivania. In basso puoi scaricare i PDF in italiano e inglese.

Scegli **Oggetti → VISIONOIR** per vedere il simbolo bianco fluttuare sul fondo nero. La rotazione si arresta fuori campo e quando è attiva la riduzione del movimento. Seleziona il poster per aprire il progetto in una nuova scheda.

Il piano della scrivania, i cuscinetti delle cuffie, la biancheria, il parquet e le parti metalliche usano mappe locali. La finitura lucida riflette un panorama di studio. Il mare del balcone e quello del prologo campionano una mappa periodica di onde su due scale. Le risorse in `public/finish` e `public/tide` hanno i relativi crediti in `public/licenses.txt`.

Lo spazio sponsor mostra la proposta e il budget anche senza WebGL. Trovi il collegamento accanto ai CV. Mentre personalizzi il vinile, la scheda riprende il nome e la finitura scelti. La bozza resta sul dispositivo e si azzera chiudendo il pannello nel portfolio. In **Oggetti → Spazio sponsor** si apre la stessa scheda. Chiudila per guardare l’insegna sulla parete e toccala per riaprire il contatto. Il pulsante apre l’app di posta con il titolo del progetto, la voce sponsor nella lingua della pagina e il budget nell’oggetto. L’indirizzo è selezionabile e copiabile. Apri **Prova il tuo brand su vinile** e scegli la finitura. **Salva il poster** crea un PNG da 1080 × 1350 con il nome, il budget e il contatto. Il file viene generato sul dispositivo anche senza WebGL. Il sito non invia il nome e non lo salva nel browser. Per vedere lo stesso vinile sulla parete, premi **Guarda l’insegna nella stanza**.

I testi sono in `src/content.json` e `src/locales.json` alle chiavi `sponsor`, `brand3d`, `invite`, `projectBudget`, `pitch`, `badge` e `savePoster`.

In **Oggetti → Luci dello studio** puoi regolare il fascio ambrato, inclinarlo fino a 25° per lato e dosare i LED blu. Dalla vista iniziale puoi anche toccare il sole sotto il piano. **Dettaglio** avvicina la camera alla lente. **Notte** cambia l’ora, **Ripristina** riporta i tre cursori ai valori iniziali. Le impostazioni restano fino al ricaricamento della pagina. Nel portfolio, senza WebGL, il pannello combina immagini renderizzate della stanza e approssima le angolazioni intermedie.

In **Oggetti → Letto**, usa **Luci dello studio** per passare dal giorno alla notte. **Ventilatore** accende il motore e porta la visuale sul comodino. Tocca la base per riaprire i comandi. Con movimento ridotto resta visibile la spia. La scheda HTML usa quattro viste della scena e funziona senza WebGL.

- Il portfolio, i progetti, i CV e i contatti sono HTML statico. Le lingue hanno indirizzi separati. La versione cinese usa caratteri semplificati e quella araba usa arabo standard.
- Nella stanza si può trascinare la visuale. In camera libera W e S avanzano e arretrano, A e D spostano di lato, le frecce ruotano o muovono, Q ed E inclinano lo sguardo. Il percorso guidato usa lo scorrimento nel pannello. Il menu Oggetti include i dettagli piccoli. Esc chiude le finestre.
- Aprire uno schermo per entrare nel computer. La ricerca riguarda soltanto le pagine curate interne. Le due superfici condividono finestre e stato. Il gioco enigmistico non conferisce accesso a servizi.
- Il pulsante **◈ Domain** porta al portale. Il [collegamento diretto](https://flaviogiorgioguarini.github.io/camera-mia/it/#domain) apre l’avviso anche senza caricare la stanza. Sangue, minacce ravvicinate e audio horror. Intensità, movimento e volume si scelgono prima di entrare e durante la pausa.

## Domain · I–VIII

Premere **Attraversa lo specchio** per il prologo oppure selezionare **Capitoli e archivio**. Sul computer il mouse orienta lo sguardo, anche trascinando. Il doppio clic blocca il puntatore. WASD muove, Shift fa correre, F accende la torcia, E interagisce, Spazio salta le sequenze disponibili. In auto usare A e D. P mette in pausa. Esc libera il puntatore o apre la pausa. Su touch usare gli stick, trascinare per guardarsi attorno e toccare i comandi sullo schermo. Per alcune interazioni bisogna mantenerli premuti. La croce in alto torna alla visita.

Nel capitolo III la serranda lascia passare la musica mentre si avvolge. Segui la passerella fino alla porta rossa e premi **E** o tocca **Apri**. Puoi saltare le riprese e riprendere dalla stessa posizione. Il movimento ridotto evita le carrellate. Durante un film puoi ruotare il telefono senza perdere il timbro o il punto di osservazione.

Nel cinema, guarda ogni film per otto secondi. Dopo il timbro puoi premere **1** o toccare **Proiezionista** per vedere la marionetta e la sua macchina da vicino. **Schermo** ti riporta allo stesso posto. Quando un proiezionista alza la mano, premi **E** o tocca **Rispondi**. Il fischio e i cerchi azzurri segnalano il momento giusto.

Si va dal mare al bosco, poi a Roma e attraverso un club fino a diciassette sale cinematografiche. Quattro incontri facoltativi si possono ignorare. I checkpoint restano nel browser di questo dispositivo. Il menu conserva anche la prima esperienza nell’archivio di rete. I film di finzione usano simboli e personaggi inventati. Ogni sala ha una partitura originale di otto secondi. Finché non ottieni il timbro, distogliere lo sguardo sospende la proiezione e la musica. Usa Centra per riprendere. Nel corridoio, spostati di lato appena il controllore alza il cesto. Poi si vola tra i grattacieli, si attraversano le copie della stanza e si scende su Marte. La fuga termina a Bari, davanti al Teatro Petruzzelli. Le mappe di gioco sono ricostruzioni artistiche inadatte alla navigazione stradale.

Completa la traversata per ritrovare la lanterna della barca in una pozza fra gli alberi. Con tre risposte ai segnali, la luce diventa turchese. Se rimani in ascolto resta ambra. Segui le lucciole verso l’antenna. Al primo risveglio puoi camminare subito, anche mentre la visuale si alza. Il colore resta nel salvataggio del bosco.

Per una partita mirata, i collegamenti dal [bosco](https://flaviogiorgioguarini.github.io/camera-mia/it/#domain-1) a [Bari](https://flaviogiorgioguarini.github.io/camera-mia/it/#domain-8) aprono l’avviso del capitolo scelto. Entrare in un capitolo sostituisce il checkpoint locale. Saltando il prologo si arriva direttamente in piedi, senza la lanterna.

- Sulla **Strada del Sale**, dopo il settimo foglio, segui le frecce. Sterza con **A** e **D**, con **←** e **→** o con lo stick sinistro. Dopo l’ultima barriera tocca **Frena alla frana** o premi una volta **E**, **Spazio**, **S** o **↓**. Il segno **✓** conferma la frenata. A intensità ridotta l’auto frena da sola. Cerca l’ottavo foglio sotto la lampada.
- A [Roma](https://flaviogiorgioguarini.github.io/camera-mia/it/#domain-2) fai la spesa, poi premi **E** per partire. Accelera con **W**, frena con **S**, cambia corsia con **A** e **D**, cambia visuale con **E**. Con lo stick sinistro puoi sia accelerare sia sterzare. Le campane azzurre danno protezione.
- Nel volo segui le frecce e passa negli anelli. Nelle stanze sospese avvicinati ai fogli o usa **Guida**, leggi e continua fino al varco.
- Su [Marte](https://flaviogiorgioguarini.github.io/camera-mia/it/#domain-6) il primo contatto segue l’impatto. Avanza nel tempio. Al concerto puoi usare i quattro tasti numerici o i pulsanti. Con **2** o **Visione** incontri Nacre. Con **3** o **Spinello** incontri Vesper. Puoi accettare con **1**, rifiutare con **2** o saltare la sequenza. Sono incontri di finzione facoltativi. Con **4** lasci il concerto. Schiva i raggi, sali in sella e segui le frecce. Gli annunci da Mach 1 a Mach 10 usano una scala narrativa di 864 km/h per unità.
- Nel ritorno alla Terra tieni premuto il comando di interazione per ricomporla. A Bari apri la valigetta, parti e attendi il segnale di ogni incontro. La reliquia si attiva con **E** o il pulsante a schermo.

A Bari i passaggi coperti sono ricostruzioni interpretative su impronte OSM sopra il percorso pedonale. Le auto attraversano corso Vittorio Emanuele II e sorpassano lungo corso Cavour. I modelli in `bari-panda.ts` e `bari-twingo.ts` sono disegnati per il gioco. I marchi dei costruttori appartengono ai rispettivi titolari. Non c’è affiliazione con i costruttori. Le corsie e le altezze degli edifici sono approssimate.

## Struttura e rilascio

Astro genera il portfolio per ciascuna lingua. TypeScript gestisce le interazioni. Three.js ricostruisce l’interno misurato e gli oggetti in `src/lib/interior.ts` e `src/lib/studio.ts`. I GLB ripuliti in `public/models` sono riferimenti della scansione precedente. La nuova visita non li scarica. Le mappe PBR in `public/materials` e il portale procedurale sono indipendenti dalle geometrie di gioco. Il profilo dettagliato aggiunge ombre e occlusione ambientale. Si può cambiare profilo nella stanza.

Il computer, il motore di gioco e i capitoli entrano tramite import dinamici. Ogni capitolo in `src/lib/crossing` implementa il contratto di `api.ts`. La musica del portfolio comprende tre stati sincronizzati a 80 BPM. Nel gioco si aggiungono 57 brani e segmenti musicali, incluse le 17 partiture dei corti, effetti in Web Audio e sottotitoli. Le battute preregistrate usano voci sintetiche in italiano, inglese, francese, spagnolo e portoghese brasiliano. Le altre lingue possono utilizzare una voce locale del dispositivo e ripiegano sull’audio inglese. Le sorgenti sonore di lavoro e la redazione restano private. Dati di Roma © OpenStreetMap contributors, ODbL 1.0, [crediti](public/rome/credits.txt) e [estratto](public/rome/roma.json). Per Bari vedi [crediti](public/bari/credits.txt) e [dati](public/bari/bari.json). Per le superfici planetarie e le creature vedi [fonti e attribuzioni](public/orbit/credits.txt).

Il workflow Pages pubblica `dist` da `main` dopo la compilazione, i controlli TypeScript e i test statici. Un rilascio richiede anche il collaudo visivo, funzionale e di riservatezza. Per annullare una modifica successiva usare `git revert <commit>`, verificare localmente e inviare il commit a main. Per ripubblicare un rilascio precedente eseguire di nuovo il relativo workflow riuscito. Alla prima pubblicazione, in assenza di una versione precedente, usare **Settings → Pages → Unpublish site** se occorre ritirare il sito.

## Diritti

© 2026 Flavio Giorgio Guarini per i contributi originali tutelabili. La visibilità del repository non concede una licenza open source sui materiali originali. Dipendenze, marchi e contenuti di terzi mantengono le rispettive condizioni. Vedi [crediti e licenze](public/licenses.txt).

## Dettagli della stanza

In stanza premi **H** oppure apri le impostazioni e nascondi i comandi per osservare la scena. Trascina per guardarti intorno. Un tocco, H o Esc ripristina i comandi. Dall’elenco degli oggetti, seleziona l’anello o la cassetta e trascina il modello nella scheda per ispezionarlo. Il pulsante di rotazione permette la stessa esplorazione a scatti. Nel portfolio HTML rimangono disponibili le informazioni e gli indizi testuali.

Seleziona la tastiera o il mouse da **Oggetti** per estrarre il ripiano. Nella scheda puoi suonare da Re a Re con **A S D F G H J K**. Dopo aver chiuso la scheda della tastiera puoi anche toccare gli stessi otto tasti sul modello 3D. Regola il volume degli effetti nelle impostazioni. Il comando del ripiano permette di richiuderlo.

Sul computer simulato sposta una finestra sull’altro display con **⇄**, apri il player o la galleria, poi torna nella stanza. Le anteprime mostrano l’applicazione sul relativo schermo, la disposizione approssimativa delle finestre e la traccia in riproduzione. Usano testi di interfaccia e contenuti già presenti nel sito. Le ricerche e le risposte digitate restano escluse dalle anteprime.

Il test `node scripts/studio.mjs` controlla su entrambe le qualità la geometria dei tasti, la loro raggiungibilità con un raggio e l’ingombro del mouse sotto la scrivania. Per verificare anche la resa in movimento apri il vassoio e solleva il mouse. Alla chiusura del ripiano il mouse deve prima tornare in appoggio.

In **Oggetti** seleziona il microfono. Il cursore regola il braccio, anche con le frecce. Puoi ruotare l’anteprima trascinando o con il pulsante. Prova anche a sollevare le due cuffie e ad aprire la custodia degli auricolari. Riapri la stessa scheda per invertire il gesto.

Il test dello studio verifica anche gli attacchi del cavo XLR lungo 41 pose, il movimento del coperchio, gli ingombri delle cuffie e dieci suoni sintetizzati a 44,1 e 48 kHz.

Il prologo calcola il moto dello scafo a partire dalle stesse onde disegnate dal materiale del mare. Esegui `node scripts/sea.mjs` per confrontare 75 secondi di simulazione a 30, 60 e 120 Hz e verificare la modalità con movimento ridotto. Il confronto misura il comportamento numerico della barca. Il tempo dei fotogrammi si misura separatamente sul dispositivo.

Dopo l’onda, la lanterna si stacca dal gancio. Se hai risposto a tre segnali, il vetro si illumina di turchese e cambia anche il suo suono. La modalità a intensità ridotta nasconde la creatura subacquea. La modalità con movimento ridotto stabilizza l’inquadratura. Puoi usare la pausa o saltare direttamente al bosco anche durante l’immersione.

Il test del mare verifica anche il passaggio della lanterna tra le due scene, la visibilità in verticale e in orizzontale, la pausa del suono e il suo riavvio dal punto corretto. La coda sonora è sintetizzata in locale da `undertow-sound.ts` e dura 6,55 secondi.

## Domain · Selva

Il capitolo I usa le superfici elencate nei [crediti](public/licenses.txt). All’ingresso nel bosco prepara nove mappe WebP della qualità selezionata e le condivide con la strada. Durante la lettura di un foglio e il passaggio in auto, le luci restano nella scena con intensità regolata. La camera, le ruote, il volante, le lancette e i fanali reagiscono alla fase dell’inseguimento. Il test `node scripts/grove.mjs`, da avviare dopo la build, verifica entrambi i gruppi di mappe in `dist/grove`.

Quando compare **Leggi**, premi **E** o tocca il pulsante. Gira il foglio premendo **1**, toccando il disegno o scegliendo **Gira il foglio**. Sul retro trovi un altro disegno, un suono e una breve storia di fantasia. L’inseguimento rimane sospeso fino a quando premi **E** o **Riponi**. Il numero sul foglio identifica il disegno, il contatore in alto indica quanti ne hai raccolti.

Ogni foglio allunga la creatura di un metro. Punta la torcia sul cuore o sul volto mentre la creatura si tende per interrompere lo scatto. Quando il fascio la rallenta, il nucleo diventa azzurro e una nota sale di tono. L’effetto dura pochi secondi. Spegni la torcia e cerca riparo prima che la creatura si adatti. Puoi disattivare la sequenza ravvicinata scegliendo **Intensità ridotta** anche in pausa.

`node scripts/hunt.mjs` controlla, fra l’altro, l’effetto del fascio in pendenza. `node scripts/fibre.mjs` verifica la continuità dei cavi e delle pulsazioni ai cambi di andatura e il comportamento dell’effetto di contatto nei due profili.

### La faglia

Al caricamento del capitolo II viene preparata prima la zona del salvataggio. Nel negozio osserva il riflesso delle insegne sul pavimento. Scegli un prodotto e raggiungi la porta. Con intensità e movimento normali, dopo il pagamento due tocchi sul vetro annunciano una presenza. Premi **Salta** per andare alla moto. Intensità ridotta e movimento ridotto escludono questo incontro.

Riponi l’ottavo foglio. La frattura si apre sotto la strada, la camera sale oltre le nuvole e i due emisferi si allontanano. Le scorie, il fronte di gas e i suoni della frattura invertono la corsa prima della discesa su Roma. Puoi usare **Pausa** o **Salta**. Il capitolo II inizia nel negozio.

Solo all’ultimo tratto del bosco si caricano le [due mappe terrestri](public/orbit/credits.txt) già usate per il viaggio di ritorno. Se una delle immagini manca, il gioco disegna lo strato corrispondente. Con il profilo leggero le texture arrivano alla GPU a 1024 × 512. Il test di regressione in `scripts/rupture.mjs` controlla il riavvolgimento, l’audio e la chiusura durante il caricamento.

La visuale posteriore riutilizza la scena. La camera ausiliaria renderizza su una superficie orizzontalmente invertita durante la guida. Il profilo leggero usa 288 × 96, quello dettagliato 480 × 160. Il movimento ridotto ferma i tergicristalli e disattiva lo zoom all'avvicinarsi della creatura. Il freno resta inserito dopo la conferma. La mancata frenata può costare fino a 260 HP.

Con `node scripts/road.mjs` puoi controllare sterzata e frenata a quattro frequenze simulate, la geometria dei comandi e il ripristino del target grafico dopo un errore. Per provare il passaggio in WebGL, metti in pausa dopo il settimo foglio in auto, riprendi, supera le barriere e raggiungi a piedi la frana. Verifica che il retrovisore segua le manovre e che i comandi di guida scompaiano quando scendi.

### In moto a Roma

Il percorso del capitolo II è lungo 3.165 m arrotondati. La moto rallenta prima delle svolte. Puoi tenere premuto **W** e concentrarti sulle frecce di schivata. Per prendere una campana spostati a destra quando arriva l'avviso azzurro. Se usi lo stick, spingilo verso l'alto e poi inclinalo nella direzione indicata. Dopo l'ultima creatura, all'arrivo in piazza, il tachimetro scompare. Premi **E** o **Apri XII**.

Il tracciato di gioco deriva dai dati OSM del progetto. Le distanze dei salvataggi si riferiscono alla polilinea originale. La traiettoria raccorda gli spigoli in ingresso e in uscita, conservando i riferimenti per la posizione delle campane e degli incontri. Edifici, parcheggi e arredo urbano sono ricostruzioni sceniche. Per verificare la traiettoria esegui `node scripts/rome-line.mjs`, per il passaggio a piedi `node scripts/entry.mjs`. Entrambi sono inclusi in `npm test`.

## Partite già aperte

I moduli in `public/_astro` conservano gli URL immutabili delle build fino alla 3.45. Si tratta di file pubblici già distribuiti e verificati. Le nuove pagine caricano solo i propri moduli. Le schede aperte prima del deploy possono continuare a richiedere quelli della loro versione. Il controllo `npm test` confronta queste risorse con `scripts/compat.json`.

Prima di sostituire una versione, confrontare i moduli JavaScript e i fogli di stile con la copia verificata di quella pubblicata. Conservare con il nome originale i file ancora necessari alle schede precedenti e registrarne lo SHA-256. Per provare l’aggiornamento lasciare aperto un capitolo, pubblicare, poi passare ai capitoli 06, 07 e 08 senza ricaricare. Se un import fallisce, il pulsante di ripresa richiede una pagina aggiornata e torna all’avviso del capitolo. Un salvataggio dello stesso capitolo viene offerto per primo. La ripresa richiede un gesto.

### La postazione

In verticale il cartello animato è sopra il microfono. In orizzontale è a destra della scrivania. Se la stampa diventa piccola, tocca il pulsante Sponsor €50K+ per vedere la proposta e provare il tuo marchio su un vinile. La personalizzazione resta nel browser e si azzera quando esci dalla stanza.

Da Oggetti scegli Sedia da studio, poi Siediti alla scrivania o Guarda sotto il banco. Per tornare alla vista iniziale premi ⌂. Nel portfolio HTML trovi le due inquadrature anche senza WebGL.

### Il primo osso

Apri [Roma](https://flaviogiorgioguarini.github.io/camera-mia/it/#domain-2) e attraversa l’arco XII. Al primo frammento la grata si chiude. Puoi saltare la sequenza con **Spazio**. Durante la fuga premi **1** o tocca **Voltati** per vedere il condottiero senza cambiare direzione. La vista ritorna automaticamente o con **Avanti**. Scatta prima che il braccio si distenda. Ogni tre frammenti viene aggiornato il salvataggio.

### Finestra sul porto

Scegli **Oggetti → Finestra sul porto** per aprire le due ante, abbassare la tapparella e cambiare l’ora. Il vano è accanto al portale. Sul vetro torna il paesaggio del telefono, un porto immaginario senza riferimenti alla vista di casa. Dopo il gesto di apertura si sente la risacca per undici secondi. Il volume segue gli effetti. Il movimento ridotto ferma le animazioni.

Le geometrie originali in `casement.ts`, `breakwater.ts` e `roadstead.ts` condividono la linea di galleggiamento con `horizon.ts`. Un secondo passaggio limitato al porto riflette le barche e la banchina. La stanza resta fuori da questa ripresa. Le otto immagini WebP del portfolio sono fotogrammi della stessa scena per chi naviga senza WebGL.

### Spazio sponsor e home studio

Gli anelli di rame si aprono sul primo disco di Camera Mia. La scritta, il budget e il contatto restano fermi. La stessa anteprima è nella scheda HTML. Con movimento ridotto resta la scultura. Appena scegli il tuo nome il disco personalizzato prende il posto del campione.

Tocca la scultura nella scheda sponsor, oppure selezionala con Tab e premi Invio, per provare il tuo marchio su un vinile. La stessa prova è disponibile dalla voce sotto il contatto. Il nome rimane nella pagina.

La voce **Spazio sponsor** nel menu Oggetti mostra un disco di rame e la soglia del progetto. In camera libera, allontanati dalla parete. Quando il pulsante stampato diventa piccolo, un invito appare sotto l’insegna oppure sopra, se i comandi occupano la parte inferiore.

In **Oggetti → iPhone** il telefono si solleva. Con **Schermo** accendi o spegni la veduta illustrata del porto. L’ora è quella di Bari. **Ruota** mostra il retro, mentre **Inquadra** chiude il pannello lasciando il telefono nella scena. Scegli un altro oggetto o torna alla vista iniziale per riporlo. Nel percorso HTML puoi provare l’orologio e il paesaggio anche senza grafica 3D.

In **Oggetti → ADAM Audio A7V** ascolta *Filo di ritorno* e confronta i due canali, la somma mono e lo stereo. Le due tracce mostrano il segnale di uscita. Puoi girare i monitor con il trascinamento, le frecce o **Ruota**. La scelta vale per la scheda aperta. Alla chiusura torna l’impostazione delle cuffie. Puoi provare l’ascolto anche senza WebGL.

Apri la [stanza](https://flaviogiorgioguarini.github.io/camera-mia/it/), poi scegli **Portfolio → Spazio sponsor**. Anche i vecchi link condivisi con `#collab` si aprono sullo studio quando JavaScript è attivo. Con JavaScript attivo apri **Prova il tuo brand su vinile**, inserisci un nome, scegli rame, azzurro o lilla e ascolta il motivo originale. I quattro canali disegnano il solco del disco durante gli otto secondi di ascolto. Il nome rimane leggibile. Il solco resta sul disco dopo lo stop, anche se cambi finitura. Ritrovi lo stesso disegno nella stampa PNG e sulla parete. Con movimento ridotto compare una sola immagine alla fine. Puoi ricominciare con un nuovo ascolto. Se lasci il nome vuoto, il disco porta la scritta Camera Mia. Trascina il disco o usa le frecce orizzontali sul comando di rotazione. **Guarda l’insegna nella stanza** carica la scena su richiesta e applica la tua scelta a etichetta, riflessi e insegna. Tocca il disco per riaprire la scheda e cambiare colore. La chiusura della stanza ripristina la grafica. Il nome non entra in un URL, un archivio o un messaggio. Contatto e importo sono disponibili anche senza JavaScript o WebGL.

Se il primo import della stanza si interrompe durante il trasferimento, il sito riprova una sola volta dopo 650 ms mentre il browser risulta online. Chiudendo l’anteprima del disco annulli l’apertura. Se la stanza resta indisponibile puoi ancora contattare Flavio e salvare il poster dal portfolio già aperto.

Nella stanza scegli **Oggetti → Ableton Push 3**. Ogni riga corrisponde a un timbro e ogni colonna a un ottavo. Attiva Sequenza e scegli i pad, oppure premi Ascolta sulla griglia vuota per un esempio. Uscendo dalla scheda si ferma il ritmo. In primo piano puoi anche toccare i pad e trascinare i controlli in 3D. Su **Volt 476P** ogni ingresso regola due righe consecutive. Il controllo MON agisce sul mix e Prova segnale fa sentire i quattro ingressi in ordine. Il microfono del dispositivo resta inutilizzato. Le simulazioni hanno finalità illustrative. Non implicano collaborazioni con i produttori.

Le voci e il tempo sono in `src/lib/groove.ts`. Il sintetizzatore locale usa Web Audio dopo un gesto. `node scripts/groove.mjs` controlla campioni, swing, accensione simultanea dei pad e selezione delle superfici nei due profili.
