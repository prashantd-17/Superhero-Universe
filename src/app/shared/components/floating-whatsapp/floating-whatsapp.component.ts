import { ChangeDetectionStrategy, Component, inject, isDevMode } from '@angular/core';
import { APP_CONFIG } from '../../../core/config/app-config';

export const WHATSAPP_DEFAULT_MESSAGE =
  'Hi! 👋 I came across Superhero Universe and would love to connect regarding a possible collaboration or business opportunity. Looking forward to hearing from you!';

/** Site-wide WhatsApp Click to Chat link for the configured business number. */
@Component({
  selector: 'app-floating-whatsapp',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (whatsappUrl; as url) {
      <a
        class="whatsapp-fab"
        [href]="url"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us directly on WhatsApp"
        title="Let's Connect!"
      >
        <svg
          class="whatsapp-icon"
          viewBox="0 0 448 512"
          role="img"
          aria-hidden="true"
          focusable="false"
        >
          <path
            fill="currentColor"
            d="M380.9 97.1C339 55.1 283.2 32 224 32 114.8 32 26 120.8 26 230c0 35 9.2 69.2 26.8 99.3L24 448l121.6-31.9c29.8 16.3 63.5 24.9 97.9 24.9h.1c109.1 0 198-88.8 198-198 0-59.2-23.1-114.9-65.1-155.9zM243.6 402.7c-30.7 0-60.7-8.2-86.9-23.8l-6.2-3.7-64.6 16.9 17.2-62.9-4-6.5c-17.2-27.3-26.3-58.9-26.3-91.3 0-93.9 76.4-170.3 170.4-170.3 45.5 0 88.3 17.7 120.5 49.9s49.9 75 49.8 120.5c0 94-76.4 170.2-170.3 170.2zm93.2-127.4c-5.1-2.5-30.3-14.9-35-16.6-4.7-1.7-8.1-2.5-11.5 2.5-3.4 5.1-13.2 16.6-16.2 20-3 3.4-5.9 3.8-11.1 1.3-30.8-15.4-51-27.5-71.2-62.3-5.4-9.3 5.4-8.6 15.4-28.5 1.7-3.4.8-6.4-.4-9-1.3-2.5-11.5-27.7-15.8-38-4.2-10-8.4-8.6-11.5-8.8-3-.1-6.4-.1-9.8-.1s-8.9 1.3-13.6 6.4c-4.7 5.1-17.9 17.5-17.9 42.7 0 25.2 18.3 49.5 20.9 52.9 2.5 3.4 36.1 55.1 87.5 77.3 32.4 14 45.1 15.2 61.3 12.8 9.8-1.5 30.3-12.4 34.6-24.3 4.3-11.9 4.3-22.2 3-24.3-1.3-2.1-4.7-3.4-9.8-5.9z"
          />
        </svg>
        <span class="whatsapp-tooltip" aria-hidden="true">Let's Connect!</span>
      </a>
    }
  `,
  styles: `
    :host { display: block; }

    .whatsapp-fab {
      position: fixed;
      right: calc(1rem + env(safe-area-inset-right, 0px));
      bottom: calc(3.5rem + env(safe-area-inset-bottom, 0px));
      z-index: 50;
      display: grid;
      width: 58px;
      height: 58px;
      place-items: center;
      border: 1px solid var(--ink);
      border-radius: 50%;
      background: #25d366;
      color: #fff;
      box-shadow: 4px 4px 0 var(--ink);
      text-decoration: none;
      transition: transform 160ms ease, filter 160ms ease, box-shadow 160ms ease;
    }

    .whatsapp-fab:hover {
      transform: translate(-2px, -2px);
      filter: brightness(1.05);
      box-shadow: 6px 6px 0 var(--ink);
    }

    .whatsapp-fab:focus-visible {
      outline: 3px solid var(--accent);
      outline-offset: 4px;
    }

    .whatsapp-icon { display: block; width: 30px; height: 34px; }

    .whatsapp-tooltip {
      position: absolute;
      top: 50%;
      right: calc(100% + 0.7rem);
      padding: 0.52rem 0.72rem;
      border: 1px solid var(--ink);
      border-radius: var(--radius);
      background: var(--ink);
      color: var(--paper-soft);
      box-shadow: 3px 3px 0 var(--accent);
      font: 500 0.7rem/1.2 var(--font-ui);
      letter-spacing: 0.03em;
      white-space: nowrap;
      opacity: 0;
      visibility: hidden;
      transform: translateY(-50%) translateX(0.25rem);
      transition: opacity 160ms ease, transform 160ms ease, visibility 160ms ease;
      pointer-events: none;
    }

    @media (hover: hover) {
      .whatsapp-fab:hover .whatsapp-tooltip,
      .whatsapp-fab:focus-visible .whatsapp-tooltip {
        opacity: 1;
        visibility: visible;
        transform: translateY(-50%) translateX(0);
      }
    }

    @media (max-width: 600px) {
      .whatsapp-fab {
        right: calc(0.85rem + env(safe-area-inset-right, 0px));
        bottom: calc(3.5rem + env(safe-area-inset-bottom, 0px));
        width: 54px;
        height: 54px;
      }

      .whatsapp-icon { width: 28px; height: 32px; }
    }

    @media (prefers-reduced-motion: reduce) {
      .whatsapp-fab,
      .whatsapp-tooltip { transition: none; }
    }

  `,
})
export class FloatingWhatsAppComponent {
  private readonly config = inject(APP_CONFIG);

  protected readonly whatsappUrl = this.createWhatsAppUrl(this.config.brand.whatsappNumber);

  private createWhatsAppUrl(configuredPhoneNumber: string | null | undefined): string | null {
    // Strip formatting, then require a plausible international number with its country code.
    const number = (configuredPhoneNumber ?? '').replace(/\D/g, '');
    if (!/^[1-9]\d{10,14}$/.test(number)) {
      if (isDevMode()) {
        console.warn(
          '[FloatingWhatsApp] Invalid APP_CONFIG.brand.whatsappNumber; hiding the WhatsApp link.',
        );
      }
      return null;
    }

    const message = encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE);
    const url = `https://wa.me/${number}?text=${message}`;
    if (isDevMode()) {
      console.info('[FloatingWhatsApp] Click-to-Chat URL:', url);
    }
    return url;
  }
}
