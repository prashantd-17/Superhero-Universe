import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Generic chip filter row (used by Characters, Movies, Products).
 * Fully controlled: [value] + (select).
 */
@Component({
  selector: 'app-filter-chips',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="chips" role="group" [attr.aria-label]="label">
      @for (opt of options; track opt.value) {
        <button
          type="button"
          class="chip"
          [class.active]="opt.value === value"
          [attr.aria-pressed]="opt.value === value"
          (click)="select.emit(opt.value)"
        >
          {{ opt.label }}
        </button>
      }
    </div>
  `,
  styles: `
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .chip {
      appearance: none;
      cursor: pointer;
      border: 1px solid var(--panel-border);
      background: var(--panel);
      color: var(--text-1);
      font-family: var(--font-ui);
      font-weight: 600;
      font-size: 0.68rem;
      letter-spacing: 0.025em;
      text-transform: uppercase;
      padding: 0.55em 0.95em;
      border-radius: var(--radius);
      transition: color 160ms ease, border-color 160ms ease, background 160ms ease;
      min-height: 38px;
    }

    .chip:hover {
      color: var(--text-0);
      border-color: var(--text-0);
    }

    .chip.active {
      color: #fffdf8;
      border-color: var(--accent);
      background: var(--accent);
    }

    .chip:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
  `,
})
export class FilterChipsComponent<T extends string> {
  @Input() options: readonly ChipOption<T>[] = [];
  @Input() value: T = '' as T;
  @Input() label = 'Filter';

  @Output() readonly select = new EventEmitter<T>();
}
