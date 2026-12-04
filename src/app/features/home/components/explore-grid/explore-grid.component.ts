import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TrackDirective } from '../../../../shared/directives/track.directive';

interface ExploreCard {
  id: string;
  title: string;
  desc: string;
  link: string;
  accent: string;
  icon: 'mask' | 'film' | 'book' | 'bolt' | 'tag';
}

/** "Explore the universe" — the main wayfinder grid. */
@Component({
  selector: 'app-explore-grid',
  imports: [RouterLink, TrackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid">
      @for (card of cards; track card.id) {
        <a
          class="tile"
          [style.--tile-accent]="card.accent"
          [routerLink]="card.link"
          [appTrack]="'explore_open_' + card.id"
        >
          <span class="tile-index" aria-hidden="true">0{{ $index + 1 }}</span>
          <span class="icon" aria-hidden="true">
            @switch (card.icon) {
              @case ('mask') {
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
                  <path d="M4 5c2.5 1.2 5.2 1.8 8 1.8S17.5 6.2 20 5v6.5c0 5-3.4 8.6-8 10.5-4.6-1.9-8-5.5-8-10.5V5Z" stroke="currentColor" stroke-width="1.8" />
                  <path d="M8 11.5c1 .8 2 .8 3 0M13 11.5c1 .8 2 .8 3 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                </svg>
              }
              @case ('film') {
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
                  <rect x="3" y="5" width="18" height="15" rx="2" stroke="currentColor" stroke-width="1.8" />
                  <path d="M3 9h18M7.5 5l2 4M12 5l2 4M16.5 5l2 4" stroke="currentColor" stroke-width="1.6" />
                </svg>
              }
              @case ('book') {
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
                  <path d="M12 6c-1.8-1.6-4.4-2.2-8-2v14c3.6-.2 6.2.4 8 2 1.8-1.6 4.4-2.2 8-2V4c-3.6-.2-6.2.4-8 2Z" stroke="currentColor" stroke-width="1.8" />
                  <path d="M12 6v14" stroke="currentColor" stroke-width="1.6" />
                </svg>
              }
              @case ('bolt') {
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
                  <path d="M13 2 4.5 13.5h6L9.5 22 19 10h-6l1.5-8H13Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
                </svg>
              }
              @case ('tag') {
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
                  <path d="M3 11.5V4h7.5L21 14.5 12.5 23 3 11.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
                  <circle cx="8" cy="8.5" r="1.4" fill="currentColor" />
                </svg>
              }
            }
          </span>
          <span class="body">
            <span class="title">{{ card.title }}</span>
            <span class="desc">{{ card.desc }}</span>
          </span>
          <span class="enter" aria-hidden="true">Enter <i>&#8594;</i></span>
        </a>
      }
    </div>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: .8rem;
      border-top: 1px solid var(--panel-border);
      border-left: 1px solid var(--panel-border);
    }
    .tile {
      --tile-accent: #d5b477;
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 1.1rem;
      min-height: 205px;
      padding: clamp(1.1rem, 2vw, 1.6rem);
      border: 0;
      border-right: 1px solid var(--panel-border);
      border-bottom: 1px solid var(--panel-border);
      border-radius: 0;
      background: linear-gradient(145deg, rgba(255,255,255,.035), transparent 72%);
      color: var(--text-0);
      text-decoration: none;
      overflow: hidden;
      transition: background 220ms ease, transform 220ms ease;
    }
    .tile::before {
      content: '';
      position: absolute;
      inset: auto 0 0;
      height: 2px;
      background: var(--tile-accent);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 260ms ease;
    }
    .tile:hover, .tile:focus-visible {
      z-index: 1;
      background: linear-gradient(145deg, rgba(213,180,119,.10), rgba(255,255,255,.015) 70%);
      transform: translateY(-2px);
      box-shadow: none;
    }
    .tile:hover::before, .tile:focus-visible::before { transform: scaleX(1); }
    .icon {
      color: var(--tile-accent);
      filter: none;
      opacity: .92;
    }
    .body { display: flex; flex-direction: column; gap: .45rem; flex: 1; }
    .title {
      color: #f4f1eb;
      font-family: var(--font-display);
      font-size: 1.04rem;
      font-weight: 800;
      letter-spacing: -.035em;
      text-transform: uppercase;
    }
    .desc { color: var(--text-2); font-size: .84rem; line-height: 1.55; }
    .enter {
      margin-top: auto;
      color: var(--tile-accent);
      font-family: var(--font-body);
      font-size: .66rem;
      font-weight: 800;
      letter-spacing: .17em;
      text-transform: uppercase;
      opacity: .85;
      transition: opacity 180ms ease, transform 180ms ease;
    }
    .enter i { display: inline-block; font-style: normal; transition: transform 180ms ease; }
    .tile:hover .enter { opacity: 1; }
    .tile:hover .enter i { transform: translateX(5px); }
    @media (min-width: 700px) {
      .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
    @media (min-width: 1100px) {
      .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
    }
    @media (max-width: 420px) {
      .grid { grid-template-columns: 1fr; }
      .tile { min-height: 160px; }
    }
`,
})
export class ExploreGridComponent {
  protected readonly cards: readonly ExploreCard[] = [
    {
      id: 'characters',
      title: 'Characters',
      desc: '560+ hero & villain files, searchable.',
      link: '/characters',
      accent: '#d5b477',
      icon: 'mask',
    },
    {
      id: 'movies',
      title: 'Movies & TV',
      desc: 'The cinematic multiverse, one shelf.',
      link: '/movies',
      accent: '#e44743',
      icon: 'film',
    },
    {
      id: 'lore',
      title: 'Comics & Lore',
      desc: 'Story arcs, cosmic entities, timelines.',
      link: '/lore',
      accent: '#4d79c8',
      icon: 'book',
    },
    {
      id: 'battle',
      title: 'Battle Arena',
      desc: 'Pit any two characters. Run the numbers.',
      link: '/battle-arena',
      accent: '#b7a58a',
      icon: 'bolt',
    },
    // {
    //   id: 'shop',
    //   title: 'Fan Shop',
    //   desc: 'Figures, comics, posters & merch.',
    //   link: '/products',
    //   accent: '#ff7a29',
    //   icon: 'tag',
    // },
  ];
}
