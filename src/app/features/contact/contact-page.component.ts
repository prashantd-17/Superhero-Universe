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
            <p>
              The contact service acknowledged your enquiry. This does not confirm delivery to the
              recipient’s inbox.
            </p>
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
      <div class="contact-glow contact-glow-marvel" aria-hidden="true"></div>
      <div class="contact-glow contact-glow-dc" aria-hidden="true"></div>

      <div class="container contact-container">
        <header class="contact-heading">
          <div>
            <p class="kicker">The signal is open</p>
            <h1 id="contact-title" class="page-title">
              Let’s make something <span>iconic.</span>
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
              cinema, comics and community. If your idea belongs here, let’s talk.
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
                    pattern="[\s\S]*\S[\s\S]*"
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
                  <label for="contact-subject">Subject <span aria-hidden="true">*</span></label>
                  <input
                    #contactField
                    #subjectModel="ngModel"
                    id="contact-subject"
                    name="subject"
                    type="text"
                    [(ngModel)]="formData.subject"
                    placeholder="What would you like to discuss?"
                    minlength="3"
                    maxlength="160"
                    pattern="[\s\S]*\S[\s\S]*"
                    required
                    [attr.aria-invalid]="subjectModel.invalid && (subjectModel.touched || subjectModel.dirty)"
                    [attr.aria-describedby]="subjectModel.invalid && (subjectModel.touched || subjectModel.dirty) ? 'contact-subject-error' : null"
                  />
                  @if (subjectModel.invalid && (subjectModel.touched || subjectModel.dirty)) {
                    <span id="contact-subject-error" class="field-error">
                      @if (subjectModel.errors?.['maxlength']) {
                        Subject must be 160 characters or fewer.
                      } @else if (subjectModel.errors?.['minlength']) {
                        Subject must be at least 3 characters.
                      } @else {
                        Please add a subject (not just spaces).
                      }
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
                    pattern="[\s\S]*\S[\s\S]*"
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
                  <span id="contact-message-hint" class="field-hint">Please don’t include sensitive personal information.</span>
                </div>
              </fieldset>

              <div class="form-actions">
                <button
                  class="submit-button"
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
                    Connecting to the contact service — the first response may take up to a minute.
                  </span>
                } @else {
                  <span class="delivery-note">
                    If the service acknowledges your request, that still does not confirm inbox delivery.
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
      position: relative;
      isolation: isolate;
      overflow: hidden;
      padding-block: clamp(2.5rem, 6vw, 5rem) clamp(3rem, 7vw, 5.5rem);
      background:
        radial-gradient(70% 55% at 50% 0%, rgba(20, 35, 61, 0.34), transparent 72%),
        linear-gradient(180deg, rgba(7, 10, 18, 0.34), rgba(4, 6, 11, 0.15));
    }

    .contact-glow {
      position: absolute;
      z-index: -1;
      width: min(34rem, 80vw);
      aspect-ratio: 1;
      border-radius: 50%;
      filter: blur(100px);
      opacity: 0.1;
      pointer-events: none;
    }

    .contact-glow-marvel { top: 6rem; left: -23rem; background: var(--marvel); }
    .contact-glow-dc { top: 19rem; right: -24rem; background: var(--dc); }

    .contact-heading {
      display: grid;
      grid-template-columns: minmax(0, 1.25fr) minmax(15rem, 0.75fr);
      align-items: end;
      gap: clamp(1.5rem, 4vw, 3.5rem);
      margin-bottom: clamp(2rem, 4.5vw, 3.5rem);
    }

    .contact-heading .kicker { margin-bottom: 0.85rem; }

    .page-title {
      max-width: 18ch;
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(2rem, 5vw, 4rem);
      font-weight: 800;
      letter-spacing: 0.015em;
      line-height: 1.08;
      text-wrap: balance;
    }

    .page-title span {
      color: transparent;
      background: linear-gradient(100deg, #ff6573 0%, #e4efff 48%, #77a9ff 100%);
      background-clip: text;
      -webkit-background-clip: text;
    }

    .page-intro {
      max-width: 43ch;
      margin: 0 0 0.2rem;
      color: var(--text-1);
      font-size: clamp(0.96rem, 1.5vw, 1.08rem);
      line-height: 1.75;
    }

    .contact-layout {
      display: grid;
      grid-template-columns: minmax(15rem, 0.78fr) minmax(0, 1.22fr);
      align-items: start;
      gap: clamp(1rem, 2.4vw, 2rem);
    }

    .contact-brief,
    .contact-card {
      min-width: 0;
      border: 1px solid var(--panel-border);
      border-radius: 18px;
      background: linear-gradient(145deg, rgba(17, 23, 37, 0.88), rgba(8, 12, 21, 0.93));
      box-shadow: 0 22px 70px -48px rgba(0, 0, 0, 0.9);
    }

    .contact-brief {
      position: sticky;
      top: 84px;
      overflow: hidden;
      padding: clamp(1.3rem, 3vw, 2rem);
    }

    .contact-brief::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, var(--marvel), rgba(168, 85, 247, 0.8), var(--dc));
      opacity: 0.9;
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
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.24em;
    }

    .signal-dot {
      width: 8px;
      height: 8px;
      flex: 0 0 auto;
      border-radius: 50%;
      background: #6ce6b3;
      box-shadow: 0 0 12px rgba(108, 230, 179, 0.65);
    }

    .brief-title {
      margin: clamp(1.3rem, 3vw, 2rem) 0 0.8rem;
      font-family: var(--font-display);
      font-size: clamp(1.3rem, 2.3vw, 1.8rem);
      font-weight: 700;
      letter-spacing: 0.015em;
      line-height: 1.3;
      text-wrap: balance;
    }

    .brief-copy {
      margin: 0;
      color: var(--text-1);
      font-size: 0.9rem;
      line-height: 1.75;
    }

    .list-label {
      margin: 1.8rem 0 0.8rem;
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.22em;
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
      align-items: center;
      gap: 0.7rem;
      color: #d2dae7;
      font-size: 0.86rem;
      line-height: 1.4;
    }

    .list-mark {
      width: 7px;
      height: 7px;
      flex: 0 0 auto;
      border-radius: 2px;
      transform: rotate(45deg);
    }

    .mark-marvel { background: var(--marvel); box-shadow: 0 0 12px rgba(255, 61, 78, 0.45); }
    .mark-dc { background: var(--dc); box-shadow: 0 0 12px rgba(47, 124, 255, 0.45); }
    .mark-cosmic { background: var(--cosmic); box-shadow: 0 0 12px rgba(168, 85, 247, 0.45); }
    .mark-accent { background: var(--accent); box-shadow: 0 0 12px rgba(56, 225, 255, 0.4); }

    .brief-footer {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--panel-border);
      color: var(--text-2);
      font-size: 0.72rem;
      line-height: 1.5;
    }

    .brief-footer-mark { color: #ff9b79; }

    .contact-card {
      padding: clamp(1.25rem, 3vw, 2.2rem);
    }

    .card-heading {
      align-items: flex-end;
      margin-bottom: 1.5rem;
    }

    .card-kicker { margin: 0 0 0.55rem; }

    .form-title {
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(1.35rem, 2.5vw, 1.85rem);
      font-weight: 700;
      letter-spacing: 0.025em;
    }

    .form-required-note {
      flex: 0 0 auto;
      color: var(--text-2);
      font-family: var(--font-ui);
      font-size: 0.73rem;
      letter-spacing: 0.06em;
    }

    .form-required-note span,
    .field label span { color: #ff7885; }

    .field label .field-optional { color: var(--text-2); font-size: 0.72rem; font-weight: 500; }
    .toast-region { position: fixed; z-index: 1000; top: max(1rem, env(safe-area-inset-top)); right: max(1rem, env(safe-area-inset-right)); width: min(33rem, calc(100vw - 2rem)); pointer-events: none; }
    .toast { display: flex; align-items: flex-start; gap: 0.8rem; padding: 1rem; border: 1px solid; border-radius: 14px; box-shadow: 0 18px 50px rgba(0, 0, 0, 0.55); font-size: 0.86rem; line-height: 1.55; pointer-events: auto; }
    .toast p { margin: 0; }
    .toast-icon { display: grid; place-items: center; width: 1.35rem; height: 1.35rem; flex: 0 0 auto; border-radius: 50%; font-weight: 800; }
    .toast-success { color: #c0f8dc; border-color: rgba(108, 230, 179, 0.34); background: rgba(8, 31, 25, 0.97); }
    .toast-success .toast-icon { color: #052015; background: #6ce6b3; }
    .toast-error { color: #ffd0d3; border-color: rgba(255, 90, 105, 0.4); background: rgba(45, 11, 17, 0.97); }
    .toast-error .toast-icon { color: #26090c; background: #ff8290; }
    .toast-copy { display: grid; gap: 0.7rem; }
    .toast-close { align-self: flex-start; flex: 0 0 auto; min-width: 2rem; min-height: 2rem; margin-left: auto; border: 0; background: transparent; color: currentColor; font-size: 1.35rem; cursor: pointer; }
    .toast-retry { justify-self: start; padding: 0.4rem 0.7rem; border: 1px solid rgba(255, 130, 144, 0.5); border-radius: 7px; background: rgba(255, 130, 144, 0.13); color: #fff; font: 700 0.75rem/1.2 var(--font-ui); cursor: pointer; }
    .toast-retry:hover { background: rgba(255, 130, 144, 0.24); }
    .contact-alternatives { display: flex; flex-wrap: wrap; align-items: center; gap: 0.7rem 1rem; margin-top: 1.1rem; padding-top: 1rem; border-top: 1px solid var(--panel-border); color: var(--text-2); font-size: 0.78rem; }
    .contact-alternatives a { color: #c4dcff; text-decoration: none; }
    .contact-alternatives a:hover { color: #fff; text-decoration: underline; }
    .contact-form { display: grid; gap: 1.2rem; }

    .field-grid {
      display: grid;
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.1rem 0.9rem;
    }

    .field { display: flex; min-width: 0; flex-direction: column; gap: 0.48rem; }
    .field-message { grid-column: 1 / -1; }

    .field label {
      color: #dce4f0;
      font-family: var(--font-ui);
      font-size: 0.82rem;
      font-weight: 700;
      letter-spacing: 0.05em;
    }

    .field input,
    .field select,
    .field textarea {
      width: 100%;
      min-width: 0;
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 9px;
      padding: 0.82rem 0.9rem;
      background: rgba(4, 7, 13, 0.58);
      color: var(--text-0);
      font: 400 0.88rem/1.45 var(--font-body);
      transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
    }

    .field input,
    .field select { min-height: 48px; }
    .field textarea { min-height: 155px; resize: vertical; }

    .field input::placeholder,
    .field textarea::placeholder { color: #728096; opacity: 1; }

    .field select:invalid { color: #728096; }
    .field select option { color: var(--text-0); background: var(--bg-1); }

    .field input:focus,
    .field select:focus,
    .field textarea:focus {
      outline: none;
      border-color: rgba(105, 177, 255, 0.72);
      background: rgba(7, 11, 19, 0.88);
      box-shadow: 0 0 0 3px rgba(47, 124, 255, 0.13), 0 0 22px -14px rgba(255, 61, 78, 0.6);
    }

    .field input[aria-invalid='true'],
    .field select[aria-invalid='true'],
    .field textarea[aria-invalid='true'] { border-color: rgba(255, 105, 118, 0.75); }

    .field-error { color: #ff9aa3; font-size: 0.75rem; }
    .field-hint { color: var(--text-2); font-size: 0.72rem; }

    .form-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.9rem 1.1rem;
      padding-top: 0.15rem;
    }

    .submit-button {
      display: inline-flex;
      min-width: 190px;
      min-height: 48px;
      align-items: center;
      justify-content: center;
      gap: 0.8rem;
      padding: 0.75rem 1.15rem;
      border: 1px solid rgba(113, 166, 255, 0.38);
      border-radius: 9px;
      background: linear-gradient(110deg, #ff4758 0%, #a74375 47%, #377ce7 100%);
      color: #fff;
      box-shadow: 0 8px 25px -15px rgba(72, 128, 255, 0.85);
      font-family: var(--font-ui);
      font-size: 0.8rem;
      font-weight: 800;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      cursor: pointer;
      transition: filter 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
    }

    .submit-button:hover:not(:disabled) { filter: brightness(1.12); transform: translateY(-1px); box-shadow: 0 12px 28px -14px rgba(72, 128, 255, 0.95); }
    .submit-button:active:not(:disabled) { transform: translateY(0); }
    .submit-button:disabled { opacity: 0.45; cursor: not-allowed; box-shadow: none; }
    .button-arrow { font-size: 1.05rem; transition: transform 0.2s ease; }
    .submit-button:hover:not(:disabled) .button-arrow { transform: translateX(3px); }

    .spinner {
      width: 15px;
      height: 15px;
      border: 2px solid rgba(255, 255, 255, 0.4);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.75s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .delivery-note,
    .sending-note { color: var(--text-2); font-size: 0.74rem; line-height: 1.45; }
    .sending-note { color: #d0d9e7; }

    @media (max-width: 900px) {
      .contact-heading { grid-template-columns: 1fr; gap: 1rem; }
      .page-intro { max-width: 60ch; }
      .contact-layout { grid-template-columns: 1fr; }
      .contact-brief { position: relative; top: auto; }
      .enquiry-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    @media (max-width: 580px) {
      .toast-region { top: max(0.75rem, env(safe-area-inset-top)); right: max(0.75rem, env(safe-area-inset-right)); left: max(0.75rem, env(safe-area-inset-left)); width: auto; }
      .contact-alternatives { align-items: flex-start; flex-direction: column; }
      .contact-page { padding-top: 2.1rem; }
      .contact-heading { margin-bottom: 1.6rem; }
      .page-title { font-size: clamp(1.9rem, 9vw, 2.6rem); }
      .contact-brief,
      .contact-card { border-radius: 14px; }
      .enquiry-list { grid-template-columns: 1fr; }
      .field-grid { grid-template-columns: 1fr; gap: 0.95rem; }
      .field-message { grid-column: auto; }
      .card-heading { align-items: flex-start; }
      .form-required-note { padding-top: 0.25rem; }
      .form-actions { align-items: stretch; flex-direction: column; }
      .submit-button { width: 100%; }
      .delivery-note,
      .sending-note { text-align: center; }
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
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

    if (!data.name || !data.email || !data.subject || !data.message.trim()) {
      this.markInvalidFieldsAndFocusFirst(form);
      return;
    }

    this.clearSuccessToastTimer();
    this.failureMessage.set('');
    this.submissionState.set('submitting');
    try {
      await this.contactEmail.submit(data);
      this.formData = emptyContactFormData();
      this.honeypotValue = '';
      form.resetForm(this.formData);
      this.submissionState.set('success');
      this.scheduleSuccessToastDismissal();
    } catch (error: unknown) {
      // Keep the visitor's form values and surface a safe, actionable explanation.
      this.failureMessage.set(this.describeSubmissionError(error));
      this.submissionState.set('failure');
    }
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
      return 'The contact service did not respond within 60 seconds. Your details are still here; please retry or contact us directly.';
    }

    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'We could not read a response from the contact service. This may be a connection or browser CORS issue; your details are still here.';
      }
      return `The contact service returned HTTP ${error.status}. Your details are still here; please retry or contact us directly.`;
    }

    return 'We could not confirm that the contact service accepted your enquiry. Your details are still here; please retry.';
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
