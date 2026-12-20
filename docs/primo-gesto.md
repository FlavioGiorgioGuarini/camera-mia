# Il primo gesto · verifica della navigazione

Base di prova `/camera-mia/`. Tutti i dati di prova vivono in profili isolati. La colonna prova distingue B (browser Playwright), T (suite automatica su stati, modelli o audio), I (ispezione dei sorgenti). Una prova di ingresso non dimostra il completamento umano di un capitolo.

In gioco, Pausa → Comandi ripresenta l’indicazione corrente e permette di spegnere gli aiuti sui comandi. I pannelli con regia autonoma mantengono le proprie azioni. La pausa evita di elencare opzioni nascoste. Interazione e movimento chiudono il suggerimento generale. Dialoghi e sottotitoli hanno la precedenza. Le prove a tempo restano sul proprio orologio.

| Contesto | Primo gesto e riscontro | Se si interrompe o si devia | Prova |
|---|---|---|---|
| Macintosh spento | Prima mancava un invito persistente. Ora clic, tocco o Invio confermano l’accensione e mostrano lo stato | L’input anticipato rimane in coda, anche col caricamento in corso | B early-mac, omar |
| Scrivania | Prima due inviti, ora una sola icona selezionata e un invito ad aprire la stanza | CV e lettere subito leggibili, Esc riporta al file | B omar, mac-documents |
| Grazie Omar | Icona, lista o File aprono lo stesso testo italiano con scorrimento e download | Riapertura facoltativa, anche senza WebGL. Nessun premio | B omar, T mac-pad |
| CV e lettera professionale | Cambio di edizione, PDF o TXT | Esc chiude il pannello attivo, focus ripristinato | B mac-documents, T mac-documents |
| Appunti e sistema | Riavvia chiede conferma e conserva la bozza | Annulla non incrementa. Il contatore è indipendente dai salvataggi | B omar |
| Giochi Macintosh | Apri Giochi e scegli con i comandi esistenti | Esci dal gioco e torna al menu | T arcade, arcade-pad |
| Stanza | Prima nessuna sequenza. Ora trascina, poi seleziona un rombo | Aprire direttamente un oggetto o la pesca conclude l’invito. H nasconde i controlli | B fishing, I room |
| Oggetti e percorso | Seleziona un oggetto, osserva il cambio di visuale | Torna alla vista libera o al Macintosh | I room, T studio |
| Studio, tastiere, manopole | Apri lo strumento, premi un tasto o regola l’encoder | Rilascia per interrompere, ripristina coi controlli dello strumento dove presenti | T keys, I studio |
| Luci, finestre, schermi, collezioni | Apri dal menu o dal punto e osserva lo stato | Richiudi la scheda senza cambiare la campagna | I room, T awards |
| Balcone | Prima recupero automatico, ora lancio e secondo gesto nella zona tratteggiata | Anticipo, ritardo e attesa a vuoto non danno premi. Riprova o rientra | B fishing, T pier |
| Pesce e sorprese | Prima preda viva, poi CPU e altre cinque catture originarie | Conteggio separato. Pesce facoltativo su collezioni avviate | B fishing, T pier, sea-entry |
| Mare profondo | Ripeti la pesca dopo la collezione, poi mira | Uscita e ripresa conservano i premi | T abyss, journey |
| Specchio | Conferma l’avvertenza, riprendi o scegli l’ingresso | Indietro conserva la stanza. La visita non sovrascrive la campagna | B first-gesture, T journey |
| Prologo | Prima sguardo generico. Ora ascolta, cerca la luce, rispondi | Segnali facoltativi e ripetuti. Salta conduce al bosco | T sea, B lantern |
| I · Selva | Luce più intensa verso l’antenna, poi leggi a portata | Lettura e scatti sospendono gli aiuti, torcia e fuga restano disponibili | B first-gesture, T forest |
| I · Salita, radio, fuga | Segui la presa oppure mantieni la sintonia | Il pericolo ha priorità sull’indizio secondario. Devia e frena sul rettilineo | T forest, Salt Road |
| II · Negozio | Prima PIN e spesa insieme. Ora scegli un prodotto, poi cerca la cassa | Caffè, moto, garage e passaggio alternativo restano facoltativi | B first-gesture, T rome |
| II · Garage e strada | Interagisci col pannello, scegli il veicolo, guida | Correggi il PIN, riprendi l’ascensore, torna a piedi | T rome-garage-checkpoint, boarding, v12 |
| III · Passerella | Ora cerca esplicitamente la porta rossa | Esplora la pista, poi raggiungi la porta | B first-gesture, T early-motion |
| III · Sale 01–17 | Guarda lo schermo, osserva il tempo e il timbro | Ricentra dopo una distrazione. Puoi parlare col proiezionista | I cinema, T cinema-duel |
| III · Corridoio | Rispondi al segnale della fase in corso | Ripeti l’incontro dal salvataggio senza anticipare le evoluzioni | T usher, boss-ascension |
| IV · Anelli | Segui la direzione, cerca il segno di centratura | Un mancato passaggio evidenzia l’anello successivo, senza inversione | B first-gesture, T flight |
| V · Fogli | Foglio vicino, guida opzionale, lettura libera | Muoviti per sganciare la guida, riprendi sui fogli rimasti. Varco a raccolta completa | B first-gesture, T ether |
| VI · Tempio | Avvicinati e interagisci a portata | La sequenza può essere saltata. Riprendi dal tratto attivo | B first-gesture, T chapter-motion |
| VI · Concerto e partenza | Il comando di uscita ora compare anche accanto al ritmo | Brani e ospiti facoltativi, poi schiva e parti | T chapter-motion, mars |
| VII · Ritorno | Quattro direzioni, poi tieni premuto | Percentuale e verso della variazione distinguono pressione e rilascio | B first-gesture, T return |
| VIII · Bari | Apri la valigetta, poi segui il percorso | Durante l’attacco il tempo utile prende il posto dei metri. A incontro risolto torna la distanza | B first-gesture, T bari |
| IX · Teatro | Ritira il biglietto, attraversa il foyer, siediti | Segui l’incontro e riprendi la ricerca | B first-gesture, T theatre |
| IX · Frammenti e prove | Vicinanza, gesto di raccolta, segnale di risposta | Ritorno dalle ali, palchi e sotterranei, riprova dopo la sconfitta | T theatre-trial, warden-return |
| IX · Visita | Esplora i luoghi senza raccolta obbligatoria | Percorso distinto dal salvataggio narrativo | I petruzzelli, T journey |
| NG e ricorrenze | Il segnale della forma attiva accompagna la risposta | Nessun premio anticipato. NG conserva N, i cicli successivi N+3 per gli incontri registrati | T journey, boss-ascension |

## Riproduzione

- `scripts/cm qa` esegue controllo TypeScript, build e suite di progetto. I test della nave confrontano il registro con le azioni in `scripts/test-first-gesture.mjs`.
- Con anteprima attiva, `scripts/cm exec node scripts/test-first-gesture.mjs http://127.0.0.1:4551/camera-mia/`. Il test usa i collegamenti diretti e l’avvertenza reale.
- Con la stessa base eseguire `scripts/test-omar-browser.mjs`, `scripts/test-fishing-browser.mjs`, `scripts/test-lantern-browser.mjs`, `scripts/test-early-mac-browser.mjs` e `scripts/test-mac-documents-browser.mjs`. I test dei documenti e della pesca accettano `MAC_ENGINE=webkit`. Gli script Chromium accettano `CHROMIUM_PATH`.
- Sorgenti in `src/ClassicDesk.astro`, `src/pages/[...lang].astro`, `src/finder.css`, `src/lib/{classic-desk,terminal,room,studio-pad,balcony,bite,angling,landing}.ts` e `src/lib/crossing`. La sola copia italiana in `src/grazie-omar.txt` alimenta testo e download.

Esito locale positivo per la suite, i dieci ingressi diretti, pausa e ripresa, la pesca e i documenti. Le prove di stato su bivi, premi e cicli non equivalgono a una partita integrale su ciascun dispositivo. Restano da verificare manualmente l’usabilità con una persona al primo ingresso, tutte le combinazioni di periferiche e lingua, la lettura di tutti i testi lunghi su schermi fisici e ogni percorso completo delle sale.
