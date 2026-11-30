import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { APP_CONFIG, defaultAppConfig } from '../../core/config/app-config';
import { ContactEmailService } from '../../core/services/contact/contact-email.service';
import { SeoService } from '../../core/services/seo/seo.service';
import { CONTACT_SUCCESS_TOAST_DURATION_MS, ContactPageComponent } from './contact-page.component';

describe('ContactPageComponent', () => {
  let fixture: ComponentFixture<ContactPageComponent>;
  let emailService: jasmine.SpyObj<ContactEmailService>;

  beforeEach(async () => {
    emailService = jasmine.createSpyObj<ContactEmailService>('ContactEmailService', ['submit']);
    emailService.submit.and.returnValue(Promise.resolve());

    TestBed.configureTestingModule({
      imports: [ContactPageComponent],
      providers: [
        { provide: APP_CONFIG, useValue: defaultAppConfig },
        { provide: ContactEmailService, useValue: emailService },
        { provide: SeoService, useValue: { apply: jasmine.createSpy('apply') } },
      ],
    });
    fixture = TestBed.createComponent(ContactPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  function setFormValues(values: Record<string, string>): void {
    for (const [name, value] of Object.entries(values)) {
      const field = fixture.nativeElement.querySelector(`[name="${name}"]`) as
        | HTMLInputElement
        | HTMLSelectElement
        | HTMLTextAreaElement;
      field.value = value;
      field.dispatchEvent(new Event(name === 'enquiryType' ? 'change' : 'input', { bubbles: true }));
    }
  }

  function fillFormSync(): void {
    setFormValues({
      name: 'Morgan Lee',
      email: 'morgan@example.com',
      company: 'Stark Industries',
      enquiryType: 'Brand Collaboration',
      subject: 'A multiverse campaign',
      message: 'Hello team,\n\nI would love to discuss a campaign.',
    });
    fixture.detectChanges();
  }

  async function fillForm(): Promise<void> {
    fillFormSync();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function submitAndWait(): Promise<void> {
    (fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('allows invalid submits, shows field errors, marks controls touched, and focuses the first invalid field', async () => {
    const button = fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement;
    const name = fixture.nativeElement.querySelector('[name="name"]') as HTMLInputElement;

    expect(button.disabled).toBeFalse();
    button.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(name.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.querySelector('#contact-name-error')).not.toBeNull();
    expect(document.activeElement).toBe(name);
    expect(emailService.submit).not.toHaveBeenCalled();
  });

  it('rejects whitespace-only text, malformed email, short text, and overlong optional company values', async () => {
    setFormValues({
      name: '   ',
      email: 'not an email',
      company: 'x'.repeat(121),
      enquiryType: 'Brand Collaboration',
      subject: '   ',
      message: 'short',
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement;
    expect(button.disabled).toBeFalse();
    button.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('not just spaces');
    expect(text).toContain('valid email address');
    expect(text).toContain('120 characters or fewer');
    expect(text).toContain('Message must be at least 10 characters');
    expect(fixture.nativeElement.querySelector('#contact-subject-error')).toBeNull();
    expect(emailService.submit).not.toHaveBeenCalled();
  });

  it('clears field validation errors once valid values are entered and submits the enquiry', async () => {
    await submitAndWait();
    expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBeGreaterThan(0);
    expect(emailService.submit).not.toHaveBeenCalled();

    await fillForm();

    expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBe(0);
    for (const fieldName of ['name', 'email', 'enquiryType', 'message']) {
      const field = fixture.nativeElement.querySelector(`[name="${fieldName}"]`) as HTMLElement;
      expect(field.getAttribute('aria-invalid')).toBe('false');
    }

    await submitAndWait();
    expect(emailService.submit).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.querySelector('.toast-success')).not.toBeNull();
  });

  it('sends the entered form fields for legacy payload mapping and clears only after acceptance', async () => {
    await fillForm();
    await submitAndWait();

    expect(emailService.submit).toHaveBeenCalledOnceWith({
      name: 'Morgan Lee',
      email: 'morgan@example.com',
      company: 'Stark Industries',
      enquiryType: 'Brand Collaboration',
      subject: 'A multiverse campaign',
      message: 'Hello team,\n\nI would love to discuss a campaign.',
    });
    expect(fixture.nativeElement.textContent).toContain('Enquiry sent successfully');
    expect((fixture.nativeElement.querySelector('[name="name"]') as HTMLInputElement).value).toBe(
      '',
    );
    expect((fixture.nativeElement.querySelector('[name="company"]') as HTMLInputElement).value).toBe(
      '',
    );
    expect((fixture.nativeElement.querySelector('[name="message"]') as HTMLTextAreaElement).value).toBe(
      '',
    );
    expect(fixture.nativeElement.querySelector('a[href^="mailto:"]')?.getAttribute('href')).toBe(
      `mailto:${defaultAppConfig.contactEmailAddress}`,
    );
    expect(fixture.nativeElement.querySelector(`a[href="${defaultAppConfig.brand.instagramUrl}"]`)).not.toBeNull();
  });

  it('allows submission when the optional subject is left blank', async () => {
    await fillForm();
    setFormValues({ subject: '   ' });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    await submitAndWait();

    expect(emailService.submit).toHaveBeenCalledOnceWith({
      name: 'Morgan Lee',
      email: 'morgan@example.com',
      company: 'Stark Industries',
      enquiryType: 'Brand Collaboration',
      subject: '',
      message: 'Hello team,\n\nI would love to discuss a campaign.',
    });
    expect(fixture.nativeElement.querySelector('.toast-success')).not.toBeNull();
  });

  it('preserves entered values on failure and lets the visitor retry from the error toast', async () => {
    emailService.submit.and.returnValues(
      Promise.reject(new Error('service unavailable')),
      Promise.resolve(),
    );
    await fillForm();
    await submitAndWait();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Failed to send',
    );
    expect((fixture.nativeElement.querySelector('[name="name"]') as HTMLInputElement).value).toBe(
      'Morgan Lee',
    );
    expect((fixture.nativeElement.querySelector('[name="company"]') as HTMLInputElement).value).toBe(
      'Stark Industries',
    );
    expect((fixture.nativeElement.querySelector('[name="message"]') as HTMLTextAreaElement).value).toBe(
      'Hello team,\n\nI would love to discuss a campaign.',
    );

    (fixture.nativeElement.querySelector('.toast-retry') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(emailService.submit).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.querySelector('.toast-success')).not.toBeNull();
  });

  it('allows closing a toast without clearing entered data', async () => {
    emailService.submit.and.returnValue(Promise.reject(new Error('service unavailable')));
    await fillForm();
    await submitAndWait();

    (fixture.nativeElement.querySelector('.toast-close') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.toast-region')).toBeNull();
    expect((fixture.nativeElement.querySelector('[name="name"]') as HTMLInputElement).value).toBe(
      'Morgan Lee',
    );
  });

  it('dismisses the success toast after five seconds', fakeAsync(() => {
    fillFormSync();
    flushMicrotasks();
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    flushMicrotasks();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.toast-success')).not.toBeNull();

    tick(CONTACT_SUCCESS_TOAST_DURATION_MS - 1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.toast-success')).not.toBeNull();

    tick(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.toast-region')).toBeNull();
  }));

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

  it('silently ignores a form with the hidden honeypot filled', async () => {
    await fillForm();
    const honeypot = fixture.nativeElement.querySelector('[name="website"]') as HTMLInputElement;
    honeypot.value = 'automated submission';
    honeypot.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    await submitAndWait();

    expect(emailService.submit).not.toHaveBeenCalled();
    expect((fixture.nativeElement.querySelector('[name="name"]') as HTMLInputElement).value).toBe(
      'Morgan Lee',
    );
  });
});
