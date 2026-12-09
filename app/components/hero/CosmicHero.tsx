import { ScorpionIcon } from '../brand/ScorpionIcon';
import { CosmicEffects } from '../cosmic/CosmicEffects';
import { StarField } from '../cosmic/StarField';
import { Wordmark } from './Wordmark';

type Props = { artist: string; kicker: string; title: string; tagline: string; intro: string; booking: string; ticker: string; image: string };

export function CosmicHero({ artist, kicker, title, tagline, intro, booking, ticker, image }: Props) {
  return <header className="cosmicHero" id="top">
    <div className="cosmicFallback" aria-hidden="true" />
    <CosmicEffects />
    <div className="cosmicStars" aria-hidden="true" />
    <StarField />
    <div className="cosmicMedia" aria-hidden="true" style={{ backgroundImage: `url(${JSON.stringify(image)})` }} />
    <div className="cosmicContent wrap">
      <p className="cosmicKicker">{kicker}</p>
      <div className="cosmicMark" aria-hidden="true">
        <span className="shockwave" />
        <Wordmark artist={artist} />
      </div>
      <h1>{title}</h1>
      <p className="cosmicTagline">{tagline}</p>
      <p className="cosmicIntro">{intro}</p>
      <div className="cosmicActions"><a className="cosmicButton" href="#contact"><ScorpionIcon />{booking}<span aria-hidden="true">→</span></a><a className="cosmicSecondary" href="#music">Music ↓</a></div>
    </div>
    <a className="cosmicScroll" href="#about">Descend <span aria-hidden="true">↓</span></a>
    <div className="cosmicTicker"><div className="tickerTrack"><span>{ticker} · </span><span aria-hidden="true">{ticker} · </span></div></div>
  </header>;
}
