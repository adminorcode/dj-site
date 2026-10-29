export interface StrapiMedia {
  url: string;
  alternativeText?: string;
  name?: string;
  ext?: string;
  size?: number;
}

export interface Seo {
  metaTitle: string;
  metaDescription: string;
  shareImage?: StrapiMedia;
}

export interface SiteSettings {
  artistName: string;
  tagline: string;
  genre: string;
  location: string;
  bookingEmail: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  defaultSeo: Seo;
}

export interface Homepage {
  heroKicker: string;
  heroTitle: string;
  heroIntro: string;
  heroImage: StrapiMedia;
  musicKicker: string;
  musicHeading: string;
  musicCtaLabel: string;
  musicIntro?: string;
  aboutKicker: string;
  aboutHeading: string;
  aboutBody: string;
  portrait: StrapiMedia;
  stats: Array<{ value: string; label: string }>;
  videoKicker: string;
  videoHeading: string;
  videoIntro: string;
  videoCtaLabel: string;
  featuredVideoUrl: string;
  featuredVideoImage: StrapiMedia;
  galleryKicker: string;
  galleryHeading: string;
  galleryCategoriesLabel: string;
  bookingKicker: string;
  bookingHeading: string;
  bookingCtaLabel: string;
  pressKitCtaLabel: string;
  tickerText: string;
  seo?: Seo;
}

export interface Track {
  documentId: string;
  title: string;
  slug: string;
  versionLabel?: string;
  durationSeconds?: number;
  audio?: StrapiMedia;
  externalUrl?: string;
  order: number;
  featured: boolean;
}

export interface GalleryItem {
  documentId: string;
  title: string;
  image: StrapiMedia;
  altText: string;
  caption?: string;
  category: 'live' | 'studio' | 'people';
  order: number;
}

export interface PressKit {
  eyebrow: string;
  title: string;
  intro: string;
  backLabel: string;
  aboutKicker: string;
  biographyHeading: string;
  assetsKicker: string;
  assetsHeading: string;
  emptyAssetsMessage: string;
  downloadAllLabel: string;
  footerLabel: string;
  heroImage: StrapiMedia;
  shortBiography: string;
  fullBiography: string;
  facts: Array<{ label: string; value: string }>;
  downloadAll?: StrapiMedia;
  seo?: Seo;
}

export interface PressAsset {
  documentId: string;
  title: string;
  description?: string;
  file: StrapiMedia;
  kind: 'photo' | 'logo' | 'rider' | 'biography' | 'other';
  order: number;
}

export interface HomeContent {
  settings: SiteSettings;
  page: Homepage;
  tracks: Track[];
  gallery: GalleryItem[];
}

export interface PressKitContent {
  settings: SiteSettings;
  page: PressKit;
  assets: PressAsset[];
}

export type ContentResult<T> =
  | { ok: true; source: 'strapi' | 'fixture'; data: T }
  | { ok: false; code: string };