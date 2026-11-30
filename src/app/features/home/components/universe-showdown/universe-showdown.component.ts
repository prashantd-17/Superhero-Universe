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
import { CharacterService } from '../../../../core/services/character/character-service';
import { TrackDirective } from '../../../../shared/directives/track.directive';

/**
 * Marvel vs DC — universe panels with live archive counts,
 * linking into the filtered character explorer.
 */
@Component({
  selector: 'app-universe-showdown',
  imports: [RouterLink, TrackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="panels">
      <a class="panel panel-marvel" routerLink="/characters" [queryParams]="{ universe: 'marvel' }" appTrack="showdown_marvel">
        <span class="panel-kicker">Universe 01</span>
        <span class="panel-name">Marvel</span>
        <span class="panel-count">{{ marvelCount() }}</span>
        <span class="panel-desc">From the street level to the cosmic firmament — Spider-Man, Iron Man, the X-Men, the Avengers and the gods of Earth-616.</span>
        <span class="panel-cta">Explore Marvel &#8594;</span>
      </a>

      <div class="vs" aria-hidden="true">VS</div>

      <a class="panel panel-dc" routerLink="/characters" [queryParams]="{ universe: 'dc' }" appTrack="showdown_dc">
        <span class="panel-kicker">Universe 02</span>
        <span class="panel-name">DC</span>
        <span class="panel-count">{{ dcCount() }}</span>
        <span class="panel-desc">The world’s finest — Batman, Superman, Wonder Woman and the entire Justice League legacy, from Golden Age to now.</span>
        <span class="panel-cta">Explore DC &#8594;</span>
      </a>
    </div>
  `,
  styles: `
    .panels {
      display: grid;
      grid-template-columns: 1fr;
      gap: 0.65rem;
      align-items: stretch;
    }

    .panel {
      position: relative;
      display: flex;
      min-height: 270px;
      flex-direction: column;
      padding: clamp(1.35rem, 3vw, 2.2rem);
      overflow: hidden;
      border: 1px solid var(--text-0);
      border-top: 4px solid var(--panel-accent, var(--accent));
      background: var(--panel);
      color: var(--text-0);
      text-decoration: none;
      transition: box-shadow 160ms ease, border-color 160ms ease;
    }

    .panel-marvel { --panel-accent: var(--marvel); }
    .panel-dc { --panel-accent: var(--dc); }
    .panel-glow { display: none; }

    .panel:hover,
    .panel:focus-visible {
      border-color: var(--panel-accent);
      box-shadow: 5px 5px 0 var(--ink);
    }

    .panel-kicker {
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.62rem;
      text-transform: uppercase;
    }

    .panel-name {
      margin: 0.5rem 0 0.2rem;
      color: var(--panel-accent);
      font-family: var(--font-display);
      font-size: clamp(3rem, 6vw, 5rem);
      font-weight: 500;
      letter-spacing: -0.06em;
      line-height: 0.95;
    }

    .panel-count {
      margin-bottom: 0.85rem;
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.63rem;
      text-transform: uppercase;
    }

    .panel-desc {
      max-width: 48ch;
      margin-bottom: 1.25rem;
      color: var(--text-1);
      font-size: 0.9rem;
      line-height: 1.6;
    }

    .panel-cta {
      margin-top: auto;
      color: var(--panel-accent);
      font-family: var(--font-ui);
      font-size: 0.65rem;
      text-transform: uppercase;
    }

    .vs {
      display: grid;
      width: 40px;
      height: 40px;
      place-items: center;
      justify-self: center;
      margin-block: -0.2rem;
      z-index: 1;
      border: 1px solid var(--accent);
      background: var(--accent);
      color: #fffdf8;
      font-family: var(--font-ui);
      font-size: 0.62rem;
    }

    @media (min-width: 860px) {
      .panels {
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        gap: var(--grid-gap);
      }

      .vs { align-self: center; margin: 0; }
    }

  `,
})
export class UniverseShowdownComponent {
  private readonly characters = inject(CharacterService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private marvel: number | null = null;
  private dc: number | null = null;

  constructor() {
    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.characters.load();
        this.characters.heroes$
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (heroes) => {
              this.marvel = this.characters.countByUniverse('marvel', heroes) || null;
              this.dc = this.characters.countByUniverse('dc', heroes) || null;
            },
            error: () => undefined,
          });
      }
    });
  }

  protected marvelCount(): string {
    return this.marvel ? `${this.marvel} characters in the archive` : 'Scanning archive…';
  }

  protected dcCount(): string {
    return this.dc ? `${this.dc} characters in the archive` : 'Scanning archive…';
  }
}
