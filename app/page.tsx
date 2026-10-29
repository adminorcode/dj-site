/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { cache } from 'react';
import { draftMode } from 'next/headers';
import { CmsUnavailable } from './cms-unavailable';
import { loadHomeContent } from '../lib/strapi/content';
import type { StrapiMedia } from '../lib/strapi/types';

function SampleImage({ media, className = '' }: { media: StrapiMedia; className?: string }) {
  return (
    <div className={'sample ' + className}>
      <img src={media.url} alt={media.alternativeText ?? ''} />
      <span>CMS MEDIA</span>
    </div>
  );
}

function Heading({ text, emphasizeLast = false }: { text: string; emphasizeLast?: boolean }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, index) => (
        <span key={line + '-' + index}>
          {emphasizeLast && index === lines.length - 1 ? <em>{line}</em> : line}
          {index < lines.length - 1 && <br />}
        </span>
      ))}
    </>
  );
}

function formatDuration(seconds?: number) {
  if (seconds === undefined) return '—';
  const minutes = Math.floor(seconds / 60);
  return String(minutes).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

async function previewEnabled() {
  return (await draftMode()).isEnabled;
}

const getHomeContent = cache((preview: boolean) => loadHomeContent(preview));

export async function generateMetadata(): Promise<Metadata> {
  const result = await getHomeContent(await previewEnabled());
  if (!result.ok) return { title: 'Scorpion Live' };
  const seo = result.data.page.seo ?? result.data.settings.defaultSeo;
  const images = seo.shareImage ? [{ url: seo.shareImage.url, alt: seo.shareImage.alternativeText }] : undefined;
  return {
    title: seo.metaTitle,
    description: seo.metaDescription,
    openGraph: { title: seo.metaTitle, description: seo.metaDescription, images },
    twitter: { card: 'summary_large_image', title: seo.metaTitle, description: seo.metaDescription, images },
  };
}

export default async function Home() {
  const result = await getHomeContent(await previewEnabled());
  if (!result.ok) return <CmsUnavailable area="Scorpion Live" />;

  const { settings, page, tracks, gallery } = result.data;

  return (
    <main data-content-source={result.source}>
      <nav className="nav wrap">
        <a className="logo" href="#top">{settings.artistName.toUpperCase()}<b>✦</b></a>
        <div className="navLinks">
          <a href="#music">Music</a><a href="#about">About</a><a href="#gallery">Gallery</a>
        </div>
        <a className="button small" href="/presskit">Press kit ↗</a>
      </nav>

      <header className="hero" id="top">
        <div className="heroCopy wrap">
          <p className="kicker">{page.heroKicker}</p>
          <h1>{page.heroTitle}</h1>
          <div className="heroIntro">
            <p>{page.heroIntro}</p>
            <a href="#music" aria-label="Ouvir músicas">▶</a>
          </div>
        </div>
        <SampleImage media={page.heroImage} className="heroMedia" />
        <div className="rings" />
        <div className="ticker">{page.tickerText} {page.tickerText} {page.tickerText}</div>
      </header>

      <section className="music wrap" id="music">
        <div className="sectionTitle">
          <p className="kicker">{page.musicKicker}</p>
          <h2><Heading text={page.musicHeading} /></h2>
          {page.musicIntro && <p>{page.musicIntro}</p>}
        </div>
        <div className="trackList">
          {tracks.map((track, index) => {
            const destination = track.audio?.url ?? track.externalUrl;
            return (
              <article className="track" key={track.documentId}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                {destination
                  ? <a className="trackPlay" href={destination} aria-label={'Tocar ' + track.title}>▶</a>
                  : <span className="trackPlay disabled" aria-hidden="true">▶</span>}
                <div><h3>{track.title}</h3><p>{track.versionLabel ?? 'Original'}</p></div>
                <span>{formatDuration(track.durationSeconds)}</span>
              </article>
            );
          })}
          {settings.youtubeUrl && <a className="underlink" href={settings.youtubeUrl}>{page.musicCtaLabel}</a>}
        </div>
      </section>

      <section className="about" id="about">
        <div className="wrap aboutGrid">
          <SampleImage media={page.portrait} className="portrait" />
          <div className="aboutCopy">
            <p className="kicker">{page.aboutKicker}</p>
            <h2><Heading text={page.aboutHeading} emphasizeLast /></h2>
            {page.aboutBody.split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <div className="stats">
              {page.stats.map((stat) => <div key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}
            </div>
          </div>
        </div>
      </section>

      <section className="video wrap">
        <div className="rowTitle">
          <div><p className="kicker">{page.videoKicker}</p><h2>{page.videoHeading}</h2></div>
          <p>{page.videoIntro}</p>
        </div>
        <a href={page.featuredVideoUrl} className="videoCard">
          <SampleImage media={page.featuredVideoImage} />
          <b>{page.videoCtaLabel}</b>
        </a>
      </section>

      <section className="gallery wrap" id="gallery">
        <div className="rowTitle">
          <div><p className="kicker">{page.galleryKicker}</p><h2>{page.galleryHeading}</h2></div>
          <em>{page.galleryCategoriesLabel}</em>
        </div>
        <div className="galleryGrid">
          {gallery.map((item, index) => (
            <SampleImage
              key={item.documentId}
              media={{ ...item.image, alternativeText: item.altText }}
              className={'g' + (index + 1)}
            />
          ))}
        </div>
      </section>

      <section className="booking">
        <div className="wrap">
          <p className="kicker">{page.bookingKicker}</p>
          <h2><Heading text={page.bookingHeading} emphasizeLast /></h2>
          <div>
            <a className="button solid" href={'mailto:' + settings.bookingEmail}>{page.bookingCtaLabel}</a>
            <a className="underlink" href="/presskit">{page.pressKitCtaLabel}</a>
          </div>
        </div>
      </section>

      <footer className="footer wrap">
        <a className="logo" href="#top">{settings.artistName.toUpperCase()}<b>✦</b></a>
        <p>{settings.genre} · {settings.location}</p>
        <div>
          {settings.instagramUrl && <a href={settings.instagramUrl}>Instagram</a>}
          {settings.youtubeUrl && <a href={settings.youtubeUrl}>YouTube</a>}
        </div>
      </footer>
    </main>
  );
}