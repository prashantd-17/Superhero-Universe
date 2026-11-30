import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_CONFIG, defaultAppConfig } from '../../config/app-config';
import { ContactFormData } from '../../models/contact';
import {
  CONTACT_SUBMISSION_TIMEOUT_MS,
  ContactEmailService,
} from './contact-email.service';

const enquiry: ContactFormData = {
  name: 'Morgan Lee',
  email: 'morgan@example.com',
  company: 'Wayne Enterprises',
  enquiryType: 'Brand Collaboration',
  subject: 'A multiverse campaign',
  message: 'Hello team,\n\nI would love to discuss a campaign.',
};

const expectedLegacyPayload = {
  name: 'Morgan Lee',
  email: 'morgan@example.com',
  message:
    'Enquiry type: Brand Collaboration\n' +
    'Subject: A multiverse campaign\n' +
    'Company / Brand Name: Wayne Enterprises\n\n' +
    'Hello team,\n\nI would love to discuss a campaign.',
};

describe('ContactEmailService', () => {
  let service: ContactEmailService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_CONFIG, useValue: defaultAppConfig },
      ],
    });
    service = TestBed.inject(ContactEmailService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends only the legacy three-field payload and accepts an HTTP acknowledgement', async () => {
    const completion = service.submit(enquiry);
    const request = http.expectOne(defaultAppConfig.contactEmailEndpoint);

    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('Content-Type')).toBe('text/plain;charset=UTF-8');
    expect(request.request.withCredentials).toBeFalse();
    expect(JSON.parse(request.request.body as string)).toEqual(expectedLegacyPayload);
    expect(Object.keys(JSON.parse(request.request.body as string))).toEqual([
      'name',
      'email',
      'message',
    ]);

    request.flush('accepted', { status: 202, statusText: 'Accepted' });
    await expectAsync(completion).toBeResolved();
  });

  it('folds subject and enquiry type but omits a blank optional company name', async () => {
    const completion = service.submit({ ...enquiry, company: '   ' });
    const request = http.expectOne(defaultAppConfig.contactEmailEndpoint);
    const body = JSON.parse(request.request.body as string) as Record<string, string>;

    expect(body).toEqual({
      name: 'Morgan Lee',
      email: 'morgan@example.com',
      message:
        'Enquiry type: Brand Collaboration\n' +
        'Subject: A multiverse campaign\n\n' +
        'Hello team,\n\nI would love to discuss a campaign.',
    });
    request.flush('', { status: 204, statusText: 'No Content' });
    await expectAsync(completion).toBeResolved();
  });

  it('omits a blank optional subject from the composed legacy message', async () => {
    const completion = service.submit({ ...enquiry, subject: '   ', company: '' });
    const request = http.expectOne(defaultAppConfig.contactEmailEndpoint);

    expect(JSON.parse(request.request.body as string)).toEqual({
      name: 'Morgan Lee',
      email: 'morgan@example.com',
      message:
        'Enquiry type: Brand Collaboration\n\n' +
        'Hello team,\n\nI would love to discuss a campaign.',
    });
    request.flush('accepted', { status: 202, statusText: 'Accepted' });
    await expectAsync(completion).toBeResolved();
  });

  it('trims name, email and subject without changing the entered message', async () => {
    const completion = service.submit({
      ...enquiry,
      name: '  Morgan Lee  ',
      email: '  morgan@example.com  ',
      subject: '  A multiverse campaign  ',
    });
    const request = http.expectOne(defaultAppConfig.contactEmailEndpoint);
    const body = JSON.parse(request.request.body as string) as {
      name: string;
      email: string;
      message: string;
    };

    expect(body.name).toBe('Morgan Lee');
    expect(body.email).toBe('morgan@example.com');
    expect(body.message).toContain('Subject: A multiverse campaign\n');
    expect(body.message).toContain('Hello team,\n\nI would love to discuss a campaign.');
    request.flush('accepted', { status: 200, statusText: 'OK' });
    await expectAsync(completion).toBeResolved();
  });

  it('allows a 60-second timeout for the Render service cold start', () => {
    expect(CONTACT_SUBMISSION_TIMEOUT_MS).toBe(60_000);
  });

  it('rejects non-2xx responses rather than reporting endpoint acknowledgement', async () => {
    const completion = service.submit(enquiry);
    http.expectOne(defaultAppConfig.contactEmailEndpoint).flush('Unavailable', {
      status: 503,
      statusText: 'Service Unavailable',
    });

    await expectAsync(completion).toBeRejected();
  });

  it('rejects a 2xx response whose JSON explicitly reports that the request was not accepted', async () => {
    const completion = service.submit(enquiry);
    http.expectOne(defaultAppConfig.contactEmailEndpoint).flush('{"accepted":false}', {
      status: 200,
      statusText: 'OK',
    });

    await expectAsync(completion).toBeRejected();
  });
});
