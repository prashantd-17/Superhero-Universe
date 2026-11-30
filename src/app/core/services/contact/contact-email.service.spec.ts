import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_CONFIG, defaultAppConfig } from '../../config/app-config';
import { ContactFormData } from '../../models/contact';
import { ContactEmailService } from './contact-email.service';

const enquiry: ContactFormData = {
  name: 'Morgan Lee',
  email: 'morgan@example.com',
  enquiryType: 'Brand Collaboration',
  subject: 'A multiverse campaign',
  message: 'Hello team,\n\nI would love to discuss a campaign.',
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

  it('posts every field as the portfolio-compatible JSON text payload and accepts a 2xx response', async () => {
    const completion = service.submit(enquiry);
    const request = http.expectOne(defaultAppConfig.contactEmailEndpoint);

    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('Content-Type')).toBe('text/plain;charset=UTF-8');
    expect(request.request.withCredentials).toBeFalse();
    expect(JSON.parse(request.request.body as string)).toEqual(enquiry);

    request.flush('{"accepted":true}', { status: 202, statusText: 'Accepted' });
    await expectAsync(completion).toBeResolved();
  });

  it('rejects non-2xx responses rather than reporting acceptance', async () => {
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
