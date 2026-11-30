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
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, take } from 'rxjs';
import { CharacterService } from '../../core/services/character/character-service';
import { SeoService } from '../../core/services/seo/seo.service';
import {
  POWER_STAT_KEYS,
  POWER_STAT_LABELS,
  PowerStatKey,
  Superhero,
  powerTotal,
} from '../../core/models/superhero';
import { TrackDirective } from '../../shared/directives/track.directive';
import { SmartImageComponent } from '../../shared/components/smart-image/smart-image.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';

const VOTES_STORAGE_KEY = 'su-battle-votes:v1';

interface VoteTally {
  a: number;
  b: number;
}

/**
 * Battle Arena — compare any two characters from the archive on six stats,
 * get a data-driven verdict, and cast a local community vote
 * (stored on-device until a backend exists).
 */
@Component({
  selector: 'app-battle-arena-page',
  imports: [AsyncPipe, NgClass, TrackDirective, SmartImageComponent, BadgeComponent, ErrorStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-head">
      <div class="container">
        <p class="kicker">Settle it with data</p>
        <h1 class="title-xl">Battle arena</h1>
        <p class="subtitle">
          Two characters. Six stats. One verdict. No fan wars — just the
          numbers from the archive.
        </p>
      </div>
    </section>

    <div class="container">
      @let heroes = (heroes$ | async);
      @let loading = (loading$ | async) ?? false;
      @let error = (error$ | async);

      @if (loading && !heroes?.length) {
        <div class="loading-note" role="status">Summoning fighters…</div>
      } @else if (error && !heroes?.length) {
        <app-error-state (retry)="retry()" />
      } @else if (heroes?.length) {
        @let heroA = findHero(heroes, aSlug);
        @let heroB = findHero(heroes, bSlug);
        @let matchUp = heroA && heroB && heroA.slug !== heroB.slug;
        @let totalA = heroA ? powerTotal(heroA.powerstats) : 0;
        @let totalB = heroB ? powerTotal(heroB.powerstats) : 0;

        <div class="fighters">
          <div class="fighter" [ngClass]="heroA ? 'u-' + heroA.universe : ''">
            <label class="fighter-label" for="fighter-a">Challenger A</label>
            <select
              id="fighter-a"
              class="fighter-select"
              [value]="aSlug"
              (change)="setA($event)"
              appTrack="arena_pick_a"
            >
              <option value="" disabled>Choose a character…</option>
              @for (h of sortedHeroes(heroes); track h.slug) {
                <option [value]="h.slug">{{ h.name }}</option>
              }
            </select>
            @if (heroA) {
              <div class="fighter-card">
                <div class="fighter-portrait">
                  <app-smart-image
                    [src]="heroA.image"
                    [alt]="heroA.name"
                    [tone]="heroA.universe === 'marvel' ? 'marvel' : heroA.universe === 'dc' ? 'dc' : 'neutral'"
                  />
                </div>
                <div class="fighter-name">{{ heroA.name }}</div>
                <div class="fighter-badges">
                  <app-badge [variant]="heroA.universe === 'marvel' ? 'marvel' : heroA.universe === 'dc' ? 'dc' : 'other'"
                             [label]="heroA.universe" />
                </div>
              </div>
            }
          </div>

          <div class="vs-emblem" aria-hidden="true">VS</div>

          <div class="fighter" [ngClass]="heroB ? 'u-' + heroB.universe : ''">
            <label class="fighter-label" for="fighter-b">Challenger B</label>
            <select
              id="fighter-b"
              class="fighter-select"
              [value]="bSlug"
              (change)="setB($event)"
              appTrack="arena_pick_b"
            >
              <option value="" disabled>Choose a character…</option>
              @for (h of sortedHeroes(heroes); track h.slug) {
                <option [value]="h.slug">{{ h.name }}</option>
              }
            </select>
            @if (heroB) {
              <div class="fighter-card">
                <div class="fighter-portrait">
                  <app-smart-image
                    [src]="heroB.image"
                    [alt]="heroB.name"
                    [tone]="heroB.universe === 'marvel' ? 'marvel' : heroB.universe === 'dc' ? 'dc' : 'neutral'"
                  />
                </div>
                <div class="fighter-name">{{ heroB.name }}</div>
                <div class="fighter-badges">
                  <app-badge [variant]="heroB.universe === 'marvel' ? 'marvel' : heroB.universe === 'dc' ? 'dc' : 'other'"
                             [label]="heroB.universe" />
                </div>
              </div>
            }
          </div>
        </div>

        <div class="quick-picks">
          <span class="qp-label">Quick picks</span>
          @for (name of quickPicks; track name) {
            <button type="button" class="chip" (click)="quickPick(name)">
              {{ name }}
            </button>
          }
        </div>

        @if (matchUp) {
          <section class="verdict-panel" aria-labelledby="verdict-title">
            <h2 id="verdict-title" class="verdict-title">
              {{ verdictText(heroA!, heroB!, totalA, totalB) }}
            </h2>
            <div class="score-row">
              <div class="score" [class.leading]="totalA > totalB">
                <span class="score-name">{{ heroA!.name }}</span>
                <span class="score-num">{{ totalA }}</span>
              </div>
              <span class="score-sep" aria-hidden="true"></span>
              <div class="score" [class.leading]="totalB > totalA">
                <span class="score-name">{{ heroB!.name }}</span>
                <span class="score-num">{{ totalB }}</span>
              </div>
            </div>

            <div class="rows">
              @for (key of statKeys; track key) {
                @let va = heroA!.powerstats?.[key];
                @let vb = heroB!.powerstats?.[key];
                <div class="row">
                  <span class="row-value a">{{ va ?? '—' }}</span>
                  <div class="bar a" aria-hidden="true">
                    <div class="fill" [style.width.%]="pct(va)"></div>
                  </div>
                  <span class="row-label">{{ statLabels[key] }}</span>
                  <div class="bar b" aria-hidden="true">
                    <div class="fill" [style.width.%]="pct(vb)"></div>
                  </div>
                  <span class="row-value b">{{ vb ?? '—' }}</span>
                </div>
              }
            </div>

            @if (votesReady) {
              <div class="votes">
                <p class="votes-note">Community vote · stored on this device</p>
                <div class="vote-btns">
                  <button
                    type="button"
                    class="btn vote-btn"
                    [class.winner]="totalA > totalB"
                    (click)="vote('a')"
                    appTrack="arena_vote_a"
                  >
                    {{ heroA!.name }} · {{ votes.a }}
                  </button>
                  <button
                    type="button"
                    class="btn vote-btn"
                    [class.winner]="totalB > totalA"
                    (click)="vote('b')"
                    appTrack="arena_vote_b"
                  >
                    {{ heroB!.name }} · {{ votes.b }}
                  </button>
                </div>
              </div>
            }
          </section>
        } @else {
          <p class="hint">
            Choose two different characters to run the comparison.
          </p>
        }
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }

    .loading-note {
      padding-block: 2.5rem;
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.68rem;
      text-transform: uppercase;
    }

    .fighters {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: var(--grid-gap);
      align-items: start;
      margin: 0.5rem 0 1.5rem;
    }

    .fighter {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      grid-column: 1 / -1;
      min-width: 0;
    }

    .fighter-label {
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.64rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .fighter-select {
      width: 100%;
      min-height: 48px;
      padding: 0.7rem 0.8rem;
      border: 1px solid var(--panel-border);
      border-radius: var(--radius);
      background: var(--panel);
      color: var(--text-0);
      font-family: var(--font-body);
      font-size: 0.92rem;
    }

    .fighter-select:focus-visible { outline-offset: 2px; }
    .fighter-select option { background: var(--panel); color: var(--text-0); }

    .fighter-card {
      overflow: hidden;
      border: 1px solid var(--panel-border);
      border-radius: var(--radius);
      border-top: 3px solid var(--accent);
      background: var(--panel);
    }

    .fighter.u-marvel .fighter-card { border-top-color: var(--marvel); }
    .fighter.u-dc .fighter-card { border-top-color: var(--dc); }
    .fighter-portrait { aspect-ratio: 4 / 5; background: var(--surface-2); }

    .fighter-name {
      padding: 0.9rem 1rem 0.25rem;
      font-family: var(--font-display);
      font-size: clamp(1.4rem, 2.4vw, 2rem);
      font-weight: 500;
      letter-spacing: -0.035em;
    }

    .fighter-badges { padding: 0 1rem 1rem; }

    .vs-emblem {
      display: none;
      place-items: center;
      width: 58px;
      height: 58px;
      margin: 3.5rem auto 0;
      border: 1px solid var(--accent);
      background: var(--accent);
      color: #fffdf8;
      font-family: var(--font-ui);
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 0.04em;
    }

    .quick-picks {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
      margin-bottom: 1.6rem;
    }

    .qp-label {
      margin-right: 0.4rem;
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.62rem;
      text-transform: uppercase;
    }

    .chip {
      min-height: 36px;
      padding: 0.45em 0.75em;
      border: 1px solid var(--panel-border);
      border-radius: var(--radius);
      background: var(--panel);
      color: var(--text-1);
      font-family: var(--font-ui);
      font-size: 0.62rem;
      cursor: pointer;
      transition: color 160ms ease, border-color 160ms ease, background-color 160ms ease;
    }

    .chip:hover { border-color: var(--accent); color: var(--accent); }

    .verdict-panel {
      padding: clamp(1.1rem, 3vw, 2.4rem);
      border: 1px solid var(--text-0);
      border-radius: var(--radius);
      background: var(--panel);
      box-shadow: 5px 5px 0 var(--ink);
    }

    .verdict-title {
      max-width: 48ch;
      margin: 0 auto 1.4rem;
      font-family: var(--font-display);
      font-size: clamp(1.35rem, 3vw, 2.25rem);
      font-weight: 500;
      letter-spacing: -0.04em;
      line-height: 1.08;
      text-align: center;
      text-wrap: balance;
    }

    .score-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: clamp(1rem, 4vw, 3rem);
      margin-bottom: 1.6rem;
      padding-bottom: 1.2rem;
      border-bottom: 1px solid var(--line);
    }

    .score {
      display: flex;
      min-width: 0;
      flex-direction: column;
      align-items: center;
      gap: 0.15rem;
      text-align: center;
    }

    .score-name {
      max-width: 24ch;
      color: var(--text-1);
      font-family: var(--font-ui);
      font-size: 0.62rem;
      text-transform: uppercase;
    }

    .score-num {
      color: var(--text-0);
      font-family: var(--font-display);
      font-size: clamp(2rem, 5vw, 3.5rem);
      font-weight: 500;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }

    .score.leading .score-num { color: var(--accent); }

    .score-sep { width: 1px; height: 44px; background: var(--line); }

    .rows {
      display: flex;
      max-width: 900px;
      flex-direction: column;
      gap: 0.9rem;
      margin-inline: auto;
    }

    .row {
      display: grid;
      grid-template-columns: 1.8rem minmax(0, 1fr) minmax(5rem, 7rem) minmax(0, 1fr) 1.8rem;
      align-items: center;
      gap: clamp(0.35rem, 1vw, 0.75rem);
    }

    .row-value {
      color: var(--text-0);
      font-family: var(--font-display);
      font-size: 0.9rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    .row-value.a { text-align: right; }
    .row-value.b { text-align: left; }

    .row-label {
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.58rem;
      text-align: center;
      text-transform: uppercase;
    }

    .bar {
      position: relative;
      height: 6px;
      overflow: hidden;
      background: var(--surface-2);
    }

    .bar .fill {
      position: absolute;
      top: 0;
      bottom: 0;
      transition: width 650ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .bar.a .fill { right: 0; background: var(--marvel); }
    .bar.b .fill { left: 0; background: var(--dc); }

    .votes {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.7rem;
      margin-top: 1.75rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--line);
    }

    .votes-note {
      margin: 0;
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.6rem;
      text-align: center;
      text-transform: uppercase;
    }

    .vote-btns { display: flex; flex-wrap: wrap; gap: 0.6rem; justify-content: center; }
    .vote-btn { position: relative; }
    .vote-btn.winner { border-color: var(--accent); box-shadow: 3px 3px 0 var(--accent); }

    .hint {
      margin-bottom: 3rem;
      padding: 1.6rem 1.2rem;
      border: 1px solid var(--panel-border);
      border-radius: var(--radius);
      background: var(--panel);
      color: var(--text-1);
      text-align: center;
    }

    @media (min-width: 860px) {
      .fighter:first-child { grid-column: 1 / span 5; }
      .fighter:last-child { grid-column: 8 / -1; }
      .vs-emblem { display: grid; grid-column: 6 / span 2; grid-row: 1; }
    }

    @media (max-width: 520px) {
      .verdict-panel { box-shadow: 3px 3px 0 var(--ink); }
      .row { grid-template-columns: 1.5rem minmax(0, 1fr) minmax(4rem, 5rem) minmax(0, 1fr) 1.5rem; }
      .row-label { font-size: 0.52rem; }
      .score-name { max-width: 16ch; }
    }

  `,
})
export class BattleArenaPageComponent {
  private readonly characters = inject(CharacterService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly heroes$ = this.characters.heroes$;
  protected readonly loading$ = this.characters.loading$;
  protected readonly error$ = this.characters.error$;
  protected readonly statKeys: readonly PowerStatKey[] = POWER_STAT_KEYS;
  protected readonly statLabels = POWER_STAT_LABELS;
  protected readonly powerTotal = powerTotal;

  protected aSlug = '';
  protected bSlug = '';
  protected votes: VoteTally = { a: 0, b: 0 };
  protected votesReady = false;

  protected readonly quickPicks: readonly string[] = [
    'Batman',
    'Superman',
    'Spider-Man',
    'Iron Man',
    'Wonder Woman',
    'Captain America',
    'Hulk',
    'Wolverine',
    'Joker',
  ];

  constructor() {
    this.seo.apply({
      title: 'Battle Arena',
      description:
        'Pit any two characters from the archive against each other — six stats, one data-driven verdict, community votes.',
      path: '/battle-arena',
    });

    // Deep link support: /battle-arena?slug=69-batman
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const slug = params.get('slug');
        if (slug) {
          this.aSlug = slug;
          this.onPairChanged();
        }
      });

    // Apply default pair once the archive is available.
    this.characters.heroes$
      .pipe(
        filter((heroes) => heroes.length > 0),
        take(1),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.onPairChanged());

    afterNextRender(() => {
      this.characters.load();
      if (isPlatformBrowser(this.platformId)) {
        this.votesReady = true;
        this.syncVotesToPair();
      }
    });
  }

  protected findHero(heroes: readonly Superhero[] | null, slug: string): Superhero | undefined {
    return heroes?.find((h) => h.slug === slug);
  }

  /** Arena roster — only characters with known power stats (actor entries and
   *  stat-less files can't be meaningfully compared). */
  protected sortedHeroes(heroes: readonly Superhero[] | null): readonly Superhero[] {
    return [...(heroes ?? [])]
      .filter((h) => h.powerstats)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  protected setA(event: Event): void {
    this.aSlug = (event.target as HTMLSelectElement).value;
    this.onPairChanged();
  }

  protected setB(event: Event): void {
    this.bSlug = (event.target as HTMLSelectElement).value;
    this.onPairChanged();
  }

  protected quickPick(name: string): void {
    const hero = this.characters.heroList().find((h) => h.name === name);
    if (!hero) return;
    if (!this.aSlug || this.aSlug === this.bSlug) {
      this.aSlug = hero.slug;
    } else if (this.bSlug !== hero.slug) {
      this.bSlug = hero.slug;
    } else {
      this.bSlug = '';
    }
    this.onPairChanged();
  }

  private onPairChanged(): void {
    // Apply defaults once both slots are still empty after first data load.
    const heroes = this.characters.heroList();
    if (heroes.length > 0) {
      if (!this.aSlug) this.aSlug = heroes.find((h) => h.name === 'Batman')?.slug ?? heroes[0].slug;
      if (!this.bSlug || this.bSlug === this.aSlug) {
        this.bSlug =
          heroes.find((h) => h.name === 'Captain America' && h.slug !== this.aSlug)?.slug ??
          heroes.find((h) => h.slug !== this.aSlug)?.slug ??
          '';
      }
    }
    this.syncVotesToPair();
  }

  protected pct(value: number | undefined): number {
    if (value == null || value <= 0) return 0;
    return Math.min(100, Math.round(value));
  }

  protected verdictText(a: Superhero, b: Superhero, totalA: number, totalB: number): string {
    if (totalA === totalB) {
      return `Dead even — ${a.name} and ${b.name} total ${totalA}. It goes to the fans.`;
    }
    const winner = totalA > totalB ? a : b;
    return `${winner.name} holds the edge — ${Math.max(totalA, totalB)} vs ${Math.min(totalA, totalB)} in total power.`;
  }

  private pairKey(): string {
    return [this.aSlug, this.bSlug].sort().join('|');
  }

  private syncVotesToPair(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const raw = window.localStorage.getItem(VOTES_STORAGE_KEY);
      const all: Record<string, VoteTally> = raw ? JSON.parse(raw) : {};
      const tally = all[this.pairKey()] ?? { a: 0, b: 0 };
      this.votes = { a: tally.a ?? 0, b: tally.b ?? 0 };
    } catch {
      this.votes = { a: 0, b: 0 };
    }
  }

  protected vote(side: 'a' | 'b'): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const raw = window.localStorage.getItem(VOTES_STORAGE_KEY);
      const all: Record<string, VoteTally> = raw ? JSON.parse(raw) : {};
      const key = this.pairKey();
      const tally = all[key] ?? { a: 0, b: 0 };
      tally[side] += 1;
      all[key] = tally;
      window.localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(all));
      this.votes = { a: tally.a, b: tally.b };
    } catch {
      // Storage unavailable (private mode) — voting silently disabled.
    }
  }

  protected retry(): void {
    this.characters.retry();
  }
}
