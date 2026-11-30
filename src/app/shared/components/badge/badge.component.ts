import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type BadgeVariant =
  | 'marvel'
  | 'dc'
  | 'other'
  | 'cosmic'
  | 'hero'
  | 'villain'
  | 'neutral'
  | 'accent'
  | 'outline';

@Component({
  selector: 'app-badge',
  imports: [NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [ngClass]="variant">{{ label }}</span>`,
  styles: `
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35em;
      padding: 0.34em 0.62em;
      border: 1px solid transparent;
      border-radius: 2px;
      font-family: var(--font-ui);
      font-size: 0.61rem;
      font-weight: 500;
      letter-spacing: 0.025em;
      line-height: 1.15;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .badge.marvel { color: #8f2521; border-color: #dba6a0; background: #f4e4e1; }
    .badge.dc { color: #214d7a; border-color: #9bb2ca; background: #e6edf3; }
    .badge.other { color: var(--text-1); border-color: var(--panel-border); background: var(--bg-2); }
    .badge.cosmic { color: #51426d; border-color: #b5a8c7; background: #eee9f3; }
    .badge.hero { color: #215b46; border-color: #a8c8b8; background: #e5efe9; }
    .badge.villain { color: #81401f; border-color: #d6b6a2; background: #f3e9e1; }
    .badge.neutral { color: var(--text-1); border-color: var(--panel-border); background: var(--bg-2); }
    .badge.accent { color: #8e2c20; border-color: #dca59c; background: #f4e4e1; }
    .badge.outline { color: var(--text-1); border-color: var(--panel-border); background: transparent; }
  `,
})
export class BadgeComponent {
  @Input() variant: BadgeVariant = 'outline';
  @Input() label: string | null | undefined = '';
}
