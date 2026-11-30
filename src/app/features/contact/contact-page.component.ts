import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  QueryList,
  ViewChild,
  ViewChildren,
  inject,
  signal,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { TimeoutError } from 'rxjs';
import { APP_CONFIG } from '../../core/config/app-config';
import {
  CONTACT_ENQUIRY_TYPES,
  ContactFormData,
  emptyContactFormData,
} from '../../core/models/contact';
import { ContactEmailService } from '../../core/services/contact/contact-email.service';
import { SeoService } from '../../core/services/seo/seo.service';

type SubmissionState = 'idle' | 'submitting' | 'success' | 'failure';

export const CONTACT_SUCCESS_TOAST_DURATION_MS = 5_000;

/** Premium contact and brand-collaboration page for the fan community. */
@Component({
  selector: 'app-contact-page',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (submissionState() === 'success' || submissionState() === 'failure') {
      <div class="toast-region">
        @if (submissionState() === 'success') {
          <div class="toast toast-success" role="status">
            <span class="toast-icon" aria-hidden="true">✓</span>
            <p>Enquiry sent successfully!</p>
            <button
              class="toast-close"
              type="button"
              aria-label="Dismiss success message"
              (click)="dismissToast()"
            >
              ×
            </button>
          </div>
        } @else {
          <div class="toast toast-error" role="alert">
            <span class="toast-icon" aria-hidden="true">!</span>
            <div class="toast-copy">
              <p>{{ failureMessage() }}</p>
              <button class="toast-retry" type="button" (click)="retrySubmission()">
                Try again
              </button>
            </div>
            <button
              class="toast-close"
              type="button"
              aria-label="Dismiss error message"
              (click)="dismissToast()"
            >
              ×
            </button>
          </div>
        }
      </div>
    }

    <section class="contact-page" aria-labelledby="contact-title">

      <div class="container contact-container">
        <header class="contact-heading">
          <div>
            <p class="kicker">The signal is open</p>
            <h1 id="contact-title" class="page-title">
              Let's make something <span>iconic.</span>
            </h1>
          </div>
          <p class="page-intro">
            Have a collaboration in mind, a story to share, or a question about the universe?
            Send a note — every enquiry is welcome.
          </p>
        </header>

        <div class="contact-layout">
          <aside class="contact-brief" aria-labelledby="brief-title">
            <div class="brief-topline">
              <span class="brief-index">01 / OPEN CHANNEL</span>
              <span class="signal-dot" aria-hidden="true"></span>
            </div>
            <h2 id="brief-title" class="brief-title">Good stories start with a conversation.</h2>
            <p class="brief-copy">
              The Superhero Universe brings Marvel and DC fans together through character files,
              cinema, comics and community. If your idea belongs here, let's talk.
            </p>

            <p class="list-label">A good fit for</p>
            <ul class="enquiry-list">
              <li><span class="list-mark mark-marvel" aria-hidden="true"></span>Brand collaborations</li>
              <li><span class="list-mark mark-dc" aria-hidden="true"></span>Sponsorships &amp; partnerships</li>
              <li><span class="list-mark mark-cosmic" aria-hidden="true"></span>Content &amp; community projects</li>
              <li><span class="list-mark mark-accent" aria-hidden="true"></span>Promotion, ideas &amp; questions</li>
            </ul>

            <div class="brief-footer">
              <span class="brief-footer-mark" aria-hidden="true">✦</span>
              <span>Independent fan community · Open to the multiverse</span>
            </div>
          </aside>

          <div class="contact-card">
            <div class="card-heading">
              <div>
                <p class="card-kicker">02 / TRANSMISSION</p>
                <h2 id="contact-form-title" class="form-title">Send an enquiry</h2>
              </div>
              <span class="form-required-note"><span aria-hidden="true">*</span> Required</span>
            </div>

            <form
              #contactForm="ngForm"
              class="contact-form"
              novalidate
              [attr.aria-busy]="submissionState() === 'submitting' ? 'true' : null"
              (ngSubmit)="onSubmit(contactForm)"
              (input)="onFormEdit()"
              (change)="onFormEdit()"
            >
              <div class="sr-only" aria-hidden="true">
                <label for="contact-website">Leave this field empty</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabindex="-1"
                  autocomplete="off"
                  [(ngModel)]="honeypotValue"
                />
              </div>

              <fieldset class="field-grid" [disabled]="submissionState() === 'submitting'">
                <div class="field">
                  <label for="contact-name">Full name <span aria-hidden="true">*</span></label>
                  <input
                    #contactField
                    #nameModel="ngModel"
                    id="contact-name"
                    name="name"
                    type="text"
                    [(ngModel)]="formData.name"
                    placeholder="Your name"
                    autocomplete="name"
                    maxlength="100"
                    [pattern]="nonWhitespacePattern"
                    required
                    [attr.aria-invalid]="nameModel.invalid && (nameModel.touched || nameModel.dirty)"
                    [attr.aria-describedby]="nameModel.invalid && (nameModel.touched || nameModel.dirty) ? 'contact-name-error' : null"
                  />
                  @if (nameModel.invalid && (nameModel.touched || nameModel.dirty)) {
                    <span id="contact-name-error" class="field-error">
                      @if (nameModel.errors?.['maxlength']) {
                        Name must be 100 characters or fewer.
                      } @else {
                        Please enter your name (not just spaces).
                      }
                    </span>
                  }
                </div>

                <div class="field">
                  <label for="contact-email">Email address <span aria-hidden="true">*</span></label>
                  <input
                    #contactField
                    #emailModel="ngModel"
                    id="contact-email"
                    name="email"
                    type="email"
                    email
                    [(ngModel)]="formData.email"
                    placeholder="you@example.com"
                    autocomplete="email"
                    inputmode="email"
                    maxlength="254"
                    required
                    [attr.aria-invalid]="emailModel.invalid && (emailModel.touched || emailModel.dirty)"
                    [attr.aria-describedby]="emailModel.invalid && (emailModel.touched || emailModel.dirty) ? 'contact-email-error' : null"
                  />
                  @if (emailModel.invalid && (emailModel.touched || emailModel.dirty)) {
                    <span id="contact-email-error" class="field-error">
                      @if (emailModel.errors?.['required']) {
                        Please enter your email address.
                      } @else if (emailModel.errors?.['maxlength']) {
                        Email addresses must be 254 characters or fewer.
                      } @else {
                        Please enter a valid email address without spaces.
                      }
                    </span>
                  }
                </div>

                <div class="field">
                  <label for="contact-company">Company / Brand Name <span class="field-optional">Optional</span></label>
                  <input
                    #contactField
                    #companyModel="ngModel"
                    id="contact-company"
                    name="company"
                    type="text"
                    [(ngModel)]="formData.company"
                    placeholder="Your company or brand"
                    autocomplete="organization"
                    maxlength="120"
                    [attr.aria-invalid]="companyModel.invalid && (companyModel.touched || companyModel.dirty)"
                    [attr.aria-describedby]="companyModel.invalid && (companyModel.touched || companyModel.dirty) ? 'contact-company-error' : null"
                  />
                  @if (companyModel.invalid && (companyModel.touched || companyModel.dirty)) {
                    <span id="contact-company-error" class="field-error">
                      Company / brand name must be 120 characters or fewer.
                    </span>
                  }
                </div>

                <div class="field">
                  <label for="contact-type">Enquiry type <span aria-hidden="true">*</span></label>
                  <select
                    #contactField
                    #typeModel="ngModel"
                    id="contact-type"
                    name="enquiryType"
                    [(ngModel)]="formData.enquiryType"
                    required
                    [attr.aria-invalid]="typeModel.invalid && (typeModel.touched || typeModel.dirty)"
                    [attr.aria-describedby]="typeModel.invalid && (typeModel.touched || typeModel.dirty) ? 'contact-type-error' : null"
                  >
                    <option value="" disabled>Select an enquiry type</option>
                    @for (type of enquiryTypes; track type) {
                      <option [value]="type">{{ type }}</option>
                    }
                  </select>
                  @if (typeModel.invalid && (typeModel.touched || typeModel.dirty)) {
                    <span id="contact-type-error" class="field-error">Please choose an enquiry type.</span>
                  }
                </div>

                <div class="field">
                  <label for="contact-subject">Subject <span class="field-optional">Optional</span></label>
                  <input
                    #contactField
                    #subjectModel="ngModel"
                    id="contact-subject"
                    name="subject"
                    type="text"
                    [(ngModel)]="formData.subject"
                    placeholder="What would you like to discuss? (optional)"
                    maxlength="160"
                    [attr.aria-invalid]="subjectModel.invalid && (subjectModel.touched || subjectModel.dirty)"
                    [attr.aria-describedby]="subjectModel.invalid && (subjectModel.touched || subjectModel.dirty) ? 'contact-subject-error' : null"
                  />
                  @if (subjectModel.invalid && (subjectModel.touched || subjectModel.dirty)) {
                    <span id="contact-subject-error" class="field-error">
                      Subject must be 160 characters or fewer.
                    </span>
                  }
                </div>

                <div class="field field-message">
                  <label for="contact-message">Message <span aria-hidden="true">*</span></label>
                  <textarea
                    #contactField
                    #messageModel="ngModel"
                    id="contact-message"
                    name="message"
                    [(ngModel)]="formData.message"
                    placeholder="Share the details, goals, timing, or anything else that would help us understand your enquiry…"
                    rows="6"
                    minlength="10"
                    maxlength="5000"
                    [pattern]="nonWhitespacePattern"
                    required
                    [attr.aria-invalid]="messageModel.invalid && (messageModel.touched || messageModel.dirty)"
                    [attr.aria-describedby]="messageModel.invalid && (messageModel.touched || messageModel.dirty) ? 'contact-message-error contact-message-hint' : 'contact-message-hint'"
                  ></textarea>
                  @if (messageModel.invalid && (messageModel.touched || messageModel.dirty)) {
                    <span id="contact-message-error" class="field-error">
                      @if (messageModel.errors?.['maxlength']) {
                        Message must be 5,000 characters or fewer.
                      } @else if (messageModel.errors?.['minlength']) {
                        Message must be at least 10 characters.
                      } @else {
                        Please add a message (not just spaces).
                      }
                    </span>
                  }
                  <span id="contact-message-hint" class="field-hint">Please don't include sensitive personal information.</span>
                </div>
              </fieldset>

              <div class="form-actions">
                <button
                  class="btn btn-primary submit-button"
                  type="submit"
                  [disabled]="submissionState() === 'submitting'"
                >
                  @if (submissionState() === 'submitting') {
                    <span class="spinner" aria-hidden="true"></span>
                    <span>Sending enquiry…</span>
                  } @else {
                    <span>Send enquiry</span>
                    <span class="button-arrow" aria-hidden="true">&#8594;</span>
                  }
                </button>
                @if (submissionState() === 'submitting') {
                  <span class="sending-note" role="status" aria-live="polite">
                    Sending your enquiry…
                  </span>
                }
              </div>
            </form>

            <nav class="contact-alternatives" aria-label="Other ways to contact us">
              <span>Prefer another channel?</span>
              <a [href]="'mailto:' + config.contactEmailAddress">Email {{ config.contactEmailAddress }}</a>
              <a [href]="config.brand.instagramUrl" target="_blank" rel="noopener noreferrer">
                Instagram {{ config.brand.instagramHandle }}
              </a>
            </nav>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }

    .contact-page {
      padding-block: clamp(2.75rem, 6vw, 5.5rem) clamp(3.5rem, 7vw, 6.5rem);
    }

    .contact-heading {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      column-gap: var(--grid-gap);
      row-gap: 1rem;
      align-items: end;
      padding-bottom: clamp(1.5rem, 3vw, 2.5rem);
      margin-bottom: clamp(1.5rem, 3vw, 2.5rem);
      border-bottom: 1px solid var(--line);
    }

    .contact-heading > div { grid-column: 1 / span 7; }
    .contact-heading .kicker { margin-bottom: 0.85rem; }

    .page-title {
      max-width: 11ch;
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(3.25rem, 7.4vw, 7rem);
      font-weight: 500;
      letter-spacing: -0.065em;
      line-height: 0.9;
      text-wrap: balance;
    }

    .page-title span {
      color: var(--accent);
      font-style: italic;
    }

    .page-intro {
      grid-column: 9 / -1;
      max-width: 36ch;
      margin: 0 0 0.25rem;
      color: var(--text-1);
      font-size: clamp(1rem, 1.5vw, 1.16rem);
      line-height: 1.7;
    }

    .contact-layout {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      align-items: start;
      gap: var(--grid-gap);
    }

    .contact-brief,
    .contact-card {
      min-width: 0;
      border: 1px solid var(--text-0);
      border-radius: var(--radius);
    }

    .contact-brief {
      grid-column: 1 / span 4;
      position: sticky;
      top: 96px;
      padding: clamp(1.25rem, 2.4vw, 2rem);
      background: var(--ink);
      color: var(--paper-soft);
    }

    .contact-card {
      grid-column: 6 / -1;
      padding: clamp(1.25rem, 3vw, 2.35rem);
      background: var(--panel);
      box-shadow: 4px 4px 0 var(--ink);
    }

    .brief-topline,
    .card-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .brief-index,
    .card-kicker {
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.65rem;
      font-weight: 500;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .brief-index { color: #c7c1b5; }

    .signal-dot {
      width: 8px;
      height: 8px;
      flex: 0 0 auto;
      background: #92b49a;
    }

    .brief-title {
      margin: clamp(1.4rem, 3vw, 2rem) 0 0.8rem;
      font-family: var(--font-display);
      font-size: clamp(1.55rem, 2.5vw, 2.2rem);
      font-weight: 500;
      letter-spacing: -0.035em;
      line-height: 1.08;
      text-wrap: balance;
    }

    .brief-copy {
      margin: 0;
      color: #d3cec2;
      font-size: 0.9rem;
      line-height: 1.7;
    }

    .list-label {
      margin: 1.9rem 0 0.85rem;
      color: #aaa397;
      font-family: var(--font-ui);
      font-size: 0.63rem;
      font-weight: 500;
      letter-spacing: 0.07em;
      text-transform: uppercase;
    }

    .enquiry-list {
      display: grid;
      gap: 0.85rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .enquiry-list li {
      display: flex;
      align-items: flex-start;
      gap: 0.7rem;
      color: var(--paper-soft);
      font-size: 0.86rem;
      line-height: 1.45;
    }

    .list-mark {
      width: 7px;
      height: 7px;
      flex: 0 0 auto;
      margin-top: 0.36rem;
      background: var(--accent);
    }

    .mark-marvel { background: var(--marvel); }
    .mark-dc { background: #8daed0; }
    .mark-cosmic { background: #afa1c8; }
    .mark-accent { background: #e27863; }

    .brief-footer {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid rgba(255, 253, 248, 0.22);
      color: #c7c1b5;
      font-size: 0.7rem;
      line-height: 1.5;
    }

    .brief-footer-mark { color: #e27863; }

    .card-heading {
      align-items: flex-end;
      margin-bottom: 1.5rem;
    }

    .card-kicker { margin: 0 0 0.45rem; }

    .form-title {
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(1.7rem, 3vw, 2.4rem);
      font-weight: 500;
      letter-spacing: -0.04em;
      line-height: 1.05;
    }

    .form-required-note {
      flex: 0 0 auto;
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.68rem;
    }

    .form-required-note span,
    .field label > span:not(.field-optional) { color: var(--accent); }

    .field label .field-optional {
      color: var(--text-2);
      font-size: 0.68rem;
      font-weight: 400;
    }

    .toast-region {
      position: fixed;
      z-index: 1000;
      top: max(1rem, env(safe-area-inset-top));
      right: max(1rem, env(safe-area-inset-right));
      width: min(33rem, calc(100vw - 2rem));
      pointer-events: none;
    }

    .toast {
      display: flex;
      align-items: flex-start;
      gap: 0.8rem;
      padding: 1rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--panel);
      color: var(--text-0);
      box-shadow: 4px 4px 0 var(--ink);
      font-size: 0.86rem;
      line-height: 1.55;
      pointer-events: auto;
    }

    .toast p { margin: 0; }

    .toast-icon {
      display: grid;
      place-items: center;
      width: 1.35rem;
      height: 1.35rem;
      flex: 0 0 auto;
      border: 1px solid currentColor;
      font-weight: 700;
    }

    .toast-success { border-left: 4px solid #52785a; }
    .toast-success .toast-icon { color: #52785a; }
    .toast-error { border-left: 4px solid var(--accent); }
    .toast-error .toast-icon { color: var(--accent); }
    .toast-copy { display: grid; gap: 0.7rem; }

    .toast-close {
      align-self: flex-start;
      flex: 0 0 auto;
      min-width: 2rem;
      min-height: 2rem;
      margin-left: auto;
      border: 0;
      background: transparent;
      color: currentColor;
      font-size: 1.35rem;
      cursor: pointer;
    }

    .toast-retry {
      justify-self: start;
      min-height: 38px;
      padding: 0.4rem 0.7rem;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: transparent;
      color: var(--accent);
      font: 500 0.68rem/1.2 var(--font-ui);
      text-transform: uppercase;
      cursor: pointer;
    }

    .toast-retry:hover { background: var(--accent-soft); }

    .contact-alternatives {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.7rem 1rem;
      margin-top: 1.1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--line);
      color: var(--text-2);
      font-size: 0.76rem;
    }

    .contact-alternatives a {
      color: var(--accent);
      text-decoration: none;
    }

    .contact-alternatives a:hover { text-decoration: underline; }

    .contact-form { display: grid; gap: 1.25rem; }

    .field-grid {
      display: grid;
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.15rem 1rem;
    }

    .field {
      display: flex;
      min-width: 0;
      flex-direction: column;
      gap: 0.48rem;
    }

    .field-message { grid-column: 1 / -1; }

    .field label {
      color: var(--text-0);
      font-family: var(--font-ui);
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 0.015em;
    }

    .field input,
    .field select,
    .field textarea {
      width: 100%;
      min-width: 0;
      border: 1px solid var(--panel-border);
      border-radius: var(--radius);
      padding: 0.82rem 0.9rem;
      background: var(--bg-1);
      color: var(--text-0);
      font: 400 0.9rem/1.45 var(--font-body);
      transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
    }

    .field input,
    .field select { min-height: 48px; }
    .field textarea { min-height: 155px; resize: vertical; }

    .field input::placeholder,
    .field textarea::placeholder { color: var(--text-2); opacity: 1; }

    .field select:invalid { color: var(--text-2); }
    .field select option { color: var(--text-0); background: var(--bg-1); }

    .field input:focus,
    .field select:focus,
    .field textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 2px var(--accent-soft);
    }

    .field input[aria-invalid='true'],
    .field select[aria-invalid='true'],
    .field textarea[aria-invalid='true'] { border-color: #a83228; }

    .field-error { color: #a83228; font-size: 0.74rem; }
    .field-hint { color: var(--text-2); font-size: 0.7rem; }

    .form-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.9rem 1.1rem;
      padding-top: 0.15rem;
    }

    .submit-button { min-width: 190px; min-height: 48px; }
    .submit-button:disabled { opacity: 0.48; cursor: not-allowed; box-shadow: none; transform: none; }
    .button-arrow { font-size: 1rem; transition: transform 160ms ease; }
    .submit-button:hover:not(:disabled) .button-arrow { transform: translateX(3px); }

    .spinner {
      width: 15px;
      height: 15px;
      border: 2px solid rgba(255, 253, 248, 0.45);
      border-top-color: #fffdf8;
      border-radius: 50%;
      animation: spin 0.75s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .delivery-note,
    .sending-note { color: var(--text-2); font-size: 0.74rem; line-height: 1.45; }

    @media (max-width: 980px) {
      .contact-heading > div,
      .page-intro { grid-column: 1 / -1; }
      .page-intro { max-width: 54ch; }
      .contact-layout { grid-template-columns: 1fr; }
      .contact-brief,
      .contact-card { grid-column: 1 / -1; }
      .contact-brief { position: relative; top: auto; }
      .enquiry-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    @media (max-width: 600px) {
      .contact-page { padding-top: 2.25rem; }
      .contact-heading { margin-bottom: 1.5rem; }
      .page-title { font-size: clamp(3.15rem, 15vw, 5.2rem); }
      .contact-alternatives { align-items: flex-start; flex-direction: column; }
      .enquiry-list,
      .field-grid { grid-template-columns: 1fr; }
      .field-message { grid-column: auto; }
      .card-heading { align-items: flex-start; }
      .form-required-note { padding-top: 0.25rem; }
      .form-actions { align-items: stretch; flex-direction: column; }
      .submit-button { width: 100%; }
      .sending-note { text-align: center; }
    }

    @media (prefers-reduced-motion: reduce) {
      .spinner { animation: none; }
      .button-arrow { transition: none; }
    }

  `,
})
export class ContactPageComponent {
  private readonly contactEmail = inject(ContactEmailService);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);
  private successToastTimer: ReturnType<typeof setTimeout> | undefined;

  @ViewChild(NgForm) private contactForm?: NgForm;
  @ViewChildren('contactField', { read: ElementRef })
  private contactFields!: QueryList<ElementRef<HTMLElement>>;

  protected readonly config = inject(APP_CONFIG);
  protected readonly enquiryTypes = CONTACT_ENQUIRY_TYPES;
  protected readonly nonWhitespacePattern = /\S/;
  protected readonly submissionState = signal<SubmissionState>('idle');
  protected readonly failureMessage = signal('');
  protected formData: ContactFormData = emptyContactFormData();
  protected honeypotValue = '';

  constructor() {
    this.destroyRef.onDestroy(() => this.clearSuccessToastTimer());
    this.seo.apply({
      title: 'Contact & Brand Collaborations',
      description:
        'Contact The Superhero Universe for brand collaborations, sponsorships, content partnerships, community projects and general enquiries.',
      path: '/contact',
    });
  }

  protected async onSubmit(form: NgForm): Promise<void> {
    if (this.submissionState() === 'submitting') return;
    if (form.invalid) {
      this.markInvalidFieldsAndFocusFirst(form);
      return;
    }

    // Basic honeypot protection. The field is hidden from people and assistive tech.
    if (this.honeypotValue.trim()) return;

    const data: ContactFormData = {
      name: this.formData.name.trim(),
      email: this.formData.email.trim(),
      company: this.formData.company?.trim() ?? '',
      enquiryType: this.formData.enquiryType,
      subject: this.formData.subject.trim(),
      // Preserve the entered message exactly, including paragraph breaks.
      message: this.formData.message,
    };

    if (!data.name || !data.email || !data.message.trim()) {
      this.markInvalidFieldsAndFocusFirst(form);
      return;
    }

    this.clearSuccessToastTimer();
    this.failureMessage.set('');

    // Show the success toast immediately so the user gets instant feedback.
    this.formData = emptyContactFormData();
    this.honeypotValue = '';
    form.resetForm(this.formData);
    this.submissionState.set('success');
    this.scheduleSuccessToastDismissal();

    // Fire the API call in the background — do not block the UI.
    this.contactEmail.submit(data).catch((error: unknown) => {
      // If the background send fails, replace the success toast with an error.
      this.clearSuccessToastTimer();
      this.failureMessage.set(this.describeSubmissionError(error));
      this.submissionState.set('failure');
    });
  }

  protected retrySubmission(): void {
    if (this.contactForm) void this.onSubmit(this.contactForm);
  }

  protected dismissToast(): void {
    this.clearSuccessToastTimer();
    this.submissionState.set('idle');
  }

  protected onFormEdit(): void {
    if (this.submissionState() === 'success' || this.submissionState() === 'failure') {
      this.dismissToast();
    }
  }

  private markInvalidFieldsAndFocusFirst(form: NgForm): void {
    form.control.markAllAsTouched();
    const firstInvalid = this.contactFields?.toArray().find(({ nativeElement }) => {
      const controlName = nativeElement.getAttribute('name');
      return !!controlName && form.controls[controlName]?.invalid;
    });
    firstInvalid?.nativeElement.focus();
  }

  private describeSubmissionError(error: unknown): string {
    if (error instanceof TimeoutError) {
      return 'Request timed out. Please try again.';
    }

    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'Connection failed. Please check your network and try again.';
      }
      return `Something went wrong (HTTP ${error.status}). Please try again.`;
    }

    return 'Failed to send enquiry. Please try again.';
  }

  private scheduleSuccessToastDismissal(): void {
    this.clearSuccessToastTimer();
    this.successToastTimer = setTimeout(() => {
      if (this.submissionState() === 'success') this.submissionState.set('idle');
      this.successToastTimer = undefined;
    }, CONTACT_SUCCESS_TOAST_DURATION_MS);
  }

  private clearSuccessToastTimer(): void {
    if (this.successToastTimer !== undefined) {
      clearTimeout(this.successToastTimer);
      this.successToastTimer = undefined;
    }
  }
}
