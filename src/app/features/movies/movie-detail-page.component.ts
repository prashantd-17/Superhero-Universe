import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { MovieService } from '../../core/services/movie/movie-service';
import { SeoService } from '../../core/services/seo/seo.service';
import { Movie, MOVIE_COLLECTIONS, RELEASE_TYPE_LABELS } from '../../core/models/movie';
import { AdSlotComponent } from '../../shared/components/ad-slot/ad-slot.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { MoviePosterComponent } from '../../shared/components/movie-poster/movie-poster.component';
import { MovieCardComponent } from '../../shared/components/movie-card/movie-card.component';

@Component({
  selector: 'app-movie-detail-page',
  imports: [
    RouterLink,
    AdSlotComponent,
    BadgeComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    MoviePosterComponent,
    MovieCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let title = movie();
    @if (loading() && !title) {
      <div class="container pad"><p role="status">Opening the file…</p></div>
    } @else if (error() && !title) {
      <div class="container pad"><app-error-state (retry)="retry()" /></div>
    } @else if (!title) {
      <div class="container pad">
        <app-empty-state
          title="Title not found"
          message="This title is not in the archive. Check the link or browse the movie shelf."
          actionLabel="Back to the shelf"
          (action)="backToShelf()"
        />
      </div>
    } @else {
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a routerLink="/movies">Movies &amp; TV</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{{ title.title }} ({{ title.year }})</span>
        </nav>
        <header class="head">
          <figure class="artwork">
            <div class="poster"><app-movie-poster [movie]="title" [eager]="true" /></div>
            <figcaption>Release artwork · © respective rights holders</figcaption>
          </figure>
          <div class="info">
            <p class="kicker">{{ collections[title.collection] }}</p>
            <h1>{{ title.title }}</h1>
            <div class="badges">
              <app-badge variant="outline" [label]="releaseTypes[title.releaseType]" />
              <app-badge
                variant="outline"
                [label]="title.format === 'live-action' ? 'Live action' : 'Animation'"
              />
              <app-badge
                [variant]="
                  title.universe === 'marvel' ? 'marvel' : title.universe === 'dc' ? 'dc' : 'other'
                "
                [label]="
                  title.universe === 'marvel'
                    ? 'Marvel'
                    : title.universe === 'dc'
                      ? 'DC'
                      : 'Multiverse'
                "
              />
            </div>
            @if (title.tagline) {
              <p class="tagline">{{ title.tagline }}</p>
            }
            <p class="desc">{{ title.description }}</p>
            <dl class="meta">
              <div>
                <dt>{{ title.kind === 'series' ? 'First aired' : 'First release' }}</dt>
                <dd>{{ title.year }}</dd>
              </div>
              @if (title.director) {
                <div>
                  <dt>Directed by</dt>
                  <dd>{{ title.director }}</dd>
                </div>
              }
              @if (title.creator) {
                <div>
                  <dt>Created by</dt>
                  <dd>{{ title.creator }}</dd>
                </div>
              }
            </dl>
            @if (title.releaseNote) {
              <p class="release-note">{{ title.releaseNote }}</p>
            }
            @if (title.cast.length) {
              <section class="cast" aria-labelledby="cast-heading">
                <h2 id="cast-heading">
                  {{ title.format === 'animation' ? 'Principal voice cast' : 'Principal cast' }}
                </h2>
                <ul>
                  @for (actor of title.cast; track $index) {
                    <li>{{ actor }}</li>
                  }
                </ul>
              </section>
            }
            <div class="source-links">
              <a [href]="title.sourceUrl" target="_blank" rel="noopener noreferrer"
                >Film &amp; credits reference ↗</a
              >
              <a
                routerLink="/movies"
                [queryParams]="{ collection: title.collection, kind: 'all', format: 'all' }"
                >Browse this collection →</a
              >
            </div>
          </div>
        </header>
        <app-ad-slot placement="movie-top" />
        @if (related().length) {
          <section class="related-movies" aria-labelledby="related-heading">
            <h2 id="related-heading">More in this collection</h2>
            <div class="related-grid">
              @for (relatedMovie of related(); track relatedMovie.slug) {
                <app-movie-card [movie]="relatedMovie" />
              }
            </div>
          </section>
        }
        <div class="related-links">
          <a routerLink="/movies" class="btn btn-ghost">Explore all movies</a>
          <a routerLink="/lore" class="btn btn-ghost">Explore related lore</a>
        </div>
      </div>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; }

    .pad { padding-block: 3rem; }

    .crumbs {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      padding: 2rem 0 1.25rem;
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.65rem;
      line-height: 1.6;
      text-transform: uppercase;
    }

    .crumbs a { color: var(--text-1); text-decoration: none; }
    .crumbs a:hover { color: var(--accent); }

    .head {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      column-gap: clamp(1.25rem, 4vw, 3.5rem);
      row-gap: 1.5rem;
      align-items: start;
      padding-bottom: 2rem;
    }

    .artwork { grid-column: 1 / span 4; width: 100%; max-width: 400px; margin: 0; }

    .poster {
      position: relative;
      aspect-ratio: 2 / 3;
      overflow: hidden;
      border: 1px solid var(--text-0);
      background: var(--bg-2);
      box-shadow: 5px 5px 0 var(--accent);
    }

    .poster app-movie-poster { position: absolute; inset: 0; }

    figcaption {
      margin-top: 0.7rem;
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.58rem;
      line-height: 1.5;
    }

    .info { grid-column: 6 / -1; min-width: 0; }
    .info > .kicker { margin-bottom: 0.8rem; }

    h1 {
      margin: 0 0 1rem;
      font-family: var(--font-display);
      font-size: clamp(3rem, 6vw, 6rem);
      font-weight: 500;
      letter-spacing: -0.065em;
      line-height: 0.9;
      text-wrap: balance;
      overflow-wrap: anywhere;
    }

    .badges { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 1.25rem; }

    .tagline {
      margin: 0 0 0.7rem;
      color: var(--accent);
      font-family: var(--font-display);
      font-size: clamp(1.2rem, 2vw, 1.65rem);
      font-style: italic;
      line-height: 1.25;
    }

    .desc {
      max-width: 68ch;
      margin: 0 0 1.5rem;
      color: var(--text-1);
      font-size: 0.98rem;
      line-height: 1.75;
    }

    .meta {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      margin: 0 0 1.4rem;
      border-block: 1px solid var(--line);
    }

    .meta > div { min-width: 0; padding: 0.8rem 0.8rem 0.8rem 0; }
    .meta > div + div { padding-left: 0.8rem; border-left: 1px solid var(--line); }

    .meta dt {
      margin-bottom: 0.3rem;
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.59rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .meta dd { margin: 0; color: var(--text-0); font-size: 0.92rem; }

    .release-note {
      margin: 0 0 1.5rem;
      padding: 0.8rem 1rem;
      border-left: 3px solid var(--accent);
      background: var(--bg-1);
      color: var(--text-1);
      font-size: 0.82rem;
      line-height: 1.65;
    }

    h2 {
      margin: 0 0 0.75rem;
      font-family: var(--font-display);
      font-size: 1.55rem;
      font-weight: 500;
      letter-spacing: -0.035em;
    }

    .cast ul {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .cast li {
      padding: 0.38em 0.7em;
      border: 1px solid var(--panel-border);
      color: var(--text-1);
      font-size: 0.78rem;
    }

    .source-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.7rem 1.1rem;
      margin-top: 1.5rem;
    }

    .source-links a {
      color: var(--accent);
      font-family: var(--font-ui);
      font-size: 0.64rem;
      text-decoration: none;
      text-transform: uppercase;
    }

    .source-links a:hover { text-decoration: underline; }

    .related-movies {
      margin-top: 1.5rem;
      padding-top: 2rem;
      border-top: 1px solid var(--line);
    }

    .related-grid {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: var(--grid-gap);
    }

    .related-grid app-movie-card { grid-column: span 6; }

    .related-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.7rem;
      padding: 2rem 0 3rem;
    }

    @media (min-width: 700px) {
      .related-grid app-movie-card { grid-column: span 3; }
    }

    @media (max-width: 760px) {
      .artwork,
      .info { grid-column: 1 / -1; }
      .artwork { width: min(100%, 340px); margin-inline: auto; }
      .info { padding-top: 0.5rem; }
    }

    @media (max-width: 440px) {
      .related-grid app-movie-card { grid-column: 1 / -1; }
      .related-links .btn { width: 100%; }
    }

  `,
})
export class MovieDetailPageComponent {
  private readonly moviesService = inject(MovieService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly movies = toSignal(this.moviesService.movies$, { initialValue: [] });
  private readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')),
    { initialValue: '' },
  );
  protected readonly movie = computed(() =>
    this.movies().find((movie) => movie.slug === this.slug()),
  );
  protected readonly loading = toSignal(this.moviesService.loading$, { initialValue: false });
  protected readonly error = toSignal(this.moviesService.error$, { initialValue: null });
  protected readonly collections = MOVIE_COLLECTIONS;
  protected readonly releaseTypes = RELEASE_TYPE_LABELS;
  protected readonly related = computed(() =>
    this.movies()
      .filter(
        (movie) => movie.collection === this.movie()?.collection && movie.slug !== this.slug(),
      )
      .slice(0, 4),
  );

  constructor() {
    this.moviesService.load();
    // Reactive to route reuse AND poster refreshes; deep links also get complete SSR metadata.
    effect(() => this.applySeo(this.movie(), this.slug()));
    afterNextRender(() => this.moviesService.refreshPosters());
  }

  private applySeo(movie: Movie | undefined, slug: string): void {
    if (!movie) {
      this.seo.apply({
        title: 'Title not found — Movies & TV',
        description: 'Browse the Marvel and DC movie archive.',
        path: `/movies/${slug}`,
        jsonLd: [],
      });
      return;
    }
    this.seo.apply({
      title: `${movie.title} (${movie.year})`,
      description: movie.description,
      path: `/movies/${movie.slug}`,
      type: 'article',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': movie.kind === 'series' ? 'TVSeries' : 'Movie',
          name: movie.title,
          datePublished: String(movie.year),
          description: movie.description,
          image: movie.posterUrl,
          sameAs: movie.sourceUrl,
          actor: movie.cast.map((name) => ({ '@type': 'Person', name })),
          ...(movie.director
            ? {
                director: movie.director
                  .split(/, | & /)
                  .map((name) => ({ '@type': 'Person', name })),
              }
            : {}),
          ...(movie.creator ? { creator: { '@type': 'Person', name: movie.creator } } : {}),
        },
      ],
    });
  }
  protected backToShelf(): void {
    void this.router.navigate(['/movies']);
  }
  protected retry(): void {
    this.moviesService.retry();
  }
}
