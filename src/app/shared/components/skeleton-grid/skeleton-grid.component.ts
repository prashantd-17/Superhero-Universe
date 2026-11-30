import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type SkeletonVariant = 'character' | 'movie' | 'product' | 'wide';

/** Shimmering placeholder grid — shown while data streams in. */
@Component({
  selector: 'app-skeleton-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid" [class.v-character]="variant === 'character'"
         [class.v-movie]="variant === 'movie'"
         [class.v-product]="variant === 'product'"
         [class.v-wide]="variant === 'wide'" aria-hidden="true">
      @for (i of indices; track i) {
        <div class="card">
          <div class="media"></div>
          @if (variant !== 'wide') {
            <div class="body">
              <div class="line w-70"></div>
              <div class="line w-45"></div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: var(--grid-gap);
    }

    .v-character .card,
    .v-movie .card,
    .v-product .card { grid-column: span 6; }

    .v-wide .card { grid-column: 1 / -1; }

    .card {
      min-width: 0;
      overflow: hidden;
      border: 1px solid var(--panel-border);
      border-radius: var(--radius);
      background: var(--panel);
    }

    .media {
      width: 100%;
      aspect-ratio: 3 / 4;
      background: var(--surface-2);
      animation: placeholder-pulse 1.3s ease-in-out infinite alternate;
    }

    .v-movie .media { aspect-ratio: 2 / 3; }
    .v-product .media,
    .v-wide .media { aspect-ratio: 4 / 3; }

    .body { display: grid; gap: 0.55rem; padding: 0.9rem; }

    .line {
      height: 0.8rem;
      background: var(--surface-2);
      animation: placeholder-pulse 1.3s ease-in-out infinite alternate;
    }

    .w-70 { width: 70%; }
    .w-45 { width: 45%; }

    @keyframes placeholder-pulse {
      from { opacity: 0.55; }
      to { opacity: 1; }
    }

    @media (min-width: 640px) {
      .v-character .card,
      .v-movie .card,
      .v-product .card { grid-column: span 4; }
    }

    @media (min-width: 1024px) {
      .v-character .card,
      .v-movie .card,
      .v-product .card { grid-column: span 3; }
    }

    @media (prefers-reduced-motion: reduce) {
      .media,
      .line { animation: none; }
    }

  `,
})
export class SkeletonGridComponent {
  @Input() count = 8;
  @Input() variant: SkeletonVariant = 'character';

  get indices(): readonly number[] {
    return Array.from({ length: this.count }, (_, i) => i);
  }
}
