import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Movie, MOVIE_COLLECTIONS, RELEASE_TYPE_LABELS } from '../../../core/models/movie';
import { TrackDirective } from '../../directives/track.directive';
import { BadgeComponent } from '../badge/badge.component';
import { MoviePosterComponent } from '../movie-poster/movie-poster.component';

@Component({
  selector: 'app-movie-card',
  imports: [RouterLink, TrackDirective, BadgeComponent, MoviePosterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (movie) {
      <a
        class="card"
        [class.u-marvel]="movie.universe === 'marvel'"
        [class.u-dc]="movie.universe === 'dc'"
        [routerLink]="['/movies', movie.slug]"
        appTrack="card_movie_open"
        [attr.aria-label]="movie.title + ' (' + movie.year + ') — view details'"
      >
        <div class="poster">
          <app-movie-poster [movie]="movie" [eager]="eager" />
        </div>
        <div class="body">
          <div class="meta">
            <app-badge
              [variant]="
                movie.universe === 'marvel' ? 'marvel' : movie.universe === 'dc' ? 'dc' : 'other'
              "
              [label]="
                movie.universe === 'marvel'
                  ? 'Marvel'
                  : movie.universe === 'dc'
                    ? 'DC'
                    : 'Multiverse'
              "
            />
            <span class="year">{{ movie.year }}</span>
          </div>
          <h3 class="title">{{ movie.title }}</h3>
          <p class="collection">{{ collections[movie.collection] }}</p>
          <p class="format">
            {{ releaseTypes[movie.releaseType] }}
            <span aria-hidden="true"> · </span>
            {{ movie.format === 'live-action' ? 'Live action' : 'Animated' }}
          </p>
        </div>
      </a>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .card {
      display: flex; flex-direction: column; height: 100%; overflow: hidden;
      border: 1px solid var(--panel-border); border-radius: 5px;
      background: #15171a; color: var(--text-0); text-decoration: none;
      transition: transform 240ms ease, border-color 240ms ease, background 240ms ease;
    }
    .card:hover, .card:focus-visible {
      transform: translateY(-4px); border-color: rgba(213,180,119,.58);
      background: #1a1c20; box-shadow: 0 16px 34px -24px rgba(0,0,0,.9);
    }
    .card:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
    .poster { position: relative; aspect-ratio: 2 / 3; overflow: hidden; background: #202329; }
    .poster app-movie-poster { position: absolute; inset: 0; transition: transform 500ms cubic-bezier(.2,.7,.2,1); }
    .card:hover .poster app-movie-poster { transform: scale(1.035); }
    .body { display: flex; flex: 1; flex-direction: column; padding: .9rem .95rem 1rem; }
    .meta { display: flex; align-items: center; justify-content: space-between; gap: .5rem; margin-bottom: .7rem; }
    .year { color: var(--text-2); font-size: .72rem; font-weight: 700; letter-spacing: .12em; }
    .title {
      margin: 0 0 .35rem; color: #f4f1eb; font-family: var(--font-display);
      font-size: 1rem; font-weight: 800; letter-spacing: -.025em; line-height: 1.3;
    }
    .collection { margin: 0; color: var(--text-1); font-size: .8rem; line-height: 1.45; }
    .format { margin: auto 0 0; padding-top: .7rem; color: var(--text-2); font-size: .68rem; letter-spacing: .06em; }
    @media (prefers-reduced-motion: reduce) { .card, .poster app-movie-poster { transition: none; } }
`,
})
export class MovieCardComponent {
  @Input() movie?: Movie;
  @Input() eager = false;
  protected readonly collections = MOVIE_COLLECTIONS;
  protected readonly releaseTypes = RELEASE_TYPE_LABELS;
}
