import { AsyncPipe, NgClass } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { APP_CONFIG } from '../../core/config/app-config';
import { AssetService } from '../../core/services/asset/asset.service';
import { CharacterService } from '../../core/services/character/character-service';
import { FactService } from '../../core/services/fact/fact-service';
import { ProductService } from '../../core/services/product/product-service';
import { SeoService } from '../../core/services/seo/seo.service';
import { Superhero } from '../../core/models/superhero';
import { Product } from '../../core/models/product';
import { SuperheroFact } from '../../core/models/fact';
import { TrackDirective } from '../../shared/directives/track.directive';
import { AdSlotComponent } from '../../shared/components/ad-slot/ad-slot.component';
import { SectionHeaderComponent } from '../../shared/components/section-header/section-header.component';
import { SkeletonGridComponent } from '../../shared/components/skeleton-grid/skeleton-grid.component';
import { CharacterCardComponent } from '../../shared/components/character-card/character-card.component';
import { FactCardComponent } from '../../shared/components/fact-card/fact-card.component';
import { InstagramCtaComponent } from '../../shared/components/instagram-cta/instagram-cta.component';
import { HeroSectionComponent } from './components/hero-section/hero-section.component';
import { ExploreGridComponent } from './components/explore-grid/explore-grid.component';
import { UniverseShowdownComponent } from './components/universe-showdown/universe-showdown.component';
import { TimelinePreviewComponent } from './components/timeline-preview/timeline-preview.component';
import { HOME_CONTENT } from './home-content';

/**
 * The homepage — the brand's visual showcase.
 * Every section composes shared components; data flows through services.
 */
@Component({
  selector: 'app-home-page',
  imports: [
    AsyncPipe,
    NgClass,
    RouterLink,
    TrackDirective,
    AdSlotComponent,
    SectionHeaderComponent,
    SkeletonGridComponent,
    CharacterCardComponent,
    FactCardComponent,
    InstagramCtaComponent,
    HeroSectionComponent,
    ExploreGridComponent,
    UniverseShowdownComponent,
    TimelinePreviewComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-hero-section />
    <app-ad-slot placement="home-top" />

    <div class="container">
      <!-- Explore the universe -->
      <section class="section" id="explore" aria-labelledby="explore-title">
        <app-section-header
          kicker="Wayfinder"
          title="Explore the universe"
          subtitle="One archive for every corner of superhero fiction — characters, cinema, comics and the community behind them."
        />
        <app-explore-grid />
      </section>

      <!-- Trending characters -->
      <section class="section" aria-labelledby="trending-title">
        <div class="head-row">
          <app-section-header kicker="Most wanted" title="Trending characters" />
          <a class="more-link" routerLink="/characters">View all &#8594;</a>
        </div>
        @let heroes = (heroes$ | async);
        @let loading = (loading$ | async) ?? false;
        @let error = (error$ | async);
        @if (loading && !heroes?.length) {
          <app-skeleton-grid [count]="4" variant="character" />
        } @else if (error && !heroes?.length) {
          <p class="soft-error">
            The character archive is unreachable right now — trending files will appear
            when the link is restored.
          </p>
        } @else {
          <div class="trend-row">
            @for (hero of trendingFor(heroes); track hero.slug) {
              <app-character-card [hero]="hero" />
            }
          </div>
        }
      </section>

      <app-ad-slot placement="home-middle" />

      <!-- Marvel vs DC -->
      <section class="section" aria-labelledby="showdown-title">
        <app-section-header
          kicker="The rivalry"
          title="Marvel vs DC"
          subtitle="Two universes, one fandom. Pick your side — or stay loyal to both."
        />
        <app-universe-showdown />
      </section>

      <!-- Latest content + fact -->
      <section class="section" aria-labelledby="content-title">
        <div class="duo">
          <div class="duo-main">
            <app-section-header
              kicker="From the archive"
              title="Latest superhero content"
              subtitle="Guides, files and timelines — updated as the fandom evolves."
            />
            <div class="content-grid">
              @for (tile of content; track tile.id) {
                <a
                  class="content-tile"
                  [ngClass]="'accent-' + tile.accent"
                  [routerLink]="tile.link"
                  appTrack="home_content_open"
                >
                  <span class="tag">{{ tile.tag }}</span>
                  <span class="title">{{ tile.title }}</span>
                  <span class="blurb">{{ tile.blurb }}</span>
                </a>
              }
            </div>
          </div>
          <aside class="duo-side">
            <app-fact-card [fact]="fact" (shuffle)="shuffleFact()" />
          </aside>
        </div>
      </section>

      <!-- Timeline preview -->
      <section class="section" aria-labelledby="timeline-title">
        <div class="head-row">
          <app-section-header
            kicker="Through the ages"
            title="The superhero timeline"
            subtitle="From the first Iron Man to the newest multiverse — cinema, year by year."
          />
        </div>
        <app-timeline-preview />
      </section>

      <!-- Battle arena teaser -->
      <section class="section" aria-labelledby="battle-title">
        <app-section-header
          kicker="Settle it"
          title="Battle arena"
          subtitle="Two characters. Six stats. One verdict. Pit anyone from the archive against each other."
        />
        <a class="battle-teaser" routerLink="/battle-arena" appTrack="home_battle_open">
          <span class="teaser-side teaser-a">
            <span class="teaser-name">Batman</span>
            <span class="teaser-sub">The world’s greatest detective</span>
          </span>
          <span class="teaser-vs" aria-hidden="true">VS</span>
          <span class="teaser-side teaser-b">
            <span class="teaser-name">Captain America</span>
            <span class="teaser-sub">The first Avenger</span>
          </span>
          <span class="teaser-cta">Enter the arena &#8594;</span>
        </a>
      </section>

      <!-- Featured products -->
      <!-- <section class="section" aria-labelledby="shop-title">
        <div class="head-row">
          <app-section-header
            kicker="Fan shop"
            title="Featured drops"
            subtitle="Hand-picked figures, comics and merch for serious fans. Affiliate links — your support keeps the universe alive."
          />
          <a class="more-link" routerLink="/products">Visit the shop &#8594;</a>
        </div>
        @let products = (products$ | async);
        @if (products?.length) {
          <div class="product-row">
            @for (product of featuredFor(products); track product.id) {
              <app-product-card [product]="product" />
            }
          </div>
        } @else {
          <p class="soft-note">The shop is being stocked — new drops incoming.</p>
        }
      </section> -->

      <!-- Instagram -->
      <section class="section" aria-labelledby="ig-title">
        <app-section-header
          kicker="The community"
          title="Follow the universe"
          subtitle="Everything here started on Instagram — and the daily content still lives there."
        />
        <app-instagram-cta />
      </section>
    </div>

    <!-- Final CTA banner -->
    <section class="final-cta" [style.background-image]="'url(' + nebula + ')'">
      <div class="container final-cta-inner">
        <p class="kicker">The signal continues</p>
        <h2 class="final-title">The universe is bigger on Instagram</h2>
        <p class="final-sub">
          Daily character spotlights, movie breakdowns, comic lore and facts —
          join {{ config.brand.followersLabel }} fans following {{ config.brand.instagramHandle }}.
        </p>
        <a
          class="btn btn-primary btn-lg"
          [href]="config.brand.instagramUrl"
          target="_blank"
          rel="noopener noreferrer"
          appTrack="home_final_follow"
        >
          Follow {{ config.brand.instagramHandle }}
        </a>
      </div>
    </section>
  `,
  styles: `
    .section {
      padding-block: var(--section-pad-y);
    }

    .head-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
    }

    .more-link {
      flex-shrink: 0;
      margin-bottom: 2rem;
      color: var(--accent);
      font-family: var(--font-ui);
      font-weight: 700;
      font-size: 0.8rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      text-decoration: none;
    }

    .more-link:hover {
      text-decoration: underline;
    }

    .trend-row {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: var(--grid-gap);
    }

    .trend-row app-character-card { grid-column: span 6; }

    @media (min-width: 700px) {
      .trend-row app-character-card { grid-column: span 3; }
    }

    .soft-error,
    .soft-note {
      color: var(--text-1);
      background: var(--panel);
      border: 1px solid var(--panel-border);
      border-left: 3px solid var(--accent);
      border-radius: var(--radius);
      padding: 1.4rem 1.2rem;
      line-height: 1.6;
    }

    .duo {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: var(--grid-gap);
      align-items: start;
    }

    .duo-main,
    .duo-side { grid-column: 1 / -1; }

    @media (min-width: 980px) {
      .duo-main { grid-column: 1 / span 7; }
      .duo-side { grid-column: 9 / -1; }
    }

    .duo-side {
      position: sticky;
      top: 84px;
    }

    .content-grid {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: var(--grid-gap);
    }

    .content-grid .content-tile { grid-column: span 6; }

    @media (max-width: 520px) {
      .content-grid .content-tile { grid-column: 1 / -1; }
    }

    .content-tile {
      --tile-accent: var(--accent);
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      min-height: 170px;
      padding: 1.2rem 1.25rem 1.3rem;
      border: 1px solid var(--panel-border);
      border-top: 3px solid var(--tile-accent);
      border-radius: var(--radius);
      background: var(--panel);
      text-decoration: none;
      color: var(--text-0);
      transition: border-color 160ms ease, box-shadow 160ms ease;
    }

    .content-tile.accent-marvel { --tile-accent: var(--marvel); }
    .content-tile.accent-dc { --tile-accent: var(--dc); }
    .content-tile.accent-cosmic { --tile-accent: var(--cosmic); }
    .content-tile.accent-accent { --tile-accent: var(--accent); }

    .content-tile:hover {
      border-color: var(--tile-accent);
      box-shadow: 4px 4px 0 var(--ink);
    }

    .content-tile .tag {
      font-family: var(--font-ui);
      font-weight: 500;
      font-size: 0.58rem;
      letter-spacing: 0.035em;
      text-transform: uppercase;
      color: var(--tile-accent);
    }

    .content-tile .title {
      font-family: var(--font-display);
      font-weight: 600;
      font-size: 1.32rem;
      letter-spacing: -0.025em;
      line-height: 1.15;
    }

    .content-tile .blurb {
      color: var(--text-1);
      font-size: 0.84rem;
      line-height: 1.5;
    }

    .battle-teaser {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: clamp(1rem, 3vw, 2.5rem);
      padding: clamp(1.5rem, 4vw, 3.25rem);
      border: 1px solid var(--text-0);
      border-radius: var(--radius);
      background: var(--bg-2);
      text-decoration: none;
      color: var(--text-0);
      transition: border-color 160ms ease, box-shadow 160ms ease;
    }

    .battle-teaser:hover {
      border-color: var(--accent);
      box-shadow: 5px 5px 0 var(--accent);
    }

    .teaser-side {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.35rem;
      text-align: left;
    }

    .teaser-b { align-items: flex-end; text-align: right; }

    .teaser-name {
      font-family: var(--font-display);
      font-weight: 600;
      font-size: clamp(1.5rem, 3vw, 3rem);
      letter-spacing: -0.035em;
      line-height: 1;
    }

    .teaser-a .teaser-name { color: var(--marvel); }
    .teaser-b .teaser-name { color: var(--dc); }

    .teaser-sub {
      color: var(--text-1);
      font-family: var(--font-ui);
      font-size: 0.62rem;
      letter-spacing: 0.025em;
    }

    .teaser-vs {
      width: 54px;
      height: 54px;
      display: grid;
      place-items: center;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: var(--accent);
      color: #fffdf8;
      font-family: var(--font-ui);
      font-size: 0.75rem;
      font-weight: 500;
      letter-spacing: 0.04em;
    }

    .teaser-cta {
      grid-column: 1 / -1;
      justify-self: center;
      color: var(--accent);
      font-family: var(--font-ui);
      font-weight: 500;
      font-size: 0.66rem;
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }

    .product-row {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: var(--grid-gap);
    }

    .product-row app-product-card { grid-column: span 6; }

    @media (min-width: 760px) {
      .product-row app-product-card { grid-column: span 3; }
    }

    @media (max-width: 520px) {
      .battle-teaser { grid-template-columns: 1fr; justify-items: center; }
      .teaser-side,
      .teaser-b { align-items: center; text-align: center; }
      .teaser-vs { width: 48px; height: 48px; }
      .product-row app-product-card { grid-column: 1 / -1; }
    }

    .final-cta {
      position: relative;
      margin-top: var(--section-pad-y);
      background-size: cover;
      background-position: center;
      border-top: 1px solid var(--panel-border);
    }

    .final-cta::before {
      content: '';
      position: absolute;
      inset: 0;
      background: rgba(23, 24, 22, 0.74);
    }

    .final-cta-inner {
      --text-0: #fffdf8;
      --text-1: #e0d9cd;
      --text-2: #b6afa2;
      position: relative;
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      column-gap: var(--grid-gap);
      row-gap: 1rem;
      align-items: end;
      padding-block: clamp(3rem, 7vw, 6rem);
    }

    .final-cta-inner .kicker { grid-column: 1 / -1; }
    .final-cta-inner .btn { grid-column: 1 / -1; justify-self: start; }

    .final-title {
      grid-column: 1 / span 7;
      color: var(--text-0);
      font-family: var(--font-display);
      font-weight: 500;
      font-size: clamp(2.7rem, 5.5vw, 5.4rem);
      letter-spacing: -0.055em;
      line-height: 0.95;
      margin: 0;
      max-width: 12ch;
    }

    .final-sub {
      grid-column: 9 / -1;
      color: var(--text-1);
      margin: 0 0 0.3rem;
      max-width: 38ch;
      line-height: 1.6;
    }

    @media (max-width: 760px) {
      .final-title,
      .final-sub { grid-column: 1 / -1; }
      .final-title { font-size: clamp(2.7rem, 12vw, 4.2rem); }
    }
  `,
})
export class HomePageComponent {
  protected readonly config = inject(APP_CONFIG);
  private readonly characters = inject(CharacterService);
  private readonly products = inject(ProductService);
  private readonly facts = inject(FactService);
  private readonly seo = inject(SeoService);
  private readonly asset = inject(AssetService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly heroes$ = this.characters.heroes$;
  protected readonly loading$ = this.characters.loading$;
  protected readonly error$ = this.characters.error$;
  protected readonly products$ = this.products.products$;
  protected readonly content = HOME_CONTENT;
  protected readonly nebula = this.asset.url('images/cosmic-nebula.jpg');

  protected fact: SuperheroFact = this.facts.factOfDay();

  constructor() {
    this.seo.apply({
      title: 'The official digital home of the superhero fandom',
      description:
        'Explore 560+ Marvel & DC character files, movies and TV, comics lore, the battle arena and the fan shop — from @thesuperhero_universe.',
      path: '/',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'The Superhero Universe',
          description:
            'The digital home of @thesuperhero_universe — Marvel & DC character database, movies, comics lore and fan shop.',
        },
      ],
    });

    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.characters.load();
        this.products.load();
      }
    });
  }

  protected trendingFor(heroes: Superhero[] | null | undefined): Superhero[] {
    return heroes && heroes.length > 0 ? this.characters.trending(heroes) : [];
  }

  protected featuredFor(products: readonly Product[] | null | undefined): Product[] {
    return products ? products.filter((p) => p.featured).slice(0, 4) : [];
  }

  protected shuffleFact(): void {
    this.fact = this.facts.shuffle(this.fact);
  }
}
