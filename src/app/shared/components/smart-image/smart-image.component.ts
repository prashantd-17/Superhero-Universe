import {
  afterEveryRender,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild,
  inject,
} from '@angular/core';
import { InitialsPipe } from '../../pipes/initials.pipe';

export type ImageTone = 'accent' | 'marvel' | 'dc' | 'cosmic' | 'neutral';

/** Layout-safe image with a distinct fallback URL, cached-image recovery and input resets. */
@Component({
  selector: 'app-smart-image',
  imports: [InitialsPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': "'tone-' + tone",
  },
  template: `
    @if (currentSrc && !failed) {
      @if (!loaded) {
        <div class="shimmer" aria-hidden="true"></div>
      }
      @for (source of [{ url: currentSrc }]; track source.url) {
        <img
          #image
          class="img"
          [class.loaded]="loaded"
          [src]="source.url"
          [alt]="alt"
          [attr.loading]="loading"
          [style.object-fit]="fit"
          [style.object-position]="fit === 'contain' ? 'center' : 'top center'"
          decoding="async"
          referrerpolicy="no-referrer"
          draggable="false"
          (load)="onLoad($event)"
          (error)="onError($event)"
        />
      }
    } @else {
      <div class="placeholder" role="img" [attr.aria-label]="alt + ' — image unavailable'">
        <span class="initials" aria-hidden="true">{{ alt | initials }}</span>
        @if (unavailableLabel) {
          <span class="fallback-label" aria-hidden="true">{{ unavailableLabel }}</span>
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--surface-2);
    }

    :host(.tone-marvel) { background: #f1e1dd; }
    :host(.tone-dc) { background: #e4eaf0; }
    :host(.tone-cosmic) { background: #ebe6f0; }
    :host(.tone-neutral) { background: var(--bg-2); }

    .img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 1;
    }

    .placeholder {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.8rem;
      padding: 1rem;
      text-align: center;
    }

    .initials {
      color: rgba(23, 24, 22, 0.22);
      font-family: var(--font-display);
      font-size: clamp(2.2rem, 6vw, 3.4rem);
      font-weight: 500;
      letter-spacing: 0.04em;
      user-select: none;
    }

    .fallback-label { color: var(--text-2); font-size: 0.72rem; }

    .shimmer {
      position: absolute;
      inset: 0;
      background: rgba(255, 253, 248, 0.32);
      animation: image-pulse 1s ease-in-out infinite alternate;
    }

    @keyframes image-pulse {
      from { opacity: 0.25; }
      to { opacity: 0.8; }
    }

    @media (prefers-reduced-motion: reduce) {
      .shimmer { animation: none; }
    }

  `,
})
export class SmartImageComponent implements OnChanges {
  @Input() src?: string;
  @Input() fallbackSrc?: string;
  @Input() alt = '';
  @Input() tone: ImageTone = 'accent';
  @Input() loading: 'lazy' | 'eager' = 'lazy';
  @Input() fit: 'cover' | 'contain' = 'cover';
  @Input() unavailableLabel = '';
  @ViewChild('image') private image?: ElementRef<HTMLImageElement>;
  private readonly cdr = inject(ChangeDetectorRef);
  private candidates: string[] = [];
  private candidateIndex = 0;

  loaded = false;
  failed = false;

  constructor() {
    afterEveryRender(() => {
      const image = this.image?.nativeElement;
      // Load events may fire before hydration attaches listeners. A source
      // swap must not mistake the previous image's dimensions for the new one.
      if (
        !this.loaded &&
        !this.failed &&
        image?.complete &&
        (image.currentSrc === image.src || !image.currentSrc) &&
        image.getAttribute('src') === this.currentSrc
      ) {
        if (image.naturalWidth > 0) this.loaded = true;
        else this.advanceSource();
        this.cdr.markForCheck();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src'] || changes['fallbackSrc']) {
      this.candidates = [
        ...new Set([this.src, this.fallbackSrc].filter((url): url is string => !!url)),
      ];
      this.candidateIndex = 0;
      this.loaded = false;
      this.failed = false;
    }
  }

  get currentSrc(): string | undefined {
    return this.candidates[this.candidateIndex];
  }

  protected onLoad(event: Event): void {
    if ((event.target as HTMLImageElement).getAttribute('src') !== this.currentSrc) return;
    this.loaded = true;
  }

  protected onError(event: Event): void {
    if ((event.target as HTMLImageElement).getAttribute('src') !== this.currentSrc) return;
    this.advanceSource();
  }

  private advanceSource(): void {
    this.loaded = false;
    if (this.candidateIndex + 1 < this.candidates.length) {
      this.candidateIndex++;
    } else {
      this.failed = true;
    }
  }
}
