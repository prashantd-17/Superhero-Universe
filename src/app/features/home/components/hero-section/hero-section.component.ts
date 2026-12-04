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

/**
 * Cinematic hero: background artwork + drifting grid + light sparks,
 * brand statement and the primary CTA. Deliberately uncluttered.
 */
@Component({
  selector: 'app-hero-section',
  imports: [RouterLink, TrackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero">
      <div class="bg" [style.background-image]="'url(' + bg + ')'"></div>
      <div class="bg-fade" aria-hidden="true"></div>
      <div class="grid-overlay" aria-hidden="true"></div>
      <div class="sparks" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
        <span></span><span></span><span></span><span></span>
      </div>

      <div class="container hero-content">
        <p class="kicker kicker-hero">Marvel &times; DC &times; Comics &times; Cinema</p>
        <h1 class="hero-title">
          <span class="line-sm">The</span>
          <span class="line-big">Superhero</span>
          <span class="line-big">Universe</span>
        </h1>
        <p class="hero-sub">
          Explore the worlds, characters and stories beyond the screen —
          the digital archive of {{ config.brand.instagramHandle }}.
        </p>
        <div class="hero-cta">
          <a
            routerLink="/characters"
            class="btn btn-primary btn-lg"
            appTrack="hero_enter_universe"
          >
            Enter the universe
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
        <div class="hero-stats">
          <div class="stat">
            <strong>{{ config.brand.followersLabel }}</strong>
            <span>Community</span>
          </div>
          <div class="stat-sep" aria-hidden="true"></div>
          <div class="stat">
            <strong>{{ characterCount ? characterCount + '+' : 'Scanning…' }}</strong>
            <span>Character files</span>
          </div>
          <div class="stat-sep" aria-hidden="true"></div>
          <div class="stat">
            <strong>2+</strong>
            <span>Universes</span>
          </div>
        </div>
      </div>

      <a class="scroll-cue" href="#explore" aria-label="Scroll to explore">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </a>
    </section>
  `,
  styles: `
    .hero {
      position: relative;
      min-height: min(88vh, 820px);
      display: flex;
      align-items: center;
      overflow: hidden;
      isolation: isolate;
      background: #090a0c;
      border-bottom: 1px solid rgba(235, 230, 219, 0.12);
    }
    .bg {
      position: absolute;
      inset: 0;
      z-index: -3;
      background-size: cover;
      background-position: center 28%;
      transform: scale(1.025);
      filter: saturate(.72) contrast(1.08);
    }
    .bg-fade {
      position: absolute;
      inset: 0;
      z-index: -2;
      background:
        linear-gradient(90deg, rgba(8, 9, 11, .97) 0%, rgba(8, 9, 11, .88) 34%, rgba(8, 9, 11, .38) 70%, rgba(8, 9, 11, .22) 100%),
        linear-gradient(0deg, #090a0c 0%, transparent 32%, rgba(9, 10, 12, .18) 100%);
    }
    .grid-overlay {
      position: absolute;
      inset: 0;
      z-index: -1;
      opacity: .2;
      background-image: linear-gradient(90deg, rgba(213,180,119,.12) 1px, transparent 1px);
      background-size: 12.5% 100%;
      mask-image: linear-gradient(90deg, black, transparent 85%);
      -webkit-mask-image: linear-gradient(90deg, black, transparent 85%);
    }
    .sparks { display: none; }
    .hero-content {
      position: relative;
      width: min(var(--content-width), 100% - 2 * var(--gutter));
      margin-inline: auto;
      padding-block: clamp(6.5rem, 12vw, 9rem) clamp(5rem, 9vw, 7rem);
      max-width: 1320px;
    }
    .kicker-hero {
      margin-bottom: clamp(1.3rem, 3vw, 2.2rem);
      color: #d5b477;
      font-size: .68rem;
      letter-spacing: .24em;
    }
    .hero-title {
      display: flex;
      flex-direction: column;
      margin: 0 0 1.5rem;
      line-height: .88;
      max-width: 900px;
    }
    .line-sm {
      margin: 0 0 .55rem .35rem;
      color: #c2beb5;
      font-family: var(--font-body);
      font-size: clamp(.8rem, 1.3vw, 1rem);
      font-weight: 700;
      letter-spacing: .42em;
      text-transform: uppercase;
    }
    .line-big {
      color: #f4f1eb;
      font-family: var(--font-display);
      font-size: clamp(3.5rem, 9.4vw, 8.3rem);
      font-weight: 800;
      letter-spacing: -.075em;
      line-height: .92;
      text-transform: uppercase;
      text-shadow: 0 8px 44px rgba(0,0,0,.35);
    }
    .line-big:last-child {
      color: transparent;
      -webkit-text-stroke: 1px rgba(244,241,235,.78);
      text-shadow: none;
    }
    .hero-sub {
      max-width: 49ch;
      margin: 0 0 2rem .35rem;
      color: #c2beb5;
      font-size: clamp(.98rem, 1.4vw, 1.1rem);
      line-height: 1.75;
    }
    .hero-cta {
      display: flex;
      flex-wrap: wrap;
      gap: .75rem;
      margin: 0 0 clamp(2.4rem, 5vw, 3.5rem) .35rem;
    }
    .hero-stats {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: clamp(1rem, 2.4vw, 2rem);
      margin-left: .35rem;
    }
    .stat { display: flex; flex-direction: column; gap: .1rem; }
    .stat strong {
      color: #f4f1eb;
      font-family: var(--font-display);
      font-size: 1.35rem;
      font-weight: 800;
      letter-spacing: -.04em;
    }
    .stat span {
      color: #85827c;
      font-family: var(--font-body);
      font-size: .66rem;
      font-weight: 700;
      letter-spacing: .16em;
      text-transform: uppercase;
    }
    .stat-sep { width: 1px; height: 34px; background: rgba(235,230,219,.22); }
    .scroll-cue {
      position: absolute;
      bottom: 1.6rem;
      left: 50%;
      transform: translateX(-50%);
      color: #a8a39a;
      animation: cue-bob 2.8s ease-in-out infinite;
    }
    .scroll-cue:hover { color: var(--accent); }
    @keyframes cue-bob {
      0%, 100% { transform: translate(-50%, 0); }
      50% { transform: translate(-50%, 7px); }
    }
    @media (max-width: 700px) {
      .hero { min-height: 760px; align-items: flex-end; }
      .bg { background-position: 62% center; }
      .bg-fade {
        background:
          linear-gradient(0deg, #090a0c 0%, rgba(9,10,12,.92) 28%, rgba(9,10,12,.42) 72%, rgba(9,10,12,.2) 100%),
          linear-gradient(90deg, rgba(9,10,12,.35), transparent);
      }
      .grid-overlay { opacity: .1; }
      .hero-content { padding-block: 8rem 5.5rem; }
      .line-big { font-size: clamp(3.1rem, 15vw, 5.4rem); }
      .hero-sub { max-width: 38ch; }
      .hero-cta { gap: .6rem; }
      .hero-stats { gap: .85rem; }
      .stat strong { font-size: 1.15rem; }
      .stat span { font-size: .58rem; letter-spacing: .11em; }
      .stat-sep { height: 28px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .scroll-cue { animation: none; }
      .bg { transform: none; }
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
  protected characterCount: number | null = null;

  constructor() {
    // Data loads in the browser only (SSR renders the "Scanning…" state).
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
