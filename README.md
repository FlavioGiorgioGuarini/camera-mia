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

- Il portfolio, i progetti, i CV e i contatti sono HTML statico. Le lingue hanno indirizzi separati. La versione cinese usa caratteri semplificati e quella araba usa arabo standard.
- Nella stanza si può trascinare la visuale. In camera libera W e S avanzano e arretrano, A e D spostano di lato, le frecce ruotano o muovono, Q ed E inclinano lo sguardo. Il percorso guidato usa lo scorrimento nel pannello. Il menu Oggetti include i dettagli piccoli. Esc chiude le finestre.
- Aprire uno schermo per entrare nel computer. La ricerca riguarda soltanto le pagine curate interne. Le due superfici condividono finestre e stato. Il gioco enigmistico non conferisce accesso a servizi.
- Il pulsante **◈ Domain** porta al portale. Il [collegamento diretto](https://flaviogiorgioguarini.github.io/camera-mia/it/#domain) apre l’avviso anche senza caricare la stanza. Sangue, minacce ravvicinate e audio horror. Intensità, movimento e volume si scelgono prima di entrare e durante la pausa.

## Domain · I–III

Premere **Attraversa lo specchio** per il prologo oppure selezionare **Capitoli e archivio**. Sul computer il mouse orienta lo sguardo, anche trascinando. Il doppio clic blocca il puntatore. WASD muove, Shift fa correre, F accende la torcia, E interagisce, Spazio salta le sequenze disponibili. In auto usare A e D. P mette in pausa. Esc libera il puntatore o apre la pausa. Su touch usare gli stick, trascinare per guardarsi attorno e toccare i comandi sullo schermo. Per alcune interazioni bisogna mantenerli premuti. La croce in alto torna alla visita.

Si va dal mare al bosco, poi a Roma e attraverso un club fino a diciassette sale cinematografiche. Quattro incontri facoltativi si possono ignorare. I checkpoint restano nel browser di questo dispositivo. Il menu conserva anche la prima esperienza nell’archivio di rete. I film di finzione usano simboli e personaggi inventati. Il percorso di Roma è una ricostruzione artistica e le mappe non sono adatte alla navigazione.

## Struttura e rilascio

Astro genera il portfolio per ciascuna lingua. TypeScript gestisce le interazioni. Three.js ricostruisce l’interno misurato e gli oggetti in `src/lib/interior.ts` e `src/lib/studio.ts`. I GLB ripuliti in `public/models` sono riferimenti della scansione precedente. La nuova visita non li scarica. Le mappe PBR in `public/materials` e il portale procedurale sono indipendenti dalle geometrie di gioco. Il profilo dettagliato aggiunge ombre e occlusione ambientale. Si può cambiare profilo nella stanza.

Il computer, il motore di gioco e i capitoli entrano tramite import dinamici. Ogni capitolo in `src/lib/crossing` implementa il contratto di `api.ts`. La musica del portfolio comprende tre stati sincronizzati a 80 BPM. Nel gioco si aggiungono 13 tracce, gli effetti in Web Audio e il dialogo inglese con sottotitoli. Le sorgenti sonore di lavoro e la redazione restano private. Dati di Roma © OpenStreetMap contributors, ODbL 1.0, [crediti](public/rome/credits.txt) e [estratto](public/rome/roma.json).

Il workflow Pages pubblica `dist` da `main` dopo la compilazione, i controlli TypeScript e i test statici. Un rilascio richiede anche il collaudo visivo, funzionale e di riservatezza. Per annullare una modifica successiva usare `git revert <commit>`, verificare localmente e inviare il commit a main. Per ripubblicare un rilascio precedente eseguire di nuovo il relativo workflow riuscito. Alla prima pubblicazione, in assenza di una versione precedente, usare **Settings → Pages → Unpublish site** se occorre ritirare il sito.

## Diritti

© 2026 Flavio Giorgio Guarini per i contributi originali tutelabili. La visibilità del repository non concede una licenza open source sui materiali originali. Dipendenze, marchi e contenuti di terzi mantengono le rispettive condizioni. Vedi [crediti e licenze](public/licenses.txt).

## Dettagli della stanza

In stanza premi **H** oppure apri le impostazioni e nascondi i comandi per osservare la scena. Trascina per guardarti intorno. Un tocco, H o Esc ripristina i comandi. Dall’elenco degli oggetti, seleziona l’anello o la cassetta e trascina il modello nella scheda per ispezionarlo. Il pulsante di rotazione permette la stessa esplorazione a scatti. Nel portfolio HTML rimangono disponibili le informazioni e gli indizi testuali.

Il prologo calcola il moto dello scafo a partire dalle stesse onde disegnate dal materiale del mare. Esegui `node scripts/sea.mjs` per confrontare 75 secondi di simulazione a 30, 60 e 120 Hz e verificare la modalità con movimento ridotto. Il confronto misura il comportamento numerico della barca. Il tempo dei fotogrammi si misura separatamente sul dispositivo.
