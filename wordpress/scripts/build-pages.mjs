// Gera seed/pages/home.json e press-kit.json (dados do Elementor) da direção D2,
// seed/pages/pages.json (título e descrição) e seed/i18n/en_US.json.
//   npm run pages:build
// O seed (seed/seed.php, bloco "pages") grava esses JSONs nas páginas e troca
// os marcadores @media:chave, @media-url:chave e @media-meta:chave pelos dados
// da mídia. Depois de publicado, o conteúdo é editado no Elementor; este script
// só serve para recriar as páginas iniciais.
//
// Idiomas: o conteúdo é escrito em português (idioma padrão). Cada texto passa
// por t(pt, en), que devolve o português e guarda o par no dicionário que o
// seed (bloco "translations") grava no TranslatePress para /en/. O
// TranslatePress traduz cada nó de texto da página, então cada linha de um texto entra no
// dicionário também separada.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const pages = path.join(root, 'seed/pages');

const dictionary = new Map();
const remember = (pt, en) => {
  const a = pt.trim();
  const b = en.trim();
  if (!a || a === b) return;
  if (dictionary.has(a) && dictionary.get(a) !== b) throw new Error(`Tradução conflitante para "${a}"`);
  dictionary.set(a, b);
};
/** Texto em português com a tradução inglesa registrada no dicionário. */
const t = (pt, en) => {
  remember(pt, en);
  const ptLines = pt.split(/\n+/);
  const enLines = en.split(/\n+/);
  if (ptLines.length !== enLines.length) throw new Error(`Linhas diferentes entre "${pt}" e "${en}"`);
  if (ptLines.length > 1) ptLines.forEach((line, index) => remember(line, enLines[index]));
  return pt;
};
/** Rótulo com {n}: o número fica fora do texto traduzido (ver Gallery::count_label). */
const tCount = (pt, en) => {
  const ptParts = pt.split('{n}');
  const enParts = en.split('{n}');
  ptParts.forEach((part, index) => remember(part, enParts[index] ?? ''));
  return pt;
};

let seq = 0;
const id = (prefix) => `${prefix}${(++seq).toString(16).padStart(6, '0')}`;
const link = (url, external = false) => ({ url, is_external: external ? 'on' : '', nofollow: '' });
const media = (key) => ({ id: `@media:${key}`, url: `@media-url:${key}`, alt: '', source: 'library' });
const rows = (items) => items.map((item) => ({ _id: id('r'), ...item }));
const widget = (widgetType, settings) => ({ id: id('w'), elType: 'widget', widgetType, isInner: false, settings, elements: [] });
const container = (classes, elements, extra = {}) => ({
  id: id('c'),
  elType: 'container',
  isInner: false,
  settings: { css_classes: classes, content_width: 'full', ...extra },
  elements,
});
const yt = (video) => link(`https://www.youtube.com/watch?v=${video}`, true);

const CHANNEL = 'https://www.youtube.com/@scorpion_live';
const INSTAGRAM = 'https://www.instagram.com/scorpion_live/';
// Booking pela agência que representa o artista (perfil @sgtbookings, link do Instagram dele).
const BOOKING = 'https://wa.me/5551996562564';
const BOOKING_PHONE = '(51) 99656-2564';
const AGENCY = 'https://www.instagram.com/sgtbookings/';
// Pasta "Fotos Presskit" do Google Drive do artista: PNGs sem fundo em alta resolução.
const PRESS_PHOTOS = 'https://drive.google.com/drive/folders/1UhnnBzWmLEUFAI6h_c8Ee63nb9gWErD-';

// Biografia oficial (documento "Bio Apresentação" do press kit do artista).
const BIO_1 = t(
  'Scorpion é o projeto de progressive trance de Fabiano Aleixo, DJ e produtor musical. O live passa de duas horas e é feito de músicas autorais.',
  'Scorpion is the progressive trance project of DJ and producer Fabiano Aleixo. His live act runs for over two hours and is built on original music.',
);
const BIO_2 = t(
  'O som tem groove marcante e efeitos que conversam entre si, com elementos novos a todo momento: variações de groove, agressividade e algumas faixas mais aceleradas deixam a pista dinâmica, energética e hipnótica.',
  'The sound pairs a striking groove with effects that talk to each other, and new elements keep coming: groove variations, aggression and a few faster tracks keep the floor dynamic, energetic and hypnotic.',
);
const BIO_3 = t(
  'Com mais de 2 milhões de plays nas plataformas digitais, já tocou em palcos como Agrabah, Deep Forest, Atmosphere, P.L.U.R., Secret e Planet, e dividiu line-up com Neelix, Vini Vici, Ranji, Menumas, Mandragora, Berg, All In One, Blazy, Aura Vortex, Phaxe, Ghost Rider, Henrique Camacho, Babalos e Trampsta, entre outros.',
  'With over 2 million plays on streaming platforms, he has played stages such as Agrabah, Deep Forest, Atmosphere, P.L.U.R., Secret and Planet, and shared lineups with Neelix, Vini Vici, Ranji, Menumas, Mandragora, Berg, All In One, Blazy, Aura Vortex, Phaxe, Ghost Rider, Henrique Camacho, Babalos and Trampsta, among others.',
);
const BIO_4 = t(
  'Por aqui, cada música é uma história única e você nunca sabe o que esperar. 🦂',
  'Here, every track is its own story and you never know what to expect. 🦂',
);
const TAGLINE = t('Progressive trance · Brasil', 'Progressive trance · Brazil');
const facts = (extra) =>
  rows([
    { label: t('Gênero', 'Genre'), value: 'Progressive trance' },
    { label: t('Formato', 'Format'), value: t('Live autoral · 2 h+', 'Original live act · 2 h+') },
    { label: 'Plays', value: t('2 milhões+', '2M+') },
    { label: t('Base', 'Based'), value: t('Brasil', 'Brazil') },
    ...extra,
  ]);

const footer = (links, extra = []) =>
  container('sc-sec sc-flush', [
    widget('scorpion-footer', { brand: 'Scorpion © {year}', tagline: TAGLINE, links: rows(links) }),
    ...extra,
  ]);

async function home() {
  // O hero é o da etapa 3 (visual sem mudanças); só os textos passam a ser
  // gravados aqui, em português, em vez de virem do padrão do widget.
  const current = JSON.parse(await readFile(path.join(pages, 'home.json'), 'utf8'));
  const hero = current.find((element) => element.elements?.[0]?.widgetType === 'scorpion-cosmic-hero');
  if (!hero) throw new Error('home.json sem o contêiner do hero');
  const heroWidget = hero.elements[0];
  const ticker = t(
    'MÚSICA AUTORAL ✦ PROGRESSIVE TRANCE ✦ SCORPION NA LINHA ✦',
    'ORIGINAL MUSIC ✦ PROGRESSIVE TRANCE ✦ SCORPION ON THE LINE ✦',
  );
  remember(`${ticker} ·`, 'ORIGINAL MUSIC ✦ PROGRESSIVE TRANCE ✦ SCORPION ON THE LINE ✦ ·');
  const nav = [
    [t('Música', 'Music'), '#music'],
    [t('Sobre', 'About'), '#about'],
    [t('Galeria', 'Gallery'), '#gallery'],
    [t('Contato', 'Contact'), '#contact'],
    [t('Loja', 'Shop'), '/loja/'],
    [t('Meus pedidos', 'My orders'), '/meus-pedidos/'],
    ['Press kit ↗', '/press-kit/'],
  ];
  heroWidget.settings = {
    image: heroWidget.settings.image,
    artist_name: 'Scorpion',
    kicker: '',
    title: 'Live',
    tagline: 'Progressive Trance Live Set',
    intro: t(
      'Música autoral, grooves envolventes e um bom motivo para ficar na pista.',
      'Original music, rolling grooves and a good reason to stay on the dance floor.',
    ),
    cta_label: t('Pedir booking', 'Booking request'),
    cta_link: link('#contact'),
    secondary_label: t('Músicas ↓', 'Music ↓'),
    secondary_link: link('#music'),
    // Momentos ao vivo: a nebulosa alterna com trechos do vídeo do Garden (6 s cada).
    video_enabled: 'yes',
    video: media('hero-moments'),
    video_mobile: media('hero-moments-mobile'),
    hero_seconds: 6,
    video_seconds: 6,
    video_label: 'Live moments',
    scroll_label: t('Descer', 'Descend'),
    scroll_link: link('#about'),
    ticker,
    // Mantém os _id já gravados; item novo ganha o próximo (r00007, ...).
    nav_links: nav.map(([label, url], index) => ({
      ...(heroWidget.settings.nav_links[index] ?? { _id: `r${String(index + 1).padStart(5, '0')}` }),
      label,
      link: link(url),
    })),
    _css_classes: heroWidget.settings._css_classes,
    __globals__: heroWidget.settings.__globals__,
  };

  return [
    hero,
    container('sc-sec sc-black sc-stars', [
      widget('scorpion-section-header', {
        eyebrow: t('§01 · Ouça', '§01 · Listen'),
        title: t('Feito para', 'Made for'),
        highlight: t('a pista.', 'the floor.'),
        meta: t('Autorais e remixes · plays no YouTube', 'Originals and remixes · plays on YouTube'),
        meta_link: link(CHANNEL, true),
        movement: t('I · Ouça', 'I · Listen'),
        mark: 'solid',
      }),
      widget('scorpion-music', {
        show_release: 'yes',
        cover: media('release-cover'),
        release_kicker: t('Último lançamento · 2026', 'Latest release · 2026'),
        release_title: 'Gasolina',
        release_links: rows([{ label: 'YouTube ↗', link: yt('-10utxj3_-Y') }]),
        tracks: rows([
          { title: 'Pepas', version: 'Farruko · Scorpion remix', plays: '705K', duration: '05:18', link: yt('IZHI5qpUQoY') },
          { title: 'A Lua', version: 'Original mix', plays: '27K', duration: '03:00', link: yt('ewvdYU-KK5I') },
          { title: "Don't Start Now", version: 'Dua Lipa · Scorpion remix', plays: '9.7K', duration: '03:54', link: yt('4aZCpLg0Dds') },
          { title: 'Freed From Desire', version: 'Gala · Scorpion psytrance remix', plays: '3.3K', duration: '08:14', link: yt('aVVyxaf6wtg') },
          { title: 'Gasolina', version: 'Original mix', plays: '425', duration: '04:28', link: yt('-10utxj3_-Y') },
        ]),
        more_label: t('Todas as músicas no YouTube ↗', 'All music on YouTube ↗'),
        more_link: link(CHANNEL, true),
      }),
    ], { _element_id: 'music' }),
    container('sc-sec sc-flush', [
      widget('scorpion-live-sets', {
        background: media('video-cover'),
        eyebrow: '§02 · Live sets',
        title: 'Live sets',
        highlight: t('Na íntegra.', 'Full. Uncut.'),
        meta: t('33 mil visualizações num set · 8 mil inscritos', '33K views on one set · 8K subscribers'),
        play_label: t('Ver set completo', 'Play full set'),
        channel_label: t('Todos os sets no YouTube ↗', 'All sets on YouTube ↗'),
        channel_link: link(CHANNEL, true),
        sets: rows([
          { video: '__URk5iOISE', title: 'Secret Festival', meta: t('Set completo · 100% faixas autorais · 2025', 'Full set · 100% original tracks · 2025'), duration: '1:01:50', views: '33K' },
          { video: 'I-rOCZJ_Ksg', title: 'Garden Music Festival', meta: t('Set completo · 2026', 'Full set · 2026'), duration: '1:00:08', views: '5.4K' },
          { video: '7asVid-RDps', title: 'Complex Prog Attack', meta: t('Set completo · 2021', 'Full set · 2021'), duration: '1:14:19', views: '1.4K' },
        ]),
      }),
    ], { _element_id: 'live' }),
    container('sc-sec sc-black sc-fade-to-paper', [
      widget('scorpion-about', {
        image: media('portrait'),
        caption: 'Fabiano Aleixo · Scorpion',
        eyebrow: t('§03 · Sobre', '§03 · About'),
        title: t('Um som sério.', 'A serious sound.'),
        highlight: t('Nem tanto.', 'Not so serious.'),
        text: `${BIO_1}\n\n${BIO_3}`,
        constellation: 'yes',
        facts: facts([
          { label: 'YouTube', value: t('8 mil inscritos', '8K subscribers') },
          { label: 'Instagram', value: t('10 mil+ seguidores', '10K+ followers') },
        ]),
      }),
    ], { _element_id: 'about' }),
    container('sc-sec sc-paper sc-fade-to-black', [
      widget('scorpion-dates', {
        next_label: t('Próximo show', 'Next gig'),
        eyebrow: t('§04 · Na linha', '§04 · On the line'),
        title: t('Agenda', 'Dates'),
        highlight: '',
        movement: t('II · Ao vivo', 'II · Live'),
        empty_message: t(
          'Nenhuma data pública anunciada agora.\nBooking aberto para 2027.',
          'No public dates announced right now.\nBooking open for 2027.',
        ),
        foot: t('Horários locais · line-up sujeito a mudanças', 'Times in local time · lineups subject to change'),
        cta_label: t('Leve o Scorpion para sua cidade ↗', 'Bring Scorpion to your city ↗'),
        cta_link: link('#contact'),
        dates: [],
      }),
      widget('scorpion-gallery', {
        eyebrow: t('Direto da pista', 'From the floor'),
        photos: [1, 2, 3, 4, 5].map((n) => media(`gallery-${n}`)),
        more_label: tCount('+{n} fotos · abrir galeria →', '+{n} photos · open viewer →'),
        _element_id: 'gallery',
      }),
      widget('scorpion-section-header', {
        eyebrow: '§05 · Merch',
        title: t('Vista', 'Wear'),
        highlight: t('o sinal.', 'the signal.'),
        meta: t('Envio para todo o Brasil', 'Shipping in Brazil'),
        mark: 'outline',
      }),
      widget('scorpion-merch', {
        limit: 3,
        button_label: t('Ver ↗', 'View ↗'),
        all_label: t('Ver loja completa →', 'See the full shop →'),
        all_link: link('/loja/'),
        empty_message: t(
          'O primeiro drop está a caminho.\nEntre na lista de sinal para saber antes.',
          'First drop is on the way.\nJoin the signal list to hear first.',
        ),
        empty_label: t('Entrar na lista ↓', 'Join the list ↓'),
        empty_link: link('#signal'),
      }),
    ], { _element_id: 'dates' }),
    container('sc-sec sc-black', [
      widget('scorpion-signal-form', {
        eyebrow: t('§06 · Lista de sinal', '§06 · Signal list'),
        title: t('Fique', 'Hear it'),
        highlight: t('por dentro.', 'first.'),
        text: t(
          'Faixas novas, datas perto de você e o primeiro drop de merch. Poucos e-mails por ano, sem spam.',
          'New tracks, dates near you and the first merch drop. A few e-mails a year, no spam.',
        ),
        consent: t(
          'Aceito receber novidades do Scorpion por e-mail ou WhatsApp. Posso sair quando quiser.',
          'I agree to receive news from Scorpion by e-mail or WhatsApp. I can leave at any time.',
        ),
        button: t('Entrar na lista →', 'Join the list →'),
        success: t('Você está na lista. Nos vemos na pista.', "You're on the list. See you on the floor."),
      }),
    ], { _element_id: 'signal' }),
    container('sc-sec sc-flush', [
      widget('scorpion-booking', {
        image: media('booking-photo'),
        eyebrow: 'III · Booking',
        title: t('Leve o', 'Book'),
        highlight: 'Scorpion',
        contacts: rows([
          { for: t('Shows', 'Bookings'), who: 'Sgt Bookings · WhatsApp', label: BOOKING_PHONE, link: link(BOOKING, true) },
          { for: t('Agência', 'Agency'), who: 'Instagram', label: '@sgtbookings', link: link(AGENCY, true) },
          { for: t('Direto', 'Direct'), who: 'Instagram', label: '@scorpion_live', link: link(INSTAGRAM, true) },
        ]),
        note: t(
          'Representação artística: Sgt Bookings · rider técnico e hospitalidade sob consulta',
          'Represented by Sgt Bookings · tech rider and hospitality on request',
        ),
        kit_label: 'Press kit · 2026',
        kit_title: t('Tudo o que a produção pede', 'Everything promoters ask for'),
        kit_items: t(
          'Fotos em alta, sem fundo\nBiografia oficial\nLogos e kit em ZIP',
          'Hi-res cut-out photos\nOfficial biography\nLogos and full kit as ZIP',
        ),
        kit_button: t('Abrir press kit →', 'Open press kit →'),
        kit_link: link('/press-kit/'),
      }),
    ], { _element_id: 'contact' }),
    footer(
      [
        { label: 'Instagram', link: link(INSTAGRAM, true) },
        { label: 'YouTube', link: link(CHANNEL, true) },
        { label: 'Press kit', link: link('/press-kit/') },
      ],
      [
        widget('scorpion-quick-bar', {
          links: rows([
            { label: t('Ouça', 'Listen'), link: link('#music'), primary: '' },
            { label: t('Agenda', 'Dates'), link: link('#dates'), primary: '' },
            { label: 'Booking', link: link('#contact'), primary: 'yes' },
          ]),
        }),
      ],
    ),
  ];
}

function pressKit() {
  return [
    container('sc-sec sc-flush', [
      widget('scorpion-topbar', {
        logo: 'Scorpion',
        logo_link: link('/'),
        links: rows([
          { label: t('Música', 'Music'), link: link('/#music') },
          { label: 'Live sets', link: link('/#live') },
          { label: 'Downloads', link: link('#downloads') },
          { label: t('Loja', 'Shop'), link: link('/loja/') },
          { label: t('Meus pedidos', 'My orders'), link: link('/meus-pedidos/') },
        ]),
        cta_label: 'Booking ↗',
        cta_link: link('/#contact'),
      }),
    ]),
    container('sc-sec sc-black sc-stars sc-fade-to-paper', [
      widget('scorpion-section-header', {
        eyebrow: t('Press kit oficial · 2026', 'Official electronic press kit · 2026'),
        title: 'Scorpion',
        highlight: 'Press kit.',
        tag: 'h1',
        meta: t('Baixar tudo · ZIP ↓', 'Download all · ZIP ↓'),
        meta_link: link('@media-url:press-kit-zip'),
        movement: 'Press kit',
        mark: 'solid',
      }),
      widget('scorpion-about', {
        image: media('press-portrait'),
        caption: 'Fabiano Aleixo · Scorpion',
        eyebrow: t('Biografia', 'Biography'),
        title: t('Conheça', 'Meet'),
        highlight: 'Scorpion.',
        text: [BIO_1, BIO_2, BIO_3, BIO_4].join('\n\n'),
        constellation: '',
        facts: facts([
          { label: t('Palcos', 'Stages'), value: 'Agrabah · Deep Forest · Atmosphere · P.L.U.R. · Secret · Planet' },
          { label: 'Booking', value: `Sgt Bookings · ${BOOKING_PHONE}` },
        ]),
      }),
    ]),
    container('sc-sec sc-paper sc-fade-to-black', [
      widget('scorpion-section-header', {
        eyebrow: t('Material de imprensa', 'Media assets'),
        title: t('Pronto', 'Ready'),
        highlight: t('para usar.', 'to use.'),
        mark: 'solid',
      }),
      widget('scorpion-download-list', {
        items: rows([
          { title: t('Foto de divulgação · JPG', 'Press photo · JPG'), meta: '@media-meta:press-photo', link: link('@media-url:press-photo') },
          { title: t('Fotos em alta · PNG sem fundo', 'Hi-res photos · cut-out PNG'), meta: t('10 fotos · Google Drive ↗', '10 photos · Google Drive ↗'), link: link(PRESS_PHOTOS, true) },
          { title: t('Biografia oficial · TXT', 'Official biography · TXT'), meta: '@media-meta:biography', link: link('@media-url:biography') },
          { title: t('Kit completo · ZIP', 'Full kit · ZIP'), meta: '@media-meta:press-kit-zip', link: link('@media-url:press-kit-zip') },
        ]),
        empty_message: t('Nenhum material publicado ainda.', 'No media assets published yet.'),
      }),
    ], { _element_id: 'downloads' }),
    footer([
      { label: 'Instagram', link: link(INSTAGRAM, true) },
      { label: 'YouTube', link: link(CHANNEL, true) },
      { label: t('Voltar ao site', 'Back to site'), link: link('/') },
    ]),
  ];
}

// Título e descrição de cada página (o seed grava; o TranslatePress traduz <title> e a meta description).
const pageMeta = {
  home: {
    title: 'Scorpion Live',
    description: t(
      'Música autoral, grooves envolventes e progressive trance ao vivo, direto do Brasil.',
      'Original music, rolling grooves and live progressive trance from Brazil.',
    ),
  },
  'press-kit': {
    title: 'Press kit',
    description: t(
      'Press kit oficial do Scorpion: biografia, fotos e material de imprensa.',
      'Official Scorpion electronic press kit, biography and media assets.',
    ),
  },
};

// Mídias do seed (seed.php, bloco "media"): arquivo em seed/media/ e texto alternativo,
// que o TranslatePress traduz no atributo alt. Fotos do press kit do artista e quadros
// dos vídeos de festival dele (Garden Music Festival e Atmosphere, filmados em 4K).
const PORTRAIT_ALT = t('Scorpion de moletom verde-limão, agachado', 'Scorpion crouching in a lime-green hoodie');
const mediaManifest = {
  'hero-background': ['hero-background.jpg', t('Scorpion de braços abertos para o público do Garden Music Festival', 'Scorpion with arms wide open to the Garden Music Festival crowd')],
  'video-cover': ['video-cover.jpg', t('Palco do Garden Music Festival com o nome Scorpion no telão', 'Garden Music Festival stage with the Scorpion name on the screen')],
  'release-cover': ['release-cover.jpg', t('Scorpion de punho erguido no palco do Garden Music Festival', 'Scorpion raising his fist on the Garden Music Festival stage')],
  'gallery-1': ['gallery-1.jpg', t('Público de mãos para o alto diante do palco do Garden Music Festival', 'Crowd with hands up in front of the Garden Music Festival stage')],
  'gallery-2': ['gallery-2.jpg', t('Scorpion de costas, braços erguidos, diante do público do Garden', 'Scorpion from behind, arms raised, facing the Garden crowd')],
  'gallery-3': ['gallery-3.jpg', t('Scorpion sorrindo no palco do Garden Music Festival', 'Scorpion smiling on the Garden Music Festival stage')],
  'gallery-4': ['gallery-4.jpg', t('Scorpion de fones, tocando no Garden Music Festival', 'Scorpion in headphones, playing at Garden Music Festival')],
  'gallery-5': ['gallery-5.jpg', t('Magnavox e Scorpion tocando à noite no Atmosphere Festival', 'Magnavox and Scorpion playing at night at Atmosphere Festival')],
  portrait: ['portrait.jpg', PORTRAIT_ALT],
  'press-portrait': ['press-portrait.jpg', t('Scorpion de óculos escuros e jaqueta branca com um escorpião dourado nas costas', 'Scorpion in sunglasses and a white jacket with a gold scorpion on the back')],
  'booking-photo': ['booking-photo.jpg', t('Scorpion de óculos escuros apontando para a câmera', 'Scorpion in sunglasses pointing at the camera')],
  'press-photo': ['press-photo.jpg', PORTRAIT_ALT],
  // Vídeo do hero (montagem do Garden, sem áudio): 1080p e 720p para o celular.
  'hero-moments': ['hero-moments.mp4', ''],
  'hero-moments-mobile': ['hero-moments-mobile.mp4', ''],
};

// Biografia do press kit (arquivo TXT e ZIP): português e inglês.
const plain = (text) => text.replace(/\s*🦂$/, '');
const biography = [
  'SCORPION · Fabiano Aleixo',
  '',
  ...[BIO_1, BIO_2, BIO_3, BIO_4].flatMap((p) => [plain(p), '']),
  `Booking: Sgt Bookings · ${BOOKING_PHONE} · @sgtbookings`,
  'Instagram: @scorpion_live · YouTube: @scorpion_live',
  '',
  '---',
  '',
  ...[BIO_1, BIO_2, BIO_3, BIO_4].flatMap((p) => [plain(dictionary.get(p)), '']),
  `Booking: Sgt Bookings · +55 51 99656-2564 · @sgtbookings`,
  '',
].join('\n');

// Catálogo da loja (seed/shop/products.json, gravado pelo bloco "shop" do
// seed): nomes, descrições, categorias, atributos e o texto alternativo das
// fotos entram no dicionário. O alt segue a mesma regra do seed.php.
const catalog = JSON.parse(await readFile(path.join(root, 'seed/shop/products.json'), 'utf8'));
for (const attribute of Object.values(catalog.attributes)) {
  t(attribute.name, attribute.en.name);
  // Siglas (P, G, GG) ficam fora: o TranslatePress traduz por texto e trocaria
  // qualquer "P" da página por "S". A loja traduz os termos pelo meta
  // scorpion_name_en_US (seed, bloco "shop"; Shop::term_names).
  for (const [slug, name] of Object.entries(attribute.terms)) if (name.length > 2) t(name, attribute.en.terms[slug]);
}
for (const category of Object.values(catalog.categories)) t(category.name, category.en);
const prints = catalog.attributes.estampa;
for (const product of catalog.products) {
  t(product.name, product.en.name);
  t(product.description, product.en.description);
  for (const key of product.images) {
    const view = key.includes('costas') ? ['costas', 'back'] : key.includes('foto') ? ['foto', 'photo'] : ['frente', 'front'];
    const print = key.match(/-(escuro|claro)$/)?.[1];
    const pt = print ? `${view[0]}, estampa ${prints.terms[print].toLowerCase()}` : view[0];
    const en = print ? `${view[1]}, ${prints.en.terms[print].toLowerCase()} print` : view[1];
    t(`${product.name} — ${pt}`, `${product.en.name} — ${en}`);
  }
}

const write = (file, data) => writeFile(path.join(root, file), `${JSON.stringify(data, null, 2)}\n`);
await write('seed/pages/home.json', await home());
await write('seed/pages/press-kit.json', pressKit());
await write('seed/pages/pages.json', pageMeta);
await write('seed/pages/media.json', Object.fromEntries(Object.entries(mediaManifest).map(([key, [file, alt]]) => [key, { file, alt }])));
await writeFile(path.join(root, 'seed/media/biography.txt'), biography);
await mkdir(path.join(root, 'seed/i18n'), { recursive: true });
await write('seed/i18n/en_US.json', Object.fromEntries([...dictionary].sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))));
console.log(`seed: páginas geradas; ${dictionary.size} textos no dicionário pt → en`);
