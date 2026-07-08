# CYBERGAMESHOW

**Il game show dal vivo in cui il pubblico non guarda lo spettacolo: lo gioca.**

CYBERGAMESHOW è un format di intrattenimento interattivo dal vivo in cui ogni spettatore in
sala diventa protagonista di un game show trasmesso su un ledwall, giocando in tempo reale dal
proprio smartphone — con luci di scena, audio e conduzione sincronizzati a ogni singola azione
di gioco.

Sito pubblico: **https://cybergameshow.com**

---

## L'idea

Nei game show tradizionali il pubblico guarda: a giocare sono concorrenti selezionati o il
presentatore. CYBERGAMESHOW ribalta questo schema. Chi entra in sala diventa parte attiva dello
show, inquadra un QR code, entra in una delle quattro macro-squadre (Acqua, Fuoco, Terra, Aria) e
in un mini-team con i propri amici — di cui un solo membro, il capitano, ha il diritto di
buzzare e rispondere.

Lo show si sviluppa in un'unica esperienza a cinque canali sincronizzati in tempo reale:

- **Smartphone del pubblico** — identificazione, buzzer, voto, classifica personale
- **Ledwall** — lo schermo di scena: domande, video, reveal, classifiche animate
- **Audio** — musiche, jingle ed effetti sonori legati a ogni evento di gioco
- **Luci di scena** — cambiano colore e intensità a ogni buzz, risposta, reveal
- **Conduzione** — il presentatore segue il ritmo dettato dall'applicazione, non il contrario

## Come si gioca

1. **Accesso** — QR code sul ledwall → scelta nome, squadra e mini-team (o creazione di uno nuovo con codice a 4 cifre)
2. **Voto suoni** — ogni squadra sceglie il proprio "suono identificativo", riprodotto a ogni punto realizzato
3. **Tre round a quiz multimediale** — *Il Musichiere* (canzoni), *Il Video Quiz*, *Il Foto Quiz* — con buzzer cooperativo e regola della "seconda possibilità" per chi sbaglia
4. **Semifinale — REWIND** — i 4 mini-team più forti salgono sul palco e riconoscono canzoni note riprodotte al contrario
5. **Finalissima — Risposta Capovolta** — sfida 1v1 con logica di risposta invertita, punteggio nascosto negli ultimi 60 secondi per creare suspense
6. **Reveal del vincitore** — il ledwall esplode al drop di un brano celebrativo, con luci, confetti virtuali e animazione dedicata

L'intera struttura è pensata come un **format-contenitore**: la meccanica di gioco resta identica
mentre i contenuti (canzoni, video, immagini, domande) sono moduli intercambiabili adattabili a
qualunque tema — eventi aziendali, matrimoni, feste private, brand activation, festival, tour
itineranti o trasposizione broadcast/streaming.

## Stack tecnico

| Componente | Tecnologia |
|---|---|
| Server real-time | Node.js, Express, Socket.IO, TypeScript |
| Client | React 19, Vite 6, Tailwind CSS 3, TypeScript |
| Database | SQLite + Drizzle ORM |
| Sincronizzazione | WebSocket (Socket.IO), latenza target < 100 ms |
| Audio di scena | QLab + bridge Companion |
| Luci di scena | MIDI, latenza target < 10 ms |
| Regia hardware | Elgato Stream Deck |
| Deploy | Docker su Fly.io + CDN Cloudflare |

Il motore di gioco mantiene uno stato autoritativo lato server e lo propaga in tempo reale a
tutti i dispositivi collegati (smartphone del pubblico, ledwall, pannello di regia, iPad copione
del presentatore), garantendo che ogni schermo dello show sia sempre coerente con lo stesso stato
di gioco.

## Cosa trovi in questo repository

Questo è un **estratto curato** del progetto (il cui codice completo rimane privato),
pubblicato a scopo dimostrativo — ad esempio per application ad acceleratori, incubatori o
investitori che richiedono un link a un repository pubblico. Contiene:

- La landing page pubblica (`src/components/landing/`, `src/views/LandingView.tsx`)
- Componenti UI generici (`src/components/ui/`)
- Alcune utility condivise (`src/lib/`)
- La struttura di assemblaggio del server Express/Socket.IO (`server/index.ts`) e alcuni moduli
  infrastrutturali generici (logging, feature flag, validazione env)
- Configurazione di build e deploy (Vite, Tailwind, Dockerfile)

### Cosa non trovi qui (volutamente)

Il motore di gioco, i contenuti dei quiz, la logica di punteggio e le integrazioni di scena
(luci/audio/MIDI) **non sono inclusi**. Sono coperti da una procedura di tutela del diritto
d'autore (deposito a tutela del format e del software, con marca temporale qualificata sui
sorgenti completi) e trattati come know-how riservato ai sensi degli artt. 98-99 C.P.I. Il
codice sorgente completo è disponibile su richiesta, previa sottoscrizione di un accordo di
riservatezza.

## Autori

CYBERGAMESHOW è ideato e sviluppato congiuntamente da **Simone Pellegrino** ed
**Emanuele Firmani**, coautori e contitolari di tutti i diritti sull'opera.

## Licenza

© CYBERGAMESHOW — Simone Pellegrino & Emanuele Firmani. Tutti i diritti riservati.

Questo repository è pubblicato esclusivamente a scopo dimostrativo: nessuna licenza d'uso,
copia, modifica, riproduzione o redistribuzione è concessa, in tutto o in parte, senza
autorizzazione scritta dei titolari.
