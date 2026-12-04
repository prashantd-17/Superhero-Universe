import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { FloatingWhatsAppComponent } from './shared/components/floating-whatsapp/floating-whatsapp.component';
import { PageCharacterStageComponent } from './shared/components/page-character-stage/page-character-stage.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, FloatingWhatsAppComponent, PageCharacterStageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <app-navbar />
    <main id="main-content" class="page-main">
      <app-page-character-stage />
      <div class="route-content"><router-outlet /></div>
    </main>
    <app-footer />
    <app-floating-whatsapp />
  `,
  styles: `
    .skip-link {
      position: absolute;
      top: -60px;
      left: 12px;
      z-index: 200;
      padding: 0.65rem 1.1rem;
      background: var(--accent);
      color: #041018;
      border-radius: 8px;
      font-family: var(--font-ui);
      font-weight: 700;
      font-size: 0.85rem;
      letter-spacing: 0.06em;
      text-decoration: none;
      transition: top 0.2s ease;
    }

    .skip-link:focus {
      top: 12px;
    }

    .page-main {
      min-height: calc(100vh - 64px);
      display: flex;
      flex-direction: column;
    }

    .page-main { position: relative; isolation: isolate; overflow: clip; }

    .page-main::before {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background:
        radial-gradient(ellipse at 82% 16%, rgba(215,184,121,.075), transparent 34%),
        radial-gradient(ellipse at 8% 54%, rgba(63,91,142,.065), transparent 38%),
        linear-gradient(90deg, transparent 49.9%, rgba(215,184,121,.025) 50%, transparent 50.1%);
    }

    .page-main > .route-content {
      position: relative;
      z-index: 1;
      width: 100%;
      min-width: 0;
    }
  `,
})
export class App {}
