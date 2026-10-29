import type { HomeContent, PressKitContent } from './types.ts';

const settings = {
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

export const homeFixture: HomeContent = {
  settings,
  page: {
    heroKicker: '● Progressive trance · Live act',
    heroTitle: 'SCORPION',
    heroIntro: 'Original music, rolling grooves and a good reason to stay on the dance floor.',
    heroImage: {
      url: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1800&q=85',
      alternativeText: 'Artista em apresentação',
    },
    musicKicker: 'Selected originals',
    musicHeading: 'MADE FOR\nTHE FLOOR.',
    musicCtaLabel: 'All music on YouTube ↗',
    musicIntro: 'Faixas demonstrativas. Lançamentos, IDs e links são gerenciados pelo CMS.',
    aboutKicker: 'Meet Scorpion',
    aboutHeading: 'A SERIOUS SOUND.\nNOT SO SERIOUS.',
    aboutBody: 'Scorpion transforma suas referências em uma experiência de progressive trance conduzida por grooves, melodias e produções autorais.\n\nTexto temporário, substituível pela biografia oficial no Strapi.',
    portrait: {
      url: 'https://images.unsplash.com/photo-1521337581100-8ca9a73a5f79?auto=format&fit=crop&w=1200&q=85',
      alternativeText: 'DJ sorrindo durante apresentação',
    },
    stats: [
      { value: '11K+', label: 'Instagram' },
      { value: '100%', label: 'Original energy' },
    ],
    videoKicker: 'Watch',
    videoHeading: 'ON THE LINE.',
    videoIntro: 'Full sets, live moments and studio stories.',
    videoCtaLabel: 'PLAY FULL SET ↗',
    featuredVideoUrl: 'https://www.youtube.com/@scorpion_live',
    featuredVideoImage: {
      url: 'https://images.unsplash.com/photo-1504704911898-68304a7d2807?auto=format&fit=crop&w=1800&q=85',
      alternativeText: 'Público em festival',
    },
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
  },
  tracks: [
    { documentId: 'fixture-track-1', title: 'Desert Signal', slug: 'desert-signal', versionLabel: 'Original mix', durationSeconds: 408, order: 1, featured: true },
    { documentId: 'fixture-track-2', title: 'No Line', slug: 'no-line', versionLabel: 'Original mix', durationSeconds: 432, order: 2, featured: true },
    { documentId: 'fixture-track-3', title: 'Solar Venom', slug: 'solar-venom', versionLabel: 'Unreleased', durationSeconds: 356, order: 3, featured: true },
  ],
  gallery: [
    {
      documentId: 'fixture-gallery-1',
      title: 'Live crowd',
      image: { url: 'https://images.unsplash.com/photo-1571266028243-d220c9c3b2d2?auto=format&fit=crop&w=1200&q=85' },
      altText: 'Público durante apresentação ao vivo',
      category: 'live',
      order: 1,
    },
    {
      documentId: 'fixture-gallery-2',
      title: 'Festival lights',
      image: { url: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85' },
      altText: 'Palco de festival iluminado',
      category: 'live',
      order: 2,
    },
    {
      documentId: 'fixture-gallery-3',
      title: 'In motion',
      image: { url: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=85' },
      altText: 'Apresentação musical em movimento',
      category: 'people',
      order: 3,
    },
  ],
};

export const pressKitFixture: PressKitContent = {
  settings,
  page: {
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
    heroImage: {
      url: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=2000&q=85',
      alternativeText: 'Artista em palco',
    },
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
  },
  assets: [
    {
      documentId: 'fixture-asset-1',
      title: 'Press photo — JPG',
      description: 'Sample editorial photo; replace before production.',
      file: {
        url: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=2400&q=90',
        alternativeText: 'Press photo — JPG',
        name: 'scorpion-press-photo.jpg',
        ext: '.jpg',
        size: 1840.5,
      },
      kind: 'photo',
      order: 1,
    },
    {
      documentId: 'fixture-asset-2',
      title: 'Short biography — TXT',
      file: {
        url: 'http://localhost:1337/assets/press/scorpion-biography.txt',
        alternativeText: 'Short biography — TXT',
      },
      kind: 'biography',
      order: 2,
    },
  ],
};