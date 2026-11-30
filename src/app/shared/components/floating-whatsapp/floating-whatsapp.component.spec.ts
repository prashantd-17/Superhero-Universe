import { isDevMode } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { APP_CONFIG, defaultAppConfig } from '../../../core/config/app-config';
import {
  FloatingWhatsAppComponent,
  WHATSAPP_DEFAULT_MESSAGE,
} from './floating-whatsapp.component';

describe('FloatingWhatsAppComponent', () => {
  let fixture: ComponentFixture<FloatingWhatsAppComponent>;

  function configure(whatsappNumber: string | undefined): void {
    TestBed.configureTestingModule({
      imports: [FloatingWhatsAppComponent],
      providers: [
        {
          provide: APP_CONFIG,
          useValue: {
            ...defaultAppConfig,
            brand: { ...defaultAppConfig.brand, whatsappNumber },
          },
        },
      ],
    });
    fixture = TestBed.createComponent(FloatingWhatsAppComponent);
    fixture.detectChanges();
  }

  function getLink(): HTMLAnchorElement {
    const link = fixture.nativeElement.querySelector('.whatsapp-fab') as HTMLAnchorElement | null;
    expect(link).not.toBeNull();
    return link!;
  }

  it('uses the requested promotional message', () => {
    expect(WHATSAPP_DEFAULT_MESSAGE).toBe(
      'Hi! 👋 I came across Superhero Universe and would love to connect regarding a possible collaboration or business opportunity. Looking forward to hearing from you!',
    );
  });

  it('builds an exact official direct-chat URL for the configured Indian number', () => {
    configure(defaultAppConfig.brand.whatsappNumber);
    const link = getLink();
    const expectedUrl = `https://wa.me/918010608406?text=${encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE)}`;
    const url = new URL(link.href);

    expect(defaultAppConfig.brand.whatsappNumber).toBe('918010608406');
    expect(link.getAttribute('href')).toBe(expectedUrl);
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/918010608406');
    expect(url.search).toBe(`?text=${encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE)}`);
    expect(url.searchParams.get('text')).toBe(WHATSAPP_DEFAULT_MESSAGE);
  });

  it('opens the direct-chat anchor safely with the expected accessible name', () => {
    configure(defaultAppConfig.brand.whatsappNumber);
    const link = getLink();

    expect(link.target).toBe('_blank');
    expect(link.rel).toContain('noopener');
    expect(link.rel).toContain('noreferrer');
    expect(link.getAttribute('aria-label')).toBe('Chat with us directly on WhatsApp');
    expect(link.title).toBe("Let's Connect!");
    expect(fixture.nativeElement.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  it('strips formatting characters before building the direct recipient path', () => {
    configure('+91 (801) 060-8406');
    const url = new URL(getLink().href);

    expect(url.pathname).toBe('/918010608406');
    expect(url.pathname).not.toMatch(/\D/);
  });

  it('does not create a contact-picker or malformed link for an empty number', () => {
    configure('');

    expect(fixture.nativeElement.querySelector('.whatsapp-fab')).toBeNull();
  });

  it('rejects a local-only number that has no country code', () => {
    configure('8010608406');

    expect(fixture.nativeElement.querySelector('.whatsapp-fab')).toBeNull();
  });

  it('does not create a link when the number is undefined', () => {
    configure(undefined);

    expect(fixture.nativeElement.querySelector('.whatsapp-fab')).toBeNull();
  });

  it('logs the generated direct-chat URL only in development mode', () => {
    const info = spyOn(console, 'info');
    configure(defaultAppConfig.brand.whatsappNumber);

    if (isDevMode()) {
      expect(info).toHaveBeenCalledWith(
        '[FloatingWhatsApp] Click-to-Chat URL:',
        `https://wa.me/918010608406?text=${encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE)}`,
      );
    } else {
      expect(info).not.toHaveBeenCalled();
    }
  });
});
