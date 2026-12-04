import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  Superhero,
  alignmentLabel,
  universeLabel,
} from '../../../core/models/superhero';
import { TrackDirective } from '../../directives/track.directive';
import { BadgeComponent } from '../badge/badge.component';
import { ImageTone, SmartImageComponent } from '../smart-image/smart-image.component';

/** Premium cinematic character card — image, name, publisher, alignment. */
@Component({
  selector: 'app-character-card',
  imports: [NgClass, RouterLink, TrackDirective, BadgeComponent, SmartImageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (hero) {
      <a
        class="card"
        [ngClass]="universeClass"
        [routerLink]="['/characters', hero.slug]"
        appTrack="card_character_open"
        [attr.aria-label]="'View profile: ' + hero.name"
      >
        <div class="media">
          <app-smart-image [src]="hero.image" [alt]="hero.name" [tone]="tone" />
          <div class="media-shade"></div>
          <span class="view-hint" aria-hidden="true">View profile &#8594;</span>
        </div>
        <div class="body">
          <h3 class="name">{{ hero.name }}</h3>
          <div class="meta">
            <app-badge [variant]="universeBadge" [label]="universeText" />
            <app-badge [variant]="alignmentBadge" [label]="alignmentLabel(hero.alignment)" />
            @if (hero.liveAction) {
              <app-badge variant="cosmic" label="Live action" />
            }
          </div>
        </div>
      </a>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .card {
      display: block;
      height: 100%;
      border: 1px solid rgba(235,230,219,.13);
      border-radius: 5px;
      overflow: hidden;
      background: #15171a;
      color: var(--text-0);
      text-decoration: none;
      transition: transform 240ms ease, border-color 240ms ease, background 240ms ease;
    }
    .card:hover, .card:focus-visible {
      transform: translateY(-4px);
      border-color: rgba(213,180,119,.58);
      background: #1a1c20;
      box-shadow: 0 16px 34px -24px rgba(0,0,0,.9);
    }
    .card:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
    :host(.u-marvel) .card:hover, :host(.u-marvel) .card:focus-visible { border-color: rgba(228,71,67,.72); }
    :host(.u-dc) .card:hover, :host(.u-dc) .card:focus-visible { border-color: rgba(77,121,200,.72); }
    .media { position: relative; aspect-ratio: 3 / 4; overflow: hidden; background: #202329; }
    .media app-smart-image { transition: transform 500ms cubic-bezier(.2,.7,.2,1); }
    .card:hover .media app-smart-image { transform: scale(1.035); }
    .media-shade {
      position: absolute; inset: 0;
      background: linear-gradient(180deg, transparent 48%, rgba(8,9,11,.78) 100%);
      pointer-events: none;
    }
    .view-hint {
      position: absolute; right: .8rem; bottom: .7rem;
      color: #e5c995; font-family: var(--font-body); font-size: .62rem;
      font-weight: 800; letter-spacing: .16em; text-transform: uppercase;
      opacity: 0; transform: translateY(4px);
      transition: opacity 220ms ease, transform 220ms ease;
    }
    .card:hover .view-hint, .card:focus-visible .view-hint { opacity: 1; transform: none; }
    @media (hover: none) { .view-hint { opacity: 1; transform: none; } }
    .body { padding: .9rem .95rem 1rem; }
    .name {
      color: #f4f1eb; font-family: var(--font-display); font-weight: 800;
      font-size: clamp(.95rem, 1.2vw, 1.1rem); letter-spacing: -.025em;
      text-transform: uppercase; line-height: 1.2; margin: 0 0 .65rem;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .meta { display: flex; flex-wrap: wrap; gap: .35rem; }
    @media (prefers-reduced-motion: reduce) {
      .card, .media app-smart-image { transition: none; }
    }
`,
})
export class CharacterCardComponent {
  @Input() hero: Superhero | null = null;

  get universeClass(): string {
    if (!this.hero) return '';
    return `u-${this.hero.universe}`;
  }

  get tone(): ImageTone {
    if (!this.hero) return 'accent';
    return this.hero.universe === 'marvel'
      ? 'marvel'
      : this.hero.universe === 'dc'
        ? 'dc'
        : 'neutral';
  }

  get universeBadge(): 'marvel' | 'dc' | 'other' {
    return this.hero?.universe ?? 'other';
  }

  get universeText(): string {
    return this.hero ? universeLabel(this.hero.universe) : '';
  }

  get alignmentBadge(): 'hero' | 'villain' | 'neutral' {
    switch (this.hero?.alignment) {
      case 'good':
        return 'hero';
      case 'bad':
        return 'villain';
      default:
        return 'neutral';
    }
  }

  /** Exposed to the template (module functions are not visible from strict templates). */
  protected readonly alignmentLabel = alignmentLabel;
}
