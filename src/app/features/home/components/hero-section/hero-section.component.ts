import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { APP_CONFIG } from '../../../../core/config/app-config';
import { AssetService } from '../../../../core/services/asset/asset.service';
import { CharacterService } from '../../../../core/services/character/character-service';
import { TrackDirective } from '../../../../shared/directives/track.directive';

/** Editorial cover story for the archive homepage. */
@Component({
  selector: 'app-hero-section',
  imports: [RouterLink, TrackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero" aria-labelledby="hero-title">
      <div class="container hero-masthead">
        <p class="kicker kicker-hero">Marvel · DC · comics · cinema</p>
        <span class="issue-mark">Field guide <span>／</span> Vol. 01</span>
      </div>

      <div class="container hero-layout">
        <div class="hero-copy">
          <p class="hero-overline"><span>Culture archive</span> <span>— 001</span></p>
          <h1 id="hero-title" class="hero-title">
            <span>The</span>
            <span>Superhero</span>
            <span class="hero-title-accent">Universe<span class="period">.</span></span>
          </h1>
          <p class="hero-sub">
            A considered field guide to the characters, worlds and stories that keep us looking up.
          </p>
          <div class="hero-cta">
            <a routerLink="/characters" class="btn btn-primary btn-lg" appTrack="hero_enter_universe">
              Explore the archive <span aria-hidden="true">↗</span>
            </a>
            <a
              class="btn btn-ghost btn-lg"
              [href]="config.brand.instagramUrl"
              target="_blank"
              rel="noopener noreferrer"
              appTrack="hero_instagram"
            >
              Follow the fandom
            </a>
          </div>
          <div class="hero-stats" aria-label="Archive at a glance">
            <div class="stat">
              <strong>{{ characterCount ? characterCount + '+' : '560+' }}</strong>
              <span>Character files</span>
            </div>
            <div class="stat">
              <strong>161</strong>
              <span>Screen stories</span>
            </div>
            <div class="stat">
              <strong>02</strong>
              <span>Universes</span>
            </div>
          </div>
        </div>

        <figure class="hero-art">
          <div
            class="hero-art-image"
            [style.background-image]="backgroundImage"
            role="img"
            aria-label="A city skyline beneath a cosmic night sky"
          ></div>
          <span class="art-stamp" aria-hidden="true">Field note<br />No. 001</span>
          <figcaption class="hero-art-caption">
            <span>01 / City studies</span>
            <span>Somewhere after dark</span>
          </figcaption>
          <span class="art-coordinate" aria-hidden="true">40°42′46.1″N · 73°59′10.2″W</span>
        </figure>
      </div>

      <div class="container hero-footnote">
        <span>For the endlessly curious</span>
        <a href="#explore" class="scroll-cue" aria-label="Scroll to explore the archive">
          <span>Scroll to explore</span>
          <span aria-hidden="true">↓</span>
        </a>
        <span class="footnote-right">Independent fan archive <span>·</span> Est. 2024</span>
      </div>
    </section>
  `,
  styles: `
    .hero {
      background: var(--bg-0);
      color: var(--text-0);
      border-bottom: 1px solid var(--text-0);
      overflow: hidden;
    }

    .hero-masthead,
    .hero-footnote {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .hero-masthead {
      min-height: 58px;
      border-bottom: 1px solid var(--line);
    }

    .kicker-hero { margin: 0; }

    .issue-mark,
    .hero-overline,
    .hero-footnote,
    .art-coordinate {
      font-family: var(--font-ui);
      font-size: 0.62rem;
      letter-spacing: 0.045em;
      line-height: 1.4;
      text-transform: uppercase;
    }

    .issue-mark { color: var(--text-2); }
    .issue-mark span { color: var(--accent); padding-inline: 0.3rem; }

    .hero-layout {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      column-gap: var(--grid-gap);
      align-items: center;
      padding-block: clamp(2.5rem, 5vw, 4.5rem);
    }

    .hero-copy {
      grid-column: 1 / span 6;
      padding-block: 1rem;
    }

    .hero-overline {
      display: flex;
      gap: 0.7rem;
      margin-bottom: clamp(1.4rem, 3vw, 2.4rem);
      color: var(--text-2);
    }

    .hero-overline span:first-child { color: var(--accent); }

    .hero-title {
      display: flex;
      flex-direction: column;
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(4.6rem, 8.1vw, 8.1rem);
      font-weight: 500;
      letter-spacing: -0.075em;
      line-height: 0.76;
    }

    .hero-title > span { display: block; }
    .hero-title > span:first-child { font-size: 0.46em; line-height: 1.05; letter-spacing: -0.04em; }
    .hero-title-accent { color: var(--accent); font-style: italic; }
    .period { color: var(--text-0); font-style: normal; }

    .hero-sub {
      max-width: 38ch;
      margin: 1.8rem 0 1.6rem;
      color: var(--text-1);
      font-size: clamp(1rem, 1.35vw, 1.15rem);
      line-height: 1.6;
    }

    .hero-cta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-bottom: clamp(2rem, 4vw, 3.5rem);
    }

    .hero-stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      max-width: 610px;
      border-top: 1px solid var(--text-0);
    }

    .stat {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      padding: 0.85rem 0.75rem 0 0;
    }

    .stat + .stat { border-left: 1px solid var(--line); padding-left: 0.9rem; }

    .stat strong {
      color: var(--text-0);
      font-family: var(--font-display);
      font-size: clamp(1.6rem, 2.4vw, 2.25rem);
      font-weight: 500;
      letter-spacing: -0.055em;
      line-height: 1;
    }

    .stat span {
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.57rem;
      letter-spacing: 0.035em;
      line-height: 1.4;
      text-transform: uppercase;
    }

    .hero-art {
      position: relative;
      grid-column: 8 / -1;
      aspect-ratio: 0.86;
      min-height: 450px;
      margin: 0;
      border: 1px solid var(--text-0);
      background: var(--ink);
      box-shadow: 10px 10px 0 var(--accent);
      overflow: hidden;
      isolation: isolate;
    }

    .hero-art-image {
      position: absolute;
      inset: 0;
      z-index: -2;
      background-position: center 53%;
      background-size: cover;
      filter: saturate(0.72) contrast(1.08);
    }

    .hero-art::before {
      position: absolute;
      inset: 0;
      z-index: -1;
      content: '';
      background: linear-gradient(180deg, rgba(14, 15, 14, 0.06) 40%, rgba(14, 15, 14, 0.72) 100%);
    }

    .hero-art::after {
      position: absolute;
      inset: 14px;
      content: '';
      border: 1px solid rgba(255, 253, 248, 0.26);
      pointer-events: none;
    }

    .art-stamp {
      position: absolute;
      top: 2rem;
      left: 2rem;
      padding: 0.65rem 0.75rem;
      background: var(--accent);
      color: #fffdf8;
      font-family: var(--font-ui);
      font-size: 0.62rem;
      letter-spacing: 0.04em;
      line-height: 1.45;
      text-transform: uppercase;
    }

    .hero-art-caption {
      position: absolute;
      right: 2rem;
      bottom: 2rem;
      left: 2rem;
      display: flex;
      align-items: end;
      justify-content: space-between;
      gap: 1rem;
      color: #fffdf8;
      font-family: var(--font-ui);
      font-size: 0.64rem;
      letter-spacing: 0.035em;
      text-transform: uppercase;
    }

    .hero-art-caption span:first-child { font-size: 0.78rem; }
    .art-coordinate { position: absolute; top: 2rem; right: 2rem; color: #fffdf8; writing-mode: vertical-rl; }

    .hero-footnote {
      min-height: 58px;
      border-top: 1px solid var(--line);
      color: var(--text-2);
    }

    .scroll-cue {
      display: inline-flex;
      align-items: center;
      gap: 0.7rem;
      color: var(--text-0);
      text-decoration: none;
    }

    .scroll-cue span:last-child { color: var(--accent); font-size: 1rem; }
    .scroll-cue:hover { color: var(--accent); }
    .footnote-right span { color: var(--accent); padding-inline: 0.35rem; }

    @media (max-width: 960px) {
      .hero-copy { grid-column: 1 / span 7; }
      .hero-art { grid-column: 8 / -1; min-height: 400px; }
      .hero-title { font-size: clamp(4rem, 8.5vw, 6.5rem); }
      .art-coordinate { display: none; }
    }

    @media (max-width: 760px) {
      .hero-layout { grid-template-columns: repeat(4, minmax(0, 1fr)); row-gap: 2.5rem; }
      .hero-copy,
      .hero-art { grid-column: 1 / -1; }
      .hero-copy { padding-block: 0; }
      .hero-title { font-size: clamp(4.25rem, 17vw, 7rem); }
      .hero-art { min-height: 0; aspect-ratio: 1.15; box-shadow: 6px 6px 0 var(--accent); }
      .hero-art-caption { right: 1.35rem; bottom: 1.35rem; left: 1.35rem; }
      .art-stamp { top: 1.35rem; left: 1.35rem; }
      .hero-footnote { min-height: 52px; }
      .footnote-right { display: none; }
    }

    @media (max-width: 420px) {
      .hero-masthead { min-height: 50px; }
      .issue-mark { font-size: 0.53rem; }
      .hero-layout { padding-block: 2rem 2.5rem; }
      .hero-title { font-size: clamp(3.6rem, 16.5vw, 5rem); }
      .hero-cta { display: grid; grid-template-columns: 1fr; }
      .hero-cta .btn { width: 100%; }
      .hero-stats { max-width: none; }
      .stat { padding-right: 0.4rem; }
      .stat + .stat { padding-left: 0.55rem; }
      .stat span { font-size: 0.5rem; }
      .hero-footnote { font-size: 0.52rem; }
    }

    @media (prefers-reduced-motion: reduce) {
      .hero-art-image { transition: none; }
    }
  `,
})
export class HeroSectionComponent {
  protected readonly config = inject(APP_CONFIG);
  private readonly asset = inject(AssetService);
  private readonly characters = inject(CharacterService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly bg = this.asset.url('images/hero-bg.jpg');
  protected readonly backgroundImage = `url(${this.bg})`;
  protected characterCount: number | null = null;

  constructor() {
    // Data loads in the browser only (SSR renders the editorial catalog estimate).
    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.characters.load();
        this.characters.heroes$
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (heroes) => {
              this.characterCount = heroes.length > 0 ? heroes.length : null;
            },
            error: () => undefined,
          });
      }
    });
  }
}
