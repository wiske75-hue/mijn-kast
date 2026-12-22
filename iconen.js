/* Eigen iconen in één ronde stijl en twee kleuren: een lijn en een vlak (klasse v). Teken op een raster van 24. */
const P = {
  stapel: '<path class="v" d="M9.500 6.500 17 4.700a2 2 0 0 1 2.400 1.500l2 8.700a2 2 0 0 1-1.500 2.400l-4 .9"/><rect class="v" x="3.500" y="6.500" width="11" height="14" rx="2.800"/><path d="M9 16.300c-3-1.800-2.800-4.300-1.200-4.300.7 0 1.200.7 1.200.7s.5-.7 1.200-.7c1.600 0 1.800 2.500-1.200 4.300z"/>',
  staaf: '<path d="M5 20v-6M12 20V5M19 20v-9"/>',
  oog: '<path class="v" d="M3 12c2.2-4 5.2-6 9-6s6.8 2 9 6c-2.2 4-5.2 6-9 6s-6.8-2-9-6z"/><circle cx="12" cy="12" r="2.8"/>',
  oogdicht: '<path d="M3 10c2.2 3.6 5.2 5.4 9 5.400s6.8-1.8 9-5.400M5.5 13 4 15.500M12 15.500v3M18.5 13l1.5 2.5"/>',
  boek: '<path class="v" d="M12 6.500C10 5 7.5 4.5 4 4.800v13.400c3.5-.3 6 .2 8 1.7 2-1.5 4.5-2 8-1.700V4.800c-3.5-.3-6 .2-8 1.700zM12 6.500v13.4"/>',
  ster: '<path class="v" d="m12 3.8 2.4 5.2 5.6.7-4.1 3.9 1.1 5.6-5-2.8-5 2.8 1.1-5.600L4 9.700l5.6-.7z"/>',
  alles: '<rect class="v" x="4" y="4" width="7" height="7" rx="2.5"/><rect x="13" y="4" width="7" height="7" rx="2.5"/><rect x="4" y="13" width="7" height="7" rx="2.5"/><rect class="v" x="13" y="13" width="7" height="7" rx="2.5"/>',
  doos: '<path class="v" d="M4 8.500h16V17a2.5 2.5 0 0 1-2.5 2.500h-11A2.5 2.5 0 0 1 4 17zM3.5 4.500h17v4h-17zM10 12h4"/>',
  vandaag: '<circle class="v" cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  kast: '<path class="v" d="M12 8.5V8a2.2 2.2 0 1 0-2.2-2.2M12 8.5 3.4 15a1.6 1.6 0 0 0 1 2.9h15.2a1.6 1.6 0 0 0 1-2.9z"/>',
  outfits: '<rect class="v" x="3.5" y="3.5" width="9" height="11" rx="3"/><rect x="14.5" y="6" width="6" height="7" rx="2.4"/><rect class="v" x="8.5" y="16.5" width="10" height="4.5" rx="2.2"/>',
  inpakken: '<rect class="v" x="4" y="7.5" width="16" height="12.5" rx="4"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M9 12v4M15 12v4"/>',
  slot: '<rect class="v" x="5" y="10.5" width="14" height="9.5" rx="3.5"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.5"/>',
  slotopen: '<rect class="v" x="5" y="10.5" width="14" height="9.5" rx="3.5"/><path d="M8 10.500V8a4 4 0 0 1 7.7-1.5"/>',
  hart: '<path d="M12 20s-7.5-4.6-7.5-10.200A4.2 4.2 0 0 1 12 7.200a4.2 4.2 0 0 1 7.5 2.600C19.5 15.4 12 20 12 20z"/>',
  dobbel: '<path d="M4 8h3.500c4 0 5 8 9 8H20M4 16h3.500c1.5 0 2.6-1.1 3.5-2.600M14 9.600c.8-1 1.7-1.6 2.5-1.600H20M17.5 5.5 20 8l-2.5 2.500M17.5 13.5 20 16l-2.5 2.5"/>',
  links: '<path d="m14 6-6 6 6 6"/>',
  rechts: '<path d="m10 6 6 6-6 6"/>',
  zon: '<circle class="v" cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  wolk: '<path class="v" d="M7.5 18a4 4 0 0 1-.4-8 5.2 5.2 0 0 1 10-.6A4.3 4.3 0 0 1 16.5 18z"/>',
  regen: '<path class="v" d="M7.5 14.500a3.8 3.8 0 0 1-.4-7.5 5.2 5.2 0 0 1 10-.6 4.1 4.1 0 0 1-.6 8.100zM8.5 17.500l-1 2.500M12.5 17.500l-1 2.500M16.5 17.500l-1 2.5"/>',
  sneeuw: '<path d="M12 3.500v17M4.6 7.800l14.8 8.500M19.4 7.8 4.6 16.300M9.5 4.5 12 7l2.5-2.500M9.5 19.5 12 17l2.5 2.5"/>',
  onweer: '<path class="v" d="M7.5 14.500a3.8 3.8 0 0 1-.4-7.5 5.2 5.2 0 0 1 10-.6 4.1 4.1 0 0 1-.6 8.100M12.5 11 10 15.500h3.500L11.5 20"/>',
  mist: '<path d="M5 8h14M4 12h12M8 16h12"/>',
  duim: '<path d="M7.5 11v8.500M7.5 11l3.8-7c1.6 0 2.5 1.1 2.2 2.600L13 9.500h4.700a2 2 0 0 1 2 2.400l-1.2 6a2 2 0 0 1-2 1.600H7.500M4.5 11v8.5"/>',
  mij: '<circle class="v" cx="12" cy="8.5" r="5"/><path d="M7 8c2.5 0 4-1.3 5-3 1 1.7 2.5 3 5 3M5 20c.6-3.8 3.3-6 7-6s6.4 2.2 7 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  sluit: '<path d="m6 6 12 12M18 6 6 18"/>',
  zoek: '<circle class="v" cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  vakken2: '<rect class="v" x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect class="v" x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
  vakken3: '<rect class="v" x="3" y="3" width="4" height="4" rx="1"/><rect x="10" y="3" width="4" height="4" rx="1"/><rect class="v" x="17" y="3" width="4" height="4" rx="1"/><rect x="3" y="10" width="4" height="4" rx="1"/><rect class="v" x="10" y="10" width="4" height="4" rx="1"/><rect x="17" y="10" width="4" height="4" rx="1"/><rect class="v" x="3" y="17" width="4" height="4" rx="1"/><rect x="10" y="17" width="4" height="4" rx="1"/><rect class="v" x="17" y="17" width="4" height="4" rx="1"/>',
  filter: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle class="v" cx="16" cy="7" r="2"/><circle class="v" cx="8" cy="17" r="2"/>',
  tandwiel: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  camera: '<path class="v" d="M4 9a2.5 2.5 0 0 1 2.5-2.5H8L9.5 4.5h5L16 6.5h1.5A2.5 2.5 0 0 1 20 9v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17z"/><circle cx="12" cy="13" r="3.4"/>',
  beeld: '<rect class="v" x="4" y="4" width="16" height="16" rx="5"/><circle cx="9" cy="9.5" r="1.4"/><path d="m5 17 4.5-4.5 3.5 3.5 2.5-2.5 4 4"/>',
  pen: '<path class="v" d="M5 19l1-4L16 5l3 3L9 18z"/>',
  terug: '<path d="M8.5 5 4.500 9l4 4M5 9h8.500a5 5 0 0 1 0 10H9"/>',
  vink: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
};

/* Kleding: [vorm (gevuld), lijntjes erover]. Elke soort heeft een eigen silhouet. */
const LS = 'M8.6 4 5.6 5.4 3 17l3 .8 2-6.300V20h8v-8.500l2 6.3 3-.8L18.4 5.4 15.4 4a3.5 3.5 0 0 1-6.8 0z', TS = 'M8.5 4 3.5 7l2 4.200L8 10v10h8V10l2.5 1.2 2-4.2-5-3a3.5 3.5 0 0 1-7 0z';
const HOES = 'M12 2.800c-2.5 0-4 1.5-4 3.700L5.4 7.6 3 17.200l3 .8 2-6v8.500h8V12l2 6 3-.8-2.4-9.600L16 6.500c0-2.2-1.5-3.7-4-3.700z', OPEN = 'M9 3.5 5.2 5.3 3 17l3 .7 1.5-5.700v8.500h9V12l1.5 5.7 3-.7-2.2-11.700L15 3.500l-3 7z';
const JAS = 'M9 3 5 5 3 15l3 .8 1-4L6 21h12l-1-9.2 1 4 3-.8L19 5l-4-2-3 4z', KORT = 'M9 4 5 6 3 16.500l3 .7L7.5 12.500V19h9v-6.500L18 17.200l3-.7L19 6l-4-2-3 3z', LAAG = 'M3.5 8v9h17v-1.800c0-2-1.8-2.7-3.8-3.400L12 7.500l-2 2H6.300z', PLAT = 'M3.5 10v6.500h15c2.5 0 2.7-2.6.6-3.2-2.8-.8-4-1.4-5.4-3-2.2 2.4-6.7 2.7-10.2-.3z';
const KLEDIJ = {
  't-shirt': [TS], longsleeve: [LS], top: ['M8 4v4c0 2-1.5 2.8-1.5 5v7h11v-7c0-2.2-1.5-3-1.5-5V4c0 5-8 5-8 0z'],
  hemd: [LS, 'M9 4.300l3 3.4 3-3.400M12 7.700V20M14 13.500h.8'], blouse: [LS, 'M12 8.3 9.3 6.900v2.900zM12 8.300l2.7-1.400v2.900zM12 8.500l-1.2 4M12 8.500l1.2 4'],
  polo: [TS, 'M9 4.500l3 3 3-3M12 7.500v4'], trui: [LS, 'M8 17.300h8M9 6.700c1.8 1.6 4.2 1.6 6 0'],
  coltrui: ['M9.3 2.800h5.400v3L18.4 7 21 17l-3 .8-2-6.300V20H8v-8.500l-2 6.300L3 17 5.6 7l3.7-1.200z', 'M9.3 5.800h5.400M8 17.500h8'], hoodie: [HOES, 'M8.5 7.500c1.5 3 5.5 3 7 0M9.8 19v-2.500l1-1.500h2.400l1 1.500V19M10.9 10v2.200M13.1 10v2.2'],
  sporttop: ['M8.5 4c0 4-2.5 4.5-2.5 8v5.500h12V12c0-3.5-2.5-4-2.5-8-1 4-6 4-7 0z', 'M6 14.500h12'], blazer: [OPEN, 'M12 10.500v10M9.3 16.500h1M13.8 16.500h1M9 3.500l-.7 4 1.7.8M15 3.500l.7 4-1.7.8'],
  cardigan: [OPEN, 'M12 10.500v10M14 13.200v.01M14 15.700v.01M14 18.200v.01M7.5 18.300H12'], gilet: ['M8.5 3.5 6.3 5c.4 3 .1 4.5-.5 6.500V20h12.400v-8.500c-.6-2-.9-3.5-.5-6.500l-2.2-1.500L12 11z', 'M12 11v9M14 13.500v.01M14 16.500v.01M8.3 16h1.5'],
  jeans: ['M7 4h10l1.5 16H14l-2-9.500L10 20H5.500z', 'M6.8 6.800h10.400M9.3 6.800c0 1.7-.8 2.5-2.7 2.700M14.7 6.800c0 1.7.8 2.5 2.7 2.7'], 'geklede broek': ['M7.5 4h9l1 16h-4L12 10l-1.5 10h-4z', 'M7.3 6.500h9.400M9.5 9l-.8 11M14.5 9l.8 11'], chino: ['M7 4h10l1 16h-4.200L12 10.5 10.2 20H6z', 'M6.8 6.500h10.400M12 4v5.500M8.5 8.500l-1 1.500M15.5 8.500l1 1.5'],
  'wijde broek': ['M8 4h8l4.5 16h-7L12 11l-1.5 9h-7z', 'M7.3 6.500h9.4'], 'leren broek': ['M7.5 4h9l.3 16h-3.300L12 10l-1.5 10H7.200z', 'M7.4 6.500h9.200M9.2 9.500v6'], legging: ['M8 4h8l-.2 8-.8 8h-2.300L12 10.5 11.3 20H9l-.8-8z', 'M8 7h8'],
  joggingbroek: ['M7 4h10l1.2 13.500L17 20h-3l-2-9.500L10 20H7l-1.2-2.500z', 'M6.8 6.500h10.400M11 6.500V9M13 6.500V9M6 17.300h4.400M13.6 17.300H18'], sportbroek: ['M8 4h8l-.2 8-.8 8h-2.300L12 10.5 11.3 20H9l-.8-8z', 'M8 6.500h8M9.6 9l.3 7M14.4 9l-.3 7'], short: ['M6.5 6h11L19 16.500h-5.700L12 12l-1.3 4.500H5z', 'M6.2 8.500h11.6'],
  midirok: ['M8.5 4h7L19 19q-7 2.2-14 0z', 'M8 6.500h8M10.5 10l-1 10M13.5 10l1 10'], maxirok: ['M9 3h6l4.5 18h-15z', 'M8.5 5.500h7M11 9l-1.7 12M13 9l1.7 12'], 'korte rok': ['M7.8 6h8.400l2.8 10.500q-7 2-14 0z', 'M7.2 8.500h9.6'],
  zomerkleedje: ['M9 5c1 2.5 5 2.5 6 0v2.500L14 11l4.5 9h-13L10 11 9 7.500z', 'M9 5V2.700M15 5V2.700M10 11h4'], hemdkleedje: ['M9 3.5 5.7 5 4.2 11.500l2.6.7 1.2-3v3.300L6 20.500h12l-2-8V9.200l1.2 3 2.6-.7L18.3 5 15 3.500l-3 3z', 'M12 6.500v14M8 12.500h8'], midikleedje: ['M9 3.5 5.8 5 5.3 9.2 8.5 9.500v2.700L6 20.500h12l-2.5-8.300V9.500l3.2-.3L18.2 5 15 3.500a3.1 3.1 0 0 1-6 0z', 'M8.5 12.200h7'],
  'kort kleedje': ['M9 4.5 5.8 6l-.5 4.2 3.2.3v2L6.3 18h11.400l-2.2-5.500v-2l3.2-.3L18.2 6 15 4.500a3.1 3.1 0 0 1-6 0z'], 'gebreid kleedje': ['M9.5 3h5v2.600L18 7l1.7 8.2-2.7.6L15.8 11l.8 9.500H7.400L8.2 11 7 15.800l-2.7-.6L6 7l3.5-1.400z', 'M9.5 5.600h5M7.7 17.800h8.6'], maxikleedje: ['M9 3v4l1 3-5 11h14l-5-11 1-3V3c-1 3-5 3-6 0z', 'M10 10h4M12 13.500V21'],
  feestkleedje: ['M8.3 4.500q3.7 2.5 7.4 0l-1 5.500L19.5 19q-7.5 3-15 0L9.3 10z', 'M12 13v3.400M10.3 14.700h3.4'], jumpsuit: ['M9 3v4l-.5 4L7 21h3.700L12 14.5 13.3 21H17l-1.5-10L15 7V3c-1 3-5 3-6 0z', 'M8.5 11h7'],
  trenchcoat: [JAS, 'M12 7v5.500M12 14.500V21M6.9 12.500h10.200v2H6.700M9 3l-.8 4L12 9.5 15.8 7 15 3'], 'wollen mantel': [JAS, 'M12 7v14M14.2 11v.01M14.2 14v.01M14.2 17v.01M8.5 15.500H10'], 'kort jasje': [KORT, 'M12 7v12M9 14h1.200M13.8 14H15'],
  'leren jas': [KORT, 'M9 4l1.2 5L12 7M15 4l-1.2 5L12 7M14.5 9.5 11.5 19M8.8 15.500l1.5-1'], jeansjas: [KORT, 'M12 7v12M8.5 10.800h2.300M13.2 10.800h2.300M9.7 10.800V19M14.3 10.800V19'], donsjas: ['M9 3.5 5 5.5 3 16l3 .7 1-4V20.500h10v-7.800l1 4 3-.7L19 5.500l-4-2a3.1 3.1 0 0 1-6 0z', 'M12 6v14.500M7 10.300h10M7 13.700h10M7 17.100h10'],
  parka: [HOES, 'M12 8.500v12M8.5 7.5 12 9l3.5-1.500M8 14.500h8'], regenjas: [HOES, 'M12 8.500v12M8.5 7.5 12 9l3.5-1.500M9.9 13.500l-.5 1.300M14.6 13.500l-.5 1.300M9.9 17l-.5 1.300M14.6 17l-.5 1.3'], bomber: ['M9 4 5 6 3 16.500l3 .7 1.5-4.700V17l.7 2.500h7.600l.7-2.500v-4.500L18 17.200l3-.7L19 6l-4-2a3.1 3.1 0 0 1-6 0z', 'M12 6.200v13.300M7.5 16.800h9'],
  sneakers: [LAAG, 'M3.5 14.500h17M10.8 10.800l1.5-1.500M13 12.200l1.5-1.5'], loafers: ['M3.5 8.500v8h17V15c0-2.4-3.8-2.4-5.8-4.300L12.5 9c-2 1.5-6 1.5-9-.5z', 'M3.5 14.500h17M11 12.300l3.5-2'], "ballerina's": [PLAT, 'M12.7 12.200l2-1.3'], bottines: ['M5.5 4H13v7c2.5 1 7 1.3 7 4.300V18.500H5.500z', 'M5.5 16h14.500M10.3 4v6.5'], laarzen: ['M7 2.800h7v10.400c2 1 6 1.2 6 4.300V20.500H7z', 'M7 18h13M7 6h7'],
  pumps: ['M4 6.500c1 5 4 5.5 7 7.8 2 1.5 4 1.7 7 1.7 2.6 0 3 2.5 1 2.500h-5.800c-3.7 0-5.2-4-7.7-5.700L5 18.500H4z'], sandalen: ['M3.5 16h17v2.500h-17z', 'M5 16c0-6.5 5-7 7.5 0M12 13c2.5-3 6-1.5 7 3M8 10.500l5 3'], 'sandalen met hak': ['M4.3 8.500c3.7 2 5.7 7 9.7 8h6v2h-6.800c-3.7 0-5.2-4.5-7.7-6L5 18.500H4z', 'M8.5 12.500l3.5-3M14 16.300c.5-3.5 4-3.8 5 0M4.3 8.5 7 6'],
  espadrilles: [PLAT, 'M3.5 14.300h16.700M6 14.500l-.6 2M9 14.500l-.6 2M12 14.500l-.6 2M15 14.500l-.6 2'], sportschoenen: [LAAG, 'M3.5 14.500h17M6 12.500c2 .8 5 .2 7-2M4.5 17l1 1.200M8 17l1 1.200M11.5 17l1 1.200M15 17l1 1.2'],
  handtas: ['M5 10h14l1.2 10H3.800z', 'M8.5 12.500V8a3.5 3.5 0 0 1 7 0v4.5'], schoudertas: ['M4.5 11.500h15V18a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z', 'M6 11.500C6 1.5 18 1.5 18 11.500M4.5 14.500h15'], crossbodytas: ['M6.5 12h11v6.500a1.5 1.5 0 0 1-1.5 1.500H8a1.5 1.5 0 0 1-1.5-1.500z', 'M6.5 12 9 3.500M17.5 12 15 3.500M6.5 12c1 4 10 4 11 0M12 15v1.5'],
  shopper: ['M5 8.500h14l-1 12H6z', 'M9 11.500V6.300a3 3 0 0 1 6 0v5.2'], rugzak: ['M6 11a6 6 0 0 1 12 0v7.500a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z', 'M10 5V3.500h4V5M8.5 20.500V15h7v5.500M9.5 11h5'], clutch: ['M3.5 8h17v9.500h-17z', 'M3.5 8 12 13.5 20.5 8M12 13.500v.01'], sporttas: ['M3.5 10h17v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z', 'M8 13V8a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v5M3.5 13h17'],
  sjaal: ['M7 5c0-2 10-2 10 0v3.500c0 2-10 2-10 0zM12.5 9.800h4V20h-4z', 'M7 6.500c2 1.5 8 1.5 10 0M12.5 17.500h4'], foulard: ['M5 6q7 4 14 0-1 6-6 7.500L16.5 20 12 17l-4.5 3L11 13.500Q6 12 5 6z', 'M10.5 13.500h3'], riem: ['M3 9.500h18v5H3z', 'M5.5 8h5v8h-5zM8 12h3.500M14.5 12v.01M17.5 12v.01'], juwelen: ['M12 13.500l3 3-3 4-3-4z', 'M5 4c0 6 3 9.5 7 9.500S19 10 19 4'],
  horloge: ['M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10z', 'M9 7.7 9.5 3h5l.5 4.700M9 16.300l.5 4.700h5l.5-4.700M12 9.700V12l1.5 1'], muts: ['M5 15c0-11 14-11 14 0v3.500H5z', 'M5 15h14M12 6.500V4.800M9.5 15v3.500M14.5 15v3.5'], hoed: ['M7.5 14.500C7.5 4 10 6 12 6.500S16.5 4 16.5 14.500M3 14.500c3 5 15 5 18 0-3 1.7-15 1.7-18 0z', 'M7.6 12c3 1.3 5.8 1.3 8.8 0'], pet: ['M4 14.500c0-10 13-10 13-1 2 .3 4 1.3 4 3-5-1.5-11-2-17-2z', 'M10.5 6.900c2.5 2 3 4.5 2.8 7.4'],
  zonnebril: ['M3.5 10h7v2.500a3.5 3.5 0 0 1-7 0zM13.5 10h7v2.500a3.5 3.5 0 0 1-7 0z', 'M10.5 11c1-.8 2-.8 3 0'],
};
/* staat de soort er niet bij, dan het bekendste stuk van die categorie */
const VAN_CAT = { bovenstuk: 't-shirt', onderstuk: 'jeans', kleedje: 'zomerkleedje', jas: 'kort jasje', schoenen: 'sneakers', tas: 'handtas', accessoire: 'zonnebril' };
const vorm = k => { const [v, l] = KLEDIJ[k]; return `<path class="v" d="${v}"/>${l ? `<path class="d" d="${l}"/>` : ''}`; };
export const isKledij = k => !!(KLEDIJ[k] || VAN_CAT[k]);
/* optisch centreren: wat meetkundig in het midden staat, kan toch scheef lijken. Verschuiving per icoon, gemeten op zwaartepunt en buitenkader. */
const SCHUIF = { stapel: [-0.2, -0.6], staaf: [-0.2, -1.2], oogdicht: [0, -1.2], doos: [0, 0.3], kast: [0, 0.4], inpakken: [0, -0.3], slot: [0, -0.4], slotopen: [0, -0.5], hart: [0, -0.3], dobbel: [-0.5, 0], links: [1, 0], rechts: [-0.8, 0], wolk: [-0.2, -0.3], regen: [0, 0.8], onweer: [0, 1.1], duim: [0.2, -0.3], mij: [0, 0.7], terug: [0.5, 0], vink: [0, -0.4], 't-shirt': [0, 0.3], polo: [0, 0.3], sporttop: [0, 0.8], midirok: [0, -0.3], zomerkleedje: [0, -0.3], feestkleedje: [0, -0.9], sneakers: [0.4, -0.6], pumps: [0.8, -1.2], espadrilles: [0.4, -1.2], handtas: [0, -1.1], shopper: [0, -0.5], sjaal: [-0.4, 0.8], zonnebril: [0, -0.8] };
const midden = (n, t) => SCHUIF[n] ? `<g transform="translate(${SCHUIF[n]})">${t}</g>` : t;
export const ic = (n, kleur) => `<svg class="i${kleur ? ' kl' : ''}" viewBox="0 0 24 24" aria-hidden="true"${kleur ? ` style="--duo:${kleur}"` : ''}>${midden(KLEDIJ[n] ? n : VAN_CAT[n] || n, KLEDIJ[n] ? vorm(n) : VAN_CAT[n] ? vorm(VAN_CAT[n]) : P[n])}</svg>`;
