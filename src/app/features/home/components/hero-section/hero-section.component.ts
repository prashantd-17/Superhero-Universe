import {
  afterNextRender,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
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
import { Superhero } from '../../../../core/models/superhero';

/**
 * Cinematic hero: background artwork + drifting grid + light sparks,
 * brand statement and the primary CTA. Deliberately uncluttered.
 */
@Component({
  selector: 'app-hero-section',
  imports: [RouterLink, TrackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero" #heroRoot>
      <div class="bg" [style.background-image]="'url(' + bg + ')'"></div>
      <div class="bg-fade" aria-hidden="true"></div>
      <div class="grid-overlay" aria-hidden="true"></div>
      <div class="hero-atmosphere" aria-hidden="true">
        <span class="orbit orbit-one"></span>
        <span class="orbit orbit-two"></span>
        <span class="orbit-core"></span>
        <span class="art-index">01 <i>—</i> THE MULTIVERSE</span>
      </div>
      <div class="hero-edge" aria-hidden="true"><span>MARVEL</span><i></i><span>DC</span><i></i><span>BEYOND</span></div>
      <div class="sparks" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
        <span></span><span></span><span></span><span></span>
      </div>

      <div class="container hero-content">
        <p class="kicker kicker-hero"><span class="signal-dot"></span> Marvel &times; DC &times; Comics &times; Cinema</p>
        <div class="hero-overline"><span>THE DEFINITIVE FAN ARCHIVE</span><span>ISSUE NO. 001</span></div>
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

      <div class="hero-character-stage" aria-hidden="true">
        @for (hero of heroCharacters; track hero.slug; let i = $index) {
          <div class="hero-character" [class.hero-character-primary]="i === 0">
            <img [src]="hero.image" alt="" [style.--portrait-index]="i" loading="eager" decoding="async" />
            <span class="character-name">{{ hero.name }}</span>
          </div>
        }
        <span class="stage-caption">ICONIC. UNSTOPPABLE. LEGENDARY.</span>
      </div>

      <div class="hero-bottomline" aria-hidden="true"><span>DISCOVER THE UNKNOWN</span><span>SCROLL TO EXPLORE ↓</span></div>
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
    .hero {
      min-height: min(94svh, 960px);
      border-bottom: 1px solid rgba(215,184,121,.22);
      background: #08090b;
    }
    .bg {
      background-position: 58% 34%;
      filter: saturate(.82) contrast(1.12);
      transform: scale(1.075);
      animation: hero-drift 24s ease-in-out infinite alternate;
    }
    .bg-fade {
      background:
        linear-gradient(90deg, rgba(7,8,10,.98) 0%, rgba(7,8,10,.88) 32%, rgba(7,8,10,.42) 62%, rgba(7,8,10,.08) 100%),
        linear-gradient(0deg, #08090b 0%, transparent 27%, rgba(8,9,11,.18) 100%);
    }
    .grid-overlay {
      opacity: .28;
      background-image:
        linear-gradient(90deg, rgba(215,184,121,.13) 1px, transparent 1px),
        linear-gradient(rgba(215,184,121,.055) 1px, transparent 1px);
      background-size: 12.5% 100%, 100% 7rem;
      mask-image: linear-gradient(90deg, black, transparent 88%);
    }
    .hero-content {
      z-index: 2;
      padding-block: clamp(3.8rem, 6vh, 5rem) clamp(5rem, 8vh, 6.5rem);
      max-width: 1440px;
    }
    .hero-overline {
      display: flex;
      justify-content: space-between;
      max-width: 48rem;
      margin: 0 0 1.4rem .35rem;
      color: rgba(244,240,231,.5);
      font-size: .58rem;
      font-weight: 800;
      letter-spacing: .2em;
    }
    .kicker-hero { display: flex; align-items: center; gap: .65rem; }
    .signal-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: #d7b879; box-shadow: 0 0 14px rgba(215,184,121,.8);
      animation: signal-pulse 2.2s ease-in-out infinite;
    }
    .hero-title { max-width: 1000px; margin-bottom: 1.75rem; }
    .line-big {
      font-size: clamp(4.4rem, 10.2vw, 9.7rem);
      line-height: .82;
      letter-spacing: -.09em;
      text-shadow: 0 14px 70px rgba(0,0,0,.48);
      animation: title-rise 1s var(--ease-cinematic) both;
    }
    .line-big:nth-child(2) { animation-delay: .12s; }
    .line-big:last-child {
      color: transparent;
      -webkit-text-stroke: 1px rgba(244,240,231,.72);
      animation-delay: .24s;
    }
    .line-sm { margin-bottom: .8rem; }
    .hero-sub {
      max-width: 44ch;
      margin-bottom: 2.25rem;
      color: rgba(244,240,231,.76);
      font-size: clamp(1rem, 1.5vw, 1.18rem);
    }
    .hero-cta { gap: .85rem; margin-bottom: clamp(2.8rem, 5vw, 4rem); }
    .hero-stats {
      width: fit-content;
      gap: clamp(1.2rem, 3vw, 2.6rem);
      padding: 1.15rem 1.45rem;
      margin-left: .35rem;
      border: 1px solid rgba(244,240,231,.16);
      border-left: 2px solid var(--accent);
      background: linear-gradient(110deg, rgba(8,9,11,.72), rgba(8,9,11,.2));
      backdrop-filter: blur(10px);
    }
    .stat strong { font-size: clamp(1.25rem, 2vw, 1.65rem); }
    .hero-character-stage {
      position: absolute; z-index: 1; inset: 0 1.5% 0 47%;
      pointer-events: none; overflow: hidden;
      mask-image: linear-gradient(90deg, transparent 0%, black 16%, black 88%, transparent 100%);
    }
    .hero-character {
      position: absolute; inset: 8% 0 0;
      display: flex; align-items: flex-end; justify-content: center;
      opacity: 0; transform: translate3d(0, 7%, 0) scale(.94);
      animation: portrait-arrive 1.25s var(--ease-cinematic) calc(.28s + var(--portrait-index) * .16s) forwards;
    }
    .hero-character img {
      display: block; width: min(52%, 27rem); height: 88%;
      object-fit: contain; object-position: center bottom;
      filter: drop-shadow(0 22px 45px rgba(0,0,0,.62));
      transform: translate3d(0, calc(var(--portrait-index) * -8px), 0);
    }
    .hero-character-primary { z-index: 2; }
    .hero-character-primary img { width: min(66%, 34rem); height: 96%; }
    .hero-character:nth-child(2) { z-index: 1; margin-left: -23%; }
    .hero-character:nth-child(3) { z-index: 0; margin-left: 23%; }
    .character-name { position: absolute; bottom: 12%; color: rgba(244,240,231,.72); font-size: .58rem; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; }
    .stage-caption { position: absolute; right: 7%; bottom: 5.5rem; color: rgba(244,240,231,.38); font-size: .52rem; font-weight: 800; letter-spacing: .22em; writing-mode: vertical-rl; }
    @keyframes portrait-arrive { to { opacity: 1; transform: translate3d(0,0,0) scale(1); } }
    .hero-atmosphere {
      position: absolute; z-index: 0; inset: 0 0 0 42%;
      pointer-events: none; overflow: hidden;
      mask-image: linear-gradient(90deg, transparent, black 22%, black 80%, transparent);
    }
    .orbit {
      position: absolute; top: 50%; left: 56%;
      width: min(48vw, 43rem); aspect-ratio: 1;
      border: 1px solid rgba(215,184,121,.19); border-radius: 50%;
      transform: translate(-50%,-50%) rotate(-24deg) scaleY(.38);
      box-shadow: 0 0 55px rgba(215,184,121,.04), inset 0 0 55px rgba(215,184,121,.025);
    }
    .orbit-one { animation: orbit-turn 36s linear infinite; }
    .orbit-two {
      width: min(62vw, 55rem); border-color: rgba(244,240,231,.10);
      transform: translate(-50%,-50%) rotate(35deg) scaleY(.32);
      animation: orbit-turn 48s linear infinite reverse;
    }
    .orbit-core {
      position: absolute; top: 50%; left: 56%;
      width: min(22vw, 19rem); aspect-ratio: 1;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(215,184,121,.11), rgba(215,184,121,.025) 42%, transparent 70%);
      transform: translate(-50%,-50%);
      filter: blur(4px);
      animation: core-breathe 6s ease-in-out infinite;
    }
    .art-index {
      position: absolute; right: 9%; top: 24%;
      color: rgba(244,240,231,.52); font-size: .58rem;
      font-weight: 800; letter-spacing: .2em;
      writing-mode: vertical-rl;
    }
    .art-index i { color: var(--accent); font-style: normal; }
    .hero-edge {
      position: absolute; right: 1.5rem; top: 50%; z-index: 2;
      display: flex; align-items: center; gap: .75rem;
      color: rgba(244,240,231,.48); font-size: .55rem;
      font-weight: 800; letter-spacing: .2em;
      writing-mode: vertical-rl; transform: translateY(-50%);
    }
    .hero-edge i { width: 1px; height: 2rem; background: rgba(215,184,121,.48); }
    .hero-bottomline {
      position: absolute; z-index: 3; left: var(--gutter); right: var(--gutter); bottom: 1.5rem;
      display: flex; justify-content: space-between;
      color: rgba(244,240,231,.4); font-size: .55rem;
      font-weight: 800; letter-spacing: .2em;
    }
    .scroll-cue { display: none; }
    @keyframes hero-drift { from { transform: scale(1.045) translate3d(0,0,0); } to { transform: scale(1.12) translate3d(-1.2%,1% ,0); } }
    @keyframes title-rise { from { opacity: 0; transform: translateY(42px); filter: blur(9px); } to { opacity: 1; transform: translateY(0); filter: blur(0); } }
    @keyframes signal-pulse { 50% { opacity: .45; box-shadow: 0 0 4px rgba(215,184,121,.3); } }
    @keyframes orbit-turn { to { rotate: 360deg; } }
    @keyframes core-breathe { 50% { opacity: .45; transform: translate(-50%,-50%) scale(1.18); } }
    @media (max-width: 700px) {
      .hero { min-height: min(88svh, 720px); align-items: flex-end; }
      .hero-atmosphere { inset: 0; opacity: .45; }
      .orbit { left: 72%; width: 85vw; }
      .orbit-two { width: 110vw; }
      .orbit-core { left: 72%; width: 44vw; }
      .art-index, .hero-edge { display: none; }
      .hero-bottomline { bottom: .85rem; font-size: .48rem; }
      .bg { background-position: 62% center; }
      .bg-fade {
        background:
          linear-gradient(0deg, #090a0c 0%, rgba(9,10,12,.92) 28%, rgba(9,10,12,.42) 72%, rgba(9,10,12,.2) 100%),
          linear-gradient(90deg, rgba(9,10,12,.35), transparent);
      }
      .grid-overlay { opacity: .1; }
      .hero-content { padding-block: 3.25rem 4.25rem; }
      .hero-cta { display: grid; grid-template-columns: 1fr; width: min(100%, 25rem); gap: .7rem; margin-inline: 0; }
      .hero-cta .btn { width: 100%; min-height: 3.25rem; justify-content: center; text-align: center; }
      .hero-character-stage { inset: 0; opacity: .34; mask-image: linear-gradient(180deg, black, transparent 78%); }
      .hero-character { inset: 0 0 27%; }
      .hero-character img { width: 45%; height: 70%; }
      .hero-character-primary img { width: 58%; height: 78%; }
      .character-name, .stage-caption { display: none; }
      .line-big { font-size: clamp(3.1rem, 15vw, 5.4rem); }
      .hero-sub { max-width: 38ch; }
      .hero-cta { gap: .6rem; }
      .hero-stats { gap: .85rem; }
      .stat strong { font-size: 1.15rem; }
      .stat span { font-size: .58rem; letter-spacing: .11em; }
      .stat-sep { height: 28px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .scroll-cue, .bg, .signal-dot, .orbit, .orbit-core, .line-big, .hero-character { animation: none !important; }
      .hero-character { opacity: .7; transform: none; }
      .hero-character-stage { animation: none !important; transform: none !important; }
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
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly cdr = inject(ChangeDetectorRef);
  private motionCleanup: (() => void) | null = null;

  protected readonly bg = this.asset.url('images/hero-bg.jpg');
  protected characterCount: number | null = null;
  protected heroCharacters: Superhero[] = [];

  constructor() {
    this.destroyRef.onDestroy(() => this.motionCleanup?.());
    // Data loads in the browser only (SSR renders the "Scanning…" state).
    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.characters.load();
        this.characters.heroes$
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (heroes) => {
              this.characterCount = heroes.length > 0 ? heroes.length : null;
              const featured = ['Batman', 'Spider-Man', 'Superman'];
              this.heroCharacters = featured
                .map((name) => heroes.find((hero) => hero.name === name && !!hero.image))
                .filter((hero): hero is Superhero => !!hero)
                .slice(0, 3);
              this.cdr.markForCheck();
              requestAnimationFrame(() => void this.initCinematicMotion());
            },
            error: () => undefined,
          });
      }
    });
  }

  /** GSAP runs only in the browser; context reverts every tween and trigger on destroy. */
  private async initCinematicMotion(): Promise<void> {
    if (this.motionCleanup || !this.heroCharacters.length) return;
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);
    gsap.registerPlugin(ScrollTrigger);
    const root: HTMLElement = this.host.nativeElement;
    const mm = gsap.matchMedia(root);
    mm.add(
      {
        reduceMotion: '(prefers-reduced-motion: reduce)',
        desktop: '(min-width: 761px)',
        mobile: '(max-width: 760px)',
      },
      (context) => {
        const { reduceMotion, desktop } = context.conditions as {
          reduceMotion: boolean;
          desktop: boolean;
          mobile: boolean;
        };
        if (reduceMotion) return;
        const figures = root.querySelectorAll<HTMLElement>('.hero-character');
        gsap.fromTo(
          figures,
          { autoAlpha: 0, yPercent: 12, scale: 0.9, filter: 'blur(8px)' },
          { autoAlpha: 1, yPercent: 0, scale: 1, filter: 'blur(0px)', duration: 1.35, stagger: 0.18, ease: 'power3.out', overwrite: true },
        );
        gsap.to('.hero-character-stage', {
          yPercent: desktop ? 22 : 9,
          scale: desktop ? 0.92 : 1.02,
          autoAlpha: desktop ? 0.62 : 0.34,
          ease: 'none',
          scrollTrigger: {
            trigger: root.querySelector('.hero'),
            start: 'top top',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
        gsap.fromTo(
          root.querySelectorAll('.hero-content > .kicker, .hero-overline, .hero-title, .hero-sub, .hero-cta, .hero-stats'),
          { y: 28, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.85, stagger: 0.09, ease: 'power3.out', delay: 0.12 },
        );
      },
    );
    this.motionCleanup = () => mm.revert();
  }
}
