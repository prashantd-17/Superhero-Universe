import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { CharacterService } from '../../core/services/character/character-service';
import { MovieService } from '../../core/services/movie/movie-service';
import { SeoService } from '../../core/services/seo/seo.service';
import { CharacterCardComponent } from '../../shared/components/character-card/character-card.component';
import { MovieCardComponent } from '../../shared/components/movie-card/movie-card.component';

/** Real, linked publisher guides rather than keyword-only doorway pages. */
@Component({
  selector: 'app-universe-page',
  imports: [RouterLink, CharacterCardComponent, MovieCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container universe-page">
      <nav class="universe-nav" aria-label="Universe guides">
        <a
          routerLink="/universes/marvel"
          [attr.aria-current]="universe === 'marvel' ? 'page' : null"
          >Marvel</a
        >
        <a routerLink="/universes/dc" [attr.aria-current]="universe === 'dc' ? 'page' : null">DC</a>
      </nav>
      <header class="universe-head">
        <p class="kicker">The Superhero Universe · fan guide</p>
        <h1>{{ name }} characters, movies &amp; TV</h1>
        @if (universe === 'marvel') {
          <p class="intro">
            Meet the heroes behind the masks, from Spider-Man and the X-Men to the Avengers. Explore
            Marvel’s comic-book characters, the Marvel Cinematic Universe, older film adaptations,
            live-action shows and animated series in one searchable archive.
          </p>
        } @else {
          <p class="intro">
            Explore the world of Batman, Superman, Wonder Woman and the Justice League. Discover
            DC’s comic-book characters alongside the DCU, DCEU, classic films, standalone stories,
            live-action television and animated adventures.
          </p>
        }
        <p class="counts">
          {{ comicHeroes().length }} character files · {{ films().length }} films ·
          {{ shows().length }} series
        </p>
      </header>
      <section aria-labelledby="heroes-heading">
        <div class="section-heading">
          <h2 id="heroes-heading">Meet the characters</h2>
          <a routerLink="/characters" [queryParams]="{ universe }">All {{ name }} characters →</a>
        </div>
        <div class="grid character-grid">
          @for (hero of featuredHeroes(); track hero.slug) {
            <app-character-card [hero]="hero" />
          }
        </div>
      </section>
      <section aria-labelledby="films-heading">
        <div class="section-heading">
          <h2 id="films-heading">{{ name }} on the big screen</h2>
          <a routerLink="/movies" [queryParams]="{ universe, kind: 'film' }">Browse the films →</a>
        </div>
        <div class="grid">
          @for (film of films().slice(0, 4); track film.slug) {
            <app-movie-card [movie]="film" />
          }
        </div>
      </section>
      <section aria-labelledby="series-heading">
        <div class="section-heading">
          <h2 id="series-heading">Live-action &amp; animated series</h2>
          <a routerLink="/series" [queryParams]="{ universe }">Browse all {{ name }} series →</a>
        </div>
        <div class="grid">
          @for (show of shows().slice(0, 4); track show.slug) {
            <app-movie-card [movie]="show" />
          }
        </div>
      </section>
      <section class="guide-note" aria-labelledby="continuity-heading">
        <h2 id="continuity-heading">One publisher, many different worlds</h2>
        @if (universe === 'marvel') {
          <p>
            Not every Marvel adaptation belongs to the MCU. The archive keeps the X-Men films,
            earlier Spider-Man adaptations, standalone movies and television easy to distinguish.
            Stories published through imprints such as Icon and Malibu have their own collection.
          </p>
        } @else {
          <p>
            The DCU, DCEU, Arrowverse, classic Superman and Batman films, and standalone adaptations
            do not all share one continuity. Use the collections and each title’s notes to tell them
            apart. Vertigo, WildStorm and other imprint adaptations are identified separately.
          </p>
        }
        <p>
          Each title links to a reference for its credits. Release years include first premieres;
          later wide-release dates and broadcast repackagings are explained where relevant.
        </p>
        <a routerLink="/lore">Explore comic stories and lore →</a>
      </section>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }

    .universe-page { padding-block: 1.2rem 4rem; }

    .universe-nav {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--line);
    }

    .universe-nav a {
      display: inline-flex;
      min-height: 38px;
      align-items: center;
      padding: 0.5rem 0.9rem;
      border: 1px solid var(--panel-border);
      color: var(--text-1);
      font-family: var(--font-ui);
      font-size: 0.66rem;
      text-decoration: none;
      text-transform: uppercase;
      transition: color 160ms ease, background-color 160ms ease, border-color 160ms ease;
    }

    .universe-nav a:hover { border-color: var(--text-0); color: var(--text-0); }

    .universe-nav a[aria-current] {
      border-color: var(--ink);
      background: var(--ink);
      color: var(--paper-soft);
    }

    .universe-head {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      column-gap: var(--grid-gap);
      row-gap: 0.7rem;
      align-items: end;
      padding-block: clamp(2.5rem, 5vw, 4.5rem);
      border-bottom: 1px solid var(--line);
    }

    .universe-head .kicker { grid-column: 1 / -1; margin-bottom: 0.4rem; }

    h1 {
      grid-column: 1 / span 7;
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(3.3rem, 8vw, 7rem);
      font-weight: 500;
      letter-spacing: -0.065em;
      line-height: 0.9;
      text-wrap: balance;
    }

    .intro {
      grid-column: 8 / -1;
      align-self: end;
      max-width: 42ch;
      color: var(--text-1);
      font-size: clamp(0.98rem, 1.3vw, 1.12rem);
      line-height: 1.65;
    }

    .counts {
      grid-column: 8 / -1;
      color: var(--accent);
      font-family: var(--font-ui);
      font-size: 0.65rem;
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }

    .universe-page > section {
      padding-block: clamp(2.3rem, 5vw, 4rem);
      border-bottom: 1px solid var(--line);
    }

    .section-heading {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: end;
      gap: 0.8rem;
      margin-bottom: 1.3rem;
    }

    h2 {
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(1.7rem, 3vw, 2.6rem);
      font-weight: 500;
      letter-spacing: -0.045em;
      line-height: 1;
    }

    .section-heading a,
    .guide-note a {
      color: var(--accent);
      font-family: var(--font-ui);
      font-size: 0.65rem;
      text-decoration: none;
      text-transform: uppercase;
    }

    .section-heading a:hover,
    .guide-note a:hover { text-decoration: underline; }

    .grid {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: var(--grid-gap);
    }

    .character-grid app-character-card,
    .grid app-movie-card { grid-column: span 6; }

    .guide-note {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      column-gap: var(--grid-gap);
      row-gap: 0.75rem;
      padding: clamp(1.25rem, 3vw, 2.2rem);
      border: 1px solid var(--panel-border);
      border-left: 4px solid var(--accent);
      background: var(--bg-1);
    }

    .guide-note h2 { grid-column: 1 / span 4; font-size: clamp(1.5rem, 2.7vw, 2.2rem); }

    .guide-note p,
    .guide-note a { grid-column: 6 / -1; }

    .guide-note p {
      max-width: 76ch;
      color: var(--text-1);
      font-size: 0.88rem;
      line-height: 1.7;
    }

    .guide-note a { margin-top: 0.35rem; }

    @media (min-width: 700px) {
      .character-grid app-character-card,
      .grid app-movie-card { grid-column: span 4; }
    }

    @media (min-width: 1100px) {
      .character-grid app-character-card,
      .grid app-movie-card { grid-column: span 3; }
    }

    @media (max-width: 760px) {
      .universe-head h1,
      .universe-head .intro,
      .universe-head .counts { grid-column: 1 / -1; }
      .universe-head .intro { margin-top: 0.5rem; }
      .guide-note h2,
      .guide-note p,
      .guide-note a { grid-column: 1 / -1; }
      .guide-note h2 { margin-bottom: 0.25rem; }
    }

    @media (max-width: 520px) {
      .character-grid app-character-card,
      .grid app-movie-card { grid-column: 1 / -1; }
      .section-heading { align-items: flex-start; }
    }

  `,
})
export class UniversePageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly characters = inject(CharacterService);
  private readonly movies = inject(MovieService);
  private readonly seo = inject(SeoService);
  protected readonly universe: 'marvel' | 'dc' = this.route.snapshot.data['universe'];
  protected readonly name = this.universe === 'marvel' ? 'Marvel' : 'DC';
  private readonly heroes = toSignal(this.characters.heroes$, { initialValue: [] });
  private readonly titles = toSignal(this.movies.movies$, { initialValue: [] });
  protected readonly comicHeroes = computed(() =>
    this.heroes().filter((hero) => hero.universe === this.universe && !hero.liveAction),
  );
  protected readonly featuredHeroes = computed(() => {
    const names =
      this.universe === 'marvel'
        ? [
            'Spider-Man',
            'Iron Man',
            'Captain America',
            'Thor',
            'Hulk',
            'Black Panther',
            'Wolverine',
            'Captain Marvel',
          ]
        : [
            'Batman',
            'Superman',
            'Wonder Woman',
            'Flash',
            'Hal Jordan',
            'Aquaman',
            'Nightwing',
            'Harley Quinn',
          ];
    return this.comicHeroes()
      .filter((hero) => names.includes(hero.name))
      .slice(0, 8);
  });
  protected readonly films = computed(() =>
    this.titles()
      .filter((movie) => movie.universe === this.universe && movie.kind === 'film')
      .sort((a, b) => b.year - a.year),
  );
  protected readonly shows = computed(() =>
    this.titles()
      .filter((movie) => movie.universe === this.universe && movie.kind === 'series')
      .sort((a, b) => b.year - a.year),
  );

  constructor() {
    this.characters.load();
    this.movies.load();
    effect(() =>
      this.seo.apply({
        title: `${this.name} Characters, Movies & TV Guide`,
        description: `Explore ${this.name} superheroes, movies, live-action TV and animated series with character profiles, cast, creators and comic-book lore from The Superhero Universe.`,
        path: `/universes/${this.universe}`,
        jsonLd: [
          {
            '@type': 'CollectionPage',
            name: `${this.name} fan guide`,
            about: {
              '@type': 'Thing',
              name: this.universe === 'marvel' ? 'Marvel Comics' : 'DC Comics',
            },
            hasPart: [...this.films().slice(0, 4), ...this.shows().slice(0, 4)].map((title) => ({
              '@type': title.kind === 'series' ? 'TVSeries' : 'Movie',
              name: title.title,
              url: this.seo.absoluteUrl(`/movies/${title.slug}`),
            })),
          },
        ],
      }),
    );
  }
}
