import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG } from '../../../core/config/app-config';

/** Site footer — brand block, navigation columns, and a contact call to action. */
@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <div class="container">
        <!-- Direct contact band -->
        <section class="contact-band" aria-labelledby="footer-contact-title">
          <div class="contact-band-copy">
            <p class="kicker">Partnerships &amp; conversation</p>
            <h2 id="footer-contact-title" class="contact-band-title">Let’s build something heroic.</h2>
            <p class="contact-band-sub">
              For brand collaborations, sponsorships, community ideas or anything on your mind,
              open a direct line to The Superhero Universe.
            </p>
          </div>
          <div class="contact-band-action">
            <span class="contact-tags">BRAND COLLABS <span aria-hidden="true">/</span> SPONSORSHIPS <span aria-hidden="true">/</span> COMMUNITY</span>
            <a class="btn btn-primary" routerLink="/contact">
              Get in touch <span aria-hidden="true">&#8594;</span>
            </a>
          </div>
        </section>

        <div class="grid">
          <div class="col col-brand">
            <div class="brand">
              <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
                <path
                  d="M32 3 57 12.5v17.6c0 15.6-10.6 27.2-25 31-14.4-3.8-25-15.4-25-31V12.5L32 3Z"
                  fill="none"
                  stroke="var(--accent)"
                  stroke-width="3"
                />
                <path d="M35.5 13 22 34h8l-3 16.5L42 28.5h-9l6.5-15.5Z" fill="var(--accent)" />
              </svg>
              <span class="brand-name">The Superhero Universe</span>
            </div>
            <p class="tagline">{{ config.brand.tagline }}</p>
            <a
              class="ig"
              [href]="config.brand.instagramUrl"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.8" />
                <circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.8" />
                <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" />
              </svg>
              {{ config.brand.instagramHandle }}
            </a>
          </div>

          <nav class="col" aria-label="Explore">
            <h3 class="col-title">Explore</h3>
            <a routerLink="/characters">Character Database</a>
            <a routerLink="/movies">Movies &amp; TV</a>
            <a routerLink="/lore">Comics &amp; Lore</a>
            <a routerLink="/battle-arena">Battle Arena</a>
          </nav>

          <nav class="col" aria-label="Universes">
            <h3 class="col-title">Universes</h3>
            <a routerLink="/characters" [queryParams]="{ universe: 'marvel' }">Marvel</a>
            <a routerLink="/characters" [queryParams]="{ universe: 'dc' }">DC</a>
            <a routerLink="/lore">Multiverse &amp; Cosmic</a>
            <a routerLink="/products">Fan Shop</a>
          </nav>

          <nav class="col" aria-label="Community">
            <h3 class="col-title">Community</h3>
            <a [href]="config.brand.instagramUrl" target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            <a routerLink="/contact">Contact &amp; collaborations</a>
            <span class="muted">{{ config.brand.followersLabel }} fans and growing</span>
          </nav>
        </div>

        <div class="bottom">
          <p>&copy; {{ year }} {{ config.brand.name }}. A fan-made project.</p>
          <p class="muted">
            Not affiliated with Marvel or DC. Some product links are affiliate links.
          </p>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .footer {
      --text-0: #fffdf8;
      --text-1: #d3cec2;
      --text-2: #aaa397;
      --panel-border: rgba(255, 253, 248, 0.2);
      --accent: #ef715b;
      border-top: 1px solid var(--ink);
      background: var(--ink);
      color: var(--text-0);
      margin-top: var(--section-pad-y, 3rem);
    }

    .contact-band {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
      padding: clamp(1.75rem, 4vw, 2.5rem) 0;
      border-bottom: 1px solid var(--panel-border);
    }

    @media (min-width: 900px) {
      .contact-band {
        grid-template-columns: repeat(12, minmax(0, 1fr));
        align-items: center;
        gap: var(--grid-gap);
      }

      .contact-band-copy { grid-column: 1 / span 7; }
      .contact-band-action { grid-column: 9 / -1; }
    }

    .contact-band-copy .kicker { margin-bottom: 0.6rem; }

    .contact-band-title {
      font-family: var(--font-display);
      font-weight: 800;
      font-size: clamp(1.35rem, 3vw, 1.9rem);
      letter-spacing: 0.04em;
      text-transform: uppercase;
      margin: 0 0 0.5rem;
    }

    .contact-band-sub {
      color: var(--text-1);
      font-size: 0.92rem;
      line-height: 1.6;
      margin: 0;
      max-width: 44ch;
    }

    .contact-band-action {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.9rem;
    }

    .contact-tags {
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.66rem;
      font-weight: 700;
      letter-spacing: 0.17em;
    }

    .contact-tags span { color: var(--marvel); padding-inline: 0.25rem; }
    .contact-band-action .btn { min-width: 190px; }

    .grid {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: 1.75rem var(--grid-gap);
      padding: 2.25rem 0 1.5rem;
    }

    .col-brand { grid-column: 1 / -1; }
    .col:not(.col-brand) { grid-column: span 6; }

    @media (min-width: 900px) {
      .col-brand,
      .col:not(.col-brand) { grid-column: span 3; }
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      margin-bottom: 0.8rem;
    }

    .brand-name {
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 0.95rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .tagline {
      color: var(--text-1);
      font-size: 0.9rem;
      line-height: 1.6;
      margin: 0 0 1rem;
      max-width: 30ch;
    }

    .ig {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      color: var(--accent);
      text-decoration: none;
      font-family: var(--font-ui);
      font-weight: 600;
      font-size: 0.85rem;
      letter-spacing: 0.04em;
    }

    .ig:hover { text-decoration: underline; }

    .col {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      min-width: 0;
    }

    .col a {
      color: var(--text-1);
      text-decoration: none;
      font-size: 0.9rem;
      transition: color 0.2s ease;
    }

    .col a:hover { color: var(--text-0); }

    .col-title {
      font-family: var(--font-ui);
      font-weight: 700;
      font-size: 0.72rem;
      letter-spacing: 0.28em;
      text-transform: uppercase;
      color: var(--text-2);
      margin: 0 0 0.35rem;
    }

    .muted {
      color: var(--text-2);
      font-size: 0.85rem;
    }

    .bottom {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      border-top: 1px solid var(--panel-border);
      padding: 1.1rem 0 1.5rem;
    }

    .bottom p {
      margin: 0;
      color: var(--text-2);
      font-size: 0.8rem;
    }

    @media (min-width: 768px) {
      .bottom {
        flex-direction: row;
        justify-content: space-between;
      }
    }
  `,
})
export class FooterComponent {
  protected readonly config = inject(APP_CONFIG);
  protected readonly year = new Date().getFullYear();
}
