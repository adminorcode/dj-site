import type { Core } from '@strapi/strapi';

const locale = process.env.DEFAULT_LOCALE ?? 'pt-BR';
type DocumentQuery = Record<string, unknown>;
interface DocumentService {
  findFirst(query: DocumentQuery): Promise<unknown>;
  create(query: DocumentQuery): Promise<unknown>;
  update(query: DocumentQuery): Promise<unknown>;
}

const siteSetting = {
  artistName: 'Scorpion',
  tagline: 'Progressive trance · Live act',
  genre: 'Progressive trance',
  location: 'Brazil',
  bookingEmail: 'booking@example.com',
  instagramUrl: 'https://www.instagram.com/scorpion_live/',
  youtubeUrl: 'https://www.youtube.com/@scorpion_live',
  defaultSeo: {
    metaTitle: 'Scorpion Live — Progressive Trance',
    metaDescription: 'Original music, rolling grooves and live progressive trance from Brazil.',
  },
};

const homepage = {
  heroKicker: '● Progressive trance · Live act',
  heroTitle: 'SCORPION',
  heroIntro: 'Original music, rolling grooves and a good reason to stay on the dance floor.',
  heroImageUrl: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1800&q=85',
  heroImageAlt: 'Artista em apresentação',
  musicKicker: 'Selected originals',
  musicHeading: 'MADE FOR\nTHE FLOOR.',
  musicCtaLabel: 'All music on YouTube ↗',
  musicIntro: 'Faixas demonstrativas. Lançamentos, IDs e links são gerenciados pelo CMS.',
  aboutKicker: 'Meet Scorpion',
  aboutHeading: 'A SERIOUS SOUND.\nNOT SO SERIOUS.',
  aboutBody: 'Scorpion transforma suas referências em uma experiência de progressive trance conduzida por grooves, melodias e produções autorais.\n\nTexto temporário, substituível pela biografia oficial no Strapi.',
  portraitUrl: 'https://images.unsplash.com/photo-1521337581100-8ca9a73a5f79?auto=format&fit=crop&w=1200&q=85',
  portraitAlt: 'DJ sorrindo durante apresentação',
  stats: [
    { value: '11K+', label: 'Instagram' },
    { value: '100%', label: 'Original energy' },
  ],
  videoKicker: 'Watch',
  videoHeading: 'ON THE LINE.',
  videoIntro: 'Full sets, live moments and studio stories.',
  videoCtaLabel: 'PLAY FULL SET ↗',
  featuredVideoUrl: 'https://www.youtube.com/@scorpion_live',
  featuredVideoImageUrl: 'https://images.unsplash.com/photo-1504704911898-68304a7d2807?auto=format&fit=crop&w=1800&q=85',
  featuredVideoImageAlt: 'Público em festival',
  galleryKicker: 'Gallery',
  galleryHeading: 'IN MOTION.',
  galleryCategoriesLabel: 'Live / Studio / People',
  bookingKicker: 'Bookings & inquiries',
  bookingHeading: 'BRING SCORPION\nTO THE LINE.',
  bookingCtaLabel: 'Booking request ↗',
  pressKitCtaLabel: 'Open press kit',
  tickerText: 'ORIGINAL MUSIC ✦ PROGRESSIVE TRANCE ✦ SCORPION ON THE LINE ✦',
  seo: {
    metaTitle: 'Scorpion Live — Progressive Trance',
    metaDescription: 'Original music, rolling grooves and live progressive trance from Brazil.',
  },
};

const pressKit = {
  eyebrow: 'Official electronic press kit · 2026',
  title: 'SCORPION\nPRESS KIT.',
  intro: 'Progressive trance live act focused on original music, rolling grooves and an energetic connection with the dance floor.',
  backLabel: 'Back to site',
  aboutKicker: 'About the project',
  biographyHeading: 'Biography',
  assetsKicker: 'Media assets',
  assetsHeading: 'READY TO USE.',
  emptyAssetsMessage: 'No published media assets are available yet.',
  downloadAllLabel: 'Download all ↓',
  footerLabel: 'Official electronic press kit',
  heroImageUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=2000&q=85',
  heroImageAlt: 'Artista em palco',
  shortBiography: 'Scorpion é o projeto de progressive trance de Fabiano Aleixo.',
  fullBiography: 'Scorpion é o projeto de progressive trance de Fabiano Aleixo. Seus sets combinam produções autorais, energia descontraída e uma leitura precisa da pista.\n\nA biografia definitiva poderá ser atualizada e publicada diretamente pelo Strapi.',
  facts: [
    { label: 'Genre', value: 'Progressive trance' },
    { label: 'Format', value: 'Live act / DJ set' },
    { label: 'Based', value: 'Brazil' },
    { label: 'Booking', value: 'booking@example.com' },
  ],
  seo: {
    metaTitle: 'Scorpion — Press Kit',
    metaDescription: 'Official Scorpion electronic press kit, biography and media assets.',
  },
};

const tracks = [
  { title: 'Desert Signal', slug: 'desert-signal', versionLabel: 'Original mix', durationSeconds: 408, order: 1, featured: true },
  { title: 'No Line', slug: 'no-line', versionLabel: 'Original mix', durationSeconds: 432, order: 2, featured: true },
  { title: 'Solar Venom', slug: 'solar-venom', versionLabel: 'Unreleased', durationSeconds: 356, order: 3, featured: true },
];

const galleryItems = [
  {
    title: 'Live crowd',
    imageUrl: 'https://images.unsplash.com/photo-1571266028243-d220c9c3b2d2?auto=format&fit=crop&w=1200&q=85',
    altText: 'Público durante apresentação ao vivo',
    category: 'live',
    order: 1,
  },
  {
    title: 'Festival lights',
    imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85',
    altText: 'Palco de festival iluminado',
    category: 'live',
    order: 2,
  },
  {
    title: 'In motion',
    imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=85',
    altText: 'Apresentação musical em movimento',
    category: 'people',
    order: 3,
  },
];

const pressAssets = [
  {
    title: 'Press photo — JPG',
    description: 'Sample editorial photo; replace before production.',
    externalUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=2400&q=90',
    kind: 'photo',
    order: 1,
  },
  {
    title: 'Short biography — TXT',
    description: 'Provisional biography exported from the CMS seed.',
    externalUrl: '/assets/press/scorpion-biography.txt',
    kind: 'biography',
    order: 2,
  },
];

async function ensureSingle(strapi: Core.Strapi, uid: string, data: Record<string, unknown>) {
  const documents = strapi.documents(uid as never) as unknown as DocumentService;
  const existing = await documents.findFirst({ locale });
  if (!existing) {
    await documents.create({ data, locale, status: 'published' });
  } else {
    const documentId = (existing as { documentId: string }).documentId;
    await documents.update({ documentId, data, locale, status: 'published' });
  }
}

async function ensureCollection(
  strapi: Core.Strapi,
  uid: string,
  items: Array<Record<string, unknown>>,
  identity: string,
) {
  const documents = strapi.documents(uid as never) as unknown as DocumentService;
  for (const item of items) {
    const existing = await documents.findFirst({
      locale,
      filters: { [identity]: item[identity] },
    });
    if (!existing) {
      await documents.create({ data: item, locale, status: 'published' });
    } else {
      const documentId = (existing as { documentId: string }).documentId;
      await documents.update({ documentId, data: item, locale, status: 'published' });
    }
  }
}

export async function seedDemoContent(strapi: Core.Strapi) {
  await ensureSingle(strapi, 'api::site-setting.site-setting', siteSetting);
  await ensureSingle(strapi, 'api::homepage.homepage', homepage);
  await ensureSingle(strapi, 'api::press-kit.press-kit', pressKit);
  await ensureCollection(strapi, 'api::track.track', tracks, 'slug');
  await ensureCollection(strapi, 'api::gallery-item.gallery-item', galleryItems, 'title');
  await ensureCollection(strapi, 'api::press-asset.press-asset', pressAssets, 'title');
  strapi.log.info('Scorpion demo content is ready.');
}