/**
 * Landing page copy — single source of truth.
 *
 * Edit this file to iterate on marketing copy without touching any component.
 * All landing sections import from here.
 */

export const SOCIAL_LINKS = {
  instagramUrl: 'https://www.instagram.com/cybergameshow?utm_source=qr&igsh=NHV2a3JxN214MTU=',
  instagramHandle: '@cybergameshow',
} as const

export const HERO_CONTENT = {
  ticker: 'CYBERGAMESHOW · 2026',
  tickerRight: 'LIVE TV ENTERTAINMENT',
  headline: 'Lo show TV per il tuo evento',
  subline:
    'Live entertainment di livello televisivo, contenuti su misura per il tuo brand, fino a 700 partecipanti che giocano dal proprio smartphone.',
  ctaPrimary: 'Voglio la mia proposta',
  ctaSecondary: 'Guarda 60s di show',
  scrollHint: 'Scopri lo show',
} as const

export const STICKY_CTA_CONTENT = {
  label: 'Voglio la mia proposta',
} as const

export const VALUE_CONTENT = {
  eyebrow: 'IL VALORE',
  headline: 'Le convention si dimenticano.\nLe foto rimangono.',
  body: 'Presentazioni, rinfreschi, awards: spariti dopo 48 ore. CYBERSHOW è l\'esperienza che il tuo team racconta per anni — e che il marketing rilancia sui social per mesi.',
  numbers: [
    { value: '700', label: 'PARTECIPANTI MAX' },
    { value: '60-180', label: 'MINUTI DI SHOW' },
    { value: '100%', label: 'CONTENUTI CUSTOM' },
  ],
} as const

export const PILLARS_CONTENT = {
  eyebrow: 'PERCHÉ FUNZIONA',
  headline: 'Tre cose che nessun altro fa.',
  pillars: [
    {
      number: '01',
      accent: 'blue' as const,
      title: 'PRODUZIONE TV',
      description:
        'Ledwall, regia live, hardware buzzer, audio in sala. Non è un quiz da meeting room: è uno show televisivo costruito per il tuo evento.',
    },
    {
      number: '02',
      accent: 'pink' as const,
      title: 'CONTENUTI SU MISURA',
      description:
        'I tre round si adattano al tuo brand, prodotto, settore, lingua. Niente è preconfezionato. Tutto è studiato per la tua audience.',
    },
    {
      number: '03',
      accent: 'gold' as const,
      title: 'SCALA UNICA',
      description:
        'Fino a 700 partecipanti simultanei. Ogni persona in sala gioca dal proprio telefono. Zero pubblico passivo, zero spettatori annoiati.',
    },
  ],
} as const

export const EXAMPLES_CONTENT = {
  eyebrow: 'CUSTOMIZZAZIONE',
  headline: 'Tre round.\nIl tuo mondo.',
  intro:
    'Musichiere, video quiz, foto quiz: il format è collaudato. I contenuti li costruiamo da zero sul tuo brand. Tre esempi reali:',
  examples: [
    {
      industry: 'Festa McDonald\'s',
      tag: 'FOOD & RETAIL',
      round: 'Foto Quiz',
      twist: 'Indovina il panino dai tre ingredienti.',
      accent: 'gold' as const,
    },
    {
      industry: 'Convention Conservatorio',
      tag: 'CULTURA & EDUCATION',
      round: 'Musichiere',
      twist: 'Riconosci la sinfonia in cinque secondi. Solo classica.',
      accent: 'blue' as const,
    },
    {
      industry: 'Kick-off Gucci',
      tag: 'FASHION & LUXURY',
      round: 'Foto Quiz',
      twist: 'Riconosci il modello dal solo bottone.',
      accent: 'pink' as const,
    },
  ],
  outro: 'Il tuo settore non c\'è in lista? Lo costruiamo. È il punto.',
} as const

export const HOW_WE_WORK_CONTENT = {
  eyebrow: 'COME LAVORIAMO',
  headline: 'Dal brief al palco\nin meno di un mese.',
  steps: [
    {
      number: '01',
      title: 'BRIEF',
      duration: 'Call 30 min',
      description: 'Capiamo il tuo brand, l\'audience, gli obiettivi e il tono dell\'evento.',
    },
    {
      number: '02',
      title: 'PRODUZIONE CONTENUTI',
      duration: '1-3 settimane',
      description: 'Costruiamo i tre round su misura: musica, video, foto. Tu approvi prima del live.',
    },
    {
      number: '03',
      title: 'SETUP TECNICO',
      duration: 'Mezza giornata',
      description: 'Ledwall, regia, audio, test buzzer. Arriviamo, montiamo, siamo pronti.',
    },
    {
      number: '04',
      title: 'LIVE SHOW',
      duration: '60-180 min',
      description: 'Il tuo evento diventa TV. Conduzione, regia, hardware: tutto incluso.',
    },
  ],
} as const

export const LIVE_DATES_CONTENT = {
  eyebrow: 'PROVALO DAL VIVO',
  headline: 'Vieni a vederci\nin azione.',
  intro:
    'Prima di prenotarci, puoi vivere CYBERGAMESHOW dal vivo. Quest\'estate siamo al Villaggio Paradù, in Toscana, con l\'intrattenimento firmato Samarcanda.',
  dates: [
    { when: 'Giugno 2026', where: 'Villaggio Paradù · Toscana', type: 'Intrattenimento Samarcanda' },
    { when: 'Luglio 2026', where: 'Villaggio Paradù · Toscana', type: 'Intrattenimento Samarcanda' },
    { when: 'Agosto 2026', where: 'Villaggio Paradù · Toscana', type: 'Intrattenimento Samarcanda' },
  ],
  cta: 'Voglio venire a vedervi',
  note: 'Sono eventi privati, non aperti al pubblico — seguici su Instagram (@cybergameshow) per foto, video e dietro le quinte.',
} as const

export const CONTACT_CONTENT = {
  eyebrow: 'INIZIAMO',
  headline: 'Pronto per il tuo evento?',
  intro:
    'Compila in 30 secondi. Ti rispondiamo entro 24h con una proposta su misura.',
  formLabels: {
    fullName: 'Nome e cognome',
    company: 'Azienda',
    email: 'Email',
    eventDate: 'Data ipotetica evento',
    participants: 'Partecipanti previsti',
    message: 'Note (opzionale)',
    submit: 'Voglio la mia proposta',
    submitting: 'Invio in corso…',
    successTitle: 'Richiesta ricevuta.',
    successBody: 'Ti rispondiamo entro 24h all\'email che hai indicato.',
    errorTitle: 'Qualcosa è andato storto.',
    errorBody: 'Riprova oppure scrivici direttamente a hello@cybergameshow.com.',
  },
  trustBadges: [
    'Risposta entro 24h',
    'Nessun impegno',
    'GDPR compliant',
  ],
  privacyNote:
    'Usiamo i tuoi dati solo per risponderti. Niente newsletter, niente terze parti. Cancellabili in qualsiasi momento.',
  participantsOptions: [
    { value: '<50', label: 'Meno di 50' },
    { value: '50-150', label: '50 – 150' },
    { value: '150-300', label: '150 – 300' },
    { value: '300-500', label: '300 – 500' },
    { value: '500+', label: 'Oltre 500' },
  ],
  // Calendly URL — change here to update the booking link.
  calendlyUrl: 'https://calendly.com/cybergameshow/15min',
  calendlyHeading: 'Preferisci una call?',
  calendlySubheading: '15 minuti per capire se siamo la cosa giusta per il tuo evento.',
  fallbackEmail: 'hello@cybergameshow.com',
  fallbackEmailLabel: 'oppure scrivici a',
  whatsapp: '+39 351 980 1805',
  whatsappLabel: 'WhatsApp',
} as const

export const USE_CASES_CONTENT = {
  eyebrow: 'DOVE FUNZIONA',
  headline: 'Pensato per il corporate,\nadatto a molto altro.',
  cases: [
    { title: 'Convention aziendali', body: 'Apertura, chiusura o spalla del programma. 1-3 ore di show con il tuo brand al centro.' },
    { title: 'Kick-off & launch', body: 'Lancio prodotto, sales meeting, presentazione anno. Il messaggio diventa gameplay.' },
    { title: 'Team building', body: 'Quattro squadre, una sola vincente. Coinvolgimento di tutti, non solo dei più estroversi.' },
    { title: 'Brand activation', body: 'Festival, fiere, sponsorship. Il pubblico diventa parte del contenuto, non spettatore.' },
  ],
} as const

export const FAQ_CONTENT = {
  eyebrow: 'DOMANDE FREQUENTI',
  headline: 'Le domande che ci fanno tutti.',
  intro: 'Le risposte alle obiezioni più comuni prima di scriverci.',
  questions: [
    {
      q: 'Quanto in anticipo devo prenotare?',
      a: 'Idealmente 4-6 settimane prima dell\'evento — la fase di produzione contenuti su misura richiede 1-3 settimane, più una settimana per setup e prove. Per richieste sotto i 30 giorni, scrivici comunque: a volte si fa.',
    },
    {
      q: 'Quanto costa uno show CYBERGAMESHOW?',
      a: 'Dipende da numero di partecipanti, durata, livello di customizzazione, location e periodo. Il preventivo è sempre custom, non abbiamo listino. Dopo il brief di 30 minuti ti mandiamo una proposta dettagliata entro 24-48h.',
    },
    {
      q: 'Quanti partecipanti minimi servono?',
      a: 'Funziona da 30 persone in su. Sotto i 30 perde il "wow factor" della massa, sopra le 700 dobbiamo discuterne caso per caso (la nostra infrastruttura regge ma serve studiare la sala). Sweet spot: 80-300 partecipanti.',
    },
    {
      q: 'Cosa portate voi e cosa serve da parte mia?',
      a: 'Portiamo: lo show, i round su misura per il tuo brand, tutto il materiale di nostra proprietà, presentatori, regia e il personale necessario. A te il service tecnico (ledwall, luci, audio — da concordare con noi in anticipo, perché le luci vanno programmate prima) e la connessione internet sul posto: minimo 4G, o wi-fi se sei in azienda o in un villaggio turistico.',
    },
    {
      q: 'Funziona in inglese o solo in italiano?',
      a: 'Italiano è il default. Inglese e spagnolo li gestiamo regolarmente — la conduzione, i testi su ledwall e le risposte accettate vengono adattati nella lingua scelta. Per altre lingue, chiedi.',
    },
    {
      q: 'Posso vederlo dal vivo prima di prenotare?',
      a: 'Quest\'estate siamo in villaggi turistici privati, quindi chiusi al pubblico — non è possibile venire a vederci senza invito. Seguici su Instagram (@cybergameshow): pubblichiamo foto, video e dietro le quinte di ogni show.',
    },
  ],
} as const
