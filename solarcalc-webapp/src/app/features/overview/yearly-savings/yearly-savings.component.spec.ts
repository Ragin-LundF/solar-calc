import {TestBed} from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {MonthlySummary} from '@/core/api/models';
import {buildYearlySavings} from '@/core/state/yearly-savings';
import {YearlySavingsComponent} from './yearly-savings.component';

function month(period: string, totalSavings: number, dynamicTariffDelta: number): MonthlySummary {
  return { period, totalSavings, dynamicTariffDelta } as MonthlySummary;
}

// 2025: two months, 2026: one month -> three months in all.
const months = [month('2025-11', 100, 10), month('2025-12', 50, -4), month('2026-01', 30, 3)];

describe('buildYearlySavings', () => {
  it('sums each calendar year and adds solar and dynamic tariff savings', () => {
    expect(buildYearlySavings(months)!.years).toEqual([
      { year: '2025', months: 2, solar: 150, dynamic: 6, total: 156 },
      { year: '2026', months: 1, solar: 30, dynamic: 3, total: 33 },
    ]);
  });

  it('averages the year as mean month times 12', () => {
    // solar 180 / 3 * 12 = 720, dynamic 9 / 3 * 12 = 36
    expect(buildYearlySavings(months)!.average).toEqual({ year: null, months: 3, solar: 720, dynamic: 36, total: 756 });
  });

  it('returns null without data', () => {
    expect(buildYearlySavings([])).toBeNull();
  });
});

describe('YearlySavingsComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  async function render(data: MonthlySummary[]) {
    await TestBed.configureTestingModule({
      imports: [YearlySavingsComponent],
      providers: [provideTranslateService({ lang: 'de', fallbackLang: 'de' })],
    }).compileComponents();
    const fixture = TestBed.createComponent(YearlySavingsComponent);
    fixture.componentRef.setInput('months', data);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the average year and one row per year, with a dynamic tariff loss in red', async () => {
    const el = await render([month('2025-01', 100, -20)]);
    const text = (sel: string) => (el.querySelector(sel)?.textContent ?? '').replace(/\s+/g, ' ').trim();

    expect(text('[data-avg="solar"]')).toBe('1.200,00 €');
    expect(text('[data-avg="dynamic"]')).toBe('-240,00 €');
    expect(text('[data-avg="total"]')).toBe('960,00 €');
    expect(el.querySelector('[data-avg="dynamic"]')!.classList).toContain('text-solar-red');
    expect(el.querySelectorAll('[data-row]').length).toBe(1);
  });

  it('renders nothing without any month', async () => {
    const el = await render([]);
    expect(el.textContent!.trim()).toBe('');
  });
});
