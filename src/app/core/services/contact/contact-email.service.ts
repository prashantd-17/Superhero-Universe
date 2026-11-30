import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, map, timeout } from 'rxjs';
import { APP_CONFIG } from '../../config/app-config';
import { ContactFormData } from '../../models/contact';

/** The browser must not leave a submission spinner running indefinitely. */
export const CONTACT_SUBMISSION_TIMEOUT_MS = 15_000;

/**
 * Sends the contact form to the owner's existing external email endpoint.
 *
 * This deliberately mirrors the portfolio's sendBeacon payload contract:
 * JSON serialized as text/plain. HttpClient uses Angular's configured fetch
 * backend so the response can be checked; sendBeacon's boolean cannot confirm
 * that the service accepted a message. A 2xx response confirms endpoint
 * acceptance only, not delivery to the recipient's mailbox.
 */
@Injectable({ providedIn: 'root' })
export class ContactEmailService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = inject(APP_CONFIG).contactEmailEndpoint;

  async submit(data: ContactFormData): Promise<void> {
    this.assertEndpointConfigured();

    const payload = JSON.stringify({
      name: data.name,
      email: data.email,
      enquiryType: data.enquiryType,
      subject: data.subject,
      message: data.message,
    } satisfies ContactFormData);

    await firstValueFrom(
      this.http
        .post(this.endpoint, payload, {
          headers: new HttpHeaders({
            // Match the portfolio's Blob([JSON.stringify(data)], { type: 'text/plain' })
            // request. This is a CORS-safelisted content type (no preflight needed).
            'Content-Type': 'text/plain;charset=UTF-8',
            Accept: 'application/json, text/plain',
          }),
          observe: 'response',
          responseType: 'text',
          withCredentials: false,
        })
        .pipe(
          timeout({ first: CONTACT_SUBMISSION_TIMEOUT_MS }),
          map((response) => this.assertAcceptedResponse(response)),
        ),
    );
  }

  private assertEndpointConfigured(): void {
    if (!this.endpoint?.trim()) {
      throw new Error('The contact email endpoint has not been configured.');
    }

    const endpointUrl = new URL(this.endpoint);
    if (endpointUrl.protocol !== 'https:') {
      throw new Error('The contact email endpoint must use HTTPS.');
    }
  }

  private assertAcceptedResponse(response: HttpResponse<string>): void {
    if (!response.ok) {
      throw new Error(`The contact service returned HTTP ${response.status}.`);
    }

    const body = response.body?.trim();
    if (!body) {
      // A 2xx response with an empty body (for example HTTP 204) is an
      // acceptance response, not proof that the recipient received the email.
      return;
    }

    let result: unknown;
    try {
      result = JSON.parse(body);
    } catch {
      // Some simple mail relays return a plain-text acknowledgement.
      if (/^(error|failed|failure)\b/i.test(body)) {
        throw new Error('The contact service rejected the enquiry.');
      }
      return;
    }

    if (result === false) {
      throw new Error('The contact service rejected the enquiry.');
    }

    if (result && typeof result === 'object') {
      const resultBody = result as Record<string, unknown>;
      const status = resultBody['status'];
      const rejectedStatus =
        typeof status === 'string' && /^(error|failed|failure|rejected)$/i.test(status.trim());
      if (
        resultBody['success'] === false ||
        resultBody['ok'] === false ||
        resultBody['accepted'] === false ||
        Boolean(resultBody['error']) ||
        rejectedStatus
      ) {
        throw new Error('The contact service rejected the enquiry.');
      }
    }
  }
}
