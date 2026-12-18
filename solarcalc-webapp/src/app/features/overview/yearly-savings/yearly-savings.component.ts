import {ChangeDetectionStrategy, Component, computed, input} from '@angular/core';
import {TranslatePipe} from '@ngx-translate/core';
import {MonthlySummary} from '@/core/api/models';
import {buildYearlySavings} from '@/core/state/yearly-savings';
import {fmtEUR} from '@/shared/utils/format';

/** Savings per calendar year and the average year, solar and dynamic tariff side by side. */
@Component({
  selector: 'app-yearly-savings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './yearly-savings.component.html',
})
export class YearlySavingsComponent {
  /** All-history months; must not be cut by the global time filter. */
  readonly months = input.required<MonthlySummary[]>();

  readonly data = computed(() => buildYearlySavings(this.months()));

  readonly fmtEUR = fmtEUR;
  /** Red when the dynamic tariff cost more than the fixed price. */
  tone = (n: number): string => (n < 0 ? 'text-solar-red' : 'text-solar-green');
}
