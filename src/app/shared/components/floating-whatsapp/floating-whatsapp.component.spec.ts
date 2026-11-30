import { ComponentFixture, TestBed } from '@angular/core/testing';
import { APP_CONFIG, defaultAppConfig } from '../../../core/config/app-config';
import {
  FloatingWhatsAppComponent,
  WHATSAPP_DEFAULT_MESSAGE,
} from './floating-whatsapp.component';

describe('FloatingWhatsAppComponent', () => {
  let fixture: ComponentFixture<FloatingWhatsAppComponent>;

  function configure(phoneNumber: string): void {
    TestBed.configureTestingModule({
      imports: [FloatingWhatsAppComponent],
      providers: [
        {
          provide: APP_CONFIG,
          useValue: { ...defaultAppConfig, whatsappPhoneNumber: phoneNumber },
        },
      ],
    });
    fixture = TestBed.createComponent(FloatingWhatsAppComponent);
    fixture.detectChanges();
  }

  it('uses the agreed collaboration message', () => {
    expect(WHATSAPP_DEFAULT_MESSAGE).toBe(
      'Hi! 👋 I came across Superhero Universe and would love to connect with you regarding a possible collaboration, business opportunity, or general enquiry. Looking forward to hearing from you!',
    );
  });

  it('uses the configured international number and URL-encodes the default message', () => {
    configure('919876543210');
    const link = fixture.nativeElement.querySelector('.whatsapp-fab') as HTMLAnchorElement;
    const url = new URL(link.href);

    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/919876543210');
    expect(url.searchParams.get('text')).toBe(WHATSAPP_DEFAULT_MESSAGE);
    expect(link.href).toContain(encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE));
  });

  it('opens official Click to Chat in a new tab with an accessible label', () => {
    configure('919876543210');
    const link = fixture.nativeElement.querySelector('.whatsapp-fab') as HTMLAnchorElement;

    expect(link.target).toBe('_blank');
    expect(link.rel).toContain('noopener');
    expect(link.rel).toContain('noreferrer');
    expect(link.getAttribute('aria-label')).toContain('WhatsApp');
    expect(fixture.nativeElement.querySelector('.whatsapp-tooltip')?.textContent?.trim()).toBe(
      "Let's Connect!",
    );
    expect(fixture.nativeElement.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  it('uses WhatsApp’s Click to Chat picker until a number is configured', () => {
    configure('');
    const link = fixture.nativeElement.querySelector('.whatsapp-fab') as HTMLAnchorElement;
    const url = new URL(link.href);

    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/');
    expect(url.searchParams.get('text')).toBe(WHATSAPP_DEFAULT_MESSAGE);
  });

  it('does not treat a formatted or invalid number as a configured recipient', () => {
    configure('+91 98765-43210');
    const link = fixture.nativeElement.querySelector('.whatsapp-fab') as HTMLAnchorElement;
    expect(new URL(link.href).pathname).toBe('/');
  });
});
