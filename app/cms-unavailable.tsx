import Link from 'next/link';

export function CmsUnavailable({ area }: { area: string }) {
  return (
    <main className="cmsUnavailable">
      <p className="kicker">Content temporarily unavailable</p>
      <h1>{area}</h1>
      <p>We could not load the published content. Please try again shortly.</p>
      <Link className="button" href="/">Return home</Link>
    </main>
  );
}