import {
  afterNextRender,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { CharacterService } from '../../../core/services/character/character-service';
import { Superhero } from '../../../core/models/superhero';
import { CinematicHeroSceneComponent } from '../cinematic-hero-scene/cinematic-hero-scene.component';

/**
 * Route-aware, decorative character artwork shared by archive pages.
 * It uses portraits already present in the character dataset; no extra image
 * API, tracking script, or remote animation service is required.
 */
@Component({
  selector: 'app-page-character-stage',
  imports: [CinematicHeroSceneComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (featured.length) {
      <aside class="character-atmosphere" [class.has-3d-scene]="useSpiderManScene" aria-hidden="true">
        @if (useSpiderManScene) {
          <app-cinematic-hero-scene [modelUrl]="spiderManModelUrl" sceneTheme="gotham" />
        } @else {
          <div class="atmosphere-glow"></div>
          @for (hero of featured; track hero.slug; let i = $index) {
            <figure class="ambient-figure" [class.ambient-primary]="i === 0" [class.ambient-secondary]="i === 1">
              <img [src]="hero.image" alt="" decoding="async" loading="eager" />
            </figure>
          }
          <span class="atmosphere-label">{{ label }}</span>
        }
      </aside>
    }
  `,
  styles: `
    :host { display: contents; }
    .character-atmosphere {
      position: fixed;
      z-index: 0;
      top: 5.2rem;
      right: 0;
      width: min(48vw, 700px);
      height: calc(100svh - 5.2rem);
      overflow: hidden;
      pointer-events: none;
      isolation: isolate;
      opacity: .22;
      mask-image: linear-gradient(90deg, transparent 0%, black 28%, black 82%, transparent 100%), linear-gradient(0deg, transparent 0%, black 16%, black 82%, transparent 100%);
      mask-composite: intersect;
      -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 28%, black 82%, transparent 100%);
    }
    .character-atmosphere.has-3d-scene { opacity: .82; width: min(58vw, 820px); }
    .atmosphere-glow {
      position: absolute;
      inset: 18% 8% 10% 22%;
      border-radius: 50%;
      background: radial-gradient(ellipse, rgba(215,184,121,.18), rgba(70,90,130,.07) 42%, transparent 72%);
      filter: blur(26px);
    }
    .ambient-figure {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      margin: 0;
      will-change: transform;
    }
    .ambient-figure img {
      display: block;
      width: 82%;
      height: 94%;
      object-fit: contain;
      object-position: center bottom;
      filter: drop-shadow(0 24px 42px rgba(0,0,0,.6));
    }
    .ambient-primary { z-index: 2; }
    .ambient-primary img { width: 88%; }
    .ambient-secondary { z-index: 1; opacity: .5; transform: translateX(-30%); }
    .ambient-secondary img { width: 68%; height: 78%; }
    .atmosphere-label {
      position: absolute;
      right: 1.4rem;
      bottom: 2rem;
      color: rgba(244,240,231,.34);
      font-size: .55rem;
      font-weight: 800;
      letter-spacing: .24em;
      writing-mode: vertical-rl;
      text-transform: uppercase;
    }
    @media (max-width: 760px) {
      .character-atmosphere {
        top: 4.5rem;
        width: 76vw;
        height: 54svh;
        opacity: .105;
        mask-image: linear-gradient(90deg, transparent, black 30%, transparent 100%);
        -webkit-mask-image: linear-gradient(90deg, transparent, black 30%, transparent 100%);
      }
      .character-atmosphere.has-3d-scene { width: 100vw; height: 58svh; opacity: .62; right: -12vw; }
      .ambient-figure img { width: 100%; }
      .ambient-secondary { display: none; }
      .atmosphere-label { display: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      .ambient-figure { will-change: auto; }
    }
  `,
})
export class PageCharacterStageComponent {
  private readonly characters = inject(CharacterService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host = inject(ElementRef<HTMLElement>);

  protected featured: Superhero[] = [];
  protected label = 'THE MULTIVERSE';
  protected useSpiderManScene = false;
  protected readonly spiderManModelUrl = 'https://cdn.jsdelivr.net/gh/prashantd-17/Superhero-Universe@main/rigged_spider-man_3d_model__free_download.glb';
  private heroes: Superhero[] = [];
  private motionCleanup: (() => void) | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.motionCleanup?.());
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.characters.load();
      this.characters.heroes$
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((heroes) => {
          this.heroes = heroes;
          this.selectForRoute();
        });
      this.router.events
        .pipe(
          filter((event): event is NavigationEnd => event instanceof NavigationEnd),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe(() => this.selectForRoute());
    });
  }

  private selectForRoute(): void {
    const parts = this.router.url.split('?')[0].split('/').filter(Boolean);
    const section = parts[0] ?? 'home';
    this.useSpiderManScene = section === 'characters';
    const primary = new Map<string, string>([
      ['characters', 'Batman'],
      ['battle-arena', 'Batman'],
      ['movies', 'Iron Man'],
      ['lore', 'Doctor Strange'],
      ['products', 'Black Panther'],
      ['instagram', 'Spider-Man'],
      ['contact', 'Batman'],
    ]);
    const secondary = new Map<string, string>([
      ['characters', 'Spider-Man'],
      ['battle-arena', 'Captain America'],
      ['movies', 'Captain America'],
      ['lore', 'Thor'],
      ['products', 'Iron Man'],
      ['instagram', 'Wolverine'],
      ['contact', 'Superman'],
    ]);

    // The homepage has its own dedicated hero composition. Every archive route,
    // including the arena, gets its own atmospheric character pairing.
    if (!section || section === 'home') {
      this.motionCleanup?.();
      this.motionCleanup = null;
      this.featured = [];
      this.cdr.markForCheck();
      return;
    }

    let firstName = primary.get(section) ?? 'Batman';
    if (section === 'characters' && parts[1]) {
      firstName = this.heroes.find((hero) => hero.slug === parts[1])?.name ?? firstName;
    }
    const secondName = secondary.get(section) ?? 'Superman';
    const first = this.heroes.find((hero) => hero.name === firstName && !!hero.image);
    const second = this.heroes.find((hero) => hero.name === secondName && !!hero.image && hero.slug !== first?.slug);
    this.featured = [first, second].filter((hero): hero is Superhero => !!hero);
    this.label = section.replace('-', ' ').toUpperCase() + ' / CHARACTER FILES';
    this.cdr.markForCheck();
    this.motionCleanup?.();
    this.motionCleanup = null;
    requestAnimationFrame(() => void this.initMotion());
  }

  private async initMotion(): Promise<void> {
    if (this.motionCleanup || !this.featured.length) return;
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
        gsap.fromTo(
          '.ambient-primary',
          { autoAlpha: 0, x: 72, y: 24, scale: .92 },
          { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 1.1, ease: 'power3.out' },
        );
        gsap.fromTo(
          '.ambient-secondary',
          { autoAlpha: 0, x: -36, y: 34, scale: .88 },
          { autoAlpha: .5, x: 0, y: 0, scale: 1, duration: 1.25, delay: .12, ease: 'power3.out' },
        );
        gsap.to('.ambient-primary', {
          y: desktop ? -46 : -16,
          rotation: desktop ? 1.5 : 0,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.5,
          },
        });
        gsap.to('.ambient-secondary', {
          y: desktop ? 54 : 18,
          rotation: desktop ? -2 : 0,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 2,
          },
        });
      },
    );
    this.motionCleanup = () => mm.revert();
  }
}
