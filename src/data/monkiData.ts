import { AttractionItem } from '../utils/parkLogic';

export const PARK_IMAGES = {
  hero: '/src/assets/images/hero_monki_jungle_1797636428111.jpg',
  highRopes: '/src/assets/images/attraction_high_ropes_1797636427699.jpg',
  ecarts: '/src/assets/images/attraction_ecarts_1797636429239.jpg',
  toddler: '/src/assets/images/attraction_toddler_zone_1797636429080.jpg',
  birthday: '/src/assets/images/birthday_party_table_1797636429548.jpg',
  lounge: '/src/assets/images/family_lounge_cafe_1797636430058.jpg',
} as const;

export const ATTRACTIONS: AttractionItem[] = [
  {
    id: 'hochseilklettergarten',
    title: 'Österreichs 1. Indoor-Hochseilklettergarten',
    kicker: 'Abenteuer in luftiger Höhe · ab 1,20 m Körpergröße',
    description:
      'Hoch über dem Dschungel warten Hängebrücken, Balken und gesicherte Kletter-Parcours mit zertifiziertem Sicherungssystem – ein echtes Highlight für mutige Kinder und Jugendliche.',
    ageGroups: ['kids', 'adventurers'],
    requirement: 'Ab 1,20 m · mit Turnschuhen',
    includedText: 'Klettergarten-Tagesticket € 4,90',
    image: PARK_IMAGES.highRopes,
    imageAlt:
      'Kinder mit Klettergurt und Helm überqueren eine hölzerne Hängebrücke im Indoor-Hochseilklettergarten im Monki Park.',
    featured: true,
  },
  {
    id: 'ecarts-rennbahn',
    title: 'E-Go-Karts & Action-Rennbahn',
    kicker: 'Fahrspaß für kleine Pilotinnen & Piloten · ab 4 Jahren',
    description:
      'Auf unserer gepolsterten Indoor-Rennstrecke drehen Kinder in elektrischen Mini-Karts sicher ihre Runden – geräuscharm, wendig und voller Rennfieber.',
    ageGroups: ['kids', 'adventurers'],
    requirement: 'Ab 4 Jahren',
    includedText: '€ 1,00 pro Fahrt (Jeton)',
    image: PARK_IMAGES.ecarts,
    imageAlt:
      'Kinder fahren in waldgrünen und goldgelben elektrischen Mini-Go-Karts auf der gepolsterten Indoor-Rennbahn.',
  },
  {
    id: 'kleinkindbereich',
    title: 'Eigener Kleinkind- & Babybereich',
    kicker: 'Geschützter Softplay-Bereich · 1 bis 3 Jahre',
    description:
      'Weiche Kletterelemente, sanfte Mini-Rutschen und liebevolles Motorik-Spielzeug bieten den Kleinsten einen ruhigen, hygienischen Raum abseits des großen Trubels.',
    ageGroups: ['toddlers', 'parents'],
    requirement: '1–3 Jahre (mit e-card ermäßigt)',
    includedText: 'Im Eintritt inkludiert',
    image: PARK_IMAGES.toddler,
    imageAlt:
      'Kleinkind spielt im hellen, gepolsterten Softplay-Bereich mit Holzspielzeug, während die Mutter entspannt zusieht.',
  },
  {
    id: 'eltern-lounge',
    title: 'Dschungel-Café & Eltern-Lounge',
    kicker: 'Entspannte Pause mit freier Sicht · für Begleitpersonen',
    description:
      'Während die Kinder klettern und rutschen, genießen Eltern Wiener Kaffee, Snacks und gemütliche Massagesessel – mit direktem Überblick über die Spielbereiche.',
    ageGroups: ['parents', 'toddlers'],
    requirement: 'Direkte Sicht auf den Spielbereich',
    includedText: 'Bar & Bankomat · Massagesessel vor Ort',
    image: PARK_IMAGES.lounge,
    imageAlt:
      'Helle Eltern-Lounge mit Holztischen, Kaffee und Blick auf den Kletterdschungel im Monki Park.',
  },
  {
    id: 'fun-dschungel',
    title: 'Fun-Dschungel, Kletterturm & Riesen-Trampoline',
    kicker: 'Toben über mehrere Ebenen · 4 bis 12 Jahre',
    description:
      'Labyrinthe, steile Wellenrutschen, Kletterwände und federnde Trampolin-Felder laden zum stundenlangen Auspowern bei jedem Wiener Wetter ein.',
    ageGroups: ['kids', 'adventurers'],
    requirement: 'Sockenpflicht im gesamten Spielbereich',
    includedText: 'Im Eintritt inkludiert',
    highlights: ['Mehrstöckiger Kletterdschungel', 'Riesen-Trampoline', 'Kletterturm & Rutschen'],
  },
  {
    id: 'sport-arena',
    title: 'Sport-Arena, Sisy-Fox, Pit-Pat & Tischtennis',
    kicker: 'Teamspiele & Geschicklichkeit · ab 6 Jahren',
    description:
      'Vom Indoor-Fußball- und Basketballfeld über das interaktive Sisy-Fox-Abenteuer bis zu Tischfußball, Pit-Pat und Tischtennis – ideal auch für größere Kids und Gruppen.',
    ageGroups: ['adventurers', 'parents'],
    requirement: 'Auch für ältere Kinder & Teenager',
    includedText: 'Im Eintritt inkludiert',
    highlights: ['Fußball- & Basketballfeld', 'Interaktives Sisy-Fox', 'Tischfußball, Pit-Pat & Tischtennis'],
  },
];

export const REGULAR_HOURS = [
  { days: 'Montag, Mittwoch, Freitag', hours: '13:00 – 19:00 Uhr', note: 'Nachmittags geöffnet' },
  { days: 'Dienstag, Donnerstag', hours: '10:00 – 19:00 Uhr', note: 'Bereits ab Vormittag' },
  { days: 'Samstag, Sonntag & Feiertag', hours: '10:00 – 19:00 Uhr', note: 'Ganztägig geöffnet' },
  { days: 'Schulferien (Mo–So)', hours: '10:00 – 19:00 Uhr', note: 'Täglich ab 10:00 Uhr', highlight: true },
];

export const SPECIAL_HOURS = [
  { date: '24.12.', label: 'Heiligabend', hours: '10:00 – 15:00 Uhr', closed: false },
  { date: '25.12.', label: 'Christtag', hours: 'Geschlossen', closed: true },
  { date: '26.12. – 30.12.', label: 'Weihnachtsferien', hours: '10:00 – 19:00 Uhr', closed: false },
  { date: '31.12.', label: 'Silvester', hours: '10:00 – 15:00 Uhr', closed: false },
  { date: '01.01.', label: 'Neujahr', hours: '14:00 – 19:00 Uhr', closed: false },
  { date: '02.01. – 06.01.', label: 'Ferienbetrieb', hours: '10:00 – 19:00 Uhr', closed: false },
];

export const FAQ_ITEMS = [
  {
    id: 'sockenpflicht',
    question: 'Gilt im Monki Park Sockenpflicht?',
    answer:
      'Ja, aus Hygiene- und Sicherheitsgründen herrscht im gesamten Spielbereich Sockenpflicht für Kinder und Erwachsene. Falls Socken vergessen wurden, sind sie unkompliziert direkt an unserer Kassa erhältlich. Für den Hochseilklettergarten sind zusätzlich geschlossene Turnschuhe erforderlich.',
  },
  {
    id: 'kinderwagen',
    question: 'Darf ich einen Kinderwagen mit in den Spielbereich nehmen?',
    answer:
      'Aus Hygiene-Gründen sind Kinderwägen nicht im Spielbereich auf dem Teppich erlaubt. Direkt beim Eingang stehen kostenfreie Kinderwagen-Abstellplätze bereit.',
  },
  {
    id: 'alleine-ab-8',
    question: 'Dürfen Kinder ab 8 Jahren alleine im Monki Park bleiben?',
    answer:
      'Ja! Ab 8 Jahren dürfen Kinder nach abgegebener und unterschriebener Haftungsübernahme (Einverständniserklärung) auch ohne Begleitung der Eltern bei uns spielen. Das Formular kann vorab ausgedruckt oder direkt vor Ort ausgefüllt werden.',
  },
  {
    id: 'parken-anfahrt',
    question: 'Wie funktioniert die Anfahrt und das Gratis-Parken in der Millennium City?',
    answer:
      'Du findest uns im Entertainment-Bereich der Millennium City im 5. Stock (Handelskai 94–96, 1200 Wien). Öffentlich erreichst du uns direkt über die U6 und S-Bahn Station Handelskai. Mit dem Auto parkst du in der Garage der Millennium City (P2, Einfahrt Handelskai 94) 3 Stunden gratis.',
  },
  {
    id: 'bezahlung',
    question: 'Wie kann ich vor Ort bezahlen?',
    answer:
      'An unserer Kassa und im Gastronomiebereich ist die Bezahlung bequem in bar oder mit Bankomatkarte möglich. Außerdem sind € 10 Gutscheine direkt an der Kassa sowie als Online-Gutschein (Print at Home) verfügbar.',
  },
  {
    id: 'gruppen-exklusiv',
    question: 'Gibt es Angebote für Schulen, Kindergärten oder Exklusivmiete?',
    answer:
      'Ja, für Kindergärten, Horte und Schulklassen ab 10 Kindern bieten wir ermäßigte Gruppentarife an. Darüber hinaus kann der gesamte Monki Park abends für Firmenfeiern, Vereinsfeste oder geschlossene Familienfeiern exklusiv gemietet werden.',
  },
];

export const LEGAL_DOCUMENTS: Record<
  'impressum' | 'datenschutz' | 'agb',
  { title: string; subtitle: string; paragraphs: string[] }
> = {
  impressum: {
    title: 'Impressum',
    subtitle: 'Angaben gemäß § 5 ECG und Offenlegung gemäß § 25 Mediengesetz',
    paragraphs: [
      'Monki Park – 1. Premium Indoor-Spielplatz in Wien',
      'Standort: Millennium City – Entertainment-Bereich, 5. Stock, Handelskai 94–96, 1200 Wien, Österreich.',
      'Kontakt: Telefon +43 1 330 18 91 (während der Öffnungszeiten) · E-Mail: info@monkipark.at.',
      'Öffnungszeiten: An 364 Tagen im Jahr geöffnet (Ruhetag am 25.12.).',
    ],
  },
  datenschutz: {
    title: 'Datenschutzerklärung',
    subtitle: 'Schutz deiner persönlichen Daten (DSGVO)',
    paragraphs: [
      'Der Schutz deiner persönlichen Daten ist uns ein besonderes Anliegen. Wir verarbeiten deine Daten ausschließlich auf Grundlage der gesetzlichen Bestimmungen (DSGVO, TKG).',
      'Wenn du über das Online-Geburtstagsbuchungssystem einen Termin reservierst oder dich zum Newsletter anmeldest, werden deine Angaben ausschließlich zur Abwicklung deiner Reservierung bzw. für Park-Neuigkeiten verwendet und nicht an unbefugte Dritte weitergegeben.',
      'Dir stehen grundsätzlich die Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung und Widerspruch zu.',
    ],
  },
  agb: {
    title: 'Hausordnung & AGB',
    subtitle: 'Für ein sicheres und sauberes Spielerlebnis',
    paragraphs: [
      '1. Aufsichtspflicht: Begleitpersonen tragen die Aufsichtspflicht für ihre Kinder. Kinder ab 8 Jahren dürfen mit unterschriebener Haftungsübernahme der Erziehungsberechtigten den Park selbstständig nutzen.',
      '2. Hygiene & Sicherheit: Im gesamten Spielbereich besteht Sockenpflicht. Kinderwägen dürfen aus Hygiene-Gründen nicht auf den Teppich im Spielbereich mitgenommen werden.',
      '3. Hochseilklettergarten: Die Nutzung ist ab einer Körpergröße von 1,20 m und ausschließlich mit geschlossenen Sportschuhen sowie nach Einweisung durch unser Personal zulässig.',
      '4. Bezahlung & Gutscheine: Tageskarten, Zusatzleistungen und Geburtstagspakete können in bar oder per Bankomatkarte beglichen werden.',
    ],
  },
};
