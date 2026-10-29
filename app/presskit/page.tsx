/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import { draftMode } from 'next/headers';
import { CmsUnavailable } from '../cms-unavailable';
import { loadPressKitContent } from '../../lib/strapi/content';

function Heading({ text, emphasizeLast = false }: { text: string; emphasizeLast?: boolean }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, index) => (
        <span key={`${line}-${index}`}>
          {emphasizeLast && index === lines.length - 1 ? <em>{line}</em> : line}
          {index < lines.length - 1 && <br />}
        </span>
      ))}
    </>
  );
}

async function previewEnabled() {
  return (await draftMode()).isEnabled;
}

const getPressKitContent = cache((preview: boolean) => loadPressKitContent(preview));

function assetMetadata(file: { name?: string; ext?: string; size?: number }) {
  const parts: string[] = [];
  if (file.name) parts.push(file.name);
  if (file.ext) parts.push(file.ext.replace(/^\./, '').toUpperCase());
  if (typeof file.size === 'number') parts.push(file.size.toFixed(1) + ' KB');
  return parts.join(' · ');
}

export async function generateMetadata(): Promise<Metadata> {
  const result = await getPressKitContent(await previewEnabled());
  if (!result.ok) return { title: 'Scorpion — Press Kit' };
  const seo = result.data.page.seo ?? result.data.settings.defaultSeo;
  const images = seo.shareImage ? [{ url: seo.shareImage.url, alt: seo.shareImage.alternativeText }] : undefined;
  return {
    title: seo.metaTitle,
    description: seo.metaDescription,
    openGraph: { title: seo.metaTitle, description: seo.metaDescription, images },
    twitter: { card: 'summary_large_image', title: seo.metaTitle, description: seo.metaDescription, images },
  };
}

export default async function PressKit() {
  const result = await getPressKitContent(await previewEnabled());
  if (!result.ok) return <CmsUnavailable area="Scorpion Press Kit" />;

  const { settings, page, assets } = result.data;

  return (
    <main className="pressPage" data-content-source={result.source}>
      <nav className="pressNav wrap">
        <Link className="logo" href="/">{settings.artistName.toUpperCase()}<b>✦</b></Link>
        <Link className="button small" href="/">{page.backLabel}</Link>
      </nav>
      <header className="pressHero wrap">
        <div><p className="kicker">{page.eyebrow}</p><h1><Heading text={page.title} emphasizeLast /></h1></div>
        <div className="pressIntro">
          <p>{page.intro}</p>
          {page.downloadAll && <a className="button" href={page.downloadAll.url}>{page.downloadAllLabel}</a>}
        </div>
      </header>
      <div className="pressPhoto sample">
        <img src={page.heroImage.url} alt={page.heroImage.alternativeText ?? ''} />
        <span>CMS PRESS PHOTO</span>
      </div>
      <section className="pressBio wrap">
        <div><p className="kicker">{page.aboutKicker}</p><h2>{page.biographyHeading}</h2></div>
        <div>{page.fullBiography.split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      </section>
      <section className="facts wrap">
        {page.facts.map((fact) => <article key={fact.label}><span>{fact.label}</span><strong>{fact.value}</strong></article>)}
      </section>
      <section className="downloads" id="downloads">
        <div className="wrap">
          <p className="kicker">{page.assetsKicker}</p>
          <h2>{page.assetsHeading}</h2>
          {assets.length === 0 && <p className="emptyAssets">{page.emptyAssetsMessage}</p>}
          {assets.map((asset, index) => (
            <a href={asset.file.url} key={asset.documentId}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <span className="assetCopy"><strong>{asset.title}</strong>{assetMetadata(asset.file) && <small>{assetMetadata(asset.file)}</small>}</span>
              <b>↓</b>
            </a>
          ))}
        </div>
      </section>
      <footer className="footer wrap">
        <Link className="logo" href="/">{settings.artistName.toUpperCase()}<b>✦</b></Link>
        <p>{page.footerLabel}</p>
      </footer>
    </main>
  );
}