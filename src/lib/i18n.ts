export type Language = "fr" | "en" | "es" | "de" | "pt" | "it";

export const SUPPORTED_LANGUAGES: { code: Language; label: string; short: string }[] = [
  { code: "fr", label: "Français", short: "FR" },
  { code: "en", label: "English", short: "EN" },
  { code: "es", label: "Español", short: "ES" },
  { code: "de", label: "Deutsch", short: "DE" },
  { code: "pt", label: "Português", short: "PT" },
  { code: "it", label: "Italiano", short: "IT" },
];

export type BiomeId =
  | "desert"
  | "forest"
  | "snow"
  | "sunset"
  | "night"
  | "moon"
  | "reef"
  | "volcano"
  | "crystal"
  | "fungal";

export interface Translations {
  metaTitle: string;
  metaDescription: string;
  tagline: string;
  score: string;
  best: string;
  level: string;
  newRecord: string;
  nextBiome: string;
  finalBiome: string;
  play: string;
  playAgain: string;
  resume: string;
  pause: string;
  pausedTitle: string;
  pausedHint: string;
  startTitle: string;
  startSubtitleDesktop: string;
  startSubtitleTouch: string;
  gameOverTitle: string;
  reachedLevel: string;
  jump: string;
  duck: string;
  spaceKey: string;
  controlsDesktop: string;
  controlsMobileLandscape: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  soundOn: string;
  soundOff: string;
  languageLabel: string;
  rotateTitle: string;
  rotateSubtitle: string;
  rotateDeviceTip: string;
  rotateAction: string;
  rotateHintAndroidApple: string;
  biomesHeading: string;
  pts: string;
  biomes: Record<BiomeId, string>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fr: {
    metaTitle: "Dino Run — Aventure à travers 10 biomes",
    metaDescription:
      "Coureur infini rétro revisité : saute, esquive et traverse 10 paysages dynamiques. Jouable sur ordinateur, Android et iPhone.",
    tagline: "Traverse 10 mondes vivants — le paysage évolue tous les 150 points.",
    score: "Score",
    best: "Record",
    level: "Niveau",
    newRecord: "Nouveau record",
    nextBiome: "Prochain biome",
    finalBiome: "Biome ultime atteint",
    play: "Jouer",
    playAgain: "Rejouer",
    resume: "Reprendre",
    pause: "Pause",
    pausedTitle: "En pause",
    pausedHint: "Appuie sur Reprendre ou Espace pour continuer.",
    startTitle: "Prêt à courir ?",
    startSubtitleDesktop: "Appuie sur Espace, ↑ ou clique pour démarrer.",
    startSubtitleTouch: "Touche Jouer ou l'écran pour démarrer.",
    gameOverTitle: "Partie terminée",
    reachedLevel: "Atteint",
    jump: "Sauter",
    duck: "Esquiver",
    spaceKey: "Espace",
    controlsDesktop: "Sauter · Esquiver · Pause",
    controlsMobileLandscape: "Maintiens gauche pour esquiver · Touche droite pour sauter",
    fullscreenEnter: "Plein écran",
    fullscreenExit: "Quitter",
    soundOn: "Son activé",
    soundOff: "Son coupé",
    languageLabel: "Langue",
    rotateTitle: "Tournez votre écran",
    rotateSubtitle:
      "Dino Run est conçu pour être joué en mode paysage afin d'anticiper les obstacles confortablement.",
    rotateDeviceTip: "Pensez à déverrouiller la rotation automatique si l'écran ne pivote pas.",
    rotateAction: "Passer en plein écran paysage",
    rotateHintAndroidApple: "Compatible Android et iPhone / iPad",
    biomesHeading: "Parcours des biomes",
    pts: "pts",
    biomes: {
      desert: "Désert",
      forest: "Forêt",
      snow: "Montagne enneigée",
      sunset: "Coucher de soleil",
      night: "Nuit étoilée",
      moon: "Lunaire",
      reef: "Récif sous-marin",
      volcano: "Volcan",
      crystal: "Grotte de cristal",
      fungal: "Forêt fongique",
    },
  },
  en: {
    metaTitle: "Dino Run — Journey Through 10 Biomes",
    metaDescription:
      "A dynamic endless runner: jump, duck, and race through 10 shifting landscapes. Built for desktop, Android, and iPhone.",
    tagline: "Race across 10 living worlds — the landscape shifts every 150 points.",
    score: "Score",
    best: "Best",
    level: "Level",
    newRecord: "New best",
    nextBiome: "Next biome",
    finalBiome: "Final biome reached",
    play: "Play",
    playAgain: "Play again",
    resume: "Resume",
    pause: "Pause",
    pausedTitle: "Paused",
    pausedHint: "Press Resume or Space to continue your run.",
    startTitle: "Ready to run?",
    startSubtitleDesktop: "Press Space, ↑, or click Play to start.",
    startSubtitleTouch: "Tap Play or anywhere on the track to start.",
    gameOverTitle: "Game over",
    reachedLevel: "Reached",
    jump: "Jump",
    duck: "Duck",
    spaceKey: "Space",
    controlsDesktop: "Jump · Duck · Pause",
    controlsMobileLandscape: "Hold left to duck · Tap right to jump",
    fullscreenEnter: "Fullscreen",
    fullscreenExit: "Exit",
    soundOn: "Sound on",
    soundOff: "Sound muted",
    languageLabel: "Language",
    rotateTitle: "Rotate your device",
    rotateSubtitle:
      "Dino Run plays in landscape mode so you can spot incoming obstacles and time every jump smoothly.",
    rotateDeviceTip: "Make sure screen rotation lock is off if the display stays vertical.",
    rotateAction: "Enter landscape fullscreen",
    rotateHintAndroidApple: "Designed for Android and iPhone / iPad",
    biomesHeading: "Biome journey",
    pts: "pts",
    biomes: {
      desert: "Desert",
      forest: "Forest",
      snow: "Snowy Peaks",
      sunset: "Sunset",
      night: "Starry Night",
      moon: "Lunar Surface",
      reef: "Coral Reef",
      volcano: "Volcano",
      crystal: "Crystal Cavern",
      fungal: "Fungal Forest",
    },
  },
  es: {
    metaTitle: "Dino Run — Aventura por 10 biomas",
    metaDescription:
      "Un corredor infinito dinámico: salta, agáchate y recorre 10 paisajes cambiantes. Compatible con ordenador, Android y iPhone.",
    tagline: "Recorre 10 mundos vivos — el paisaje cambia cada 150 puntos.",
    score: "Puntos",
    best: "Récord",
    level: "Nivel",
    newRecord: "Nuevo récord",
    nextBiome: "Siguiente bioma",
    finalBiome: "Bioma final alcanzado",
    play: "Jugar",
    playAgain: "Jugar de nuevo",
    resume: "Reanudar",
    pause: "Pausa",
    pausedTitle: "En pausa",
    pausedHint: "Pulsa Reanudar o Espacio para continuar.",
    startTitle: "¿Listo para correr?",
    startSubtitleDesktop: "Pulsa Espacio, ↑ o haz clic en Jugar.",
    startSubtitleTouch: "Toca Jugar o la pantalla para empezar.",
    gameOverTitle: "Fin de la partida",
    reachedLevel: "Alcanzado",
    jump: "Saltar",
    duck: "Agacharse",
    spaceKey: "Espacio",
    controlsDesktop: "Saltar · Agacharse · Pausa",
    controlsMobileLandscape: "Mantén izquierda para agacharte · Toca derecha para saltar",
    fullscreenEnter: "Pantalla completa",
    fullscreenExit: "Salir",
    soundOn: "Sonido activado",
    soundOff: "Sonido silenciado",
    languageLabel: "Idioma",
    rotateTitle: "Gira tu dispositivo",
    rotateSubtitle:
      "Dino Run se juega en modo horizontal para ver los obstáculos con tiempo y jugar cómodamente.",
    rotateDeviceTip: "Desactiva el bloqueo de rotación si la pantalla no gira automáticamente.",
    rotateAction: "Activar pantalla completa horizontal",
    rotateHintAndroidApple: "Compatible con Android y iPhone / iPad",
    biomesHeading: "Ruta de biomas",
    pts: "pts",
    biomes: {
      desert: "Desierto",
      forest: "Bosque",
      snow: "Montaña nevada",
      sunset: "Atardecer",
      night: "Noche estrellada",
      moon: "Lunar",
      reef: "Arrecife de coral",
      volcano: "Volcán",
      crystal: "Cueva de cristal",
      fungal: "Bosque fúngico",
    },
  },
  de: {
    metaTitle: "Dino Run — Reise durch 10 Biome",
    metaDescription:
      "Dynamischer Endless Runner: Springe, ducke dich und durchquere 10 wechselnde Landschaften. Für Desktop, Android und iPhone.",
    tagline: "Laufe durch 10 lebendige Welten — alle 150 Punkte wechselt die Landschaft.",
    score: "Punkte",
    best: "Rekord",
    level: "Level",
    newRecord: "Neuer Rekord",
    nextBiome: "Nächstes Biom",
    finalBiome: "Letztes Biom erreicht",
    play: "Spielen",
    playAgain: "Nochmal spielen",
    resume: "Fortsetzen",
    pause: "Pause",
    pausedTitle: "Pausiert",
    pausedHint: "Tippe auf Fortsetzen oder drücke Leertaste.",
    startTitle: "Bereit zum Laufen?",
    startSubtitleDesktop: "Drücke Leertaste, ↑ oder klicke auf Spielen.",
    startSubtitleTouch: "Tippe auf Spielen oder auf die Strecke.",
    gameOverTitle: "Spiel vorbei",
    reachedLevel: "Erreicht",
    jump: "Springen",
    duck: "Ducken",
    spaceKey: "Leertaste",
    controlsDesktop: "Springen · Ducken · Pause",
    controlsMobileLandscape: "Links halten: Ducken · Rechts tippen: Springen",
    fullscreenEnter: "Vollbild",
    fullscreenExit: "Beenden",
    soundOn: "Ton an",
    soundOff: "Ton aus",
    languageLabel: "Sprache",
    rotateTitle: "Gerät drehen",
    rotateSubtitle:
      "Dino Run wird im Querformat gespielt, damit du Hindernisse frühzeitig erkennen kannst.",
    rotateDeviceTip: "Bitte entsperre die automatische Drehung, falls sich das Bild nicht dreht.",
    rotateAction: "Vollbild im Querformat starten",
    rotateHintAndroidApple: "Optimiert für Android und iPhone / iPad",
    biomesHeading: "Biom-Reise",
    pts: "Pkt",
    biomes: {
      desert: "Wüste",
      forest: "Wald",
      snow: "Schneegebirge",
      sunset: "Sonnenuntergang",
      night: "Sternennacht",
      moon: "Mondlandschaft",
      reef: "Korallenriff",
      volcano: "Vulkan",
      crystal: "Kristallhöhle",
      fungal: "Pilzwald",
    },
  },
  pt: {
    metaTitle: "Dino Run — Aventura por 10 biomas",
    metaDescription:
      "Um corredor infinito dinâmico: salte, desvie e atravesse 10 cenários diferentes. Compatível com computador, Android e iPhone.",
    tagline: "Percorra 10 mundos vivos — o cenário muda a cada 150 pontos.",
    score: "Pontos",
    best: "Recorde",
    level: "Nível",
    newRecord: "Novo recorde",
    nextBiome: "Próximo bioma",
    finalBiome: "Bioma final alcançado",
    play: "Jogar",
    playAgain: "Jogar novamente",
    resume: "Retomar",
    pause: "Pausar",
    pausedTitle: "Pausado",
    pausedHint: "Toque em Retomar ou pressione Espaço.",
    startTitle: "Pronto para correr?",
    startSubtitleDesktop: "Pressione Espaço, ↑ ou clique em Jogar.",
    startSubtitleTouch: "Toque em Jogar ou na tela para começar.",
    gameOverTitle: "Fim de jogo",
    reachedLevel: "Alcançado",
    jump: "Saltar",
    duck: "Abaixar",
    spaceKey: "Espaço",
    controlsDesktop: "Saltar · Abaixar · Pausar",
    controlsMobileLandscape: "Segure à esquerda para abaixar · Toque à direita para saltar",
    fullscreenEnter: "Tela cheia",
    fullscreenExit: "Sair",
    soundOn: "Som ligado",
    soundOff: "Som mudo",
    languageLabel: "Idioma",
    rotateTitle: "Gire o seu dispositivo",
    rotateSubtitle:
      "Dino Run é jogado no modo paisagem para que você veja os obstáculos com antecedência.",
    rotateDeviceTip: "Desative o bloqueio de rotação caso a tela não gire sozinha.",
    rotateAction: "Entrar em tela cheia horizontal",
    rotateHintAndroidApple: "Compatível com Android e iPhone / iPad",
    biomesHeading: "Jornada dos biomas",
    pts: "pts",
    biomes: {
      desert: "Deserto",
      forest: "Floresta",
      snow: "Montanha nevada",
      sunset: "Pôr do sol",
      night: "Noite estrelada",
      moon: "Lunar",
      reef: "Recife de coral",
      volcano: "Vulcão",
      crystal: "Caverna de cristal",
      fungal: "Floresta fúngica",
    },
  },
  it: {
    metaTitle: "Dino Run — Avventura in 10 biomi",
    metaDescription:
      "Un endless runner dinamico: salta, abbassati e attraversa 10 scenari diversi. Giocabile su desktop, Android e iPhone.",
    tagline: "Attraversa 10 mondi vivi — lo scenario cambia ogni 150 punti.",
    score: "Punti",
    best: "Record",
    level: "Livello",
    newRecord: "Nuovo record",
    nextBiome: "Prossimo bioma",
    finalBiome: "Bioma finale raggiunto",
    play: "Gioca",
    playAgain: "Gioca ancora",
    resume: "Riprendi",
    pause: "Pausa",
    pausedTitle: "In pausa",
    pausedHint: "Premi Riprendi o Spazio per continuare.",
    startTitle: "Pronto a correre?",
    startSubtitleDesktop: "Premi Spazio, ↑ o clicca su Gioca.",
    startSubtitleTouch: "Tocca Gioca o lo schermo per iniziare.",
    gameOverTitle: "Partita finita",
    reachedLevel: "Raggiunto",
    jump: "Salta",
    duck: "Abbassati",
    spaceKey: "Spazio",
    controlsDesktop: "Salta · Abbassati · Pausa",
    controlsMobileLandscape: "Tieni a sinistra per abbassarti · Tocca a destra per saltare",
    fullscreenEnter: "Schermo intero",
    fullscreenExit: "Esci",
    soundOn: "Audio attivo",
    soundOff: "Audio disattivato",
    languageLabel: "Lingua",
    rotateTitle: "Ruota il dispositivo",
    rotateSubtitle:
      "Dino Run va giocato in modalità orizzontale per vedere in anticipo gli ostacoli.",
    rotateDeviceTip: "Assicurati che il blocco rotazione sia disattivato se lo schermo non ruota.",
    rotateAction: "Attiva schermo intero orizzontale",
    rotateHintAndroidApple: "Ottimizzato per Android e iPhone / iPad",
    biomesHeading: "Percorso dei biomi",
    pts: "pt",
    biomes: {
      desert: "Deserto",
      forest: "Foresta",
      snow: "Montagna innevata",
      sunset: "Tramonto",
      night: "Notte stellata",
      moon: "Lunare",
      reef: "Barriera corallina",
      volcano: "Vulcano",
      crystal: "Grotta di cristallo",
      fungal: "Foresta fungina",
    },
  },
};

const LANG_STORAGE_KEY = "dino-lang";

function normalizeLang(raw: string | undefined | null): Language | null {
  if (!raw) return null;
  const code = raw.toLowerCase().split("-")[0];
  if (code in TRANSLATIONS) return code as Language;
  return null;
}

export function detectInitialLanguage(): Language {
  if (typeof window === "undefined") return "en";

  try {
    const saved = normalizeLang(window.localStorage.getItem(LANG_STORAGE_KEY));
    if (saved) return saved;
  } catch {
    // Ignore storage errors (private mode)
  }

  const candidates = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const cand of candidates) {
    const match = normalizeLang(cand);
    if (match) return match;
  }

  return "en";
}

export function persistLanguage(lang: Language) {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export function applyDocumentLocale(lang: Language) {
  const t = TRANSLATIONS[lang];
  document.documentElement.lang = lang;
  document.title = t.metaTitle;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute("content", t.metaDescription);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", t.metaTitle);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute("content", t.metaDescription);
  const twTitle = document.querySelector('meta[name="twitter:title"]');
  if (twTitle) twTitle.setAttribute("content", t.metaTitle);
  const twDesc = document.querySelector('meta[name="twitter:description"]');
  if (twDesc) twDesc.setAttribute("content", t.metaDescription);
}
