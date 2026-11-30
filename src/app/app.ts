import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { FloatingWhatsAppComponent } from './shared/components/floating-whatsapp/floating-whatsapp.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, FloatingWhatsAppComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <app-navbar />
    <main id="main-content" class="page-main">
      <router-outlet />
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
      color: #fffdf8;
      border: 1px solid var(--ink);
      border-radius: var(--radius);
      box-shadow: 3px 3px 0 var(--ink);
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

    .page-main > * {
      width: 100%;
    }
  `,
})
export class App {}
