import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { DashboardData } from '../../core/models';

type Preset = 'all' | 'month' | 'quarter' | 'year' | 'custom';

function toIso(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './dashboard.html'
})
export class DashboardPage implements OnInit {
  private readonly api = inject(ApiService);

  from = '';
  to = '';
  preset: Preset = 'all';

  readonly data = signal<DashboardData | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly maxMonthlyRevenue = computed(() =>
    Math.max(1, ...(this.data()?.monthly.map((m) => m.revenue) ?? [])));

  ngOnInit(): void {
    this.setPreset('all');
  }

  setPreset(p: Preset): void {
    this.preset = p;
    const now = new Date();

    if (p === 'all') {
      this.from = '';
      this.to = '';
    } else {
      this.to = toIso(now);
      if (p === 'month') this.from = toIso(new Date(now.getFullYear(), now.getMonth(), 1));
      if (p === 'quarter') this.from = toIso(new Date(now.getFullYear(), now.getMonth() - 2, 1));
      if (p === 'year') this.from = toIso(new Date(now.getFullYear(), 0, 1));
    }
    this.load();
  }

  customRange(): void {
    this.preset = 'custom';
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.dashboard(this.from || undefined, this.to || undefined).subscribe({
      next: (d) => {
        this.data.set(d);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load the dashboard.');
        this.loading.set(false);
      }
    });
  }

  barWidth(revenue: number): number {
    return (revenue / this.maxMonthlyRevenue()) * 100;
  }
}
