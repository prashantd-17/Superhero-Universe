import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContactEmailService } from '../../core/services/contact/contact-email.service';
import { SeoService } from '../../core/services/seo/seo.service';
import { ContactPageComponent } from './contact-page.component';

describe('ContactPageComponent', () => {
  let fixture: ComponentFixture<ContactPageComponent>;
  let emailService: jasmine.SpyObj<ContactEmailService>;

  beforeEach(async () => {
    emailService = jasmine.createSpyObj<ContactEmailService>('ContactEmailService', ['submit']);
    emailService.submit.and.returnValue(Promise.resolve());

    TestBed.configureTestingModule({
      imports: [ContactPageComponent],
      providers: [
        { provide: ContactEmailService, useValue: emailService },
        { provide: SeoService, useValue: { apply: jasmine.createSpy('apply') } },
      ],
    });
    fixture = TestBed.createComponent(ContactPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  async function fillForm(): Promise<void> {
    const values: Record<string, string> = {
      name: 'Morgan Lee',
      email: 'morgan@example.com',
      enquiryType: 'Brand Collaboration',
      subject: 'A multiverse campaign',
      message: 'Hello team,\n\nI would love to discuss a campaign.',
    };

    for (const [name, value] of Object.entries(values)) {
      const field = fixture.nativeElement.querySelector(`[name="${name}"]`) as
        | HTMLInputElement
        | HTMLSelectElement
        | HTMLTextAreaElement;
      field.value = value;
      field.dispatchEvent(new Event(name === 'enquiryType' ? 'change' : 'input', { bubbles: true }));
    }
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('keeps submit disabled until all required fields, including a valid email, are supplied', async () => {
    const button = fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement;
    expect(button.disabled).toBeTrue();

    await fillForm();
    expect(button.disabled).toBeFalse();

    const email = fixture.nativeElement.querySelector('[name="email"]') as HTMLInputElement;
    email.value = 'not-an-email';
    email.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(button.disabled).toBeTrue();
    expect(emailService.submit).not.toHaveBeenCalled();
  });

  it('sends all enquiry details and only clears the form after acceptance', async () => {
    await fillForm();
    const button = fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(emailService.submit).toHaveBeenCalledOnceWith({
      name: 'Morgan Lee',
      email: 'morgan@example.com',
      enquiryType: 'Brand Collaboration',
      subject: 'A multiverse campaign',
      message: 'Hello team,\n\nI would love to discuss a campaign.',
    });
    expect(fixture.nativeElement.textContent).toContain(
      'Your message has been submitted successfully!',
    );
    expect((fixture.nativeElement.querySelector('[name="name"]') as HTMLInputElement).value).toBe(
      '',
    );
    expect((fixture.nativeElement.querySelector('[name="message"]') as HTMLTextAreaElement).value).toBe(
      '',
    );
  });

  it('preserves entered details and allows retry after service failure', async () => {
    emailService.submit.and.returnValue(Promise.reject(new Error('service unavailable')));
    await fillForm();

    (fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('couldn’t confirm');
    expect((fixture.nativeElement.querySelector('[name="name"]') as HTMLInputElement).value).toBe(
      'Morgan Lee',
    );
    expect((fixture.nativeElement.querySelector('[name="message"]') as HTMLTextAreaElement).value).toBe(
      'Hello team,\n\nI would love to discuss a campaign.',
    );
  });

  it('blocks duplicate submissions while a request is in flight', async () => {
    let finishRequest: (() => void) | undefined;
    emailService.submit.and.returnValue(
      new Promise<void>((resolve) => {
        finishRequest = resolve;
      }),
    );
    await fillForm();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(emailService.submit).toHaveBeenCalledTimes(1);
    expect((fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement).disabled).toBeTrue();

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(emailService.submit).toHaveBeenCalledTimes(1);

    finishRequest?.();
    await fixture.whenStable();
    fixture.detectChanges();
  });
});
