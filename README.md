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
- Domain è un horror facoltativo. Dallo specchio si scelgono intensità, movimento e volume. In pausa si possono attivare i passi sulla griglia. Tenere premuto E o il controllo di interazione per i nodi. Il pulsante di uscita torna al contesto precedente.

## Struttura e rilascio

Astro genera il portfolio per ciascuna lingua. TypeScript gestisce le interazioni. Three.js carica solo il GLB richiesto. Le due geometrie statiche ripulite sono in `public/models`, le parti animate sono costruite in `src/lib/studio.ts`. Il computer e il gioco entrano tramite import dinamici. Le tre tracce stereo di 48 secondi usano un unico riferimento temporale a 80 BPM. Nella build entrano soltanto i derivati pubblicabili.

Il workflow Pages pubblica `dist` da `main` dopo la compilazione, i controlli TypeScript e i test statici. Un rilascio richiede anche il collaudo visivo, funzionale e di riservatezza. Per annullare una modifica successiva usare `git revert <commit>`, verificare localmente e inviare il commit a main. Per ripubblicare un rilascio precedente eseguire di nuovo il relativo workflow riuscito. Alla prima pubblicazione, in assenza di una versione precedente, usare **Settings → Pages → Unpublish site** se occorre ritirare il sito.

## Diritti

© 2026 Flavio Giorgio Guarini per i contributi originali tutelabili. La visibilità del repository non concede una licenza open source sui materiali originali. Dipendenze, marchi e contenuti di terzi mantengono le rispettive condizioni. Vedi [crediti e licenze](public/licenses.txt).
