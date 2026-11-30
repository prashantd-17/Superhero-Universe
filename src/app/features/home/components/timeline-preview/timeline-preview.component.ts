import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TIMELINE } from '../../../../core/services/lore/lore-data';

/** Compact timeline teaser (first six MCU milestones) → full timeline in Lore. */
@Component({
  selector: 'app-timeline-preview',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tl">
      <div class="tl-track" aria-hidden="true"></div>
      <ol class="tl-nodes">
        @for (event of events; track event.year) {
          <li class="tl-node">
            <span class="tl-year">{{ event.year }}</span>
            <span class="tl-dot" aria-hidden="true"></span>
            <span class="tl-title">{{ event.title }}</span>
          </li>
        }
        <li class="tl-node tl-more">
          <a [routerLink]="['/lore']" [fragment]="'timeline'">+ full timeline</a>
        </li>
      </ol>
    </div>
  `,
  styles: `
    .tl {
      position: relative;
      overflow-x: auto;
      padding: 1.15rem 0 0.5rem;
      border-top: 1px solid var(--line);
      scrollbar-width: thin;
    }

    .tl-track {
      position: absolute;
      top: calc(1.15rem + 1.05rem);
      right: 0;
      left: 0;
      height: 1px;
      background: var(--line);
    }

    .tl-nodes {
      display: flex;
      min-width: max-content;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .tl-node {
      position: relative;
      display: flex;
      min-width: clamp(145px, 15vw, 205px);
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      padding: 0 0.9rem 1.35rem;
      text-align: center;
    }

    .tl-year {
      color: var(--accent);
      font-family: var(--font-ui);
      font-size: 0.65rem;
      font-variant-numeric: tabular-nums;
    }

    .tl-dot {
      width: 9px;
      height: 9px;
      border: 1px solid var(--accent);
      background: var(--paper-soft);
      box-shadow: 0 0 0 1px var(--accent);
    }

    .tl-title {
      max-width: 18ch;
      color: var(--text-1);
      font-family: var(--font-body);
      font-size: 0.83rem;
      font-weight: 500;
      line-height: 1.35;
    }

    .tl-more { min-width: 150px; }

    .tl-more a {
      margin-top: 0.1rem;
      color: var(--accent);
      font-family: var(--font-ui);
      font-size: 0.64rem;
      text-decoration: none;
      text-transform: uppercase;
    }

    .tl-more a:hover { text-decoration: underline; }

  `,
})
export class TimelinePreviewComponent {
  protected readonly events = TIMELINE.mcu.slice(0, 6);
}
